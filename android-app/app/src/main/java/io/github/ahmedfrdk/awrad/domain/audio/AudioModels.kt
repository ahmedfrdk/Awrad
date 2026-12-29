package io.github.ahmedfrdk.awrad.domain.audio

/**
 * Unified recitation entry matching the verified 29-reciter catalog in the web app.
 * Every reciter supports:
 * - Full Surah playback & offline download via MP3Quran (`surahServerBaseUrl`)
 * - Individual Ayah playback via EveryAyah (`https://everyayah.com/data/{id}/{SSS}{AAA}.mp3`)
 *
 * Reciters with `qdcId` additionally provide verified millisecond ayah timestamps from
 * Quran.com v4 `chapter_recitations` API, enabling exact offline ayah slicing directly
 * from the downloaded full-surah MP3.
 */
data class ReciterInfo(
    val id: String,
    val arabicName: String,
    val style: String = "مرتل",
    val surahServerBaseUrl: String,
    val qdcId: Int? = null,
    val supportsAyahPlayback: Boolean = true
) {
    val hasExactTimings: Boolean get() = qdcId != null
}

enum class SleepTimerOption(val minutes: Int, val arabicLabel: String) {
    OFF(0, "إيقاف"),
    MIN_10(10, "10 د"),
    MIN_20(20, "20 د"),
    MIN_30(30, "30 د"),
    MIN_45(45, "45 د"),
    MIN_60(60, "ساعة")
}

enum class AudioRepeatMode(val arabicLabel: String) {
    OFF("بدون تكرار"),
    REPEAT_ONE("تكرار السورة"),
    REPEAT_ALL("تشغيل متواصل")
}

enum class AyahRepeatOption(val count: Int, val arabicLabel: String) {
    ONCE(1, "1×"),
    TWICE(2, "2×"),
    THREE(3, "3×"),
    FIVE(5, "5×")
}

enum class AudioOfflineSource {
    NONE,
    SURAH_FULL,
    SURAH_SLICE,
    AYAH_CLIP
}

enum class SurahOfflineAyahStatus {
    FULL_TIMINGS,
    FULL_CLIPS,
    PARTIAL_CLIPS,
    SURAH_ONLY
}

data class AyahTimingEntry(
    val ayah: Int,
    val fromMs: Long,
    val toMs: Long
)

data class AyahTarget(
    val surah: Int,
    val ayah: Int
)

data class AudioPlaybackState(
    val isConnected: Boolean = false,
    val isVisible: Boolean = false,
    val isPlaying: Boolean = false,
    val isBuffering: Boolean = false,
    val isAyahMode: Boolean = false,
    val reciter: ReciterInfo = ReciterCatalog.defaultReciter,
    val loadedReciterId: String? = null,
    val needsReload: Boolean = false,
    val surahNumber: Int? = null,
    val surahName: String = "",
    val ayahNumber: Int? = null,
    val ayahRepeatTarget: Int = 1,
    val ayahRepeatCurrent: Int = 1,
    val positionMs: Long = 0L,
    val durationMs: Long = 0L,
    val playbackSpeed: Float = 1.0f,
    val repeatMode: AudioRepeatMode = AudioRepeatMode.REPEAT_ALL,
    val sleepTimerRemainingSec: Int = 0,
    val isPlayingOfflineFile: Boolean = false,
    val offlineSource: AudioOfflineSource = AudioOfflineSource.NONE,
    val errorMessage: String? = null
)

/**
 * Unified catalog of 29 verified reciters matching src/data/reciters.ts verbatim.
 * Includes backwards-compatible aliases for legacy IDs from earlier Android builds.
 */
object ReciterCatalog {
    val unifiedReciters: List<ReciterInfo> = listOf(
        ReciterInfo(
            id = "Alafasy_128kbps",
            arabicName = "مشاري راشد العفاسي",
            style = "مرتل",
            surahServerBaseUrl = "https://server8.mp3quran.net/afs/",
            qdcId = 7
        ),
        ReciterInfo(
            id = "Husary_128kbps",
            arabicName = "محمود خليل الحصري",
            style = "مرتل",
            surahServerBaseUrl = "https://server13.mp3quran.net/husr/",
            qdcId = 6
        ),
        ReciterInfo(
            id = "Husary_128kbps_Mujawwad",
            arabicName = "محمود خليل الحصري (مجود)",
            style = "مجود",
            surahServerBaseUrl = "https://server13.mp3quran.net/husr/Almusshaf-Al-Mojawwad/"
        ),
        ReciterInfo(
            id = "Minshawy_Murattal_128kbps",
            arabicName = "محمد صديق المنشاوي",
            style = "مرتل",
            surahServerBaseUrl = "https://server10.mp3quran.net/minsh/",
            qdcId = 9
        ),
        ReciterInfo(
            id = "Minshawy_Mujawwad_192kbps",
            arabicName = "محمد صديق المنشاوي (مجود)",
            style = "مجود",
            surahServerBaseUrl = "https://server10.mp3quran.net/minsh/Almusshaf-Al-Mojawwad/"
        ),
        ReciterInfo(
            id = "Abdul_Basit_Murattal_192kbps",
            arabicName = "عبد الباسط عبد الصمد",
            style = "مرتل",
            surahServerBaseUrl = "https://server7.mp3quran.net/basit/",
            qdcId = 2
        ),
        ReciterInfo(
            id = "Abdul_Basit_Mujawwad_128kbps",
            arabicName = "عبد الباسط عبد الصمد (مجود)",
            style = "مجود",
            surahServerBaseUrl = "https://server7.mp3quran.net/basit/Almusshaf-Al-Mojawwad/",
            qdcId = 1
        ),
        ReciterInfo(
            id = "Abdurrahmaan_As-Sudais_192kbps",
            arabicName = "عبد الرحمن السديس",
            style = "مرتل",
            surahServerBaseUrl = "https://server11.mp3quran.net/sds/",
            qdcId = 3
        ),
        ReciterInfo(
            id = "Saood_ash-Shuraym_128kbps",
            arabicName = "سعود الشريم",
            style = "مرتل",
            surahServerBaseUrl = "https://server7.mp3quran.net/shur/",
            qdcId = 10
        ),
        ReciterInfo(
            id = "Abu_Bakr_Ash-Shaatree_128kbps",
            arabicName = "أبو بكر الشاطري",
            style = "مرتل",
            surahServerBaseUrl = "https://server11.mp3quran.net/shatri/",
            qdcId = 4
        ),
        ReciterInfo(
            id = "Hani_Rifai_192kbps",
            arabicName = "هاني الرفاعي",
            style = "مرتل",
            surahServerBaseUrl = "https://server8.mp3quran.net/hani/",
            qdcId = 5
        ),
        ReciterInfo(
            id = "Yasser_Ad-Dussary_128kbps",
            arabicName = "ياسر الدوسري",
            style = "مرتل",
            surahServerBaseUrl = "https://server11.mp3quran.net/yasser/",
            qdcId = 97
        ),
        ReciterInfo(
            id = "MaherAlMuaiqly128kbps",
            arabicName = "ماهر المعيقلي",
            style = "مرتل",
            surahServerBaseUrl = "https://server12.mp3quran.net/maher/"
        ),
        ReciterInfo(
            id = "Ghamadi_40kbps",
            arabicName = "سعد الغامدي",
            style = "مرتل",
            surahServerBaseUrl = "https://server7.mp3quran.net/s_gmd/"
        ),
        ReciterInfo(
            id = "ahmed_ibn_ali_al_ajamy_128kbps",
            arabicName = "أحمد بن علي العجمي",
            style = "مرتل",
            surahServerBaseUrl = "https://server10.mp3quran.net/ajm/"
        ),
        ReciterInfo(
            id = "Hudhaify_128kbps",
            arabicName = "علي بن عبد الرحمن الحذيفي",
            style = "مرتل",
            surahServerBaseUrl = "https://server9.mp3quran.net/hthfi/"
        ),
        ReciterInfo(
            id = "Muhammad_Ayyoub_128kbps",
            arabicName = "محمد أيوب",
            style = "مرتل",
            surahServerBaseUrl = "https://server8.mp3quran.net/ayyub/"
        ),
        ReciterInfo(
            id = "Muhammad_Jibreel_128kbps",
            arabicName = "محمد جبريل",
            style = "مرتل",
            surahServerBaseUrl = "https://server8.mp3quran.net/jbrl/"
        ),
        ReciterInfo(
            id = "Nasser_Alqatami_128kbps",
            arabicName = "ناصر القطامي",
            style = "مرتل",
            surahServerBaseUrl = "https://server6.mp3quran.net/qtm/"
        ),
        ReciterInfo(
            id = "Fares_Abbad_64kbps",
            arabicName = "فارس عباد",
            style = "مرتل",
            surahServerBaseUrl = "https://server8.mp3quran.net/frs_a/"
        ),
        ReciterInfo(
            id = "Salah_Al_Budair_128kbps",
            arabicName = "صلاح البدير",
            style = "مرتل",
            surahServerBaseUrl = "https://server6.mp3quran.net/s_bud/"
        ),
        ReciterInfo(
            id = "Abdullaah_3awwaad_Al-Juhaynee_128kbps",
            arabicName = "عبد الله عواد الجهني",
            style = "مرتل",
            surahServerBaseUrl = "https://server13.mp3quran.net/jhn/"
        ),
        ReciterInfo(
            id = "Abdullah_Basfar_192kbps",
            arabicName = "عبد الله بصفر",
            style = "مرتل",
            surahServerBaseUrl = "https://server6.mp3quran.net/bsfr/"
        ),
        ReciterInfo(
            id = "Mahmoud_Ali_al_Banna_32kbps",
            arabicName = "محمود علي البنا",
            style = "مرتل",
            surahServerBaseUrl = "https://server8.mp3quran.net/bna/"
        ),
        ReciterInfo(
            id = "Mustafa_Ismail_48kbps",
            arabicName = "مصطفى إسماعيل",
            style = "مجود",
            surahServerBaseUrl = "https://server8.mp3quran.net/mustafa/"
        ),
        ReciterInfo(
            id = "Ali_Jaber_64kbps",
            arabicName = "علي جابر",
            style = "مرتل",
            surahServerBaseUrl = "https://server11.mp3quran.net/a_jbr/"
        ),
        ReciterInfo(
            id = "Khaalid_Abdullaah_al-Qahtaanee_192kbps",
            arabicName = "خالد القحطاني",
            style = "مرتل",
            surahServerBaseUrl = "https://server10.mp3quran.net/qht/"
        ),
        ReciterInfo(
            id = "Ibrahim_Akhdar_32kbps",
            arabicName = "إبراهيم الأخضر",
            style = "مرتل",
            surahServerBaseUrl = "https://server6.mp3quran.net/akdr/"
        ),
        ReciterInfo(
            id = "Salaah_AbdulRahman_Bukhatir_128kbps",
            arabicName = "صلاح بو خاطر",
            style = "مرتل",
            surahServerBaseUrl = "https://server8.mp3quran.net/bu_khtr/"
        )
    )

    private val legacyIdAliases: Map<String, String> = mapOf(
        "Saad_AlGhamdi" to "Ghamadi_40kbps",
        "Ahmed_Al_Ajmi_User" to "ahmed_ibn_ali_al_ajamy_128kbps",
        "Minshawy_Mujawwad_Fixed" to "Minshawy_Mujawwad_192kbps",
        "Abdul_Basit_Mujawwad_Fixed" to "Abdul_Basit_Mujawwad_128kbps",
        "Husary_Murattal_13" to "Husary_128kbps",
        "Husary_Mujawwad_13" to "Husary_128kbps_Mujawwad",
        "a_jbr" to "Ali_Jaber_64kbps",
        "bna" to "Mahmoud_Ali_al_Banna_32kbps",
        "bna_mjwd" to "Mahmoud_Ali_al_Banna_32kbps"
    )

    val surahReciters: List<ReciterInfo> get() = unifiedReciters
    val ayahReciters: List<ReciterInfo> get() = unifiedReciters
    val defaultReciter: ReciterInfo = unifiedReciters.first()

    fun findReciter(id: String?): ReciterInfo {
        if (id.isNullOrBlank()) return defaultReciter
        val canonicalId = legacyIdAliases[id] ?: id
        return unifiedReciters.firstOrNull { it.id == canonicalId } ?: defaultReciter
    }

    fun findSurahReciter(id: String?): ReciterInfo = findReciter(id)
    fun resolveAyahReciter(preferredId: String?): ReciterInfo = findReciter(preferredId)
}
