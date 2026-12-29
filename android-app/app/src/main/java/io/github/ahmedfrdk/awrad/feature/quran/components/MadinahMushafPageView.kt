package io.github.ahmedfrdk.awrad.feature.quran.components

import android.annotation.SuppressLint
import android.content.Context
import android.os.Handler
import android.os.Looper
import android.view.View
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.viewinterop.AndroidView
import io.github.ahmedfrdk.awrad.domain.quran.HighlightColor
import io.github.ahmedfrdk.awrad.domain.quran.MadinahEdition
import io.github.ahmedfrdk.awrad.domain.quran.MadinahLayoutHelper
import io.github.ahmedfrdk.awrad.domain.quran.MadinahPageLayout
import io.github.ahmedfrdk.awrad.domain.quran.MadinahRow
import io.github.ahmedfrdk.awrad.domain.quran.QuranHighlight
import io.github.ahmedfrdk.awrad.domain.quran.QuranTextHelper
import java.io.ByteArrayInputStream
import java.util.Locale

private const val LOCAL_ORIGIN = "https://awrad.local"

private const val QCF4_LIGHT_OVERRIDES =
    "1 #8F969E,2 #8F969E,3 #B81D3A,4 #E07A12,5 #C49A2E,6 #0E7C3A,7 #15538C,8 #0EA5E9,9 #D61F69,14 #00000000,15 #8F969E"
private const val QCF4_DARK_OVERRIDES =
    "1 #7D8590,2 #7D8590,3 #FB7185,4 #FBBF24,5 #FCD34D,6 #4ADE80,7 #60A5FA,8 #38BDF8,9 #F472B6,14 #00000000,15 #7D8590"

/**
 * Renders a single Madinah Mushaf page (Classic QCF V2 or Tajweed QCF V4 COLRv1)
 * 100% locally offline using bundled `.woff2` page fonts from `assets/mushaf/`.
 * All external network requests are blocked inside WebViewClient.shouldInterceptRequest.
 */
@SuppressLint("SetJavaScriptEnabled", "AddJavascriptInterface")
@Composable
fun MadinahMushafPageView(
    layout: MadinahPageLayout,
    surahNameMap: Map<Int, String>,
    juzNumber: Int,
    edition: MadinahEdition,
    highlights: Map<Pair<Int, Int>, QuranHighlight>,
    palette: QuranPaperColors,
    isNight: Boolean,
    fontScaleFactor: Float,
    onAyahClick: (surah: Int, ayah: Int) -> Unit,
    onToggleChrome: () -> Unit,
    modifier: Modifier = Modifier
) {
    val currentOnAyahClick = rememberUpdatedState(onAyahClick)
    val currentOnToggleChrome = rememberUpdatedState(onToggleChrome)
    val mainHandler = remember { Handler(Looper.getMainLooper()) }

    val highlightSignature = remember(highlights) {
        highlights.entries.sortedBy { "${it.key.first}_${it.key.second}" }
            .joinToString("|") { "${it.key.first}:${it.key.second}:${it.value.color.name}" }
    }

    val html = remember(layout.pageNum, edition, palette, isNight, highlightSignature, fontScaleFactor, juzNumber) {
        buildMushafPageHtml(
            layout = layout,
            surahNameMap = surahNameMap,
            juzNumber = juzNumber,
            edition = edition,
            highlights = highlights,
            palette = palette,
            isNight = isNight,
            fontScaleFactor = fontScaleFactor
        )
    }

    val bridge = remember {
        object {
            @JavascriptInterface
            fun onAyahTap(surah: Int, ayah: Int) {
                mainHandler.post { currentOnAyahClick.value(surah, ayah) }
            }

            @JavascriptInterface
            fun onBlankTap() {
                mainHandler.post { currentOnToggleChrome.value() }
            }
        }
    }

    val webViewRef = remember { arrayOfNulls<WebView>(1) }

    DisposableEffect(Unit) {
        onDispose {
            webViewRef[0]?.let { wv ->
                wv.removeJavascriptInterface("AwradBridge")
                wv.destroy()
            }
            webViewRef[0] = null
        }
    }

    AndroidView(
        modifier = modifier.fillMaxSize(),
        factory = { ctx ->
            WebView(ctx).apply {
                webViewRef[0] = this
                setBackgroundColor(palette.background.toArgb())
                overScrollMode = View.OVER_SCROLL_NEVER
                isVerticalScrollBarEnabled = false
                isHorizontalScrollBarEnabled = false
                settings.apply {
                    javaScriptEnabled = true
                    domStorageEnabled = false
                    allowFileAccess = false
                    allowContentAccess = false
                    cacheMode = WebSettings.LOAD_NO_CACHE
                    useWideViewPort = false
                    loadWithOverviewMode = false
                    textZoom = 100
                }
                addJavascriptInterface(bridge, "AwradBridge")
                webViewClient = LocalMushafWebViewClient(ctx.applicationContext)
                tag = html
                loadDataWithBaseURL("$LOCAL_ORIGIN/", html, "text/html", "UTF-8", null)
            }
        },
        update = { wv ->
            wv.setBackgroundColor(palette.background.toArgb())
            if (wv.tag != html) {
                wv.tag = html
                wv.loadDataWithBaseURL("$LOCAL_ORIGIN/", html, "text/html", "UTF-8", null)
            }
        }
    )
}

private class LocalMushafWebViewClient(
    private val appContext: Context
) : WebViewClient() {

    override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean = true

    override fun shouldInterceptRequest(
        view: WebView?,
        request: WebResourceRequest?
    ): WebResourceResponse? {
        val uri = request?.url ?: return emptyResponse()
        if (uri.scheme == "https" && uri.host == "awrad.local") {
            val path = uri.path?.removePrefix("/").orEmpty()
            if (path.startsWith("mushaf/") && !path.contains("..")) {
                return runCatching {
                    val mime = when {
                        path.endsWith(".woff2") -> "font/woff2"
                        path.endsWith(".svg") -> "image/svg+xml"
                        path.endsWith(".json") -> "application/json"
                        else -> "application/octet-stream"
                    }
                    val stream = appContext.assets.open(path)
                    WebResourceResponse(
                        mime,
                        null,
                        200,
                        "OK",
                        mapOf(
                            "Access-Control-Allow-Origin" to "*",
                            "Cache-Control" to "public, max-age=31536000, immutable"
                        ),
                        stream
                    )
                }.getOrElse { emptyResponse(404) }
            }
        }
        // Strictly block any external request so the offline Mushaf never hits the network.
        return emptyResponse(403)
    }

    private fun emptyResponse(code: Int = 403): WebResourceResponse = WebResourceResponse(
        "text/plain",
        "UTF-8",
        code,
        if (code == 404) "Not Found" else "Blocked",
        emptyMap(),
        ByteArrayInputStream(ByteArray(0))
    )
}

private fun colorToHex(color: androidx.compose.ui.graphics.Color): String {
    val argb = color.toArgb()
    return String.format(Locale.US, "#%06X", 0xFFFFFF and argb)
}

private fun highlightCss(color: HighlightColor, isNight: Boolean): String = when (color) {
    HighlightColor.GOLD -> if (isNight) "rgba(184,143,58,0.34)" else "rgba(244,212,124,0.42)"
    HighlightColor.EMERALD -> if (isNight) "rgba(46,139,117,0.34)" else "rgba(142,214,196,0.42)"
    HighlightColor.SKY -> if (isNight) "rgba(59,126,161,0.34)" else "rgba(156,208,236,0.42)"
    HighlightColor.ROSE -> if (isNight) "rgba(168,82,99,0.34)" else "rgba(242,184,195,0.42)"
}

private fun escapeHtml(text: String): String = text
    .replace("&", "&amp;")
    .replace("<", "&lt;")
    .replace(">", "&gt;")
    .replace("\"", "&quot;")

private fun buildMushafPageHtml(
    layout: MadinahPageLayout,
    surahNameMap: Map<Int, String>,
    juzNumber: Int,
    edition: MadinahEdition,
    highlights: Map<Pair<Int, Int>, QuranHighlight>,
    palette: QuranPaperColors,
    isNight: Boolean,
    fontScaleFactor: Float
): String {
    val bgHex = colorToHex(palette.background)
    val surfaceHex = colorToHex(palette.surface)
    val textHex = colorToHex(palette.text)
    val mutedHex = colorToHex(palette.muted)
    val accentHex = colorToHex(palette.accent)
    val frameBorder = if (isNight) "rgba(116,201,182,0.32)" else "rgba(166,138,76,0.48)"
    val frameInner = if (isNight) "rgba(116,201,182,0.18)" else "rgba(11,79,67,0.28)"
    val headerBg = if (isNight) "rgba(116,201,182,0.10)" else "rgba(196,154,46,0.10)"

    val fontFamily = MadinahLayoutHelper.fontFamily(layout.pageNum, edition)
    val fontPath = MadinahLayoutHelper.fontAssetPath(layout.pageNum, edition)
    val isTajweed = edition == MadinahEdition.TAJWEED_V4
    val paletteName = MadinahLayoutHelper.tajweedPaletteName(layout.pageNum, isNight)
    val paletteOverrides = if (isNight) QCF4_DARK_OVERRIDES else QCF4_LIGHT_OVERRIDES
    val basePalette = if (isNight) 1 else 2

    val safeScale = fontScaleFactor.coerceIn(0.82f, 1.25f)
    val lineFontVw = if (layout.isSpecialOpening) 6.3f * safeScale else 5.55f * safeScale
    val firstSurahId = layout.rows.firstNotNullOfOrNull { row ->
        when (row) {
            is MadinahRow.SurahHeader -> row.surah
            is MadinahRow.Basmala -> row.surah
            is MadinahRow.TextLine -> row.tokens.firstOrNull()?.surah
        }
    } ?: 1
    val topSurahCode = "${String.format(Locale.US, "%03d", firstSurahId)}surah"
    val topSurahFallback = escapeHtml(surahNameMap[firstSurahId] ?: "سورة $firstSurahId")
    val topJuzLabel = "الجزء ${QuranTextHelper.toArabicDigits(juzNumber)}"
    val pageNumLabel = QuranTextHelper.toArabicDigits(layout.pageNum)

    val rowsHtml = buildString {
        for (row in layout.rows) {
            when (row) {
                is MadinahRow.SurahHeader -> {
                    val sCode = "${String.format(Locale.US, "%03d", row.surah)}surah"
                    val sFallback = escapeHtml(surahNameMap[row.surah] ?: "سورة ${row.surah}")
                    append("<div class=\"surah-header\" aria-label=\"").append(sFallback)
                        .append("\"><span class=\"surah-glyph\">").append(sCode).append("</span></div>")
                }
                is MadinahRow.Basmala -> {
                    append("<div class=\"basmala\" role=\"img\" aria-label=\"بسم الله الرحمن الرحيم\"></div>")
                }
                is MadinahRow.TextLine -> {
                    val cls = if (layout.isSpecialOpening) "m-line opening-line" else "m-line"
                    append("<div class=\"").append(cls).append("\">")
                    for (t in row.tokens) {
                        val hl = highlights[t.surah to t.ayah]
                        val hlStyle = if (hl != null) {
                            " style=\"background:${highlightCss(hl.color, isNight)};border-radius:4px;\""
                        } else ""
                        val endCls = if (t.isEnd) " w end" else " w"
                        append("<span class=\"").append(endCls)
                            .append("\" data-s=\"").append(t.surah)
                            .append("\" data-a=\"").append(t.ayah)
                            .append("\"").append(hlStyle).append(">")
                            .append(escapeHtml(t.code))
                            .append("</span>")
                    }
                    append("</div>")
                }
            }
        }
    }

    val tajweedPaletteCss = if (isTajweed) {
        "@font-palette-values $paletteName{font-family:'$fontFamily';base-palette:$basePalette;override-colors:$paletteOverrides;}"
    } else ""

    val glyphFontCss = if (isTajweed) {
        "font-family:'$fontFamily',serif;font-palette:$paletteName;"
    } else {
        "font-family:'$fontFamily',serif;color:$textHex;"
    }

    val legendHtml = if (isTajweed) {
        """
        <div class="legend">
          <span><i style="background:${if (isNight) "#FB7185" else "#B81D3A"}"></i>مد لازم</span>
          <span><i style="background:${if (isNight) "#FBBF24" else "#E07A12"}"></i>مد منفصل/متصل</span>
          <span><i style="background:${if (isNight) "#4ADE80" else "#0E7C3A"}"></i>غنة</span>
          <span><i style="background:${if (isNight) "#38BDF8" else "#0EA5E9"}"></i>قلقلة</span>
          <span><i style="background:${if (isNight) "#60A5FA" else "#15538C"}"></i>إخفاء/إدغام</span>
          <span><i style="background:${if (isNight) "#7D8590" else "#8F969E"}"></i>صامت</span>
        </div>
        """.trimIndent()
    } else ""

    // Note: keep page text hidden until the local QCF font finishes loading so users never
    // see raw PUA glyph boxes during rapid horizontal paging.
    return """
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1.0,maximum-scale=1.0,user-scalable=no" />
<style>
@font-face {
  font-family: '$fontFamily';
  src: url('$LOCAL_ORIGIN/$fontPath') format('woff2');
  font-display: block;
}
@font-face {
  font-family: 'SurahNames';
  src: url('$LOCAL_ORIGIN/mushaf/sura_names.woff2') format('woff2');
  font-display: block;
}
$tajweedPaletteCss
* { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
html, body {
  margin: 0;
  padding: 0;
  width: 100%;
  min-height: 100%;
  background: $bgHex;
  color: $textHex;
  overflow-x: hidden;
  user-select: none;
  font-family: system-ui, -apple-system, sans-serif;
}
.shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  padding: 8px 10px 12px;
}
.top-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  color: $mutedHex;
  padding: 2px 4px 6px;
  line-height: 1.4;
}
.top-surah-glyph {
  font-family: 'SurahNames', serif;
  font-size: 20px;
  line-height: 1.25;
  color: $textHex;
  font-feature-settings: "liga" 1, "clig" 1;
}
.outer-frame {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  border: 2px solid $frameBorder;
  border-radius: 10px;
  padding: 4px;
  background: $bgHex;
}
.inner-frame {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: ${if (layout.isSpecialOpening) "center" else "space-between"};
  border: 1px solid $frameInner;
  border-radius: 7px;
  padding: ${if (layout.isSpecialOpening) "14px 10px" else "8px 6px"};
  gap: ${if (layout.isSpecialOpening) "10px" else "2px"};
  opacity: 0;
  transition: opacity 0.14s ease-out;
}
.inner-frame.ready { opacity: 1; }
.surah-header {
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 4px 2px;
  padding: 8px 14px;
  min-height: 48px;
  border-radius: 8px;
  border: 1.5px solid $frameBorder;
  background: $headerBg;
  color: $accentHex;
  text-align: center;
  overflow: visible;
}
.surah-glyph {
  font-family: 'SurahNames', serif;
  font-weight: 400;
  font-size: 26px;
  line-height: 1.2;
  letter-spacing: 0;
  white-space: nowrap;
  font-feature-settings: "liga" 1, "clig" 1;
}
.basmala {
  display: block;
  height: ${if (layout.isSpecialOpening) "36px" else "30px"};
  aspect-ratio: 17168 / 3372;
  max-width: 84%;
  margin: ${if (layout.isSpecialOpening) "6px auto 10px" else "4px auto 6px"};
  background-color: $textHex;
  -webkit-mask: url('$LOCAL_ORIGIN/mushaf/basmala.svg') center / contain no-repeat;
  mask: url('$LOCAL_ORIGIN/mushaf/basmala.svg') center / contain no-repeat;
}
.m-line {
  $glyphFontCss
  direction: rtl;
  display: flex;
  flex-wrap: nowrap;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  font-size: min(${String.format(Locale.US, "%.2f", lineFontVw)}vw, 28px);
  line-height: 1.62;
  white-space: nowrap;
  overflow: visible;
}
.opening-line {
  justify-content: center;
  gap: 0.16em;
  line-height: 1.85;
}
.w {
  display: inline-block;
  cursor: pointer;
  padding: 0 1px;
}
.w.end { padding: 0 2px; }
.footer-num {
  display: flex;
  justify-content: center;
  padding-top: 8px;
}
.page-pill {
  background: $surfaceHex;
  color: $accentHex;
  border: 1px solid $frameBorder;
  border-radius: 999px;
  padding: 2px 14px;
  font-size: 12px;
  font-weight: 700;
}
.legend {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px 10px;
  padding: 8px 4px 0;
  font-size: 10.5px;
  color: $mutedHex;
}
.legend span { display: inline-flex; align-items: center; gap: 4px; }
.legend i { width: 8px; height: 8px; border-radius: 50%; display: inline-block; }
</style>
</head>
<body>
<div class="shell" id="shell">
  <div class="top-meta">
    <span>$topJuzLabel</span>
    <span class="top-surah-glyph" aria-label="$topSurahFallback">$topSurahCode</span>
  </div>
  <div class="outer-frame">
    <div class="inner-frame" id="page">
      $rowsHtml
    </div>
  </div>
  <div class="footer-num">
    <span class="page-pill">$pageNumLabel</span>
  </div>
  $legendHtml
</div>
<script>
(function() {
  var pageEl = document.getElementById('page');
  function reveal() { if (pageEl) pageEl.classList.add('ready'); }
  if (document.fonts && document.fonts.load) {
    Promise.all([
      document.fonts.load("20px '$fontFamily'"),
      document.fonts.load("24px 'SurahNames'", "$topSurahCode")
    ]).then(reveal, reveal);
    setTimeout(reveal, 600);
  } else {
    reveal();
  }
  document.getElementById('shell').addEventListener('click', function(e) {
    var target = e.target;
    if (target && target.getAttribute && target.getAttribute('data-s')) {
      var s = parseInt(target.getAttribute('data-s'), 10);
      var a = parseInt(target.getAttribute('data-a'), 10);
      if (window.AwradBridge && s > 0 && a > 0) {
        e.stopPropagation();
        window.AwradBridge.onAyahTap(s, a);
        return;
      }
    }
    if (window.AwradBridge) window.AwradBridge.onBlankTap();
  });
})();
</script>
</body>
</html>
""".trimIndent()
}
