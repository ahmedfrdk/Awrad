package io.github.ahmedfrdk.awrad.core.data.quran

import android.content.Context
import dagger.hilt.android.qualifiers.ApplicationContext
import io.github.ahmedfrdk.awrad.domain.quran.MadinahLayoutHelper
import io.github.ahmedfrdk.awrad.domain.quran.MadinahPageLayout
import io.github.ahmedfrdk.awrad.domain.quran.MadinahWordToken
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.util.concurrent.ConcurrentHashMap
import javax.inject.Inject
import javax.inject.Singleton

/**
 * Loads the bundled local `/assets/mushaf/layouts-v2.json` once lazily and caches
 * parsed 15-line Madinah layouts in memory for instant zero-flicker offline page flips.
 */
@Singleton
class MadinahMushafAssets @Inject constructor(
    @ApplicationContext private val context: Context
) {
    private val loadMutex = Mutex()
    @Volatile
    private var rootJson: JSONObject? = null
    private val pageCache = ConcurrentHashMap<Int, MadinahPageLayout>()

    private suspend fun ensureLoaded(): JSONObject? {
        rootJson?.let { return it }
        return loadMutex.withLock {
            rootJson?.let { return@withLock it }
            withContext(Dispatchers.IO) {
                runCatching {
                    val raw = context.assets.open("mushaf/layouts-v2.json")
                        .bufferedReader(Charsets.UTF_8)
                        .use { it.readText() }
                    JSONObject(raw).also { rootJson = it }
                }.getOrNull()
            }
        }
    }

    suspend fun getPageLayout(pageNumber: Int): MadinahPageLayout? {
        val safePage = pageNumber.coerceIn(1, 604)
        pageCache[safePage]?.let { return it }

        val root = ensureLoaded() ?: return null
        return withContext(Dispatchers.IO) {
            val pageObj = root.optJSONObject(safePage.toString()) ?: return@withContext null
            val lineTokens = mutableMapOf<Int, List<MadinahWordToken>>()
            val keys = pageObj.keys()
            while (keys.hasNext()) {
                val k = keys.next()
                val lineNum = k.toIntOrNull() ?: continue
                if (lineNum <= 0) continue
                val arr = pageObj.optJSONArray(k) ?: continue
                val list = ArrayList<MadinahWordToken>(arr.length())
                for (i in 0 until arr.length()) {
                    val tuple = arr.optJSONArray(i) ?: continue
                    if (tuple.length() < 4) continue
                    val surah = tuple.optInt(0, 0)
                    val ayah = tuple.optInt(1, 0)
                    val code = tuple.optString(2, "")
                    val isEnd = tuple.optInt(3, 0) == 1
                    if (surah > 0 && ayah > 0 && code.isNotEmpty()) {
                        list.add(MadinahWordToken(surah, ayah, code, isEnd))
                    }
                }
                if (list.isNotEmpty()) lineTokens[lineNum] = list
            }
            MadinahLayoutHelper.buildLayoutFromLines(safePage, lineTokens)?.also {
                pageCache[safePage] = it
            }
        }
    }
}
