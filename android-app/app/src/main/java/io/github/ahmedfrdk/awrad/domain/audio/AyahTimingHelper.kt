package io.github.ahmedfrdk.awrad.domain.audio

/**
 * Pure-Kotlin helper for Quran.com v4 chapter_recitations millisecond ayah timings.
 * Contains zero Android framework imports so it runs directly inside JVM unit tests.
 */
object AyahTimingHelper {

    private val AUDIO_URL_REGEX = Regex("\"audio_url\"\\s*:\\s*\"([^\"]+)\"")
    private val TIMESTAMP_OBJECT_REGEX = Regex("\\{[^{}]*\"verse_key\"\\s*:\\s*\"(\\d+):(\\d+)\"[^{}]*\\}")
    private val TIMESTAMP_FROM_REGEX = Regex("\"timestamp_from\"\\s*:\\s*(\\d+)")
    private val TIMESTAMP_TO_REGEX = Regex("\"timestamp_to\"\\s*:\\s*(\\d+)")

    data class QdcChapterResponse(
        val audioUrl: String,
        val timings: List<AyahTimingEntry>
    )

    fun parseQdcChapterResponse(json: String, surahNumber: Int): QdcChapterResponse? {
        val rawUrl = AUDIO_URL_REGEX.find(json)?.groupValues?.getOrNull(1)
            ?.replace("\\/", "/")
            ?.trim()
            ?: return null
        if (rawUrl.isBlank()) return null
        val timings = parseQdcTimestamps(json, surahNumber)
        return QdcChapterResponse(audioUrl = rawUrl, timings = timings)
    }

    fun parseQdcTimestamps(json: String, surahNumber: Int): List<AyahTimingEntry> {
        val result = ArrayList<AyahTimingEntry>()
        for (match in TIMESTAMP_OBJECT_REGEX.findAll(json)) {
            val s = match.groupValues[1].toIntOrNull() ?: continue
            if (s != surahNumber) continue
            val ayah = match.groupValues[2].toIntOrNull() ?: continue
            val obj = match.value
            val fromMs = TIMESTAMP_FROM_REGEX.find(obj)?.groupValues?.getOrNull(1)?.toLongOrNull() ?: continue
            val toMs = TIMESTAMP_TO_REGEX.find(obj)?.groupValues?.getOrNull(1)?.toLongOrNull() ?: continue
            if (ayah > 0 && fromMs >= 0L && toMs > fromMs) {
                result.add(AyahTimingEntry(ayah = ayah, fromMs = fromMs, toMs = toMs))
            }
        }
        return result.sortedBy { it.ayah }.distinctBy { it.ayah }
    }

    /** Serializes timings as a compact JSON array suitable for offline storage. */
    fun encodeTimingsJson(timings: List<AyahTimingEntry>): String = buildString {
        append('[')
        timings.forEachIndexed { idx, entry ->
            if (idx > 0) append(',')
            append("{\"a\":")
            append(entry.ayah)
            append(",\"f\":")
            append(entry.fromMs)
            append(",\"t\":")
            append(entry.toMs)
            append('}')
        }
        append(']')
    }

    private val COMPACT_ENTRY_REGEX = Regex("\\{\"a\":(\\d+),\"f\":(\\d+),\"t\":(\\d+)\\}")

    fun decodeTimingsJson(json: String): List<AyahTimingEntry> {
        val result = ArrayList<AyahTimingEntry>()
        for (match in COMPACT_ENTRY_REGEX.findAll(json)) {
            val ayah = match.groupValues[1].toIntOrNull() ?: continue
            val fromMs = match.groupValues[2].toLongOrNull() ?: continue
            val toMs = match.groupValues[3].toLongOrNull() ?: continue
            if (ayah > 0 && fromMs >= 0L && toMs > fromMs) {
                result.add(AyahTimingEntry(ayah = ayah, fromMs = fromMs, toMs = toMs))
            }
        }
        return result.sortedBy { it.ayah }
    }

    fun findAyahSlice(timings: List<AyahTimingEntry>?, ayahNumber: Int): AyahTimingEntry? {
        if (timings.isNullOrEmpty()) return null
        val entry = timings.firstOrNull { it.ayah == ayahNumber } ?: return null
        if (entry.fromMs < 0L || entry.toMs <= entry.fromMs) return null
        return entry
    }

    fun isAtSliceEnd(currentMs: Long, endMs: Long, toleranceMs: Long = 40L): Boolean {
        if (endMs <= 0L) return false
        return currentMs >= (endMs - toleranceMs)
    }
}
