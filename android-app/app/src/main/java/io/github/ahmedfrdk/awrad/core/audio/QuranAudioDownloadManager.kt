package io.github.ahmedfrdk.awrad.core.audio

import android.content.Context
import dagger.hilt.android.qualifiers.ApplicationContext
import io.github.ahmedfrdk.awrad.domain.audio.AudioUrlBuilder
import io.github.ahmedfrdk.awrad.domain.audio.AyahTimingEntry
import io.github.ahmedfrdk.awrad.domain.audio.AyahTimingHelper
import io.github.ahmedfrdk.awrad.domain.audio.ReciterInfo
import io.github.ahmedfrdk.awrad.domain.audio.SurahOfflineAyahStatus
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asSharedFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.ConcurrentHashMap
import javax.inject.Inject
import javax.inject.Singleton

data class DownloadsSnapshot(
    val downloadedKeys: Set<String> = emptySet(),
    val timedKeys: Set<String> = emptySet(),
    val cachedAyahCounts: Map<String, Int> = emptyMap(),
    val activeProgress: Map<String, Float> = emptyMap(),
    val activeClipProgress: Map<String, Float> = emptyMap(),
    val totalBytes: Long = 0L,
    val lastError: String? = null
) {
    fun isDownloaded(reciterId: String, surahNumber: Int): Boolean =
        AudioUrlBuilder.downloadKey(reciterId, surahNumber) in downloadedKeys

    fun hasTimings(reciterId: String, surahNumber: Int): Boolean =
        AudioUrlBuilder.downloadKey(reciterId, surahNumber) in timedKeys

    fun cachedAyahCountFor(reciterId: String, surahNumber: Int): Int =
        cachedAyahCounts[AudioUrlBuilder.downloadKey(reciterId, surahNumber)] ?: 0

    fun offlineAyahStatusFor(reciterId: String, surahNumber: Int, totalVerses: Int): SurahOfflineAyahStatus =
        AudioUrlBuilder.offlineAyahStatus(
            hasTimings = hasTimings(reciterId, surahNumber),
            cachedAyahCount = cachedAyahCountFor(reciterId, surahNumber),
            totalVerseCount = totalVerses
        )

    fun progressFor(reciterId: String, surahNumber: Int): Float? =
        activeProgress[AudioUrlBuilder.downloadKey(reciterId, surahNumber)]

    fun clipProgressFor(reciterId: String, surahNumber: Int): Float? =
        activeClipProgress[AudioUrlBuilder.downloadKey(reciterId, surahNumber)]

    fun downloadedSurahsFor(reciterId: String): List<Int> {
        val prefix = "${AudioUrlBuilder.safeReciterId(reciterId)}_"
        return downloadedKeys
            .filter { it.startsWith(prefix) }
            .mapNotNull { it.removePrefix(prefix).toIntOrNull() }
            .sorted()
    }
}

@Singleton
class QuranAudioDownloadManager @Inject constructor(
    @ApplicationContext private val context: Context
) {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private val activeJobs = ConcurrentHashMap<String, Job>()
    private val activeClipJobs = ConcurrentHashMap<String, Job>()

    private val audioDir: File
        get() = File(context.filesDir, "quran_audio").apply { if (!exists()) mkdirs() }

    private val ayahsRootDir: File
        get() = File(audioDir, "ayahs").apply { if (!exists()) mkdirs() }

    private val _snapshot = MutableStateFlow(DownloadsSnapshot())
    val snapshot: StateFlow<DownloadsSnapshot> = _snapshot.asStateFlow()

    private val _deletedEvents = MutableSharedFlow<Pair<String, Int>>(extraBufferCapacity = 16)
    val deletedEvents: SharedFlow<Pair<String, Int>> = _deletedEvents.asSharedFlow()

    init {
        scope.launch { refreshIndex() }
    }

    private fun ayahDir(reciterId: String, surahNumber: Int): File {
        val safeReciter = AudioUrlBuilder.safeReciterId(reciterId)
        val safeSurah = surahNumber.coerceIn(1, 114).toString().padStart(3, '0')
        return File(File(ayahsRootDir, safeReciter), safeSurah)
    }

    fun getLocalFile(reciterId: String, surahNumber: Int): File? {
        val file = File(audioDir, AudioUrlBuilder.downloadFileName(reciterId, surahNumber))
        return if (file.exists() && file.length() > 1024L) file else null
    }

    fun getLocalAyahFile(reciterId: String, surahNumber: Int, ayahNumber: Int): File? {
        val file = File(ayahDir(reciterId, surahNumber), AudioUrlBuilder.ayahClipFileName(ayahNumber))
        return if (file.exists() && file.length() > 512L) file else null
    }

    fun getAyahTimings(reciterId: String, surahNumber: Int): List<AyahTimingEntry>? {
        val file = File(audioDir, AudioUrlBuilder.timingsFileName(reciterId, surahNumber))
        if (!file.exists() || file.length() == 0L) return null
        return runCatching {
            val entries = AyahTimingHelper.decodeTimingsJson(file.readText(Charsets.UTF_8))
            entries.takeIf { it.isNotEmpty() }
        }.getOrNull()
    }

    suspend fun refreshIndex() = withContext(Dispatchers.IO) {
        val topFiles = audioDir.listFiles().orEmpty()
        val mp3Files = topFiles.filter {
            it.isFile && it.name.startsWith("quran_") && it.name.endsWith(".mp3") && it.length() > 1024L
        }
        val keys = mp3Files.map { it.name.removePrefix("quran_").removeSuffix(".mp3") }.toSet()

        val timingFiles = topFiles.filter {
            it.isFile && it.name.startsWith("timings_") && it.name.endsWith(".json") && it.length() > 2L
        }
        val timed = timingFiles.map { it.name.removePrefix("timings_").removeSuffix(".json") }.toSet()

        val clipCounts = HashMap<String, Int>()
        var clipBytes = 0L
        if (ayahsRootDir.exists()) {
            ayahsRootDir.listFiles().orEmpty().filter { it.isDirectory }.forEach { recDir ->
                recDir.listFiles().orEmpty().filter { it.isDirectory }.forEach { surDir ->
                    val clips = surDir.listFiles().orEmpty().filter {
                        it.isFile && it.name.endsWith(".mp3") && it.length() > 512L
                    }
                    if (clips.isNotEmpty()) {
                        clipCounts["${recDir.name}_${surDir.name}"] = clips.size
                        clipBytes += clips.sumOf { it.length() }
                    }
                }
            }
        }

        val total = mp3Files.sumOf { it.length() } + timingFiles.sumOf { it.length() } + clipBytes
        _snapshot.update {
            it.copy(
                downloadedKeys = keys,
                timedKeys = timed,
                cachedAyahCounts = clipCounts,
                totalBytes = total
            )
        }
    }

    fun downloadSurah(reciter: ReciterInfo, surahNumber: Int) {
        val safeSurah = surahNumber.coerceIn(1, 114)
        val key = AudioUrlBuilder.downloadKey(reciter.id, safeSurah)
        if (activeJobs.containsKey(key)) return

        val job = scope.launch {
            val target = File(audioDir, AudioUrlBuilder.downloadFileName(reciter.id, safeSurah))
            val timingsTarget = File(audioDir, AudioUrlBuilder.timingsFileName(reciter.id, safeSurah))
            val part = File(audioDir, "${target.name}.part")
            try {
                _snapshot.update { it.copy(activeProgress = it.activeProgress + (key to 0f), lastError = null) }

                // For QDC-backed reciters, prefer Quran.com v4 chapter recitations so the saved MP3
                // matches the exact millisecond ayah timestamps. If QDC fails (not cancelled), fall
                // back cleanly to mp3quran.net so full-surah offline playback still works.
                var downloadUrl = AudioUrlBuilder.surahUrl(reciter, safeSurah)
                var fetchedTimings: List<AyahTimingEntry>? = null

                if (reciter.qdcId != null) {
                    val qdcResp = try {
                        fetchQdcChapterMetadata(reciter.qdcId, safeSurah)
                    } catch (ce: CancellationException) {
                        throw ce
                    } catch (_: Throwable) {
                        null
                    }
                    if (qdcResp != null && qdcResp.audioUrl.startsWith("http")) {
                        downloadUrl = qdcResp.audioUrl
                        fetchedTimings = qdcResp.timings.takeIf { it.isNotEmpty() }
                    }
                }

                if (!isActive) throw CancellationException()

                try {
                    downloadBinaryWithProgress(
                        urlString = downloadUrl,
                        partFile = part,
                        minValidBytes = 1024L,
                        onProgress = { ratio ->
                            _snapshot.update { it.copy(activeProgress = it.activeProgress + (key to ratio)) }
                        }
                    )
                } catch (ce: CancellationException) {
                    throw ce
                } catch (primaryError: Throwable) {
                    val fallbackUrl = AudioUrlBuilder.surahUrl(reciter, safeSurah)
                    if (downloadUrl != fallbackUrl) {
                        part.delete()
                        fetchedTimings = null
                        downloadBinaryWithProgress(
                            urlString = fallbackUrl,
                            partFile = part,
                            minValidBytes = 1024L,
                            onProgress = { ratio ->
                                _snapshot.update { it.copy(activeProgress = it.activeProgress + (key to ratio)) }
                            }
                        )
                    } else {
                        throw primaryError
                    }
                }

                if (!isActive) {
                    part.delete()
                    return@launch
                }

                atomicReplace(part, target)

                if (fetchedTimings != null && fetchedTimings.isNotEmpty()) {
                    val timingsPart = File(audioDir, "${timingsTarget.name}.part")
                    timingsPart.writeText(AyahTimingHelper.encodeTimingsJson(fetchedTimings), Charsets.UTF_8)
                    atomicReplace(timingsPart, timingsTarget)
                } else if (timingsTarget.exists()) {
                    timingsTarget.delete()
                }

                refreshIndex()
            } catch (_: CancellationException) {
                part.delete()
            } catch (t: Throwable) {
                part.delete()
                _snapshot.update {
                    it.copy(lastError = t.localizedMessage ?: "تعذر تحميل السورة. تحقق من اتصال الإنترنت.")
                }
            } finally {
                activeJobs.remove(key)
                _snapshot.update { it.copy(activeProgress = it.activeProgress - key) }
            }
        }
        activeJobs[key] = job
    }

    /**
     * Downloads individual EveryAyah MP3 clips for a surah so even non-QDC reciters
     * can play individual ayahs offline with honest progress & cancellation.
     */
    fun downloadAyahClipsForSurah(reciter: ReciterInfo, surahNumber: Int, totalVerses: Int) {
        val safeSurah = surahNumber.coerceIn(1, 114)
        val safeTotal = totalVerses.coerceAtLeast(1)
        val key = AudioUrlBuilder.downloadKey(reciter.id, safeSurah)
        if (activeClipJobs.containsKey(key)) return

        val job = scope.launch {
            val dir = ayahDir(reciter.id, safeSurah).apply { mkdirs() }
            try {
                _snapshot.update {
                    it.copy(activeClipProgress = it.activeClipProgress + (key to 0f), lastError = null)
                }
                var failedCount = 0
                for (ayah in 1..safeTotal) {
                    if (!isActive) throw CancellationException()
                    val dest = File(dir, AudioUrlBuilder.ayahClipFileName(ayah))
                    if (!(dest.exists() && dest.length() > 512L)) {
                        val part = File(dir, "${dest.name}.part")
                        try {
                            val url = AudioUrlBuilder.ayahUrl(reciter.id, safeSurah, ayah)
                            downloadBinaryWithProgress(
                                urlString = url,
                                partFile = part,
                                minValidBytes = 512L,
                                onProgress = { }
                            )
                            if (isActive) {
                                atomicReplace(part, dest)
                            } else {
                                part.delete()
                                throw CancellationException()
                            }
                        } catch (ce: CancellationException) {
                            part.delete()
                            throw ce
                        } catch (_: Throwable) {
                            part.delete()
                            failedCount += 1
                        }
                    }
                    val ratio = (ayah.toFloat() / safeTotal.toFloat()).coerceIn(0f, 0.99f)
                    _snapshot.update { it.copy(activeClipProgress = it.activeClipProgress + (key to ratio)) }
                }
                refreshIndex()
                if (failedCount > 0) {
                    _snapshot.update {
                        it.copy(lastError = "تعذر حفظ $failedCount آية من السورة. يمكنك إعادة المحاولة لاستكمال النقص.")
                    }
                }
            } catch (_: CancellationException) {
                refreshIndex()
            } catch (t: Throwable) {
                _snapshot.update {
                    it.copy(lastError = t.localizedMessage ?: "تعذر تحميل مقاطع الآيات.")
                }
            } finally {
                activeClipJobs.remove(key)
                _snapshot.update { it.copy(activeClipProgress = it.activeClipProgress - key) }
            }
        }
        activeClipJobs[key] = job
    }

    private suspend fun fetchQdcChapterMetadata(
        qdcId: Int,
        surahNumber: Int
    ): AyahTimingHelper.QdcChapterResponse? = withContext(Dispatchers.IO) {
        var conn: HttpURLConnection? = null
        try {
            val url = URL(AudioUrlBuilder.qdcChapterRecitationUrl(qdcId, surahNumber))
            conn = (url.openConnection() as HttpURLConnection).apply {
                connectTimeout = 10_000
                readTimeout = 15_000
                instanceFollowRedirects = true
            }
            if (conn.responseCode !in 200..299) return@withContext null
            val body = conn.inputStream.bufferedReader(Charsets.UTF_8).use { it.readText() }
            AyahTimingHelper.parseQdcChapterResponse(body, surahNumber)
        } finally {
            conn?.disconnect()
        }
    }

    private suspend fun downloadBinaryWithProgress(
        urlString: String,
        partFile: File,
        minValidBytes: Long,
        onProgress: (Float) -> Unit
    ) = withContext(Dispatchers.IO) {
        var conn: HttpURLConnection? = null
        try {
            val url = URL(urlString)
            conn = (url.openConnection() as HttpURLConnection).apply {
                connectTimeout = 15_000
                readTimeout = 30_000
                instanceFollowRedirects = true
            }
            val code = conn.responseCode
            if (code !in 200..299) {
                throw IllegalStateException("تعذر التحميل (رمز $code)")
            }
            val totalLength = conn.contentLengthLong
            var downloaded = 0L
            var lastEmitTime = 0L

            conn.inputStream.use { input ->
                partFile.outputStream().use { output ->
                    val buffer = ByteArray(16 * 1024)
                    while (isActive) {
                        val read = input.read(buffer)
                        if (read == -1) break
                        output.write(buffer, 0, read)
                        downloaded += read
                        val now = System.currentTimeMillis()
                        if (now - lastEmitTime >= 150L) {
                            lastEmitTime = now
                            val ratio = if (totalLength > 0L) {
                                (downloaded.toFloat() / totalLength.toFloat()).coerceIn(0f, 0.99f)
                            } else {
                                0.1f
                            }
                            onProgress(ratio)
                        }
                    }
                }
            }

            if (!isActive) throw CancellationException()
            if (downloaded < minValidBytes) {
                throw IllegalStateException("الملف المحمّل غير مكتمل")
            }
        } finally {
            conn?.disconnect()
        }
    }

    private fun atomicReplace(part: File, target: File) {
        if (target.exists()) target.delete()
        if (!part.renameTo(target)) {
            part.copyTo(target, overwrite = true)
            part.delete()
        }
    }

    fun cancelDownload(reciterId: String, surahNumber: Int) {
        val key = AudioUrlBuilder.downloadKey(reciterId, surahNumber)
        activeJobs.remove(key)?.cancel()
        activeClipJobs.remove(key)?.cancel()
        _snapshot.update {
            it.copy(
                activeProgress = it.activeProgress - key,
                activeClipProgress = it.activeClipProgress - key
            )
        }
    }

    fun deleteSurah(reciterId: String, surahNumber: Int) {
        val safeSurah = surahNumber.coerceIn(1, 114)
        scope.launch {
            cancelDownload(reciterId, safeSurah)
            File(audioDir, AudioUrlBuilder.downloadFileName(reciterId, safeSurah)).delete()
            File(audioDir, AudioUrlBuilder.timingsFileName(reciterId, safeSurah)).delete()
            ayahDir(reciterId, safeSurah).deleteRecursively()
            refreshIndex()
            _deletedEvents.tryEmit(reciterId to safeSurah)
        }
    }

    fun clearError() {
        _snapshot.update { it.copy(lastError = null) }
    }
}
