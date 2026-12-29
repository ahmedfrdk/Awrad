package io.github.ahmedfrdk.awrad.domain.audio

import java.util.Locale

object AudioUrlBuilder {

    private val SAFE_ID_REGEX = Regex("[^A-Za-z0-9_-]")

    fun surahUrl(reciter: ReciterInfo, surahNumber: Int): String {
        val safeSurah = surahNumber.coerceIn(1, 114)
        val padded = safeSurah.toString().padStart(3, '0')
        val base = reciter.surahServerBaseUrl
        val normalizedBase = if (base.endsWith("/")) base else "$base/"
        return "$normalizedBase$padded.mp3"
    }

    fun qdcChapterRecitationUrl(qdcId: Int, surahNumber: Int): String {
        val safeSurah = surahNumber.coerceIn(1, 114)
        return "https://api.quran.com/api/v4/chapter_recitations/$qdcId/$safeSurah?segments=true"
    }

    fun ayahUrl(preferredReciterId: String?, surahNumber: Int, ayahNumber: Int): String {
        val reciter = ReciterCatalog.resolveAyahReciter(preferredReciterId)
        val paddedSurah = surahNumber.coerceIn(1, 114).toString().padStart(3, '0')
        val paddedAyah = ayahNumber.coerceIn(1, 286).toString().padStart(3, '0')
        return "https://everyayah.com/data/${reciter.id}/$paddedSurah$paddedAyah.mp3"
    }

    fun safeReciterId(reciterId: String): String =
        SAFE_ID_REGEX.replace(reciterId, "_")

    fun downloadKey(reciterId: String, surahNumber: Int): String {
        val safeReciter = safeReciterId(reciterId)
        val safeSurah = surahNumber.coerceIn(1, 114).toString().padStart(3, '0')
        return "${safeReciter}_$safeSurah"
    }

    fun downloadFileName(reciterId: String, surahNumber: Int): String =
        "quran_${downloadKey(reciterId, surahNumber)}.mp3"

    fun timingsFileName(reciterId: String, surahNumber: Int): String =
        "timings_${downloadKey(reciterId, surahNumber)}.json"

    fun ayahClipFileName(ayahNumber: Int): String =
        "${ayahNumber.coerceIn(1, 286).toString().padStart(3, '0')}.mp3"

    fun nextSurahId(currentSurah: Int): Int =
        if (currentSurah >= 114) 1 else (currentSurah.coerceAtLeast(1) + 1)

    fun previousSurahId(currentSurah: Int): Int =
        if (currentSurah <= 1) 114 else (currentSurah.coerceAtMost(114) - 1)

    fun nextAyahTarget(surah: Int, ayah: Int, currentSurahVerseCount: Int): AyahTarget {
        val safeSurah = surah.coerceIn(1, 114)
        val safeTotal = currentSurahVerseCount.coerceAtLeast(1)
        return if (ayah < safeTotal) {
            AyahTarget(safeSurah, ayah + 1)
        } else {
            AyahTarget(nextSurahId(safeSurah), 1)
        }
    }

    fun previousAyahTarget(surah: Int, ayah: Int, previousSurahVerseCount: Int): AyahTarget {
        val safeSurah = surah.coerceIn(1, 114)
        val safePrevTotal = previousSurahVerseCount.coerceAtLeast(1)
        return if (ayah > 1) {
            AyahTarget(safeSurah, ayah - 1)
        } else {
            AyahTarget(previousSurahId(safeSurah), safePrevTotal)
        }
    }

    fun clampSeekMs(requestedMs: Long, durationMs: Long, isSlice: Boolean): Long {
        if (requestedMs <= 0L || durationMs <= 0L) return 0L
        val max = if (isSlice) (durationMs - 120L).coerceAtLeast(0L) else durationMs
        return requestedMs.coerceIn(0L, max)
    }

    fun offlineAyahStatus(
        hasTimings: Boolean,
        cachedAyahCount: Int,
        totalVerseCount: Int
    ): SurahOfflineAyahStatus = when {
        hasTimings -> SurahOfflineAyahStatus.FULL_TIMINGS
        totalVerseCount > 0 && cachedAyahCount >= totalVerseCount -> SurahOfflineAyahStatus.FULL_CLIPS
        cachedAyahCount > 0 -> SurahOfflineAyahStatus.PARTIAL_CLIPS
        else -> SurahOfflineAyahStatus.SURAH_ONLY
    }

    fun formatTimeMs(durationMs: Long): String {
        val totalSeconds = (durationMs.coerceAtLeast(0L) / 1000L)
        val hours = totalSeconds / 3600L
        val minutes = (totalSeconds % 3600L) / 60L
        val seconds = totalSeconds % 60L
        return if (hours > 0L) {
            String.format(Locale.US, "%d:%02d:%02d", hours, minutes, seconds)
        } else {
            String.format(Locale.US, "%02d:%02d", minutes, seconds)
        }
    }

    fun formatMegabytes(bytes: Long): String {
        val mb = bytes.coerceAtLeast(0L) / (1024.0 * 1024.0)
        return String.format(Locale.US, "%.1f م.ب", mb)
    }
}
