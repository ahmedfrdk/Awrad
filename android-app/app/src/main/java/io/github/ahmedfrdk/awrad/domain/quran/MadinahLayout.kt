package io.github.ahmedfrdk.awrad.domain.quran

enum class MadinahEdition(val arabicLabel: String, val folderName: String) {
    CLASSIC_V2("المصحف العادي", "v2"),
    TAJWEED_V4("مصحف التجويد", "v4")
}

data class MadinahWordToken(
    val surah: Int,
    val ayah: Int,
    val code: String,
    val isEnd: Boolean
)

sealed class MadinahRow {
    data class SurahHeader(val surah: Int, val lineNumber: Int) : MadinahRow()
    data class Basmala(val surah: Int, val lineNumber: Int) : MadinahRow()
    data class TextLine(val lineNumber: Int, val tokens: List<MadinahWordToken>) : MadinahRow()
}

data class MadinahPageLayout(
    val pageNum: Int,
    val isSpecialOpening: Boolean,
    val rows: List<MadinahRow>
)

object MadinahLayoutHelper {

    fun fontFamily(pageNum: Int, edition: MadinahEdition): String {
        val pad = pageNum.coerceIn(1, 604).toString().padStart(3, '0')
        return if (edition == MadinahEdition.TAJWEED_V4) "QCF4_P$pad" else "QCF2_P$pad"
    }

    fun fontAssetPath(pageNum: Int, edition: MadinahEdition): String {
        val safePage = pageNum.coerceIn(1, 604)
        return "mushaf/${edition.folderName}/p$safePage.woff2"
    }

    fun tajweedPaletteName(pageNum: Int, isDark: Boolean): String {
        val pad = pageNum.coerceIn(1, 604).toString().padStart(3, '0')
        return if (isDark) "--qcf4-d-$pad" else "--qcf4-l-$pad"
    }

    /**
     * Exact port of buildMadinahPageLayout from src/utils/madinahLayout.ts.
     * Builds the 15-line Madinah printed page rows (or special opening pages 1 & 2),
     * inserting Surah header cartouche and Basmala rows (omitting Basmala for Surah 1 and 9).
     */
    fun buildLayoutFromLines(
        pageNum: Int,
        lineTokens: Map<Int, List<MadinahWordToken>>
    ): MadinahPageLayout? {
        if (lineTokens.isEmpty()) return null

        val surahStarts = mutableListOf<Pair<Int, Int>>()
        val seenSurahStart = mutableSetOf<Int>()
        val sortedLineNums = lineTokens.keys.sorted()

        for (ln in sortedLineNums) {
            val tokens = lineTokens[ln].orEmpty()
            for (t in tokens) {
                if (t.ayah == 1 && seenSurahStart.add(t.surah)) {
                    surahStarts.add(t.surah to ln)
                }
            }
        }

        val isSpecialOpening = pageNum == 1 || pageNum == 2
        val rows = mutableListOf<MadinahRow>()

        if (isSpecialOpening) {
            val startSurah = surahStarts.firstOrNull()?.first ?: if (pageNum == 1) 1 else 2
            rows.add(MadinahRow.SurahHeader(startSurah, 1))
            if (startSurah != 1 && startSurah != 9) {
                rows.add(MadinahRow.Basmala(startSurah, 2))
            }
            for (ln in sortedLineNums) {
                val tokens = lineTokens[ln].orEmpty()
                if (tokens.isNotEmpty()) {
                    rows.add(MadinahRow.TextLine(ln, tokens))
                }
            }
            return MadinahPageLayout(pageNum = pageNum, isSpecialOpening = true, rows = rows)
        }

        val headerByLine = mutableMapOf<Int, Int>()
        val basmalaByLine = mutableMapOf<Int, Int>()
        val floatingHeaders = mutableListOf<Triple<Int, Int, Boolean>>()

        for ((surah, firstLine) in surahStarts) {
            val needsBasmala = surah != 1 && surah != 9
            val hLine = if (needsBasmala) firstLine - 2 else firstLine - 1
            val bLine = firstLine - 1

            when {
                needsBasmala && hLine >= 1 && !lineTokens.containsKey(hLine) && !lineTokens.containsKey(bLine) -> {
                    headerByLine[hLine] = surah
                    basmalaByLine[bLine] = surah
                }
                !needsBasmala && hLine >= 1 && !lineTokens.containsKey(hLine) -> {
                    headerByLine[hLine] = surah
                }
                else -> {
                    floatingHeaders.add(Triple(firstLine, surah, needsBasmala))
                }
            }
        }

        val maxLine = maxOf(15, sortedLineNums.maxOrNull() ?: 15)
        for (ln in 1..maxLine) {
            floatingHeaders.filter { it.first == ln }.forEach { (_, surah, needsBasmala) ->
                rows.add(MadinahRow.SurahHeader(surah, ln))
                if (needsBasmala) rows.add(MadinahRow.Basmala(surah, ln))
            }

            when {
                headerByLine.containsKey(ln) -> rows.add(MadinahRow.SurahHeader(headerByLine.getValue(ln), ln))
                basmalaByLine.containsKey(ln) -> rows.add(MadinahRow.Basmala(basmalaByLine.getValue(ln), ln))
                lineTokens.containsKey(ln) -> rows.add(MadinahRow.TextLine(ln, lineTokens.getValue(ln)))
            }
        }

        return MadinahPageLayout(pageNum = pageNum, isSpecialOpening = false, rows = rows)
    }
}
