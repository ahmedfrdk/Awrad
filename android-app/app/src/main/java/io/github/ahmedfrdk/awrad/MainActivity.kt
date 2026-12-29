package io.github.ahmedfrdk.awrad

import android.Manifest
import android.annotation.SuppressLint
import android.content.ClipData
import android.content.ComponentName
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.location.Location
import android.location.LocationListener
import android.location.LocationManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.CancellationSignal
import android.os.Environment
import android.os.Handler
import android.os.Looper
import android.provider.MediaStore
import android.provider.Settings
import android.util.Base64
import android.util.Log
import android.view.ViewGroup
import android.webkit.GeolocationPermissions
import androidx.core.app.ActivityCompat
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.ContextCompat
import androidx.core.content.FileProvider
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.lifecycle.lifecycleScope
import androidx.media3.common.C
import androidx.media3.common.MediaItem
import androidx.media3.common.MediaMetadata
import androidx.media3.common.PlaybackException
import androidx.media3.common.Player
import androidx.media3.session.MediaController
import androidx.media3.session.SessionToken
import com.google.common.util.concurrent.ListenableFuture
import dagger.hilt.android.AndroidEntryPoint
import io.github.ahmedfrdk.awrad.core.alarm.AdhanAlarmReceiver
import io.github.ahmedfrdk.awrad.core.alarm.AdhanAlarmScheduler
import io.github.ahmedfrdk.awrad.core.alarm.AlarmHealthEvaluator
import io.github.ahmedfrdk.awrad.core.alarm.DirectBootStore
import io.github.ahmedfrdk.awrad.core.alarm.NotificationChannels
import io.github.ahmedfrdk.awrad.core.audio.QuranAudioService
import io.github.ahmedfrdk.awrad.core.data.prefs.UserPreferencesDataStore
import io.github.ahmedfrdk.awrad.domain.prayer.AsrMadhab
import io.github.ahmedfrdk.awrad.domain.prayer.CustomReminder
import io.github.ahmedfrdk.awrad.domain.prayer.HighLatRule
import io.github.ahmedfrdk.awrad.domain.prayer.PrayerAlertMode
import io.github.ahmedfrdk.awrad.domain.prayer.PrayerCalculationMethod
import io.github.ahmedfrdk.awrad.domain.prayer.PrayerLocation
import io.github.ahmedfrdk.awrad.domain.prayer.PrayerMinuteOffsets
import io.github.ahmedfrdk.awrad.domain.prayer.PrayerType
import io.github.ahmedfrdk.awrad.feature.qibla.CompassReading
import io.github.ahmedfrdk.awrad.feature.qibla.QiblaSensorMonitor
import io.github.ahmedfrdk.awrad.feature.widget.AwradNextPrayerWidgetProvider
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject
import java.io.ByteArrayInputStream
import java.io.File
import java.util.Locale
import javax.inject.Inject

private const val LOCAL_HOST = "awrad.local"
private const val LOCAL_ORIGIN = "https://$LOCAL_HOST"
private const val LIGHT_BG = "#F8F7F3"
private const val DARK_BG = "#0D1311"
private const val TAG = "MainActivity"
private const val KEY_NOTIF_PERM_REQUESTED = "notif_perm_requested"

/**
 * Hosts the bundled offline Awrad production web application directly from local APK assets
 * (`assets/webapp/` + shared `assets/mushaf/`) and bridges native Android prayer alarms,
 * runtime permissions, Direct Boot snapshots, widget updates, and notification deep-links.
 */
@AndroidEntryPoint
class MainActivity : ComponentActivity() {

    @Inject lateinit var alarmScheduler: AdhanAlarmScheduler
    @Inject lateinit var alarmHealthEvaluator: AlarmHealthEvaluator
    @Inject lateinit var prefsDataStore: UserPreferencesDataStore
    @Inject lateinit var directBootStore: DirectBootStore

    private var webView: WebView? = null
    private var rootContainer: FrameLayout? = null
    private var pageReady = false
    private var pendingGeoOrigin: String? = null
    private var pendingGeoCallback: GeolocationPermissions.Callback? = null
    private var pendingNativeLocationRequest = false
    private var pendingOpenPayload: String? = null
    private val mainHandler = Handler(Looper.getMainLooper())
    private var activeLocationTimeoutRunnable: Runnable? = null
    private var activeLocationListener: LocationListener? = null
    private var activeCancellationSignal: CancellationSignal? = null
    private var compassMonitor: QiblaSensorMonitor? = null
    private var compassActive = false
    private var compassLat: Double? = null
    private var compassLng: Double? = null
    private var lastCompassDispatchMs = 0L
    private var pendingBackupJson: String? = null
    private var pendingImageSaveBytes: ByteArray? = null
    private var mediaControllerFuture: ListenableFuture<MediaController>? = null
    private var mediaController: MediaController? = null
    private var pendingMediaAction: ((MediaController) -> Unit)? = null
    private var audioProgressRunnable: Runnable? = null

    private val nativeAudioPlayerListener = object : Player.Listener {
        override fun onIsPlayingChanged(isPlaying: Boolean) {
            dispatchNativeAudioState(ended = false, error = null)
            if (isPlaying) startAudioProgressPolling() else stopAudioProgressPolling()
        }

        override fun onPlaybackStateChanged(playbackState: Int) {
            when (playbackState) {
                Player.STATE_ENDED -> {
                    stopAudioProgressPolling()
                    dispatchNativeAudioState(ended = true, error = null)
                }
                else -> dispatchNativeAudioState(ended = false, error = null)
            }
        }

        override fun onPlayerError(error: PlaybackException) {
            stopAudioProgressPolling()
            dispatchNativeAudioState(
                ended = false,
                error = "تعذر تشغيل التلاوة. تحقق من الاتصال بالإنترنت."
            )
        }
    }

    private fun ensureMediaController(onReady: (MediaController) -> Unit) {
        val existing = mediaController
        if (existing != null) {
            onReady(existing)
            return
        }
        pendingMediaAction = onReady
        if (mediaControllerFuture != null) return
        val token = SessionToken(this, ComponentName(this, QuranAudioService::class.java))
        val future = MediaController.Builder(this, token).buildAsync()
        mediaControllerFuture = future
        future.addListener(
            {
                runCatching { future.get() }.onSuccess { mc ->
                    mediaController = mc
                    mc.addListener(nativeAudioPlayerListener)
                    QuranAudioService.onSkipNext = { dispatchNativeAudioCommand("next") }
                    QuranAudioService.onSkipPrevious = { dispatchNativeAudioCommand("previous") }
                    pendingMediaAction?.invoke(mc)
                    pendingMediaAction = null
                }.onFailure { e ->
                    Log.w(TAG, "Failed to connect MediaController", e)
                    mediaControllerFuture = null
                    pendingMediaAction = null
                    dispatchNativeAudioState(
                        ended = false,
                        error = "تعذر الاتصال بمشغل الصوت في الخلفية."
                    )
                }
            },
            ContextCompat.getMainExecutor(this)
        )
    }

    private fun startAudioProgressPolling() {
        if (audioProgressRunnable != null) return
        val runnable = object : Runnable {
            override fun run() {
                val mc = mediaController
                if (mc != null && mc.isPlaying) {
                    dispatchNativeAudioState(ended = false, error = null)
                    mainHandler.postDelayed(this, 400L)
                } else {
                    audioProgressRunnable = null
                }
            }
        }
        audioProgressRunnable = runnable
        mainHandler.postDelayed(runnable, 400L)
    }

    private fun stopAudioProgressPolling() {
        audioProgressRunnable?.let { mainHandler.removeCallbacks(it) }
        audioProgressRunnable = null
    }

    private fun dispatchNativeAudioState(ended: Boolean, error: String?) {
        val mc = mediaController
        val posMs = mc?.currentPosition?.coerceAtLeast(0L) ?: 0L
        val durMs = mc?.duration?.takeIf { it != C.TIME_UNSET && it > 0L } ?: 0L
        val isBuffering = mc?.playbackState == Player.STATE_BUFFERING
        val isPlaying = mc?.isPlaying == true
        val detail = JSONObject().apply {
            put("isPlaying", isPlaying)
            put("isBuffering", isBuffering)
            put("ended", ended)
            put("positionMs", posMs)
            put("durationMs", durMs)
            if (error != null) put("error", error)
        }.toString()
        val escaped = JSONObject.quote(detail)
        mainHandler.post {
            webView?.evaluateJavascript(
                "window.dispatchEvent(new CustomEvent('awrad:native-audio-state', { detail: JSON.parse($escaped) }));",
                null
            )
        }
    }

    private fun dispatchNativeAudioCommand(action: String) {
        val detail = JSONObject().apply { put("action", action) }.toString()
        val escaped = JSONObject.quote(detail)
        mainHandler.post {
            webView?.evaluateJavascript(
                "window.dispatchEvent(new CustomEvent('awrad:native-audio-command', { detail: JSON.parse($escaped) }));",
                null
            )
        }
    }

    private fun releaseMediaController() {
        stopAudioProgressPolling()
        QuranAudioService.onSkipNext = null
        QuranAudioService.onSkipPrevious = null
        mediaController?.removeListener(nativeAudioPlayerListener)
        mediaController = null
        pendingMediaAction = null
        mediaControllerFuture?.let { MediaController.releaseFuture(it) }
        mediaControllerFuture = null
    }

    private val locationPermissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) { grants ->
        val granted = grants[Manifest.permission.ACCESS_FINE_LOCATION] == true ||
            grants[Manifest.permission.ACCESS_COARSE_LOCATION] == true

        val geoCb = pendingGeoCallback
        val geoOrigin = pendingGeoOrigin
        pendingGeoCallback = null
        pendingGeoOrigin = null
        geoCb?.invoke(geoOrigin.orEmpty(), granted, false)

        if (pendingNativeLocationRequest) {
            pendingNativeLocationRequest = false
            if (granted) {
                fetchNativeCurrentLocation()
            } else {
                val canShowRationale =
                    ActivityCompat.shouldShowRequestPermissionRationale(
                        this,
                        Manifest.permission.ACCESS_FINE_LOCATION
                    ) ||
                    ActivityCompat.shouldShowRequestPermissionRationale(
                        this,
                        Manifest.permission.ACCESS_COARSE_LOCATION
                    )
                val code = if (canShowRationale) {
                    "PERMISSION_DENIED"
                } else {
                    "PERMISSION_DENIED_PERMANENT"
                }
                dispatchLocationResultError(code)
            }
        }
        notifyLocationStatusChanged()
    }

    private val notificationPermissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { _ ->
        notifyPermissionsChanged()
    }

    private val createBackupLauncher = registerForActivityResult(
        ActivityResultContracts.CreateDocument("application/json")
    ) { uri ->
        val json = pendingBackupJson
        pendingBackupJson = null
        if (uri == null || json == null) {
            dispatchBackupSaveResult(saved = false, cancelled = uri == null)
            return@registerForActivityResult
        }
        val saved = runCatching {
            contentResolver.openOutputStream(uri)?.use { stream ->
                stream.write(json.toByteArray(Charsets.UTF_8))
                stream.flush()
            } != null
        }.getOrDefault(false)
        dispatchBackupSaveResult(saved = saved, cancelled = false)
    }

    private val createImageLauncher = registerForActivityResult(
        ActivityResultContracts.CreateDocument("image/png")
    ) { uri ->
        val bytes = pendingImageSaveBytes
        pendingImageSaveBytes = null
        if (uri == null || bytes == null) {
            dispatchImageSaveResult(saved = false, cancelled = uri == null)
            return@registerForActivityResult
        }
        val saved = runCatching {
            contentResolver.openOutputStream(uri)?.use { stream ->
                stream.write(bytes)
                stream.flush()
            } != null
        }.getOrDefault(false)
        dispatchImageSaveResult(saved = saved, cancelled = false)
    }

    private fun dispatchBackupSaveResult(saved: Boolean, cancelled: Boolean) {
        val detail = JSONObject().apply {
            put("saved", saved)
            put("cancelled", cancelled)
        }.toString()
        val escaped = JSONObject.quote(detail)
        mainHandler.post {
            webView?.evaluateJavascript(
                "window.dispatchEvent(new CustomEvent('awrad:backup-save-result', { detail: JSON.parse($escaped) }));",
                null
            )
        }
    }

    private fun dispatchImageSaveResult(saved: Boolean, cancelled: Boolean) {
        val detail = JSONObject().apply {
            put("saved", saved)
            put("cancelled", cancelled)
        }.toString()
        val escaped = JSONObject.quote(detail)
        mainHandler.post {
            webView?.evaluateJavascript(
                "window.dispatchEvent(new CustomEvent('awrad:image-save-result', { detail: JSON.parse($escaped) }));",
                null
            )
        }
    }

    private fun decodeBase64Png(base64Png: String): ByteArray? {
        if (base64Png.isBlank() || base64Png.length > 12 * 1024 * 1024) return null
        val cleaned = base64Png.substringAfter(',', base64Png).trim()
        if (cleaned.isEmpty()) return null
        return runCatching {
            val bytes = Base64.decode(cleaned, Base64.DEFAULT)
            // Verify PNG magic signature (89 50 4E 47 0D 0A 1A 0A)
            if (bytes.size < 8) return null
            if (
                bytes[0] != 0x89.toByte() ||
                bytes[1] != 0x50.toByte() ||
                bytes[2] != 0x4E.toByte() ||
                bytes[3] != 0x47.toByte()
            ) return null
            bytes
        }.getOrNull()
    }

    private fun sanitizePngFileName(filename: String, fallback: String): String {
        val safe = filename.trim()
            .replace(Regex("[^a-zA-Z0-9._-]"), "_")
            .trim('.')
            .ifBlank { fallback }
        val base = if (safe.lowercase(Locale.US).endsWith(".png")) safe.dropLast(4) else safe
        return "${base.ifBlank { fallback }}.png"
    }

    private fun savePngToMediaStore(displayName: String, bytes: ByteArray): Boolean {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) return false
        val uniqueName = "${displayName.removeSuffix(".png")}-${System.currentTimeMillis()}.png"
        val values = ContentValues().apply {
            put(MediaStore.Images.Media.DISPLAY_NAME, uniqueName)
            put(MediaStore.Images.Media.MIME_TYPE, "image/png")
            put(MediaStore.Images.Media.RELATIVE_PATH, "${Environment.DIRECTORY_PICTURES}/Awrad")
            put(MediaStore.Images.Media.IS_PENDING, 1)
        }
        val resolver = contentResolver
        val collection = MediaStore.Images.Media.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY)
        val uri = resolver.insert(collection, values) ?: return false
        return runCatching {
            val written = resolver.openOutputStream(uri)?.use { stream ->
                stream.write(bytes)
                stream.flush()
                true
            } ?: false
            if (!written) {
                resolver.delete(uri, null, null)
                return false
            }
            val doneValues = ContentValues().apply {
                put(MediaStore.Images.Media.IS_PENDING, 0)
            }
            resolver.update(uri, doneValues, null, null)
            true
        }.getOrElse {
            runCatching { resolver.delete(uri, null, null) }
            false
        }
    }

    @SuppressLint("SetJavaScriptEnabled", "AddJavascriptInterface")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        NotificationChannels.ensureAll(this)
        captureOpenPayload(intent)

        if (BuildConfig.DEBUG) {
            WebView.setWebContentsDebuggingEnabled(true)
        }

        val container = FrameLayout(this).apply {
            layoutParams = ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
            setBackgroundColor(Color.parseColor(LIGHT_BG))
        }
        rootContainer = container

        ViewCompat.setOnApplyWindowInsetsListener(container) { view, insets ->
            val bars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            view.setPadding(bars.left, bars.top, bars.right, bars.bottom)
            WindowInsetsCompat.CONSUMED
        }

        val wv = WebView(this).apply {
            layoutParams = FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
            setBackgroundColor(Color.parseColor(LIGHT_BG))
            overScrollMode = WebView.OVER_SCROLL_NEVER
            isVerticalScrollBarEnabled = false
            isHorizontalScrollBarEnabled = false

            settings.apply {
                javaScriptEnabled = true
                domStorageEnabled = true
                databaseEnabled = true
                setGeolocationEnabled(true)
                mediaPlaybackRequiresUserGesture = false
                mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
                allowFileAccess = false
                allowContentAccess = false
                cacheMode = WebSettings.LOAD_DEFAULT
                useWideViewPort = true
                loadWithOverviewMode = true
                textZoom = 100
                setSupportZoom(false)
                builtInZoomControls = false
                displayZoomControls = false
                userAgentString = "$userAgentString AwradAndroidShell/1.0"
            }

            addJavascriptInterface(NativeAwradBridge(), "AwradNative")
            webViewClient = AwradLocalWebViewClient()
            webChromeClient = AwradWebChromeClient()
        }
        webView = wv
        container.addView(wv)
        setContentView(container)
        applySystemBarAppearance(isDark = false)

        onBackPressedDispatcher.addCallback(
            this,
            object : OnBackPressedCallback(true) {
                override fun handleOnBackPressed() {
                    val current = webView
                    if (current == null || !pageReady) {
                        finish()
                        return
                    }
                    val backJs = "(function(){try{return Boolean(window.__awradHandleBack && window.__awradHandleBack());}catch(e){return false;}})()"
                    current.evaluateJavascript(backJs) { result ->
                        val handled = result?.trim() == "true"
                        if (!handled) {
                            if (current.canGoBack()) {
                                current.goBack()
                            } else {
                                finish()
                            }
                        }
                    }
                }
            }
        )

        if (savedInstanceState != null) {
            wv.restoreState(savedInstanceState)
        } else {
            wv.loadUrl("$LOCAL_ORIGIN/")
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        if (captureOpenPayload(intent) && pageReady) {
            dispatchPendingPayloadToWeb()
        }
    }

    override fun onResume() {
        super.onResume()
        if (compassActive) {
            compassMonitor?.start()
        }
        if (pageReady) {
            notifyPermissionsChanged()
            notifyLocationStatusChanged()
        }
    }

    override fun onPause() {
        compassMonitor?.stop()
        super.onPause()
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        webView?.saveState(outState)
    }

    override fun onDestroy() {
        releaseMediaController()
        stopNativeCompass()
        cancelPendingNativeLocation()
        pendingNativeLocationRequest = false
        pendingGeoCallback?.invoke(pendingGeoOrigin.orEmpty(), false, false)
        pendingGeoCallback = null
        pendingGeoOrigin = null
        webView?.let { wv ->
            wv.removeJavascriptInterface("AwradNative")
            (wv.parent as? ViewGroup)?.removeView(wv)
            wv.stopLoading()
            wv.destroy()
        }
        webView = null
        rootContainer = null
        super.onDestroy()
    }

    private fun captureOpenPayload(intent: Intent?): Boolean {
        val payload = intent?.getStringExtra(AdhanAlarmReceiver.EXTRA_OPEN_PAYLOAD)
            ?.trim()
            .orEmpty()
        if (payload.isEmpty()) return false
        pendingOpenPayload = payload
        intent?.removeExtra(AdhanAlarmReceiver.EXTRA_OPEN_PAYLOAD)
        return true
    }

    private fun dispatchPendingPayloadToWeb() {
        val payload = pendingOpenPayload ?: return
        pendingOpenPayload = null
        val escaped = JSONObject.quote(payload)
        webView?.evaluateJavascript(
            "window.dispatchEvent(new CustomEvent('awrad:open-payload', { detail: $escaped }));",
            null
        )
    }

    private fun notifyPermissionsChanged() {
        webView?.evaluateJavascript(
            "window.dispatchEvent(new CustomEvent('awrad:permissions-changed'));",
            null
        )
    }

    private fun notifyLocationStatusChanged() {
        webView?.evaluateJavascript(
            "window.dispatchEvent(new CustomEvent('awrad:location-status-changed'));",
            null
        )
    }

    private fun dispatchCompassReading(reading: CompassReading, force: Boolean = false) {
        val now = System.currentTimeMillis()
        if (!force && now - lastCompassDispatchMs < 33L) return
        lastCompassDispatchMs = now
        val detail = JSONObject().apply {
            put("azimuthDeg", reading.azimuthDeg.toDouble())
            put("hasSensor", reading.hasSensor)
            put("isTrueNorth", reading.isTrueNorth)
            put("needsCalibration", reading.needsCalibration)
        }.toString()
        webView?.evaluateJavascript(
            "window.dispatchEvent(new CustomEvent('awrad:compass-reading', { detail: $detail }));",
            null
        )
    }

    private fun startNativeCompass(lat: Double?, lng: Double?) {
        val safeLat = lat?.takeIf { it.isFinite() && it in -90.0..90.0 }
        val safeLng = lng?.takeIf { it.isFinite() && it in -180.0..180.0 }
        val locationChanged = compassMonitor == null ||
            safeLat != compassLat ||
            safeLng != compassLng

        if (locationChanged) {
            compassMonitor?.stop()
            compassLat = safeLat
            compassLng = safeLng
            compassMonitor = QiblaSensorMonitor(
                context = this,
                latitude = safeLat,
                longitude = safeLng,
                onReading = { reading ->
                    dispatchCompassReading(reading, force = !reading.hasSensor)
                }
            )
        }
        compassActive = true
        val monitor = compassMonitor ?: return
        if (!monitor.hasCompassSensor) {
            dispatchCompassReading(CompassReading(hasSensor = false), force = true)
            return
        }
        monitor.start()
    }

    private fun stopNativeCompass() {
        compassActive = false
        compassMonitor?.stop()
    }

    private fun hasLocationPermission(): Boolean {
        val hasFine = ContextCompat.checkSelfPermission(
            this,
            Manifest.permission.ACCESS_FINE_LOCATION
        ) == PackageManager.PERMISSION_GRANTED
        val hasCoarse = ContextCompat.checkSelfPermission(
            this,
            Manifest.permission.ACCESS_COARSE_LOCATION
        ) == PackageManager.PERMISSION_GRANTED
        return hasFine || hasCoarse
    }

    private fun isSystemLocationEnabled(): Boolean {
        val lm = getSystemService(Context.LOCATION_SERVICE) as? LocationManager ?: return false
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            lm.isLocationEnabled
        } else {
            runCatching {
                lm.isProviderEnabled(LocationManager.GPS_PROVIDER) ||
                    lm.isProviderEnabled(LocationManager.NETWORK_PROVIDER)
            }.getOrDefault(false)
        }
    }

    private fun buildLocationStatusJsonString(): String {
        val granted = hasLocationPermission()
        val gpsEnabled = isSystemLocationEnabled()
        val canRequestRationale = !granted && (
            ActivityCompat.shouldShowRequestPermissionRationale(
                this,
                Manifest.permission.ACCESS_FINE_LOCATION
            ) ||
            ActivityCompat.shouldShowRequestPermissionRationale(
                this,
                Manifest.permission.ACCESS_COARSE_LOCATION
            )
        )
        return JSONObject().apply {
            put("isAndroid", true)
            put("permissionGranted", granted)
            put("gpsEnabled", gpsEnabled)
            put("canRequestRationale", canRequestRationale)
            put("sdkInt", Build.VERSION.SDK_INT)
        }.toString()
    }

    private fun cancelPendingNativeLocation() {
        activeLocationTimeoutRunnable?.let { mainHandler.removeCallbacks(it) }
        activeLocationTimeoutRunnable = null
        activeCancellationSignal?.cancel()
        activeCancellationSignal = null
        val listener = activeLocationListener
        activeLocationListener = null
        if (listener != null) {
            val lm = getSystemService(Context.LOCATION_SERVICE) as? LocationManager
            runCatching { lm?.removeUpdates(listener) }
        }
    }

    private fun dispatchLocationResultSuccess(location: Location, source: String) {
        val detail = JSONObject().apply {
            put("ok", true)
            put("lat", location.latitude)
            put("long", location.longitude)
            put("accuracy", location.accuracy.toDouble())
            put("source", source)
        }.toString()
        webView?.evaluateJavascript(
            "window.dispatchEvent(new CustomEvent('awrad:location-result', { detail: $detail }));",
            null
        )
    }

    private fun dispatchLocationResultError(errorCode: String) {
        val detail = JSONObject().apply {
            put("ok", false)
            put("errorCode", errorCode)
        }.toString()
        webView?.evaluateJavascript(
            "window.dispatchEvent(new CustomEvent('awrad:location-result', { detail: $detail }));",
            null
        )
    }

    @SuppressLint("MissingPermission")
    private fun findBestLastKnownLocation(lm: LocationManager): Location? {
        val providers = listOf(
            LocationManager.GPS_PROVIDER,
            LocationManager.NETWORK_PROVIDER,
            LocationManager.PASSIVE_PROVIDER
        )
        var best: Location? = null
        for (provider in providers) {
            val candidate = runCatching { lm.getLastKnownLocation(provider) }.getOrNull() ?: continue
            if (best == null) {
                best = candidate
            } else {
                val timeDelta = candidate.time - best.time
                val isSignificantlyNewer = timeDelta > 2 * 60 * 1000L
                val isMoreAccurate = candidate.accuracy < best.accuracy
                val isNewer = timeDelta > 0L
                if (isSignificantlyNewer || (isNewer && isMoreAccurate)) {
                    best = candidate
                }
            }
        }
        return best
    }

    @SuppressLint("MissingPermission")
    private fun fetchNativeCurrentLocation() {
        cancelPendingNativeLocation()
        if (!hasLocationPermission()) {
            dispatchLocationResultError("PERMISSION_DENIED")
            return
        }
        if (!isSystemLocationEnabled()) {
            dispatchLocationResultError("GPS_DISABLED")
            return
        }
        val lm = getSystemService(Context.LOCATION_SERVICE) as? LocationManager
        if (lm == null) {
            dispatchLocationResultError("UNAVAILABLE")
            return
        }

        val networkEnabled = runCatching { lm.isProviderEnabled(LocationManager.NETWORK_PROVIDER) }.getOrDefault(false)
        val gpsEnabled = runCatching { lm.isProviderEnabled(LocationManager.GPS_PROVIDER) }.getOrDefault(false)
        val provider = when {
            networkEnabled -> LocationManager.NETWORK_PROVIDER
            gpsEnabled -> LocationManager.GPS_PROVIDER
            else -> null
        }

        if (provider == null) {
            val lastKnown = findBestLastKnownLocation(lm)
            if (lastKnown != null) {
                dispatchLocationResultSuccess(lastKnown, "last_known")
            } else {
                dispatchLocationResultError("GPS_DISABLED")
            }
            return
        }

        var finished = false
        fun finishWithError(fallbackCode: String) {
            if (finished) return
            finished = true
            cancelPendingNativeLocation()
            val lastKnown = findBestLastKnownLocation(lm)
            if (lastKnown != null) {
                dispatchLocationResultSuccess(lastKnown, "last_known")
            } else {
                dispatchLocationResultError(fallbackCode)
            }
        }

        val timeoutRunnable = Runnable {
            finishWithError("TIMEOUT")
        }
        activeLocationTimeoutRunnable = timeoutRunnable
        mainHandler.postDelayed(timeoutRunnable, 15_000L)

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            val signal = CancellationSignal()
            activeCancellationSignal = signal
            try {
                lm.getCurrentPosition(provider, signal, mainExecutor) { loc ->
                    if (finished) return@getCurrentPosition
                    if (loc != null) {
                        finished = true
                        cancelPendingNativeLocation()
                        dispatchLocationResultSuccess(loc, provider)
                    } else {
                        finishWithError("UNAVAILABLE")
                    }
                }
            } catch (e: Exception) {
                Log.w(TAG, "getCurrentPosition failed for $provider", e)
                finishWithError("UNAVAILABLE")
            }
        } else {
            val listener = object : LocationListener {
                override fun onLocationChanged(location: Location) {
                    if (finished) return
                    finished = true
                    cancelPendingNativeLocation()
                    dispatchLocationResultSuccess(location, provider)
                }

                override fun onProviderEnabled(provider: String) {}
                override fun onProviderDisabled(provider: String) {}
            }
            activeLocationListener = listener
            try {
                lm.requestLocationUpdates(provider, 0L, 0f, listener, Looper.getMainLooper())
            } catch (e: Exception) {
                Log.w(TAG, "requestLocationUpdates failed for $provider", e)
                finishWithError("UNAVAILABLE")
            }
        }
    }

    private fun openLocationSettingsInternal() {
        val intent = Intent(Settings.ACTION_LOCATION_SOURCE_SETTINGS)
        if (runCatching { startActivity(intent) }.isFailure) {
            openAppDetailsSettings()
        }
    }

    private fun applySystemBarAppearance(isDark: Boolean, bgHex: String? = null) {
        val fallbackHex = if (isDark) DARK_BG else LIGHT_BG
        val parsedColor = runCatching {
            Color.parseColor(bgHex ?: fallbackHex)
        }.getOrElse { Color.parseColor(fallbackHex) }
        rootContainer?.setBackgroundColor(parsedColor)
        webView?.setBackgroundColor(parsedColor)
        val controller = WindowCompat.getInsetsController(window, window.decorView)
        controller.isAppearanceLightStatusBars = !isDark
        controller.isAppearanceLightNavigationBars = !isDark
    }

    private fun openAppDetailsSettings() {
        runCatching {
            startActivity(
                Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS).apply {
                    data = Uri.parse("package:$packageName")
                }
            )
        }
    }

    private fun openAppNotificationSettingsInternal() {
        val intent = Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).apply {
            putExtra(Settings.EXTRA_APP_PACKAGE, packageName)
        }
        if (runCatching { startActivity(intent) }.isFailure) {
            openAppDetailsSettings()
        }
    }

    private fun buildAlarmHealthJsonString(): String {
        val report = alarmHealthEvaluator.evaluate()
        val diag = directBootStore.loadSyncDiagnostics()
        val stepsArr = JSONArray()
        for (step in report.oemGuidance.steps) {
            stepsArr.put(step)
        }
        return JSONObject().apply {
            put("isAndroid", true)
            put("notificationsGranted", report.notificationsGranted)
            put("exactAlarmsGranted", report.exactAlarmsGranted)
            put("fullScreenIntentGranted", report.fullScreenIntentGranted)
            put("batteryOptimizationIgnored", report.batteryOptimizationIgnored)
            put("allHealthy", report.allHealthy)
            put("issueCount", report.issueCount)
            put("manufacturerName", report.manufacturerName)
            put("oemBrandTitle", report.oemGuidance.brandTitle)
            put("oemSteps", stepsArr)
            put("sdkInt", Build.VERSION.SDK_INT)
            put("scheduledAlarmCount", diag.scheduledCount)
            put("nextAlarmTriggerMillis", diag.nextTriggerMillis)
            put("nextAlarmTitle", diag.nextTitle)
            put("lastSyncAtMillis", diag.lastSyncAtMillis)
            put("lastSyncError", diag.lastError)
            put("lastSyncExact", diag.exactAlarmsAtSync)
        }.toString()
    }

    private fun mapWebMethod(raw: String): PrayerCalculationMethod = when (raw.trim()) {
        "Egyptian" -> PrayerCalculationMethod.EGYPTIAN
        "UmmAlQura" -> PrayerCalculationMethod.UMM_AL_QURA
        "MuslimWorldLeague" -> PrayerCalculationMethod.MUSLIM_WORLD_LEAGUE
        "Karachi" -> PrayerCalculationMethod.KARACHI
        "NorthAmerica" -> PrayerCalculationMethod.NORTH_AMERICA
        "Kuwait" -> PrayerCalculationMethod.KUWAIT
        "Qatar" -> PrayerCalculationMethod.QATAR
        "Dubai" -> PrayerCalculationMethod.DUBAI
        "Turkey" -> PrayerCalculationMethod.TURKEY
        "Tehran" -> PrayerCalculationMethod.TEHRAN
        "MoonsightingCommittee" -> PrayerCalculationMethod.MOONSIGHTING_COMMITTEE
        "Singapore" -> PrayerCalculationMethod.SINGAPORE
        "France" -> PrayerCalculationMethod.FRANCE
        else -> PrayerCalculationMethod.AUTO
    }

    private fun mapWebMadhab(raw: String): AsrMadhab = when (raw.trim()) {
        "Hanafi" -> AsrMadhab.HANAFI
        "Shafi" -> AsrMadhab.SHAFI
        else -> AsrMadhab.AUTO
    }

    private fun JSONObject.optCleanString(key: String, fallback: String = ""): String {
        if (isNull(key)) return fallback
        val raw = optString(key, fallback).trim()
        return if (raw.equals("null", ignoreCase = true)) fallback else raw
    }

    private fun JSONObject.optFiniteDouble(key: String): Double? {
        if (isNull(key)) return null
        val value = optDouble(key, Double.NaN)
        return value.takeIf { it.isFinite() }
    }

    private fun syncPrayerStateFromWeb(rawJson: String) {
        try {
            val obj = JSONObject(rawJson)
            val notificationsEnabled = obj.optBoolean("notificationsEnabled", true)
            val method = mapWebMethod(obj.optCleanString("method", "auto"))
            val madhab = mapWebMadhab(obj.optCleanString("madhab", "auto"))
            val hijriOffsetDays = obj.optInt("hijriOffsetDays", 0).coerceIn(-3, 3)
            val adhanKey = obj.optCleanString("selectedAdhanSound", "adhan_1").ifBlank { "adhan_1" }
            val wirdCompletedDateIso = obj.optCleanString("wirdCompletedDateIso").ifBlank { null }

            val locObj = obj.optJSONObject("location")
            val lat = locObj?.optFiniteDouble("lat")
            val lng = locObj?.optFiniteDouble("long")
            val location: PrayerLocation? = if (locObj != null && lat != null && lng != null) {
                PrayerLocation(
                    latitude = lat.coerceIn(-90.0, 90.0),
                    longitude = lng.coerceIn(-180.0, 180.0),
                    displayName = locObj.optCleanString("city"),
                    countryName = locObj.optCleanString("country"),
                    isoCode = locObj.optCleanString("isoCode")
                )
            } else {
                null
            }

            var offsets = PrayerMinuteOffsets()
            val offsetsObj = obj.optJSONObject("offsets")
            if (offsetsObj != null) {
                for (type in PrayerType.entries) {
                    val value = offsetsObj.optInt(type.key, 0).coerceIn(-60, 60)
                    offsets = offsets.withOffset(type, value)
                }
            }

            val modes = mutableMapOf<PrayerType, PrayerAlertMode>()
            val preOffsets = mutableMapOf<PrayerType, Int>()
            val prayerDaysMap = mutableMapOf<PrayerType, Set<Int>>()
            for (type in PrayerType.entries) {
                modes[type] = PrayerAlertMode.OFF
                preOffsets[type] = 0
                prayerDaysMap[type] = emptySet()
            }

            val reminders = mutableListOf<CustomReminder>()
            val usedReminderIds = mutableSetOf<Int>()
            val alertsArr = obj.optJSONArray("alerts")
            if (alertsArr != null) {
                for (i in 0 until alertsArr.length()) {
                    val item = alertsArr.optJSONObject(i) ?: continue
                    val isActive = item.optBoolean("isActive", false)
                    val isPrayerBased = item.optBoolean("isPrayerBased", false)
                    val relativePrayer = item.optCleanString("relativePrayer")
                    val daysSet = mutableSetOf<Int>()
                    val daysArr = item.optJSONArray("days")
                    if (daysArr != null) {
                        for (j in 0 until daysArr.length()) {
                            val d = daysArr.optInt(j, -1)
                            if (d in 0..6) daysSet.add(d)
                        }
                    }

                    if (isPrayerBased && relativePrayer.isNotEmpty()) {
                        val type = PrayerType.fromKey(relativePrayer) ?: continue
                        val offsetMin = item.optInt("offsetMinutes", 0).coerceIn(0, 60)
                        val mode = when {
                            !isActive -> PrayerAlertMode.OFF
                            type == PrayerType.SUNRISE -> PrayerAlertMode.FULL_ADHAN // Planner emits audible PRAYER_REMINDER for Sunrise
                            offsetMin > 0 -> PrayerAlertMode.FULL_ADHAN // Planner emits both pre-Adhan reminder and actual Full Adhan
                            item.optBoolean("isAlarm", true) -> PrayerAlertMode.FULL_ADHAN
                            else -> PrayerAlertMode.SILENT_NOTIFICATION
                        }
                        modes[type] = mode
                        preOffsets[type] = offsetMin
                        prayerDaysMap[type] = daysSet
                    } else if (isActive) {
                        val rawId = item.optCleanString("id", "r_$i")
                        var numericId = ((rawId.hashCode() and 0x07FF) + 1)
                        while (numericId in usedReminderIds) {
                            numericId = (numericId % 4095) + 1
                        }
                        usedReminderIds.add(numericId)
                        val oneShotDate = item.optCleanString("oneShotDateIso").ifBlank { null }
                        val title = item.optCleanString("title", "تنبيه").ifBlank { "تنبيه" }
                        val payload = item.optCleanString("payload", title)
                        reminders.add(
                            CustomReminder(
                                id = numericId,
                                title = title,
                                hour = item.optInt("hour", 0).coerceIn(0, 23),
                                minute = item.optInt("minute", 0).coerceIn(0, 59),
                                repeatDaily = daysSet.isNotEmpty(),
                                isEnabled = true,
                                payload = payload,
                                daysOfWeek = daysSet,
                                oneShotDateIso = oneShotDate,
                                silent = item.optBoolean("silent", false)
                            )
                        )
                    }
                }
            }

            alarmScheduler.submitWebSync(
                notificationsEnabled = notificationsEnabled,
                location = location,
                method = method,
                madhab = madhab,
                highLatRule = HighLatRule.AUTO,
                offsets = offsets,
                modes = modes,
                selectedAdhanKey = adhanKey,
                hijriOffsetDays = hijriOffsetDays,
                prayerOffsetsBefore = preOffsets,
                prayerDays = prayerDaysMap,
                reminders = reminders,
                wirdCompletedDateIso = wirdCompletedDateIso
            ) { result ->
                val detail = JSONObject().apply {
                    put("ok", result.ok)
                    put("scheduledAlarmCount", result.scheduledCount)
                    put("nextAlarmTriggerMillis", result.nextTriggerMillis)
                    put("nextAlarmTitle", result.nextTitle)
                    put("error", result.error.orEmpty())
                }.toString()
                val escaped = JSONObject.quote(detail)
                mainHandler.post {
                    webView?.evaluateJavascript(
                        "window.dispatchEvent(new CustomEvent('awrad:alarm-sync-result', { detail: JSON.parse($escaped) }));",
                        null
                    )
                }
            }
        } catch (e: Exception) {
            val message = e.message ?: e.javaClass.simpleName
            Log.e(TAG, "Failed to parse prayer sync payload from web", e)
            directBootStore.saveSyncDiagnostics(
                scheduledCount = 0,
                nextTriggerMillis = 0L,
                nextTitle = "",
                lastSyncAtMillis = System.currentTimeMillis(),
                lastError = "خطأ في قراءة بيانات المنبهات: $message",
                exactAlarmsAtSync = alarmScheduler.canScheduleExact()
            )
            val detail = JSONObject().apply {
                put("ok", false)
                put("scheduledAlarmCount", 0)
                put("error", message)
            }.toString()
            val escaped = JSONObject.quote(detail)
            mainHandler.post {
                webView?.evaluateJavascript(
                    "window.dispatchEvent(new CustomEvent('awrad:alarm-sync-result', { detail: JSON.parse($escaped) }));",
                    null
                )
            }
        }
    }

    private inner class NativeAwradBridge {
        @JavascriptInterface
        fun setDarkMode(isDark: Boolean) {
            runOnUiThread { applySystemBarAppearance(isDark) }
        }

        @JavascriptInterface
        fun setChromeColor(bgHex: String, isDark: Boolean) {
            runOnUiThread { applySystemBarAppearance(isDark, bgHex) }
        }

        @JavascriptInterface
        fun getAlarmHealthJson(): String = buildAlarmHealthJsonString()

        @JavascriptInterface
        fun requestNotificationPermission() {
            runOnUiThread {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                    val granted = ContextCompat.checkSelfPermission(
                        this@MainActivity,
                        Manifest.permission.POST_NOTIFICATIONS
                    ) == PackageManager.PERMISSION_GRANTED
                    if (granted) {
                        val report = alarmHealthEvaluator.evaluate()
                        if (!report.notificationsGranted) {
                            openAppNotificationSettingsInternal()
                        } else {
                            notifyPermissionsChanged()
                        }
                    } else {
                        val permsPrefs = getSharedPreferences("awrad_perms", Context.MODE_PRIVATE)
                        val alreadyRequested = permsPrefs.getBoolean(KEY_NOTIF_PERM_REQUESTED, false)
                        val canShowRationale = ActivityCompat.shouldShowRequestPermissionRationale(
                            this@MainActivity,
                            Manifest.permission.POST_NOTIFICATIONS
                        )
                        if (alreadyRequested && !canShowRationale) {
                            openAppNotificationSettingsInternal()
                        } else {
                            permsPrefs.edit().putBoolean(KEY_NOTIF_PERM_REQUESTED, true).apply()
                            notificationPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
                        }
                    }
                } else {
                    openAppNotificationSettingsInternal()
                }
            }
        }

        @JavascriptInterface
        fun openExactAlarmSettings() {
            runOnUiThread {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                    val intent = Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM).apply {
                        data = Uri.parse("package:$packageName")
                    }
                    if (runCatching { startActivity(intent) }.isFailure) {
                        openAppDetailsSettings()
                    }
                }
            }
        }

        @JavascriptInterface
        fun openFullScreenIntentSettings() {
            runOnUiThread {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
                    val intent = Intent(Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT).apply {
                        data = Uri.parse("package:$packageName")
                    }
                    if (runCatching { startActivity(intent) }.isFailure) {
                        openAppNotificationSettingsInternal()
                    }
                } else {
                    openAppNotificationSettingsInternal()
                }
            }
        }

        @JavascriptInterface
        fun openBatteryOptimizationSettings() {
            runOnUiThread {
                val direct = Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS).apply {
                    data = Uri.parse("package:$packageName")
                }
                if (runCatching { startActivity(direct) }.isFailure) {
                    val fallback = Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS)
                    if (runCatching { startActivity(fallback) }.isFailure) {
                        openAppDetailsSettings()
                    }
                }
            }
        }

        @JavascriptInterface
        fun openAppNotificationSettings() {
            runOnUiThread { openAppNotificationSettingsInternal() }
        }

        @JavascriptInterface
        fun syncPrayerState(json: String) {
            syncPrayerStateFromWeb(json)
        }

        @JavascriptInterface
        fun scheduleTestAdhan(delaySeconds: Int) {
            val safeDelay = delaySeconds.coerceIn(5, 120)
            runOnUiThread {
                runCatching {
                    alarmScheduler.scheduleTestAdhan(safeDelay)
                }.onFailure {
                    Log.e(TAG, "Failed to schedule test Adhan", it)
                }
            }
        }

        @JavascriptInterface
        fun cancelTestAdhan() {
            runOnUiThread { alarmScheduler.cancelTestAdhan() }
        }

        @JavascriptInterface
        fun scheduleTestReminder(delaySeconds: Int) {
            val safeDelay = delaySeconds.coerceIn(3, 60)
            runOnUiThread {
                runCatching {
                    alarmScheduler.scheduleTestReminder(safeDelay)
                }.onFailure {
                    Log.e(TAG, "Failed to schedule test reminder", it)
                }
            }
        }

        @JavascriptInterface
        fun consumeInitialPayload(): String {
            val value = pendingOpenPayload.orEmpty()
            pendingOpenPayload = null
            return value
        }

        @JavascriptInterface
        fun getLocationStatusJson(): String = buildLocationStatusJsonString()

        @JavascriptInterface
        fun requestCurrentLocation() {
            runOnUiThread {
                if (hasLocationPermission()) {
                    fetchNativeCurrentLocation()
                } else {
                    pendingNativeLocationRequest = true
                    locationPermissionLauncher.launch(
                        arrayOf(
                            Manifest.permission.ACCESS_FINE_LOCATION,
                            Manifest.permission.ACCESS_COARSE_LOCATION
                        )
                    )
                }
            }
        }

        @JavascriptInterface
        fun openLocationSettings() {
            runOnUiThread { openLocationSettingsInternal() }
        }

        @JavascriptInterface
        fun openAppDetailsSettings() {
            runOnUiThread { this@MainActivity.openAppDetailsSettings() }
        }

        @JavascriptInterface
        fun hasCompassSensor(): Boolean {
            return runCatching {
                val probe = compassMonitor ?: QiblaSensorMonitor(
                    context = this@MainActivity,
                    latitude = null,
                    longitude = null,
                    onReading = {}
                )
                probe.hasCompassSensor
            }.getOrDefault(false)
        }

        @JavascriptInterface
        fun startCompass(lat: Double, lng: Double) {
            runOnUiThread { startNativeCompass(lat, lng) }
        }

        @JavascriptInterface
        fun stopCompass() {
            runOnUiThread { stopNativeCompass() }
        }

        @JavascriptInterface
        fun saveBackupFile(filename: String, jsonContent: String): Boolean {
            if (jsonContent.isBlank() || jsonContent.length > 2 * 1024 * 1024) return false
            val safeName = filename.trim()
                .replace(Regex("[^a-zA-Z0-9._-]"), "_")
                .ifBlank { "awrad-backup.json" }
            val finalName = if (safeName.endsWith(".json")) safeName else "$safeName.json"
            return runCatching {
                runOnUiThread {
                    pendingBackupJson = jsonContent
                    runCatching {
                        createBackupLauncher.launch(finalName)
                    }.onFailure {
                        pendingBackupJson = null
                        dispatchBackupSaveResult(saved = false, cancelled = false)
                    }
                }
                true
            }.getOrDefault(false)
        }

        @JavascriptInterface
        fun shareImage(filename: String, base64Png: String, title: String, text: String): Boolean {
            val bytes = decodeBase64Png(base64Png) ?: return false
            val finalName = sanitizePngFileName(filename, "awrad-card")
            return runCatching {
                val shareDir = File(cacheDir, "shared_cards").apply { mkdirs() }
                // Clean stale cached cards so cache stays small.
                shareDir.listFiles()?.let { files ->
                    val cutoff = System.currentTimeMillis() - 24L * 60L * 60L * 1000L
                    files.filter { it.lastModified() < cutoff }.forEach { runCatching { it.delete() } }
                }
                val outFile = File(shareDir, finalName)
                outFile.outputStream().use { stream ->
                    stream.write(bytes)
                    stream.flush()
                }
                val uri = FileProvider.getUriForFile(
                    this@MainActivity,
                    "${applicationContext.packageName}.fileprovider",
                    outFile
                )
                runOnUiThread {
                    runCatching {
                        val sendIntent = Intent(Intent.ACTION_SEND).apply {
                            type = "image/png"
                            putExtra(Intent.EXTRA_STREAM, uri)
                            if (text.isNotBlank()) {
                                putExtra(Intent.EXTRA_TEXT, text.take(4000))
                            }
                            clipData = ClipData.newRawUri("", uri)
                            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                        }
                        val chooserTitle = title.trim().ifBlank { getString(R.string.app_name) }
                        val chooser = Intent.createChooser(sendIntent, chooserTitle).apply {
                            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                        }
                        startActivity(chooser)
                    }.onFailure { e ->
                        Log.w(TAG, "Failed to open share chooser", e)
                    }
                }
                true
            }.getOrElse { e ->
                Log.w(TAG, "Failed to prepare shared image", e)
                false
            }
        }

        @JavascriptInterface
        fun saveImage(filename: String, base64Png: String): Boolean {
            val bytes = decodeBase64Png(base64Png) ?: return false
            val finalName = sanitizePngFileName(filename, "awrad-card")
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                val saved = runCatching { savePngToMediaStore(finalName, bytes) }.getOrDefault(false)
                dispatchImageSaveResult(saved = saved, cancelled = false)
                return saved
            }
            return runCatching {
                runOnUiThread {
                    pendingImageSaveBytes = bytes
                    runCatching {
                        createImageLauncher.launch(finalName)
                    }.onFailure {
                        pendingImageSaveBytes = null
                        dispatchImageSaveResult(saved = false, cancelled = false)
                    }
                }
                true
            }.getOrDefault(false)
        }

        @JavascriptInterface
        fun audioPlayUrl(
            url: String,
            title: String,
            artist: String,
            speed: Float,
            startMs: Long
        ): Boolean {
            val cleanUrl = url.trim()
            if (!cleanUrl.startsWith("https://", ignoreCase = true)) return false
            val safeSpeed = if (speed.isFinite()) speed.coerceIn(0.75f, 1.75f) else 1f
            val safeStart = startMs.coerceAtLeast(0L)
            val artworkUri = Uri.parse("android.resource://${applicationContext.packageName}/${R.drawable.ic_launcher_awrad}")
            runOnUiThread {
                ensureMediaController { mc ->
                    val metadata = MediaMetadata.Builder()
                        .setTitle(title.trim().ifBlank { getString(R.string.app_name) })
                        .setArtist(artist.trim().ifBlank { getString(R.string.app_name) })
                        .setArtworkUri(artworkUri)
                        .build()
                    val item = MediaItem.Builder()
                        .setUri(Uri.parse(cleanUrl))
                        .setMediaMetadata(metadata)
                        .build()
                    mc.setMediaItem(item, safeStart)
                    mc.setPlaybackSpeed(safeSpeed)
                    mc.prepare()
                    mc.play()
                }
            }
            return true
        }

        @JavascriptInterface
        fun audioPause() {
            runOnUiThread { mediaController?.pause() }
        }

        @JavascriptInterface
        fun audioResume() {
            runOnUiThread {
                val mc = mediaController ?: return@runOnUiThread
                if (mc.playbackState == Player.STATE_ENDED) {
                    mc.seekTo(0L)
                }
                mc.play()
            }
        }

        @JavascriptInterface
        fun audioSeekTo(positionMs: Long) {
            val safePos = positionMs.coerceAtLeast(0L)
            runOnUiThread {
                mediaController?.seekTo(safePos)
                dispatchNativeAudioState(ended = false, error = null)
            }
        }

        @JavascriptInterface
        fun audioSetSpeed(speed: Float) {
            val safeSpeed = if (speed.isFinite()) speed.coerceIn(0.75f, 1.75f) else 1f
            runOnUiThread { mediaController?.setPlaybackSpeed(safeSpeed) }
        }

        @JavascriptInterface
        fun audioStop() {
            runOnUiThread {
                pendingMediaAction = null
                stopAudioProgressPolling()
                mediaController?.let { mc ->
                    mc.stop()
                    mc.clearMediaItems()
                }
            }
        }
    }

    private inner class AwradWebChromeClient : WebChromeClient() {
        override fun onGeolocationPermissionsShowPrompt(
            origin: String?,
            callback: GeolocationPermissions.Callback?
        ) {
            if (callback == null) return
            val isAllowedOrigin = origin != null &&
                (origin == LOCAL_ORIGIN || origin.startsWith("$LOCAL_ORIGIN/"))
            if (!isAllowedOrigin) {
                callback.invoke(origin.orEmpty(), false, false)
                return
            }

            if (hasLocationPermission()) {
                callback.invoke(origin, true, false)
            } else {
                pendingGeoCallback?.invoke(pendingGeoOrigin.orEmpty(), false, false)
                pendingGeoOrigin = origin
                pendingGeoCallback = callback
                locationPermissionLauncher.launch(
                    arrayOf(
                        Manifest.permission.ACCESS_FINE_LOCATION,
                        Manifest.permission.ACCESS_COARSE_LOCATION
                    )
                )
            }
        }
    }

    private inner class AwradLocalWebViewClient : WebViewClient() {

        override fun onPageFinished(view: WebView?, url: String?) {
            super.onPageFinished(view, url)
            pageReady = true
            val syncThemeJs = """
                (function() {
                  if (window.__awradThemeSynced) return;
                  window.__awradThemeSynced = true;
                  function notify() {
                    if (window.AwradNative && window.AwradNative.setDarkMode) {
                      window.AwradNative.setDarkMode(document.documentElement.classList.contains('dark'));
                    }
                  }
                  notify();
                  new MutationObserver(notify).observe(document.documentElement, {
                    attributes: true,
                    attributeFilter: ['class']
                  });
                })();
            """.trimIndent()
            view?.evaluateJavascript(syncThemeJs, null)
            dispatchPendingPayloadToWeb()
        }

        override fun shouldOverrideUrlLoading(
            view: WebView?,
            request: WebResourceRequest?
        ): Boolean {
            val uri = request?.url ?: return false
            val scheme = uri.scheme?.lowercase(Locale.US).orEmpty()
            if (scheme == "https" && uri.host == LOCAL_HOST) {
                return false
            }
            if (scheme == "http" || scheme == "https" || scheme == "tel" || scheme == "mailto" || scheme == "geo") {
                runCatching {
                    startActivity(Intent(Intent.ACTION_VIEW, uri))
                }
                return true
            }
            return true
        }

        override fun shouldInterceptRequest(
            view: WebView?,
            request: WebResourceRequest?
        ): WebResourceResponse? {
            val uri = request?.url ?: return null
            if (uri.scheme != "https" || uri.host != LOCAL_HOST) {
                // Allow external HTTPS audio streams, ayah timings API, and Hadith book downloads.
                return null
            }

            val rawPath = uri.path?.removePrefix("/").orEmpty()
            val normalizedPath = if (rawPath.isEmpty()) "index.html" else rawPath
            if (normalizedPath.contains("..")) {
                return textErrorResponse(403, "Forbidden")
            }

            // Serve shared 144 MB Mushaf assets directly from assets/mushaf/ without duplicating them in webapp/.
            val assetPath = if (normalizedPath.startsWith("mushaf/")) {
                normalizedPath
            } else {
                "webapp/$normalizedPath"
            }

            return openAssetResponse(assetPath, normalizedPath)
                ?: if (!normalizedPath.contains('.')) {
                    openAssetResponse("webapp/index.html", "index.html")
                } else {
                    textErrorResponse(404, "Not Found")
                }
        }

        private val immutableHeaders = mapOf(
            "Access-Control-Allow-Origin" to "*",
            "Cache-Control" to "public, max-age=31536000, immutable"
        )
        private val defaultHeaders = mapOf(
            "Access-Control-Allow-Origin" to "*",
            "Cache-Control" to "no-cache"
        )
        private val errorHeaders = mapOf(
            "Access-Control-Allow-Origin" to "*"
        )

        private fun openAssetResponse(
            assetPath: String,
            logicalPath: String
        ): WebResourceResponse? = runCatching {
            val stream = applicationContext.assets.open(assetPath)
            val mime = mimeTypeFor(logicalPath)
            val encoding = encodingFor(logicalPath)
            val immutable = logicalPath.startsWith("assets/") ||
                logicalPath.startsWith("fonts/") ||
                logicalPath.startsWith("mushaf/") ||
                logicalPath.startsWith("alert_sounds/")
            WebResourceResponse(
                mime,
                encoding,
                200,
                "OK",
                if (immutable) immutableHeaders else defaultHeaders,
                stream
            )
        }.getOrNull()

        private fun textErrorResponse(code: Int, reason: String): WebResourceResponse =
            WebResourceResponse(
                "text/plain",
                "UTF-8",
                code,
                reason,
                errorHeaders,
                ByteArrayInputStream(ByteArray(0))
            )

        private fun mimeTypeFor(path: String): String {
            val lower = path.lowercase(Locale.US)
            return when {
                lower.endsWith(".html") -> "text/html"
                lower.endsWith(".js") || lower.endsWith(".mjs") -> "application/javascript"
                lower.endsWith(".css") -> "text/css"
                lower.endsWith(".json") -> "application/json"
                lower.endsWith(".woff2") -> "font/woff2"
                lower.endsWith(".woff") -> "font/woff"
                lower.endsWith(".ttf") -> "font/ttf"
                lower.endsWith(".svg") -> "image/svg+xml"
                lower.endsWith(".png") -> "image/png"
                lower.endsWith(".jpg") || lower.endsWith(".jpeg") -> "image/jpeg"
                lower.endsWith(".webp") -> "image/webp"
                lower.endsWith(".ico") -> "image/x-icon"
                lower.endsWith(".mp3") -> "audio/mpeg"
                lower.endsWith(".wav") -> "audio/wav"
                lower.endsWith(".webmanifest") -> "application/manifest+json"
                lower.endsWith(".wasm") -> "application/wasm"
                else -> "application/octet-stream"
            }
        }

        private fun encodingFor(path: String): String? {
            val lower = path.lowercase(Locale.US)
            return if (
                lower.endsWith(".html") ||
                lower.endsWith(".js") ||
                lower.endsWith(".mjs") ||
                lower.endsWith(".css") ||
                lower.endsWith(".json") ||
                lower.endsWith(".svg") ||
                lower.endsWith(".webmanifest") ||
                lower.endsWith(".txt")
            ) "UTF-8" else null
        }
    }
}
