package io.github.ahmedfrdk.awrad.domain.audio

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class AudioUrlBuilderTest {

    @Test
    fun unifiedCatalog_has29RecitersAnd10WithQdcTimings() {
        assertEquals(29, ReciterCatalog.unifiedReciters.size)
        assertEquals(10, ReciterCatalog.unifiedReciters.count { it.hasExactTimings })
        assertEquals(29, ReciterCatalog.unifiedReciters.map { it.id }.toSet().size)
    }

    @Test
    fun legacyReciterAliases_resolveToCanonicalIds() {
        assertEquals("Ghamadi_40kbps", ReciterCatalog.findReciter("Saad_AlGhamdi").id)
        assertEquals("ahmed_ibn_ali_al_ajamy_128kbps", ReciterCatalog.findReciter("Ahmed_Al_Ajmi_User").id)
        assertEquals("Husary_128kbps", ReciterCatalog.findReciter("Husary_Murattal_13").id)
        assertEquals("Husary_128kbps_Mujawwad", ReciterCatalog.findReciter("Husary_Mujawwad_13").id)
        assertEquals("Ali_Jaber_64kbps", ReciterCatalog.findReciter("a_jbr").id)
        assertEquals("Alafasy_128kbps", ReciterCatalog.findReciter(null).id)
        assertEquals("Alafasy_128kbps", ReciterCatalog.findReciter("unknown_id").id)
    }

    @Test
    fun surahUrl_padsAndClampsSurahNumber() {
        val reciter = ReciterCatalog.findReciter("Alafasy_128kbps")
        assertEquals("https://server8.mp3quran.net/afs/001.mp3", AudioUrlBuilder.surahUrl(reciter, 1))
        assertEquals("https://server8.mp3quran.net/afs/018.mp3", AudioUrlBuilder.surahUrl(reciter, 18))
        assertEquals("https://server8.mp3quran.net/afs/114.mp3", AudioUrlBuilder.surahUrl(reciter, 114))
        assertEquals("https://server8.mp3quran.net/afs/001.mp3", AudioUrlBuilder.surahUrl(reciter, -5))
        assertEquals("https://server8.mp3quran.net/afs/114.mp3", AudioUrlBuilder.surahUrl(reciter, 999))
    }

    @Test
    fun ayahUrl_usesEveryUnifiedReciterDirectlyAndMapsLegacyAliases() {
        assertEquals(
            "https://everyayah.com/data/Husary_128kbps/002255.mp3",
            AudioUrlBuilder.ayahUrl("Husary_128kbps", 2, 255)
        )
        assertEquals(
            "https://everyayah.com/data/Ghamadi_40kbps/001007.mp3",
            AudioUrlBuilder.ayahUrl("Saad_AlGhamdi", 1, 7)
        )
        assertEquals(
            "https://everyayah.com/data/Ali_Jaber_64kbps/114006.mp3",
            AudioUrlBuilder.ayahUrl("Ali_Jaber_64kbps", 114, 6)
        )
    }

    @Test
    fun qdcChapterUrl_andFileNames_formatCleanly() {
        assertEquals(
            "https://api.quran.com/api/v4/chapter_recitations/7/1?segments=true",
            AudioUrlBuilder.qdcChapterRecitationUrl(7, 1)
        )
        assertEquals("quran_Alafasy_128kbps_018.mp3", AudioUrlBuilder.downloadFileName("Alafasy_128kbps", 18))
        assertEquals("timings_Alafasy_128kbps_018.json", AudioUrlBuilder.timingsFileName("Alafasy_128kbps", 18))
        assertEquals("007.mp3", AudioUrlBuilder.ayahClipFileName(7))
        assertEquals("quran_bad_id_name_001.mp3", AudioUrlBuilder.downloadFileName("bad/id name", 1))
    }

    @Test
    fun nextAndPreviousSurahAndAyah_wrapAroundCleanly() {
        assertEquals(2, AudioUrlBuilder.nextSurahId(1))
        assertEquals(1, AudioUrlBuilder.nextSurahId(114))
        assertEquals(114, AudioUrlBuilder.previousSurahId(1))
        assertEquals(113, AudioUrlBuilder.previousSurahId(114))

        assertEquals(AyahTarget(1, 2), AudioUrlBuilder.nextAyahTarget(1, 1, 7))
        assertEquals(AyahTarget(2, 1), AudioUrlBuilder.nextAyahTarget(1, 7, 7))
        assertEquals(AyahTarget(1, 1), AudioUrlBuilder.nextAyahTarget(114, 6, 6))

        assertEquals(AyahTarget(1, 6), AudioUrlBuilder.previousAyahTarget(1, 7, 6))
        assertEquals(AyahTarget(114, 6), AudioUrlBuilder.previousAyahTarget(1, 1, 6))
        assertEquals(AyahTarget(1, 7), AudioUrlBuilder.previousAyahTarget(2, 1, 7))
    }

    @Test
    fun clampSeekMs_protectsSliceEndMargin() {
        assertEquals(0L, AudioUrlBuilder.clampSeekMs(-500L, 10_000L, false))
        assertEquals(10_000L, AudioUrlBuilder.clampSeekMs(12_000L, 10_000L, false))
        assertEquals(9_880L, AudioUrlBuilder.clampSeekMs(10_000L, 10_000L, true))
        assertEquals(0L, AudioUrlBuilder.clampSeekMs(500L, 0L, true))
    }

    @Test
    fun offlineAyahStatus_reportsHonestReadiness() {
        assertEquals(SurahOfflineAyahStatus.FULL_TIMINGS, AudioUrlBuilder.offlineAyahStatus(true, 0, 7))
        assertEquals(SurahOfflineAyahStatus.FULL_CLIPS, AudioUrlBuilder.offlineAyahStatus(false, 7, 7))
        assertEquals(SurahOfflineAyahStatus.PARTIAL_CLIPS, AudioUrlBuilder.offlineAyahStatus(false, 3, 7))
        assertEquals(SurahOfflineAyahStatus.SURAH_ONLY, AudioUrlBuilder.offlineAyahStatus(false, 0, 7))
    }

    @Test
    fun ayahTimingHelper_parsesQdcAndRoundTripsCompactJson() {
        val sample = """
            {"audio_file":{"audio_url":"https:\/\/download.quranicaudio.com\/qdc\/mishari_al_afasy\/murattal\/1.mp3",
            "timestamps":[{"verse_key":"1:1","timestamp_from":0,"timestamp_to":6040},
            {"verse_key":"1:2","timestamp_from":6040,"timestamp_to":12100},
            {"verse_key":"2:1","timestamp_from":0,"timestamp_to":1000}]}}
        """.trimIndent()
        val parsed = AyahTimingHelper.parseQdcChapterResponse(sample, 1)
        assertNotNull(parsed)
        assertEquals("https://download.quranicaudio.com/qdc/mishari_al_afasy/murattal/1.mp3", parsed!!.audioUrl)
        assertEquals(2, parsed.timings.size)

        val encoded = AyahTimingHelper.encodeTimingsJson(parsed.timings)
        val decoded = AyahTimingHelper.decodeTimingsJson(encoded)
        assertEquals(parsed.timings, decoded)

        val slice = AyahTimingHelper.findAyahSlice(decoded, 2)
        assertNotNull(slice)
        assertEquals(6040L, slice!!.fromMs)
        assertEquals(12100L, slice.toMs)
        assertNull(AyahTimingHelper.findAyahSlice(decoded, 99))
        assertTrue(AyahTimingHelper.isAtSliceEnd(12080L, 12100L))
    }

    @Test
    fun formatTimeMs_formatsMinutesAndHours() {
        assertEquals("00:00", AudioUrlBuilder.formatTimeMs(-1000L))
        assertEquals("00:45", AudioUrlBuilder.formatTimeMs(45_000L))
        assertEquals("05:09", AudioUrlBuilder.formatTimeMs(309_000L))
        assertEquals("1:02:03", AudioUrlBuilder.formatTimeMs(3_723_000L))
    }

    @Test
    fun formatMegabytes_outputsArabicUnit() {
        val label = AudioUrlBuilder.formatMegabytes(5L * 1024L * 1024L)
        assertTrue(label.contains("5.0"))
        assertTrue(label.endsWith("م.ب"))
    }
}
