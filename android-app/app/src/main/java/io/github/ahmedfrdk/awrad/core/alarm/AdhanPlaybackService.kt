package io.github.ahmedfrdk.awrad.core.alarm

import android.app.Notification
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.media.AudioAttributes
import android.media.AudioFocusRequest
import android.media.AudioManager
import android.media.MediaPlayer
import android.net.Uri
import android.os.Build
import android.os.IBinder
import android.os.PowerManager
import android.util.Log
import androidx.core.app.NotificationCompat
import io.github.ahmedfrdk.awrad.R
import io.github.ahmedfrdk.awrad.feature.prayer.FullScreenAlarmActivity

class AdhanPlaybackService : Service() {

    private var mediaPlayer: MediaPlayer? = null
    private var audioManager: AudioManager? = null
    private var focusRequest: AudioFocusRequest? = null
    private var wakeLock: PowerManager.WakeLock? = null

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_STOP_ADHAN -> {
                stopPlaybackAndSelf()
                return START_NOT_STICKY
            }
            ACTION_START_ADHAN -> {
                val title = intent.getStringExtra(EXTRA_TITLE).orEmpty().ifBlank { "الصلاة" }
                val body = intent.getStringExtra(EXTRA_BODY).orEmpty().ifBlank { "حان الآن موعد الصلاة" }
                val isTest = intent.getBooleanExtra(EXTRA_IS_TEST, false)
                val adhanKey = intent.getStringExtra(EXTRA_ADHAN_KEY).orEmpty().ifBlank {
                    DirectBootStore(this).getSelectedAdhanKey()
                }

                NotificationChannels.ensureAll(this)
                val notification = buildAlarmNotification(title, body, isTest)
                val startedForeground = runCatching {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                        startForeground(
                            NOTIFICATION_ID,
                            notification,
                            ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK
                        )
                    } else {
                        startForeground(NOTIFICATION_ID, notification)
                    }
                }.onFailure { e ->
                    Log.e(TAG, "startForeground failed; posting alarm notification directly", e)
                    val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
                    nm.notify(NOTIFICATION_ID, notification)
                }.isSuccess
                if (!startedForeground) {
                    stopSelf()
                    return START_NOT_STICKY
                }

                if (isInPhoneCall()) {
                    // Respect active phone call: show alarm notification without blasting audio
                    Log.i(TAG, "Active call detected; suppressing Adhan audio.")
                } else {
                    acquirePlaybackWakeLock()
                    requestAlarmAudioFocus()
                    startAdhanAudio(adhanKey)
                }
            }
        }
        return START_NOT_STICKY
    }

    private fun isInPhoneCall(): Boolean {
        val am = getSystemService(Context.AUDIO_SERVICE) as AudioManager
        return am.mode == AudioManager.MODE_IN_CALL ||
            am.mode == AudioManager.MODE_IN_COMMUNICATION ||
            am.mode == AudioManager.MODE_RINGTONE
    }

    private fun acquirePlaybackWakeLock() {
        releaseWakeLock()
        val pm = getSystemService(Context.POWER_SERVICE) as PowerManager
        wakeLock = pm.newWakeLock(
            PowerManager.PARTIAL_WAKE_LOCK,
            "awrad:adhan_playback"
        ).apply {
            setReferenceCounted(false)
            acquire(MAX_PLAYBACK_WAKELOCK_MS)
        }
    }

    private fun releaseWakeLock() {
        try {
            wakeLock?.let {
                if (it.isHeld) it.release()
            }
        } catch (_: Exception) {
        } finally {
            wakeLock = null
        }
    }

    private fun requestAlarmAudioFocus() {
        val am = getSystemService(Context.AUDIO_SERVICE) as AudioManager
        audioManager = am
        abandonAlarmAudioFocus()

        val attrs = AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_ALARM)
            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
            .build()

        val req = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_EXCLUSIVE)
            .setAudioAttributes(attrs)
            .setAcceptsDelayedFocusGain(false)
            .setOnAudioFocusChangeListener { change ->
                // Only stop on permanent audio focus loss (e.g. phone call or another media session);
                // brief notification chimes must not silence an active Adhan.
                if (change == AudioManager.AUDIOFOCUS_LOSS) {
                    stopPlaybackAndSelf()
                }
            }
            .build()

        focusRequest = req
        am.requestAudioFocus(req)
    }

    private fun abandonAlarmAudioFocus() {
        val req = focusRequest ?: return
        try {
            audioManager?.abandonAudioFocusRequest(req)
        } catch (_: Exception) {
        } finally {
            focusRequest = null
        }
    }

    private fun startAdhanAudio(adhanKey: String) {
        releasePlayer()
        try {
            val attrs = AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_ALARM)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                .build()

            val player = MediaPlayer().apply {
                setAudioAttributes(attrs)
                setDataSourceForKey(this, adhanKey)
                isLooping = false
                setOnPreparedListener { mp ->
                    try {
                        mp.start()
                    } catch (e: Exception) {
                        Log.e(TAG, "Failed to start prepared Adhan player", e)
                        stopPlaybackAndSelf()
                    }
                }
                setOnCompletionListener {
                    stopPlaybackAndSelf()
                }
                setOnErrorListener { _, _, _ ->
                    stopPlaybackAndSelf()
                    true
                }
                prepareAsync()
            }
            mediaPlayer = player
        } catch (e: Exception) {
            Log.e(TAG, "Failed to prepare Adhan audio", e)
            stopPlaybackAndSelf()
        }
    }

    private fun setDataSourceForKey(player: MediaPlayer, adhanKey: String) {
        val safeKey = adhanKey.trim()
        if (VALID_ADHAN_KEY.matches(safeKey)) {
            val assetPath = "webapp/alert_sounds/$safeKey.mp3"
            try {
                assets.openFd(assetPath).use { afd ->
                    player.setDataSource(afd.fileDescriptor, afd.startOffset, afd.length)
                    return
                }
            } catch (e: Exception) {
                Log.w(TAG, "Asset $assetPath unavailable, falling back to default raw resource", e)
            }
        }
        val uri = Uri.parse("android.resource://$packageName/${R.raw.adhan_default}")
        player.setDataSource(this@AdhanPlaybackService, uri)
    }

    private fun buildAlarmNotification(
        title: String,
        body: String,
        isTest: Boolean
    ): Notification {
        val fullScreenIntent = Intent(this, FullScreenAlarmActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            putExtra(FullScreenAlarmActivity.EXTRA_PRAYER_NAME, title)
            putExtra(FullScreenAlarmActivity.EXTRA_IS_TEST, isTest)
        }
        val fullScreenPi = PendingIntent.getActivity(
            this,
            NOTIFICATION_ID,
            fullScreenIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val stopIntent = Intent(this, AdhanPlaybackService::class.java).apply {
            action = ACTION_STOP_ADHAN
        }
        val stopPi = PendingIntent.getService(
            this,
            NOTIFICATION_ID + 1,
            stopIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        val canFullScreen = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            nm.canUseFullScreenIntent()
        } else {
            true
        }

        // Uses ADHAN_ALARM channel so vibration, alarm usage, and DND bypass apply properly.
        return NotificationCompat.Builder(this, NotificationChannels.ADHAN_ALARM)
            .setSmallIcon(R.drawable.ic_notification_mosque)
            .setContentTitle(if (isTest) title else "أذان $title")
            .setContentText(body)
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setOngoing(true)
            .setAutoCancel(false)
            .setContentIntent(fullScreenPi)
            .apply {
                if (canFullScreen) {
                    setFullScreenIntent(fullScreenPi, true)
                }
            }
            .addAction(0, "إيقاف", stopPi)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .build()
    }

    private fun releasePlayer() {
        try {
            mediaPlayer?.let {
                if (it.isPlaying) it.stop()
                it.reset()
                it.release()
            }
        } catch (_: Exception) {
        } finally {
            mediaPlayer = null
        }
    }

    private fun stopPlaybackAndSelf() {
        releasePlayer()
        abandonAlarmAudioFocus()
        releaseWakeLock()
        stopForeground(STOP_FOREGROUND_REMOVE)
        stopSelf()
    }

    override fun onDestroy() {
        releasePlayer()
        abandonAlarmAudioFocus()
        releaseWakeLock()
        super.onDestroy()
    }

    companion object {
        private const val TAG = "AdhanPlaybackService"
        private const val NOTIFICATION_ID = 4100
        private const val MAX_PLAYBACK_WAKELOCK_MS = 5 * 60 * 1000L
        private val VALID_ADHAN_KEY = Regex("^adhan_[1-5]$")
        const val ACTION_START_ADHAN = "io.github.ahmedfrdk.awrad.ACTION_START_ADHAN"
        const val ACTION_STOP_ADHAN = "io.github.ahmedfrdk.awrad.ACTION_STOP_ADHAN"
        const val EXTRA_TITLE = "extra_title"
        const val EXTRA_BODY = "extra_body"
        const val EXTRA_IS_TEST = "extra_is_test"
        const val EXTRA_ADHAN_KEY = "extra_adhan_key"
    }
}
