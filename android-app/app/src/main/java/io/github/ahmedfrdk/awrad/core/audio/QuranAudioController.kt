package io.github.ahmedfrdk.awrad.core.audio

import android.content.ComponentName
import android.content.Context
import android.net.Uri
import androidx.core.content.ContextCompat
import androidx.media3.common.C
import androidx.media3.common.MediaItem
import androidx.media3.common.MediaMetadata
import androidx.media3.common.PlaybackException
import androidx.media3.common.Player
import androidx.media3.session.MediaController
import androidx.media3.session.SessionToken
import dagger.hilt.android.qualifiers.ApplicationContext
import io.github.ahmedfrdk.awrad.core.data.prefs.UserPreferencesDataStore
import io.github.ahmedfrdk.awrad.domain.audio.AudioOfflineSource
import io.github.ahmedfrdk.awrad.domain.audio.AudioPlaybackState
import io.github.ahmedfrdk.awrad.domain.audio.AudioRepeatMode
import io.github.ahmedfrdk.awrad.domain.audio.AudioUrlBuilder
import io.github.ahmedfrdk.awrad.domain.audio.AyahTimingHelper
import io.github.ahmedfrdk.awrad.domain.audio.ReciterCatalog
import io.github.ahmedfrdk.awrad.domain.audio.ReciterInfo
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class QuranAudioController @Inject constructor(
    @ApplicationContext private val context: Context,
    private val downloadManager: QuranAudioDownloadManager,
    private val prefsDataStore: UserPreferencesDataStore
) {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate)
    private var controller: MediaController? = null
    private var pendingAction: ((MediaController) -> Unit)? = null
    private var progressJob: Job? = null
    private var sleepTimerJob: Job? = null

    private var playlist: List<Pair<Int, String>> = emptyList()
    private var playlistIndex: Int = -1
    private var surahNameResolver: (Int) -> String = { "سورة $it" }
    private var surahVerseCountResolver: (Int) -> Int = { 7 }

    /** Monotonic counter guarding async MediaController callbacks from stale track requests. */
    private var requestSeq: Long = 0L

    private val _state = MutableStateFlow(AudioPlaybackState())
    val state: StateFlow<AudioPlaybackState> = _state.asStateFlow()

    init {
        scope.launch {
            val prefs = prefsDataStore.current()
            val savedReciter = ReciterCatalog.findReciter(prefs.lastReciterId)
            _state.update {
                it.copy(
                    reciter = savedReciter,
                    playbackSpeed = prefs.audioPlaybackSpeed
                )
            }
        }
        scope.launch {
            downloadManager.deletedEvents.collect { (reciterId, surahNumber) ->
                handleSurahDeleted(reciterId, surahNumber)
            }
        }
    }

    fun setSurahNameResolver(resolver: (Int) -> String) {
        surahNameResolver = resolver
    }

    fun setSurahVerseCountResolver(resolver: (Int) -> Int) {
        surahVerseCountResolver = resolver
    }

    private fun ensureConnected(seq: Long, onReady: (MediaController) -> Unit) {
        val existing = controller
        if (existing != null) {
            if (seq == requestSeq) onReady(existing)
            return
        }
        pendingAction = { mc ->
            if (seq == requestSeq) onReady(mc)
        }
        val token = SessionToken(context, ComponentName(context, QuranAudioService::class.java))
        val future = MediaController.Builder(context, token).buildAsync()
        future.addListener(
            {
                runCatching { future.get() }.onSuccess { mc ->
                    controller = mc
                    mc.addListener(playerListener)
                    mc.setPlaybackSpeed(_state.value.playbackSpeed)
                    _state.update { it.copy(isConnected = true) }
                    pendingAction?.invoke(mc)
                    pendingAction = null
                }.onFailure { err ->
                    if (seq == requestSeq) {
                        _state.update {
                            it.copy(
                                isBuffering = false,
                                errorMessage = err.localizedMessage ?: "تعذر تشغيل خدمة الصوت"
                            )
                        }
                    }
                    pendingAction = null
                }
            },
            ContextCompat.getMainExecutor(context)
        )
    }

    private val playerListener = object : Player.Listener {
        override fun onIsPlayingChanged(isPlaying: Boolean) {
            _state.update { it.copy(isPlaying = isPlaying) }
            if (isPlaying) startProgressPolling() else stopProgressPolling()
        }

        override fun onPlaybackStateChanged(playbackState: Int) {
            when (playbackState) {
                Player.STATE_BUFFERING -> _state.update { it.copy(isBuffering = true) }
                Player.STATE_READY -> {
                    val dur = controller?.duration?.takeIf { it != C.TIME_UNSET && it > 0L }
                        ?: _state.value.durationMs
                    _state.update { it.copy(isBuffering = false, durationMs = dur, errorMessage = null) }
                }
                Player.STATE_ENDED -> handleTrackEnded()
                Player.STATE_IDLE -> _state.update { it.copy(isBuffering = false) }
            }
        }

        override fun onPlayerError(error: PlaybackException) {
            stopProgressPolling()
            _state.update {
                it.copy(
                    isPlaying = false,
                    isBuffering = false,
                    errorMessage = "تعذر تشغيل التلاوة. تحقق من الاتصال بالإنترنت أو حمّل السورة للاستماع دون اتصال."
                )
            }
        }
    }

    private fun handleTrackEnded() {
        val snap = _state.value
        if (snap.isAyahMode) {
            if (snap.ayahRepeatCurrent < snap.ayahRepeatTarget) {
                _state.update { it.copy(ayahRepeatCurrent = it.ayahRepeatCurrent + 1, positionMs = 0L) }
                controller?.seekTo(0L)
                controller?.play()
            } else {
                _state.update {
                    it.copy(
                        isPlaying = false,
                        positionMs = 0L,
                        ayahRepeatCurrent = 1
                    )
                }
            }
            return
        }

        when (snap.repeatMode) {
            AudioRepeatMode.REPEAT_ONE -> {
                controller?.seekTo(0L)
                controller?.play()
            }
            AudioRepeatMode.REPEAT_ALL -> playNext()
            AudioRepeatMode.OFF -> {
                if (playlist.isNotEmpty() && playlistIndex in 0 until playlist.lastIndex) {
                    playNext()
                } else {
                    _state.update { it.copy(isPlaying = false, positionMs = 0L) }
                }
            }
        }
    }

    /**
     * Switches active reciter immediately. If audio is actively playing/buffering, reloads
     * the current surah or ayah with the new reciter so UI label always matches the voice.
     * If paused/stopped, marks `needsReload = true` so the next play press loads the new reciter.
     */
    fun selectReciter(reciter: ReciterInfo) {
        val snap = _state.value
        val changed = snap.reciter.id != reciter.id
        _state.update {
            it.copy(
                reciter = reciter,
                needsReload = if (changed && snap.isVisible && snap.surahNumber != null) true else it.needsReload
            )
        }
        scope.launch { prefsDataStore.setLastReciterId(reciter.id) }

        if (changed && snap.isVisible && snap.surahNumber != null && (snap.isPlaying || snap.isBuffering)) {
            if (snap.isAyahMode && snap.ayahNumber != null) {
                playAyah(
                    surahNumber = snap.surahNumber,
                    ayahNumber = snap.ayahNumber,
                    surahName = snap.surahName,
                    repeatCount = snap.ayahRepeatTarget
                )
            } else {
                playSurah(
                    reciter = reciter,
                    surahNumber = snap.surahNumber,
                    surahName = snap.surahName,
                    playlistSurahs = playlist
                )
            }
        }
    }

    fun playSurah(
        reciter: ReciterInfo,
        surahNumber: Int,
        surahName: String,
        playlistSurahs: List<Pair<Int, String>> = emptyList()
    ) {
        val safeSurah = surahNumber.coerceIn(1, 114)
        val seq = ++requestSeq
        playlist = playlistSurahs
        playlistIndex = if (playlistSurahs.isNotEmpty()) {
            playlistSurahs.indexOfFirst { it.first == safeSurah }.coerceAtLeast(0)
        } else {
            -1
        }

        val reciterChanged = _state.value.reciter.id != reciter.id
        if (reciterChanged) {
            scope.launch { prefsDataStore.setLastReciterId(reciter.id) }
        }

        val localFile = downloadManager.getLocalFile(reciter.id, safeSurah)
        val uri = if (localFile != null) {
            Uri.fromFile(localFile)
        } else {
            Uri.parse(AudioUrlBuilder.surahUrl(reciter, safeSurah))
        }
        val offlineSource = if (localFile != null) AudioOfflineSource.SURAH_FULL else AudioOfflineSource.NONE

        _state.update {
            it.copy(
                isVisible = true,
                isAyahMode = false,
                isBuffering = true,
                reciter = reciter,
                loadedReciterId = reciter.id,
                needsReload = false,
                surahNumber = safeSurah,
                surahName = surahName,
                ayahNumber = null,
                ayahRepeatTarget = 1,
                ayahRepeatCurrent = 1,
                positionMs = 0L,
                durationMs = 0L,
                isPlayingOfflineFile = localFile != null,
                offlineSource = offlineSource,
                errorMessage = null
            )
        }

        ensureConnected(seq) { mc ->
            val metadata = MediaMetadata.Builder()
                .setTitle(surahName)
                .setArtist(reciter.arabicName)
                .build()
            val item = MediaItem.Builder()
                .setUri(uri)
                .setMediaId("surah_${reciter.id}_$safeSurah")
                .setMediaMetadata(metadata)
                .build()
            mc.setMediaItem(item)
            mc.setPlaybackSpeed(_state.value.playbackSpeed)
            mc.prepare()
            mc.play()
        }
    }

    /**
     * Offline-first ayah playback:
     * 1) Local full-surah MP3 clipped with verified QDC millisecond timestamps (Media3 ClippingConfiguration)
     * 2) Local cached EveryAyah ayah MP3 clip
     * 3) Live EveryAyah stream
     */
    fun playAyah(
        surahNumber: Int,
        ayahNumber: Int,
        surahName: String,
        repeatCount: Int = 1
    ) {
        val safeSurah = surahNumber.coerceIn(1, 114)
        val safeAyah = ayahNumber.coerceAtLeast(1)
        val safeRepeat = repeatCount.coerceIn(1, 5)
        val seq = ++requestSeq
        val currentReciter = _state.value.reciter

        val localSurahFile = downloadManager.getLocalFile(currentReciter.id, safeSurah)
        val localTimings = if (localSurahFile != null) {
            downloadManager.getAyahTimings(currentReciter.id, safeSurah)
        } else {
            null
        }
        val slice = AyahTimingHelper.findAyahSlice(localTimings, safeAyah)
        val localAyahClip = if (slice == null) {
            downloadManager.getLocalAyahFile(currentReciter.id, safeSurah, safeAyah)
        } else {
            null
        }

        val offlineSource: AudioOfflineSource
        val initialDurationMs: Long
        val mediaItemBuilder = MediaItem.Builder()
            .setMediaMetadata(
                MediaMetadata.Builder()
                    .setTitle("$surahName • آية $safeAyah")
                    .setArtist(currentReciter.arabicName)
                    .build()
            )

        when {
            localSurahFile != null && slice != null -> {
                offlineSource = AudioOfflineSource.SURAH_SLICE
                initialDurationMs = (slice.toMs - slice.fromMs).coerceAtLeast(0L)
                mediaItemBuilder
                    .setUri(Uri.fromFile(localSurahFile))
                    .setMediaId("ayah_slice_${currentReciter.id}_${safeSurah}_$safeAyah")
                    .setClippingConfiguration(
                        MediaItem.ClippingConfiguration.Builder()
                            .setStartPositionMs(slice.fromMs.coerceAtLeast(0L))
                            .setEndPositionMs(slice.toMs.coerceAtLeast(slice.fromMs + 100L))
                            .build()
                    )
            }
            localAyahClip != null -> {
                offlineSource = AudioOfflineSource.AYAH_CLIP
                initialDurationMs = 0L
                mediaItemBuilder
                    .setUri(Uri.fromFile(localAyahClip))
                    .setMediaId("ayah_clip_${currentReciter.id}_${safeSurah}_$safeAyah")
            }
            else -> {
                offlineSource = AudioOfflineSource.NONE
                initialDurationMs = 0L
                val url = AudioUrlBuilder.ayahUrl(currentReciter.id, safeSurah, safeAyah)
                mediaItemBuilder
                    .setUri(Uri.parse(url))
                    .setMediaId("ayah_stream_${currentReciter.id}_${safeSurah}_$safeAyah")
            }
        }

        _state.update {
            it.copy(
                isVisible = true,
                isAyahMode = true,
                isBuffering = true,
                loadedReciterId = currentReciter.id,
                needsReload = false,
                surahNumber = safeSurah,
                surahName = surahName,
                ayahNumber = safeAyah,
                ayahRepeatTarget = safeRepeat,
                ayahRepeatCurrent = 1,
                positionMs = 0L,
                durationMs = initialDurationMs,
                isPlayingOfflineFile = offlineSource != AudioOfflineSource.NONE,
                offlineSource = offlineSource,
                errorMessage = null
            )
        }

        val item = mediaItemBuilder.build()
        ensureConnected(seq) { mc ->
            mc.setMediaItem(item)
            mc.setPlaybackSpeed(_state.value.playbackSpeed)
            mc.prepare()
            mc.play()
        }
    }

    fun retryCurrent() {
        val snap = _state.value
        val sNum = snap.surahNumber ?: return
        if (snap.isAyahMode && snap.ayahNumber != null) {
            playAyah(
                surahNumber = sNum,
                ayahNumber = snap.ayahNumber,
                surahName = snap.surahName,
                repeatCount = snap.ayahRepeatTarget
            )
        } else {
            playSurah(
                reciter = snap.reciter,
                surahNumber = sNum,
                surahName = snap.surahName,
                playlistSurahs = playlist
            )
        }
    }

    fun togglePlayPause() {
        val snap = _state.value
        val mc = controller
        if (snap.errorMessage != null || snap.needsReload || (snap.loadedReciterId != null && snap.loadedReciterId != snap.reciter.id)) {
            retryCurrent()
            return
        }
        if (mc == null) {
            if (snap.surahNumber != null) retryCurrent()
            return
        }
        if (mc.isPlaying) {
            mc.pause()
        } else {
            if (mc.playbackState == Player.STATE_ENDED) {
                if (snap.isAyahMode) {
                    _state.update { it.copy(ayahRepeatCurrent = 1, positionMs = 0L) }
                }
                mc.seekTo(0L)
            }
            mc.play()
        }
    }

    fun seekTo(positionMs: Long) {
        val snap = _state.value
        val clamped = AudioUrlBuilder.clampSeekMs(
            requestedMs = positionMs,
            durationMs = snap.durationMs,
            isSlice = snap.offlineSource == AudioOfflineSource.SURAH_SLICE
        )
        controller?.seekTo(clamped)
        _state.update { it.copy(positionMs = clamped) }
    }

    fun playNext() {
        val snap = _state.value
        if (snap.isAyahMode && snap.surahNumber != null && snap.ayahNumber != null) {
            val next = AudioUrlBuilder.nextAyahTarget(
                surah = snap.surahNumber,
                ayah = snap.ayahNumber,
                currentSurahVerseCount = surahVerseCountResolver(snap.surahNumber)
            )
            playAyah(
                surahNumber = next.surah,
                ayahNumber = next.ayah,
                surahName = surahNameResolver(next.surah),
                repeatCount = snap.ayahRepeatTarget
            )
            return
        }
        if (playlist.isNotEmpty()) {
            playlistIndex = (playlistIndex + 1) % playlist.size
            val (nextId, nextName) = playlist[playlistIndex]
            playSurah(snap.reciter, nextId, nextName, playlist)
            return
        }
        val current = snap.surahNumber ?: return
        val nextId = AudioUrlBuilder.nextSurahId(current)
        playSurah(snap.reciter, nextId, surahNameResolver(nextId))
    }

    fun playPrevious() {
        val snap = _state.value
        if (snap.isAyahMode && snap.surahNumber != null && snap.ayahNumber != null) {
            val prevSurah = AudioUrlBuilder.previousSurahId(snap.surahNumber)
            val prev = AudioUrlBuilder.previousAyahTarget(
                surah = snap.surahNumber,
                ayah = snap.ayahNumber,
                previousSurahVerseCount = surahVerseCountResolver(prevSurah)
            )
            playAyah(
                surahNumber = prev.surah,
                ayahNumber = prev.ayah,
                surahName = surahNameResolver(prev.surah),
                repeatCount = snap.ayahRepeatTarget
            )
            return
        }
        if (playlist.isNotEmpty()) {
            playlistIndex = (playlistIndex - 1 + playlist.size) % playlist.size
            val (prevId, prevName) = playlist[playlistIndex]
            playSurah(snap.reciter, prevId, prevName, playlist)
            return
        }
        val current = snap.surahNumber ?: return
        val prevId = AudioUrlBuilder.previousSurahId(current)
        playSurah(snap.reciter, prevId, surahNameResolver(prevId))
    }

    fun setPlaybackSpeed(speed: Float) {
        val clamped = speed.coerceIn(0.75f, 1.5f)
        controller?.setPlaybackSpeed(clamped)
        _state.update { it.copy(playbackSpeed = clamped) }
        scope.launch { prefsDataStore.setAudioPlaybackSpeed(clamped) }
    }

    fun cycleRepeatMode() {
        val next = when (_state.value.repeatMode) {
            AudioRepeatMode.OFF -> AudioRepeatMode.REPEAT_ONE
            AudioRepeatMode.REPEAT_ONE -> AudioRepeatMode.REPEAT_ALL
            AudioRepeatMode.REPEAT_ALL -> AudioRepeatMode.OFF
        }
        _state.update { it.copy(repeatMode = next) }
    }

    fun setSleepTimerMinutes(minutes: Int) {
        sleepTimerJob?.cancel()
        if (minutes <= 0) {
            _state.update { it.copy(sleepTimerRemainingSec = 0) }
            return
        }
        val totalSeconds = minutes * 60
        _state.update { it.copy(sleepTimerRemainingSec = totalSeconds) }
        sleepTimerJob = scope.launch {
            var remaining = totalSeconds
            while (remaining > 0) {
                delay(1_000L)
                remaining -= 1
                _state.update { it.copy(sleepTimerRemainingSec = remaining) }
            }
            controller?.pause()
            _state.update { it.copy(sleepTimerRemainingSec = 0) }
        }
    }

    /** Stops playback & cleans playlist if the user deleted the currently playing offline surah. */
    private fun handleSurahDeleted(reciterId: String, surahNumber: Int) {
        val snap = _state.value
        if (playlist.isNotEmpty() && snap.loadedReciterId == reciterId) {
            playlist = playlist.filterNot { it.first == surahNumber }
            if (playlist.isEmpty()) {
                playlistIndex = -1
            } else {
                playlistIndex = playlist.indexOfFirst { it.first == snap.surahNumber }.coerceAtLeast(0)
            }
        }
        val isActiveOfflineSurah = snap.isPlayingOfflineFile &&
            snap.loadedReciterId == reciterId &&
            snap.surahNumber == surahNumber &&
            snap.offlineSource != AudioOfflineSource.AYAH_CLIP
        if (isActiveOfflineSurah) {
            stopAndHide()
        }
    }

    fun stopAndHide() {
        requestSeq += 1
        sleepTimerJob?.cancel()
        stopProgressPolling()
        controller?.stop()
        controller?.clearMediaItems()
        _state.update {
            it.copy(
                isVisible = false,
                isPlaying = false,
                isBuffering = false,
                needsReload = false,
                positionMs = 0L,
                durationMs = 0L,
                sleepTimerRemainingSec = 0,
                isPlayingOfflineFile = false,
                offlineSource = AudioOfflineSource.NONE,
                errorMessage = null
            )
        }
    }

    fun clearError() {
        _state.update { it.copy(errorMessage = null) }
    }

    private fun startProgressPolling() {
        if (progressJob?.isActive == true) return
        progressJob = scope.launch {
            while (true) {
                val mc = controller
                if (mc != null && mc.isPlaying) {
                    val pos = mc.currentPosition.coerceAtLeast(0L)
                    val dur = mc.duration.takeIf { it != C.TIME_UNSET && it > 0L } ?: _state.value.durationMs
                    _state.update { it.copy(positionMs = pos, durationMs = dur) }
                }
                delay(350L)
            }
        }
    }

    private fun stopProgressPolling() {
        progressJob?.cancel()
        progressJob = null
    }
}
