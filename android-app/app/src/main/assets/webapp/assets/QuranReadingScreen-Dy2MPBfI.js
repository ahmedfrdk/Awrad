import { c as createLucideIcon, a1 as idbGet, $ as STORES, _ as idbSet, aN as parseTajweedText, t as toArabicDigits, j as jsxRuntimeExports, aO as getTajweedColor, M as React, aP as TAJWEED_LEGEND_COLUMNS, r as reactExports, D as getSurahById, a5 as SlidersHorizontal, R as RotateCcw, b as ChevronLeft, C as Check, P as Plus, aQ as shouldHideAyahInHifz, aR as getJuzArabicName, aS as getQcfTajweedPaletteName, aT as TAJWEED_DARK_PALETTE, aU as TAJWEED_LIGHT_PALETTE, aV as getQcfClassicPaletteName, aW as getQcfTajweedFontFamily, aX as colorIntToHex, aY as HIGHLIGHT_SWATCHES, aZ as getReciterById, z as downloadService, X, G as Pause, a_ as Headphones, e as Copy, S as Share2, I as Play, a$ as UNIFIED_RECITERS, b0 as Repeat, L as LoaderCircle, Q as Download, b1 as isAbortError, O as useBackButton, K as normalizeArabic, b2 as SURAHS_DATA, E as getSurahNameArabic, b3 as getPrimarySurahForPage, b4 as TOTAL_QURAN_PAGES, a7 as useSettings, u as useToast, b5 as madinahPageService, q as Sun, b6 as QURAN_PAPER_THEMES, b7 as TAJWEED_LEGEND_GROUPS, b8 as clampHifzRange, U as AYAH_CARD_THEMES, b9 as renderAyahCardToCanvas, W as shareCardImage, Y as exportCardImage, Z as copyCardText, ba as getQuranFontMeta, at as wirdService, y as audioService, bb as quranService } from "./index-BJl7sYVU.js";
import { t as tafsirService } from "./tafsirService-BejFMHN-.js";
import { A as ArrowRight } from "./arrow-right-v0B63ARF.js";
import { L as List, C as ChevronRight } from "./list-v4d4ZWDu.js";
import { P as Palette } from "./palette-Ce1XpgTF.js";
import { S as Square } from "./square-BnfZQIEH.js";
import { B as Bookmark } from "./bookmark-5v1DwLv3.js";
import { a as EyeOff, E as Eye } from "./eye-DcYO8Ws1.js";
import { S as StickyNote, B as BookOpenText, H as Highlighter } from "./sticky-note-6tjYMCIz.js";
import { C as CircleCheck } from "./circle-check-lg--masV.js";
import { W as WifiOff } from "./wifi-off-BQYDr18X.js";
import { T as Trash2 } from "./trash-2-8vqJQiT8.js";
import { S as Search } from "./search-F4-NCEpU.js";
import { M as Modal } from "./Modal-XqpILMf4.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$3 = [
  ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }],
  ["path", { d: "M12 3v18", key: "108xh3" }]
];
const Columns2 = createLucideIcon("columns-2", __iconNode$3);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$2 = [
  ["circle", { cx: "12", cy: "12", r: "1", key: "41hilf" }],
  ["circle", { cx: "19", cy: "12", r: "1", key: "1wjl8i" }],
  ["circle", { cx: "5", cy: "12", r: "1", key: "1pcz8c" }]
];
const Ellipsis = createLucideIcon("ellipsis", __iconNode$2);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [
  ["path", { d: "M12 2v8", key: "1q4o3n" }],
  ["path", { d: "m16 6-4 4-4-4", key: "6wukr" }],
  ["rect", { width: "20", height: "8", x: "2", y: "14", rx: "2", key: "w68u3i" }],
  ["path", { d: "M6 18h.01", key: "uhywen" }],
  ["path", { d: "M10 18h.01", key: "h775k" }]
];
const HardDriveDownload = createLucideIcon("hard-drive-download", __iconNode$1);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["path", { d: "M12 20h9", key: "t2du7b" }],
  [
    "path",
    {
      d: "M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z",
      key: "1ykcvy"
    }
  ],
  ["path", { d: "m15 5 3 3", key: "1w25hb" }]
];
const PencilLine = createLucideIcon("pencil-line", __iconNode);
const memoryPageCache = /* @__PURE__ */ new Map();
function buildMapFromAyahs(ayahs) {
  const map = /* @__PURE__ */ new Map();
  for (const a of ayahs) {
    map.set(`${a.surah}_${a.ayah}`, parseTajweedText(a.text));
  }
  return map;
}
const tajweedService = {
  async loadPageTajweed(pageNum) {
    var _a;
    const safePage = Math.max(1, Math.min(604, pageNum));
    const cached = memoryPageCache.get(safePage);
    if (cached) return cached;
    const cacheKey = `tajweed_page_${safePage}`;
    try {
      const stored = await idbGet(
        STORES.QURAN_CACHE,
        cacheKey
      );
      if (stored && stored.length > 0) {
        const map2 = buildMapFromAyahs(stored);
        memoryPageCache.set(safePage, map2);
        return map2;
      }
    } catch {
    }
    const res = await fetch(`https://api.alquran.cloud/v1/page/${safePage}/quran-tajweed`);
    if (!res.ok) {
      throw new Error("تعذر تحميل ألوان التجويد لهذه الصفحة. تحقق من الاتصال بالإنترنت.");
    }
    const json = await res.json();
    const rawAyahs = (((_a = json.data) == null ? void 0 : _a.ayahs) ?? []).map((a) => ({
      surah: a.surah.number,
      ayah: a.numberInSurah,
      text: a.text
    }));
    if (rawAyahs.length > 0) {
      idbSet(STORES.QURAN_CACHE, cacheKey, rawAyahs).catch(() => void 0);
    }
    const map = buildMapFromAyahs(rawAyahs);
    memoryPageCache.set(safePage, map);
    return map;
  }
};
const IslamicFrame = ({
  title,
  rightText,
  leftText,
  surahNumber,
  verseCount,
  variant = "classic",
  isDark = false,
  frameColor,
  bgColor,
  textColor,
  compact = false
}) => {
  if (variant === "classic") {
    const gold2 = frameColor ?? (isDark ? "#D9B96D" : "#B58E3E");
    const goldSoft = isDark ? "rgba(217,185,109,0.42)" : "rgba(181,142,62,0.52)";
    const lapis = isDark ? "#10283D" : "#1B3B5A";
    const lapisDeep = isDark ? "#091A29" : "#10263B";
    const lapisMid = isDark ? "#1B4366" : "#26537C";
    const plateBg = bgColor ?? (isDark ? "#121B22" : "#FCF8EE");
    const ink2 = textColor ?? (isDark ? "#F1EDE2" : "#13181E");
    const displayRight = rightText ?? (typeof surahNumber === "number" ? `ترتيبها ${toArabicDigits(surahNumber)}` : void 0);
    const displayLeft = leftText ?? (typeof verseCount === "number" ? `${toArabicDigits(verseCount)} آية` : void 0);
    const heightCls2 = compact ? "h-[42px] sm:h-[50px]" : "h-[56px] sm:h-[64px]";
    const hasSurahCalligraphy2 = typeof surahNumber === "number" && surahNumber >= 1 && surahNumber <= 114;
    const surahLigature2 = hasSurahCalligraphy2 ? `${String(surahNumber).padStart(3, "0")}surah` : null;
    return /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: `relative w-full overflow-hidden rounded-[4px] ${heightCls2} ${compact ? "my-0" : "my-5 sm:my-7"} flex items-center justify-center`,
        style: {
          backgroundColor: lapis,
          border: `1.5px solid ${lapisDeep}`,
          boxShadow: `inset 0 0 0 1px ${gold2}`
        },
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "svg",
            {
              "aria-hidden": "true",
              className: "pointer-events-none absolute inset-0 w-full h-full",
              preserveAspectRatio: "none",
              viewBox: "0 0 600 60",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "rect",
                  {
                    x: "2.5",
                    y: "2.5",
                    width: "595",
                    height: "55",
                    fill: "none",
                    stroke: gold2,
                    strokeWidth: "0.9",
                    opacity: "0.82"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx("line", { x1: "0", y1: "6.5", x2: "600", y2: "6.5", stroke: gold2, strokeWidth: "0.6", opacity: "0.5" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("line", { x1: "0", y1: "53.5", x2: "600", y2: "53.5", stroke: gold2, strokeWidth: "0.6", opacity: "0.5" }),
                [14, 64, 114, 164, 436, 486, 536, 586].map((cx) => /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "path",
                    {
                      d: `M${cx} 9 L${cx + 12} 30 L${cx} 51 L${cx - 12} 30 Z`,
                      fill: lapisMid,
                      stroke: gold2,
                      strokeWidth: "0.85",
                      opacity: "0.9"
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "path",
                    {
                      d: `M${cx} 16 L${cx + 6.5} 30 L${cx} 44 L${cx - 6.5} 30 Z`,
                      fill: "none",
                      stroke: gold2,
                      strokeWidth: "0.6",
                      opacity: "0.65"
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx, cy: "30", r: "2.6", fill: gold2, opacity: "0.9" })
                ] }, cx)),
                [39, 89, 139, 461, 511, 561].map((x) => /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: x, cy: "15", r: "1.4", fill: gold2, opacity: "0.7" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: x, cy: "30", r: "2", fill: gold2, opacity: "0.55" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: x, cy: "45", r: "1.4", fill: gold2, opacity: "0.7" })
                ] }, `dot-${x}`))
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative z-10 w-full h-full flex items-center justify-between px-2.5 sm:px-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center justify-start min-w-0 shrink-0", children: displayRight && /* @__PURE__ */ jsxRuntimeExports.jsx(
              "span",
              {
                className: "px-2 sm:px-2.5 py-0.5 rounded-[3px] text-[9px] sm:text-[10px] font-bold font-tajawal whitespace-nowrap tabular-nums",
                style: {
                  backgroundColor: lapisDeep,
                  border: `1px solid ${goldSoft}`,
                  color: "#F7F1E1"
                },
                children: displayRight
              }
            ) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative flex items-center justify-center px-6 sm:px-9 h-[90%] shrink-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "svg",
                {
                  "aria-hidden": "true",
                  className: "absolute inset-0 w-full h-full",
                  preserveAspectRatio: "none",
                  viewBox: "0 0 240 48",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "path",
                      {
                        d: "M22 1.5 L218 1.5 C222 12, 229 19, 238 24 C229 29, 222 36, 218 46.5 L22 46.5 C18 36, 11 29, 2 24 C11 19, 18 12, 22 1.5 Z",
                        fill: plateBg,
                        stroke: lapisDeep,
                        strokeWidth: "2.1"
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "path",
                      {
                        d: "M25 4.8 L215 4.8 C218.5 13, 224 19.5, 231.5 24 C224 28.5, 218.5 35, 215 43.2 L25 43.2 C21.5 35, 16 28.5, 8.5 24 C16 19.5, 21.5 13, 25 4.8 Z",
                        fill: "none",
                        stroke: gold2,
                        strokeWidth: "1.1"
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "15", cy: "24", r: "2.2", fill: gold2 }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "225", cy: "24", r: "2.2", fill: gold2 })
                  ]
                }
              ),
              surahLigature2 ? /* @__PURE__ */ jsxRuntimeExports.jsx(
                "span",
                {
                  "aria-label": title,
                  className: `relative z-10 font-surah-name leading-none whitespace-nowrap px-2 ${compact ? "text-[23px] sm:text-[28px]" : "text-[30px] sm:text-[36px]"}`,
                  style: { color: ink2 },
                  children: surahLigature2
                }
              ) : /* @__PURE__ */ jsxRuntimeExports.jsx(
                "span",
                {
                  className: `relative z-10 font-amiri font-bold leading-normal whitespace-nowrap px-2 ${compact ? "text-[16px] sm:text-[19px]" : "text-[21px] sm:text-[25px]"}`,
                  style: { color: ink2 },
                  children: title
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center justify-end min-w-0 shrink-0", children: displayLeft && /* @__PURE__ */ jsxRuntimeExports.jsx(
              "span",
              {
                className: "px-2 sm:px-2.5 py-0.5 rounded-[3px] text-[9px] sm:text-[10px] font-bold font-tajawal whitespace-nowrap tabular-nums",
                style: {
                  backgroundColor: lapisDeep,
                  border: `1px solid ${goldSoft}`,
                  color: "#F7F1E1"
                },
                children: displayLeft
              }
            ) })
          ] })
        ]
      }
    );
  }
  const gold = isDark ? "#D9B96D" : "#C9A23D";
  const emeraldBase = isDark ? "#0E3B25" : "#0E723B";
  const emeraldDeep = isDark ? "#082416" : "#084C26";
  const emeraldHighlight = isDark ? "#1A5E3B" : "#1E9552";
  const cartoucheBg = isDark ? "#141D19" : "#FFFDF8";
  const ink = textColor ?? (isDark ? "#F1EDE2" : "#131614");
  const showMedallions = typeof surahNumber === "number" && typeof verseCount === "number";
  const hasSurahCalligraphy = typeof surahNumber === "number" && surahNumber >= 1 && surahNumber <= 114;
  const surahLigature = hasSurahCalligraphy ? `${String(surahNumber).padStart(3, "0")}surah` : null;
  const heightCls = compact ? "h-[42px] sm:h-[50px]" : "h-[56px] sm:h-[64px]";
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: `relative w-full overflow-hidden rounded-[4px] ${heightCls} ${compact ? "my-0" : "my-5 sm:my-7"} flex items-center justify-center`,
      style: {
        backgroundColor: emeraldBase,
        border: `1.5px solid ${emeraldDeep}`,
        boxShadow: `inset 0 0 0 1px ${gold}`
      },
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "svg",
          {
            "aria-hidden": "true",
            className: "pointer-events-none absolute inset-0 w-full h-full",
            preserveAspectRatio: "none",
            viewBox: "0 0 600 60",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "rect",
                {
                  x: "2",
                  y: "2",
                  width: "596",
                  height: "56",
                  fill: "none",
                  stroke: gold,
                  strokeWidth: "1",
                  opacity: "0.85"
                }
              ),
              [0, 48, 96, 144, 412, 460, 508, 556].map((x) => /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { transform: `translate(${x}, 0)`, children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "path",
                  {
                    d: "M24 6 C14 14, 14 26, 24 30 C34 26, 34 14, 24 6 Z",
                    fill: emeraldHighlight,
                    stroke: gold,
                    strokeWidth: "0.9",
                    opacity: "0.9"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "path",
                  {
                    d: "M24 54 C14 46, 14 34, 24 30 C34 34, 34 46, 24 54 Z",
                    fill: emeraldHighlight,
                    stroke: gold,
                    strokeWidth: "0.9",
                    opacity: "0.9"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "24", cy: "30", r: "3.4", fill: gold, opacity: "0.85" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "path",
                  {
                    d: "M4 16 Q14 24 4 30 Q14 36 4 44",
                    fill: "none",
                    stroke: emeraldDeep,
                    strokeWidth: "1.2",
                    opacity: "0.7"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "path",
                  {
                    d: "M44 16 Q34 24 44 30 Q34 36 44 44",
                    fill: "none",
                    stroke: emeraldDeep,
                    strokeWidth: "1.2",
                    opacity: "0.7"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "8", cy: "10", r: "1.4", fill: gold, opacity: "0.8" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "40", cy: "50", r: "1.4", fill: gold, opacity: "0.8" })
              ] }, x)),
              /* @__PURE__ */ jsxRuntimeExports.jsx("line", { x1: "0", y1: "6", x2: "600", y2: "6", stroke: gold, strokeWidth: "0.7", opacity: "0.55" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("line", { x1: "0", y1: "54", x2: "600", y2: "54", stroke: gold, strokeWidth: "0.7", opacity: "0.55" })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative z-10 w-full h-full flex items-center justify-between px-2.5 sm:px-5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center justify-start min-w-0 shrink-0", children: showMedallions ? /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "div",
            {
              className: "flex flex-col items-center justify-center rounded-full text-center leading-none shrink-0",
              style: {
                width: compact ? 30 : 40,
                height: compact ? 30 : 40,
                backgroundColor: emeraldDeep,
                border: `1.5px solid ${gold}`,
                boxShadow: `0 0 0 1.5px ${emeraldBase}`,
                color: "#FBF8EF"
              },
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "span",
                  {
                    className: "font-tajawal font-medium",
                    style: { fontSize: compact ? "6.5px" : "8px", lineHeight: 1 },
                    children: "ترتيبها"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "span",
                  {
                    className: "font-amiri font-bold tabular-nums",
                    style: { fontSize: compact ? "10px" : "12.5px", lineHeight: 1.05, color: gold },
                    children: toArabicDigits(surahNumber)
                  }
                )
              ]
            }
          ) : rightText ? /* @__PURE__ */ jsxRuntimeExports.jsx(
            "span",
            {
              className: "px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold font-tajawal whitespace-nowrap",
              style: {
                backgroundColor: emeraldDeep,
                border: `1px solid ${gold}`,
                color: "#FBF8EF"
              },
              children: rightText
            }
          ) : null }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative flex items-center justify-center px-5 sm:px-8 h-[90%] shrink-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "svg",
              {
                "aria-hidden": "true",
                className: "absolute inset-0 w-full h-full",
                preserveAspectRatio: "none",
                viewBox: "0 0 220 48",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "path",
                    {
                      d: "M20 1.5 L200 1.5 Q204 12 218 24 Q204 36 200 46.5 L20 46.5 Q16 36 2 24 Q16 12 20 1.5 Z",
                      fill: cartoucheBg,
                      stroke: emeraldDeep,
                      strokeWidth: "2.1"
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "path",
                    {
                      d: "M23 4.8 L197 4.8 Q200 13 212 24 Q200 35 197 43.2 L23 43.2 Q20 35 8 24 Q20 13 23 4.8 Z",
                      fill: "none",
                      stroke: gold,
                      strokeWidth: "1.1"
                    }
                  )
                ]
              }
            ),
            surahLigature ? /* @__PURE__ */ jsxRuntimeExports.jsx(
              "span",
              {
                "aria-label": title,
                className: `relative z-10 font-surah-name leading-none whitespace-nowrap px-2 ${compact ? "text-[23px] sm:text-[28px]" : "text-[30px] sm:text-[36px]"}`,
                style: { color: ink },
                children: surahLigature
              }
            ) : /* @__PURE__ */ jsxRuntimeExports.jsx(
              "span",
              {
                className: `relative z-10 font-amiri font-bold leading-normal whitespace-nowrap px-2 ${compact ? "text-[16px] sm:text-[19px]" : "text-[21px] sm:text-[25px]"}`,
                style: { color: ink },
                children: title
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center justify-end min-w-0 shrink-0", children: showMedallions ? /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "div",
            {
              className: "flex flex-col items-center justify-center rounded-full text-center leading-none shrink-0",
              style: {
                width: compact ? 30 : 40,
                height: compact ? 30 : 40,
                backgroundColor: emeraldDeep,
                border: `1.5px solid ${gold}`,
                boxShadow: `0 0 0 1.5px ${emeraldBase}`,
                color: "#FBF8EF"
              },
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "span",
                  {
                    className: "font-tajawal font-medium",
                    style: { fontSize: compact ? "6.5px" : "8px", lineHeight: 1 },
                    children: "آياتها"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "span",
                  {
                    className: "font-amiri font-bold tabular-nums",
                    style: { fontSize: compact ? "10px" : "12.5px", lineHeight: 1.05, color: gold },
                    children: toArabicDigits(verseCount)
                  }
                )
              ]
            }
          ) : leftText ? /* @__PURE__ */ jsxRuntimeExports.jsx(
            "span",
            {
              className: "px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold font-tajawal whitespace-nowrap tabular-nums",
              style: {
                backgroundColor: emeraldDeep,
                border: `1px solid ${gold}`,
                color: "#FBF8EF"
              },
              children: leftText
            }
          ) : null })
        ] })
      ]
    }
  );
};
function classifyAyahAnnotations(items) {
  if (!items || items.length === 0) {
    return {
      hasNote: false,
      hasColorHighlight: false,
      isNoteOnly: false,
      highlightColor: 0,
      noteText: ""
    };
  }
  const noteItem = items.find((h) => h.note && h.note.trim().length > 0);
  const colorItem = items.find((h) => h.color > 0);
  const primary = colorItem ?? noteItem ?? items[0];
  const hasNote = Boolean(noteItem);
  const hasColorHighlight = Boolean(colorItem);
  return {
    hasNote,
    hasColorHighlight,
    isNoteOnly: hasNote && !hasColorHighlight,
    highlightColor: (colorItem == null ? void 0 : colorItem.color) ?? 0,
    noteText: (noteItem == null ? void 0 : noteItem.note.trim()) ?? "",
    primary
  };
}
function computeCenteredScrollTop(containerHeight, itemOffsetTop, itemHeight, scrollHeight) {
  const maxScroll = Math.max(0, scrollHeight - containerHeight);
  const ideal = itemOffsetTop - containerHeight / 2 + itemHeight / 2;
  return Math.max(0, Math.min(maxScroll, Math.round(ideal)));
}
const QCF2_V4_SPIKE_FIXES = {
  // Page 3, Surah Al-Baqarah 2:14 (مَعَكُمْ): upward spike in QCF2
  3: /* @__PURE__ */ new Set(["ﲶ"]),
  // Page 11, Surah Al-Baqarah 2:72 (فِيهَا صلى): upward spike in QCF2
  11: /* @__PURE__ */ new Set(["ﱲﱳ"]),
  // Page 55, Surah Aal-Imran 3:38 (ذُرِّيَّةً): downward spike in QCF2
  55: /* @__PURE__ */ new Set(["ﱌ"]),
  // Page 101, Surah An-Nisa 4:147 (اللَّهُ): downward spike in QCF2
  101: /* @__PURE__ */ new Set(["ﳊ"])
};
function shouldUseV4GlyphForClassicToken(pageNum, code) {
  const set = QCF2_V4_SPIKE_FIXES[pageNum];
  if (!set) return false;
  return set.has(code);
}
const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const SNAP_RESET_THRESHOLD = 1.06;
function clampZoomScale(scale) {
  if (!Number.isFinite(scale)) return MIN_ZOOM;
  return Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, scale));
}
function clampZoomOffset(scale, x, y, width, height) {
  const safeScale = clampZoomScale(scale);
  if (safeScale <= 1.001) {
    return { x: 0, y: 0 };
  }
  const maxX = Math.max(0, width * (safeScale - 1) / 2);
  const maxY = Math.max(0, height * (safeScale - 1) / 2);
  return {
    x: Math.max(-maxX, Math.min(maxX, x)),
    y: Math.max(-maxY, Math.min(maxY, y))
  };
}
function computePinchTransform(params) {
  const { startScale, startOffset, startDist, currentDist, startMid, currentMid, rect } = params;
  if (startDist <= 0 || rect.width <= 0 || rect.height <= 0) {
    return {
      scale: clampZoomScale(startScale),
      offset: clampZoomOffset(startScale, startOffset.x, startOffset.y, rect.width, rect.height)
    };
  }
  const nextScale = clampZoomScale(startScale * (currentDist / startDist));
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  const relStartX = startMid.x - centerX;
  const relStartY = startMid.y - centerY;
  const ratio = nextScale / startScale;
  const rawX = currentMid.x - centerX - (relStartX - startOffset.x) * ratio;
  const rawY = currentMid.y - centerY - (relStartY - startOffset.y) * ratio;
  return {
    scale: nextScale,
    offset: clampZoomOffset(nextScale, rawX, rawY, rect.width, rect.height)
  };
}
function computeWheelZoomTransform(params) {
  const { currentScale, currentOffset, targetScale, focalPoint, rect } = params;
  const nextScale = clampZoomScale(targetScale);
  if (nextScale <= 1.001) {
    return { scale: MIN_ZOOM, offset: { x: 0, y: 0 } };
  }
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  const relX = focalPoint.x - centerX;
  const relY = focalPoint.y - centerY;
  const ratio = nextScale / currentScale;
  const rawX = relX - (relX - currentOffset.x) * ratio;
  const rawY = relY - (relY - currentOffset.y) * ratio;
  return {
    scale: nextScale,
    offset: clampZoomOffset(nextScale, rawX, rawY, rect.width, rect.height)
  };
}
function shouldSnapResetZoom(scale) {
  return scale < SNAP_RESET_THRESHOLD;
}
function getTouchDistance(p1, p2) {
  return Math.hypot(p2.clientX - p1.clientX, p2.clientY - p1.clientY);
}
function getTouchMidpoint(p1, p2) {
  return {
    x: (p1.clientX + p2.clientX) / 2,
    y: (p1.clientY + p2.clientY) / 2
  };
}
const STANDALONE_PAUSE_RE = /^[\u06D6-\u06DC\u06E9]+$/;
const RUB_EL_HIZB_RE = /^[\u06DE]+$/;
function plainWordText(word) {
  return word.map((s) => s.text).join("").trim();
}
function appendWordSegments(target, extra, spacer = " ") {
  if (spacer) {
    target.push({ text: spacer });
  }
  for (const seg of extra) {
    const last = target[target.length - 1];
    if (last && last.rule === seg.rule) {
      last.text += seg.text;
    } else {
      target.push(seg.rule ? { text: seg.text, rule: seg.rule } : { text: seg.text });
    }
  }
}
function splitTajweedSegmentsIntoWords(segments) {
  const rawWords = [];
  let current = [];
  const flush = () => {
    if (current.length > 0) {
      rawWords.push(current);
      current = [];
    }
  };
  for (const seg of segments) {
    const clean = seg.text.replace(/\u200C/g, "");
    if (!clean) continue;
    const parts = clean.split(/(\s+)/);
    for (const part of parts) {
      if (!part) continue;
      if (/^\s+$/.test(part)) {
        flush();
      } else {
        const last = current[current.length - 1];
        if (last && last.rule === seg.rule) {
          last.text += part;
        } else {
          current.push(seg.rule ? { text: part, rule: seg.rule } : { text: part });
        }
      }
    }
  }
  flush();
  const merged = [];
  let pendingPrefix = null;
  for (const word of rawWords) {
    const plain = plainWordText(word);
    if (!plain) continue;
    if (RUB_EL_HIZB_RE.test(plain)) {
      if (pendingPrefix) {
        appendWordSegments(pendingPrefix, word, "");
      } else {
        pendingPrefix = [...word];
      }
      continue;
    }
    if (STANDALONE_PAUSE_RE.test(plain) && merged.length > 0) {
      appendWordSegments(merged[merged.length - 1], word, " ");
      continue;
    }
    if (pendingPrefix) {
      const combined = [...pendingPrefix];
      appendWordSegments(combined, word, " ");
      merged.push(combined);
      pendingPrefix = null;
    } else {
      merged.push(word);
    }
  }
  if (pendingPrefix) {
    if (merged.length > 0) {
      appendWordSegments(merged[merged.length - 1], pendingPrefix, " ");
    } else {
      merged.push(pendingPrefix);
    }
  }
  return merged;
}
function buildTajweedMadinahRows(layout, tajweedMap) {
  if (!layout || !tajweedMap || tajweedMap.size === 0) return null;
  const wordsByVerse = /* @__PURE__ */ new Map();
  const cursorByVerse = /* @__PURE__ */ new Map();
  for (const [verseKey, segs] of tajweedMap.entries()) {
    wordsByVerse.set(verseKey, splitTajweedSegmentsIntoWords(segs));
    cursorByVerse.set(verseKey, 0);
  }
  const totalSlotsByVerse = /* @__PURE__ */ new Map();
  const seenSlotsByVerse = /* @__PURE__ */ new Map();
  for (const row of layout.rows) {
    if (row.type !== "text") continue;
    for (const tok of row.tokens) {
      if (!tok.isEnd) {
        totalSlotsByVerse.set(tok.verseKey, (totalSlotsByVerse.get(tok.verseKey) ?? 0) + 1);
      }
    }
  }
  const outRows = [];
  let matchedWords = 0;
  for (let rIdx = 0; rIdx < layout.rows.length; rIdx += 1) {
    const row = layout.rows[rIdx];
    if (row.type === "surah-header") {
      outRows.push({ type: "surah-header", surah: row.surah, lineNumber: row.lineNumber });
      continue;
    }
    if (row.type === "basmala") {
      outRows.push({ type: "basmala", surah: row.surah, lineNumber: row.lineNumber });
      continue;
    }
    const lineTokens = [];
    for (const tok of row.tokens) {
      if (tok.isEnd) {
        lineTokens.push({
          type: "end",
          verseKey: tok.verseKey,
          surah: tok.surah,
          ayah: tok.ayah
        });
        continue;
      }
      const words = wordsByVerse.get(tok.verseKey);
      if (!words || words.length === 0) continue;
      const cursor = cursorByVerse.get(tok.verseKey) ?? 0;
      const seen = (seenSlotsByVerse.get(tok.verseKey) ?? 0) + 1;
      seenSlotsByVerse.set(tok.verseKey, seen);
      const totalSlots = totalSlotsByVerse.get(tok.verseKey) ?? seen;
      if (cursor >= words.length) continue;
      const wordSegs = words[cursor].map(
        (s) => s.rule ? { text: s.text, rule: s.rule } : { text: s.text }
      );
      let nextCursor = cursor + 1;
      if (seen === totalSlots && nextCursor < words.length) {
        while (nextCursor < words.length) {
          appendWordSegments(wordSegs, words[nextCursor], " ");
          nextCursor += 1;
        }
      }
      cursorByVerse.set(tok.verseKey, nextCursor);
      matchedWords += 1;
      lineTokens.push({
        type: "word",
        verseKey: tok.verseKey,
        surah: tok.surah,
        ayah: tok.ayah,
        segments: wordSegs
      });
    }
    if (lineTokens.length > 0) {
      const nextRow = layout.rows[rIdx + 1];
      const isLastBeforeHeaderOrEnd = !nextRow || nextRow.type === "surah-header";
      const wordCount = lineTokens.filter((t) => t.type === "word").length;
      const shouldCenter = layout.isSpecialOpening || isLastBeforeHeaderOrEnd && wordCount <= 4;
      outRows.push({
        type: "text",
        lineNumber: row.lineNumber,
        tokens: lineTokens,
        shouldCenter
      });
    }
  }
  return matchedWords > 0 ? outRows : null;
}
const AyahMarker = ({
  number,
  color,
  hasNote = false,
  noteColor
}) => {
  const outerStroke = hasNote && noteColor ? noteColor : color;
  const digits = toArabicDigits(number);
  const fontSize = digits.length >= 3 ? 9 : digits.length === 2 ? 10.5 : 12;
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "span",
    {
      className: "inline-flex items-center justify-center align-middle ms-[0.12em] me-[0.06em] select-none",
      style: { width: "1.18em", height: "1.18em" },
      "aria-label": `آية ${number}`,
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs("svg", { viewBox: "0 0 36 36", className: "w-full h-full overflow-visible", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "path",
          {
            d: "M18 1.5 L21.8 6.8 L28.4 5.8 L29.2 12.2 L34.5 18 L29.2 23.8 L28.4 30.2 L21.8 29.2 L18 34.5 L14.2 29.2 L7.6 30.2 L6.8 23.8 L1.5 18 L6.8 12.2 L7.6 5.8 L14.2 6.8 Z",
            fill: "none",
            stroke: outerStroke,
            strokeWidth: "1.65",
            strokeLinejoin: "round"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "circle",
          {
            cx: "18",
            cy: "18",
            r: "9.8",
            fill: "none",
            stroke: outerStroke,
            strokeWidth: "0.95",
            opacity: "0.72"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "text",
          {
            x: "18",
            y: "18.7",
            textAnchor: "middle",
            dominantBaseline: "central",
            fill: hasNote && noteColor ? noteColor : "currentColor",
            fontFamily: "Amiri, serif",
            fontWeight: "700",
            fontSize,
            children: digits
          }
        )
      ] })
    }
  );
};
const BasmalaCalligraphy = ({
  color,
  heightPx = 30,
  className = ""
}) => {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      role: "img",
      "aria-label": "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ",
      className: `mx-auto max-w-[88%] select-none pointer-events-none ${className}`,
      style: {
        height: `${heightPx}px`,
        aspectRatio: "17168 / 3372",
        backgroundColor: color,
        WebkitMaskImage: "url('/mushaf/basmala.svg')",
        WebkitMaskSize: "contain",
        WebkitMaskRepeat: "no-repeat",
        WebkitMaskPosition: "center",
        maskImage: "url('/mushaf/basmala.svg')",
        maskSize: "contain",
        maskRepeat: "no-repeat",
        maskPosition: "center"
      }
    }
  );
};
const QuranTajweedText = ({
  segments,
  fallbackText,
  isDark
}) => {
  if (!segments || segments.length === 0) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx(jsxRuntimeExports.Fragment, { children: fallbackText.replace(/\u200C/g, "") });
  }
  const runs = [];
  for (const seg of segments) {
    const clean = seg.text.replace(/\u200C/g, "");
    if (!clean) continue;
    const color = getTajweedColor(seg.rule, isDark);
    const prev = runs[runs.length - 1];
    if (prev && prev.color === color) {
      prev.text += clean;
    } else {
      runs.push({ text: clean, color });
    }
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx(jsxRuntimeExports.Fragment, { children: runs.map(
    (run, idx) => run.color ? /* @__PURE__ */ jsxRuntimeExports.jsx("span", { style: { color: run.color }, children: run.text }, idx) : /* @__PURE__ */ jsxRuntimeExports.jsx(React.Fragment, { children: run.text }, idx)
  ) });
};
const TajweedLegendStrip = ({
  isDark,
  onOpenFullLegend
}) => {
  const borderColor = isDark ? "rgba(217,185,109,0.28)" : "rgba(14,114,59,0.26)";
  const dividerColor = isDark ? "rgba(217,185,109,0.24)" : "rgba(14,114,59,0.22)";
  const bg = isDark ? "rgba(14,59,37,0.32)" : "rgba(14,114,59,0.04)";
  const textColor = isDark ? "#DCE4DF" : "#1E2421";
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "button",
    {
      type: "button",
      onClick: (e) => {
        e.stopPropagation();
        onOpenFullLegend();
      },
      title: "اضغط لعرض شرح مفصّل لأحكام وألوان التجويد",
      className: "w-full shrink-0 grid items-center py-[3px] sm:py-1 px-1 text-right cursor-pointer hover:opacity-85 transition-opacity border-t",
      style: {
        gridTemplateColumns: TAJWEED_LEGEND_COLUMNS.map((c) => c.compactWidth).join(" "),
        backgroundColor: bg,
        borderColor,
        color: textColor
      },
      children: TAJWEED_LEGEND_COLUMNS.map((col, idx) => /* @__PURE__ */ jsxRuntimeExports.jsx(
        "div",
        {
          className: "flex flex-col justify-center gap-0.5 px-1 sm:px-2 min-w-0",
          style: {
            borderRight: idx > 0 ? `1px solid ${dividerColor}` : void 0
          },
          children: col.rows.map((item) => {
            const dotColor = isDark ? item.darkColor : item.lightColor;
            return /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "span",
              {
                className: "flex items-center gap-1 min-w-0 leading-[1.25] font-tajawal font-semibold",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "span",
                    {
                      "aria-hidden": "true",
                      className: "w-[7px] h-[7px] sm:w-2 sm:h-2 rounded-full shrink-0",
                      style: { backgroundColor: dotColor }
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate text-[7.5px] sm:hidden", children: item.shortMobile }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "hidden sm:inline truncate text-[9.5px]", children: item.label })
                ]
              },
              item.label
            );
          })
        },
        col.id
      ))
    }
  );
};
function buildOrnateBorderBg(isDark) {
  const bg = isDark ? "%230F3A25" : "%230E723B";
  const gold = isDark ? "%23D9B96D" : "%23D4AF37";
  const teal = isDark ? "%23236B58" : "%23269984";
  const cream = isDark ? "%2318231D" : "%23FFFDF6";
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 16 16'><rect width='16' height='16' fill='${bg}'/><path d='M8 1 L15 8 L8 15 L1 8 Z' fill='${gold}'/><path d='M8 3.2 L12.8 8 L8 12.8 L3.2 8 Z' fill='${teal}'/><path d='M8 5.6 L10.4 8 L8 10.4 L5.6 8 Z' fill='${cream}'/><circle cx='0' cy='0' r='1.6' fill='${gold}'/><circle cx='16' cy='0' r='1.6' fill='${gold}'/><circle cx='0' cy='16' r='1.6' fill='${gold}'/><circle cx='16' cy='16' r='1.6' fill='${gold}'/></svg>`;
  return `url("data:image/svg+xml,${svg}")`;
}
function buildClassicBorderBg(isDark) {
  const lapis = isDark ? "%230E2438" : "%231B3B5A";
  const gold = isDark ? "%23D9B96D" : "%23B89242";
  const slate = isDark ? "%231A3E5E" : "%232A557D";
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 14 14'><rect width='14' height='14' fill='${lapis}'/><rect x='0.5' y='0.5' width='13' height='13' fill='none' stroke='${gold}' stroke-width='0.55' opacity='0.55'/><path d='M7 1.4 L12.6 7 L7 12.6 L1.4 7 Z' fill='none' stroke='${gold}' stroke-width='1.05'/><path d='M7 3.6 L10.4 7 L7 10.4 L3.6 7 Z' fill='${slate}' stroke='${gold}' stroke-width='0.5'/><circle cx='7' cy='7' r='1.2' fill='${gold}'/></svg>`;
  return `url("data:image/svg+xml,${svg}")`;
}
const MushafPageLoader = ({ pageNum, variant, isDark, textColor, mutedColor }) => {
  const accent = variant === "tajweed" ? isDark ? "#D9B96D" : "#0E723B" : isDark ? "#D9B96D" : "#9A7B3E";
  const secondary = variant === "tajweed" ? isDark ? "#4ADE80" : "#C9A23D" : isDark ? "#6CC7B4" : "#1B3B5A";
  const trackColor = isDark ? "rgba(217,185,109,0.16)" : "rgba(154,123,62,0.16)";
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      "data-mushaf-loader": "true",
      "aria-live": "polite",
      "aria-label": `جارٍ تحميل الصفحة ${toArabicDigits(pageNum)}`,
      className: "flex-1 w-full h-full flex flex-col items-center justify-center gap-4 select-none px-4",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative flex items-center justify-center w-20 h-20", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "svg",
            {
              "aria-hidden": "true",
              viewBox: "0 0 80 80",
              className: "absolute inset-0 w-full h-full animate-spin",
              style: { animationDuration: "2.6s" },
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "circle",
                  {
                    cx: "40",
                    cy: "40",
                    r: "35",
                    fill: "none",
                    stroke: trackColor,
                    strokeWidth: "2"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "path",
                  {
                    d: "M40 5 A35 35 0 0 1 75 40",
                    fill: "none",
                    stroke: accent,
                    strokeWidth: "2.4",
                    strokeLinecap: "round"
                  }
                )
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "svg",
            {
              "aria-hidden": "true",
              viewBox: "0 0 48 48",
              className: "w-11 h-11 opacity-90 animate-pulse",
              style: { animationDuration: "1.8s" },
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "rect",
                  {
                    x: "11",
                    y: "11",
                    width: "26",
                    height: "26",
                    rx: "1.5",
                    fill: "none",
                    stroke: accent,
                    strokeWidth: "1.5"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "rect",
                  {
                    x: "11",
                    y: "11",
                    width: "26",
                    height: "26",
                    rx: "1.5",
                    fill: "none",
                    stroke: secondary,
                    strokeWidth: "1.35",
                    transform: "rotate(45 24 24)"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "24", cy: "24", r: "3", fill: accent, opacity: "0.85" })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col items-center gap-1 text-center", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "span",
            {
              className: "font-amiri text-[17px] sm:text-[18px] font-bold leading-none tabular-nums",
              style: { color: textColor },
              children: [
                "صفحة ",
                toArabicDigits(pageNum)
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-medium", style: { color: mutedColor }, children: "جارٍ تجهيز الصفحة…" })
        ] })
      ]
    }
  );
};
const LONG_PRESS_MS = 420;
const PRESS_MOVE_CANCEL_PX = 10;
const EMPTY_REVEALED_SET = /* @__PURE__ */ new Set();
const MushafSheet = React.memo(({
  pageNum,
  segments,
  madinahLayout,
  fontClassName,
  baseLineHeight,
  paper,
  selectedAyahKey,
  focusedAyahKey = null,
  playingAyahKey,
  highlightsByAyah,
  tajweedEnabled,
  tajweedLayout = null,
  tajweedMap,
  onSelectAyah,
  onOpenNotePreview,
  spineSide = null,
  isBookmarked = false,
  onOpenTajweedLegend,
  onToggleToolbar,
  suppressTapRef,
  cancelLongPressRef,
  isLayoutFailed = false,
  hifzHideEnabled = false,
  hifzRevealedKeys = EMPTY_REVEALED_SET,
  onRevealAyah
}) => {
  var _a;
  const containerRef = reactExports.useRef(null);
  const contentRef = reactExports.useRef(null);
  const [fitFontSize, setFitFontSize] = reactExports.useState(22);
  const [fitLineHeight, setFitLineHeight] = reactExports.useState(baseLineHeight);
  const [qcfFontSize, setQcfFontSize] = reactExports.useState(22);
  const [pressedAyahKey, setPressedAyahKey] = reactExports.useState(null);
  const longPressTimerRef = reactExports.useRef(null);
  const pressOriginRef = reactExports.useRef(null);
  const longPressFiredRef = reactExports.useRef(false);
  const clearLongPress = reactExports.useCallback(() => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    pressOriginRef.current = null;
    setPressedAyahKey(null);
  }, []);
  reactExports.useEffect(() => {
    if (cancelLongPressRef) {
      cancelLongPressRef.current = clearLongPress;
    }
    return () => {
      clearLongPress();
      if (cancelLongPressRef && cancelLongPressRef.current === clearLongPress) {
        cancelLongPressRef.current = null;
      }
    };
  }, [cancelLongPressRef, clearLongPress]);
  const markLongPressFired = reactExports.useCallback(() => {
    longPressFiredRef.current = true;
    window.setTimeout(() => {
      longPressFiredRef.current = false;
    }, 350);
  }, []);
  const getAyahGestureProps = reactExports.useCallback(
    (ayahObj, key) => ({
      onPointerDown: (e) => {
        if (!ayahObj) return;
        if (e.pointerType === "mouse" && e.button !== 0) return;
        clearLongPress();
        pressOriginRef.current = { x: e.clientX, y: e.clientY };
        setPressedAyahKey(key);
        longPressTimerRef.current = window.setTimeout(() => {
          var _a2;
          longPressTimerRef.current = null;
          pressOriginRef.current = null;
          setPressedAyahKey(null);
          markLongPressFired();
          try {
            (_a2 = navigator.vibrate) == null ? void 0 : _a2.call(navigator, 18);
          } catch {
          }
          onSelectAyah(ayahObj);
        }, LONG_PRESS_MS);
      },
      onPointerMove: (e) => {
        const origin = pressOriginRef.current;
        if (!origin) return;
        if (Math.abs(e.clientX - origin.x) > PRESS_MOVE_CANCEL_PX || Math.abs(e.clientY - origin.y) > PRESS_MOVE_CANCEL_PX) {
          clearLongPress();
        }
      },
      onPointerUp: clearLongPress,
      onPointerCancel: clearLongPress,
      onPointerLeave: clearLongPress,
      onContextMenu: (e) => {
        e.preventDefault();
        if (!ayahObj) return;
        if (longPressFiredRef.current) return;
        clearLongPress();
        markLongPressFired();
        onSelectAyah(ayahObj);
      },
      onClick: (e) => {
        if (!hifzHideEnabled || !onRevealAyah) return;
        if (shouldHideAyahInHifz(hifzHideEnabled, hifzRevealedKeys, key)) {
          e.stopPropagation();
          e.preventDefault();
          clearLongPress();
          onRevealAyah(key);
        }
      }
    }),
    [clearLongPress, markLongPressFired, onSelectAyah, hifzHideEnabled, hifzRevealedKeys, onRevealAyah]
  );
  const ayahLookup = reactExports.useMemo(() => {
    const map = /* @__PURE__ */ new Map();
    for (const seg of segments) {
      for (const a of seg.ayahs) {
        map.set(`${a.surahNumber}_${a.numberInSurah}`, a);
      }
    }
    return map;
  }, [segments]);
  const useClassicHybrid = !tajweedEnabled && madinahLayout !== null && tajweedLayout !== null;
  const useClassicQcf4 = !tajweedEnabled && tajweedLayout !== null;
  const classicQcfLayout = useClassicHybrid ? madinahLayout : tajweedLayout ?? madinahLayout;
  const useQcfExact = !tajweedEnabled && classicQcfLayout !== null;
  const useQcfTajweedExact = tajweedEnabled && tajweedLayout !== null;
  const activeQcfLayout = useQcfTajweedExact ? tajweedLayout : classicQcfLayout;
  const tajweedRows = reactExports.useMemo(() => {
    if (!tajweedEnabled || useQcfTajweedExact || !madinahLayout || !tajweedMap || tajweedMap.size === 0) {
      return null;
    }
    return buildTajweedMadinahRows(madinahLayout, tajweedMap);
  }, [tajweedEnabled, useQcfTajweedExact, madinahLayout, tajweedMap]);
  const useTajweedExactLines = tajweedEnabled && !useQcfTajweedExact && tajweedRows !== null && tajweedRows.length > 0;
  const firstAyah = (_a = segments[0]) == null ? void 0 : _a.ayahs[0];
  const juzNum = firstAyah == null ? void 0 : firstAyah.juz;
  const hizbQuarter = firstAyah == null ? void 0 : firstAyah.hizbQuarter;
  const hizbNum = hizbQuarter ? Math.ceil(hizbQuarter / 4) : null;
  const primarySurah = segments[0] ? getSurahById(segments[0].surah) : null;
  const isFatihah = pageNum === 1;
  const isBaqarahStart = pageNum === 2;
  const computeFitQcf = reactExports.useCallback(() => {
    const container = containerRef.current;
    const content = contentRef.current;
    if (!container || !content || !activeQcfLayout) return;
    const cs = getComputedStyle(container);
    const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
    const padY = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
    const sideSafety = container.clientWidth < 500 ? 0 : 6;
    const availW = container.clientWidth - padX - sideSafety;
    const availH = container.clientHeight - padY - 2;
    if (availW <= 40 || availH <= 40) return;
    const textRows = content.querySelectorAll('[data-qcf-line="true"]');
    const basmalaRows = content.querySelectorAll('[data-qcf-basmala="true"]');
    const rowCount = Math.max(activeQcfLayout.rows.length, activeQcfLayout.isSpecialOpening ? 10 : 15);
    const hasSpecialRows = activeQcfLayout.rows.some(
      (r) => r.type === "surah-header" || r.type === "basmala"
    );
    const heightFactor = activeQcfLayout.isSpecialOpening ? 1.62 : hasSpecialRows ? 1.66 : 1.44;
    const maxByHeight = availH / (rowCount * heightFactor);
    let lo = 10;
    let hi = Math.min(44, Math.max(14, maxByHeight * 1.15));
    let best = lo;
    const applyQcfSize = (sz) => {
      content.style.fontSize = `${sz}px`;
      const maxBasmalaH = activeQcfLayout.isSpecialOpening ? 48 : 38;
      const basmalaH = Math.max(24, Math.min(maxBasmalaH, sz * 1.62));
      basmalaRows.forEach((b) => {
        const inner = b.firstElementChild;
        if (inner) {
          inner.style.height = `${basmalaH}px`;
        }
      });
    };
    const measureWidest = () => {
      let widest = 0;
      textRows.forEach((row) => {
        const tokens = row.querySelectorAll(":scope > span");
        let lineW = row.scrollWidth;
        if (tokens.length > 0) {
          let minL = Infinity;
          let maxR = -Infinity;
          tokens.forEach((t) => {
            const r = t.getBoundingClientRect();
            if (r.width > 0) {
              if (r.left < minL) minL = r.left;
              if (r.right > maxR) maxR = r.right;
            }
          });
          if (maxR > minL) {
            lineW = Math.max(lineW, maxR - minL);
          }
        }
        if (lineW > widest) widest = lineW;
      });
      return widest;
    };
    const prevHeight = content.style.height;
    content.style.height = "auto";
    textRows.forEach((row) => {
      row.style.width = "fit-content";
      row.style.justifyContent = "center";
    });
    for (let i = 0; i < 12; i++) {
      const mid = (lo + hi) / 2;
      applyQcfSize(mid);
      const fitsWidth = measureWidest() <= availW;
      const fitsHeight = content.scrollHeight <= availH;
      if (fitsWidth && fitsHeight) {
        best = mid;
        lo = mid;
      } else {
        hi = mid;
      }
    }
    let finalSize = Math.floor(best * 10) / 10;
    applyQcfSize(finalSize);
    while ((content.scrollHeight > availH || measureWidest() > availW) && finalSize > 10) {
      finalSize = Math.round((finalSize - 0.3) * 10) / 10;
      applyQcfSize(finalSize);
    }
    content.style.height = prevHeight;
    textRows.forEach((row) => {
      var _a2;
      if (activeQcfLayout.isSpecialOpening) {
        row.style.width = "fit-content";
        row.style.justifyContent = "center";
        return;
      }
      const tokens = row.querySelectorAll(":scope > span");
      let naturalW = row.scrollWidth;
      if (tokens.length > 0) {
        let minL = Infinity;
        let maxR = -Infinity;
        tokens.forEach((t) => {
          const r = t.getBoundingClientRect();
          if (r.width > 0) {
            if (r.left < minL) minL = r.left;
            if (r.right > maxR) maxR = r.right;
          }
        });
        if (maxR > minL) naturalW = Math.max(naturalW, maxR - minL);
      }
      const isBeforeSurahHeader = ((_a2 = row.nextElementSibling) == null ? void 0 : _a2.hasAttribute("data-qcf-surah-header")) ?? false;
      const isFinalMushafLine = pageNum === 604 && row === textRows[textRows.length - 1];
      const isShortClosingLine = (isBeforeSurahHeader || isFinalMushafLine) && naturalW < availW * 0.8;
      if (tokens.length >= 2 && !isShortClosingLine && naturalW >= availW * 0.65) {
        row.style.width = "100%";
        row.style.justifyContent = "space-between";
      } else {
        row.style.width = "fit-content";
        row.style.justifyContent = "center";
      }
    });
    setQcfFontSize(finalSize);
  }, [activeQcfLayout, pageNum]);
  const computeFitFallback = reactExports.useCallback(() => {
    const container = containerRef.current;
    const content = contentRef.current;
    if (!container || !content || segments.length === 0) return;
    const cs = getComputedStyle(container);
    const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
    const padY = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
    const innerW = container.clientWidth - padX;
    const maxH = container.clientHeight - padY - 6;
    if (innerW <= 40 || maxH <= 40) return;
    const maxAllowed = isFatihah || isBaqarahStart ? 40 : 31;
    const minAllowed = 11;
    let lo = minAllowed;
    let hi = maxAllowed;
    let best = minAllowed;
    const applySize = (sz) => {
      const lh = sz < 15.5 ? Math.min(baseLineHeight, 1.98) : sz < 18.5 ? Math.min(baseLineHeight, 2.08) : Math.min(baseLineHeight, 2.2);
      content.style.fontSize = `${sz}px`;
      content.style.lineHeight = `${lh}`;
      const textBlocks = content.querySelectorAll('[data-mushaf-text="true"]');
      textBlocks.forEach((el) => {
        el.style.fontSize = `${sz}px`;
        el.style.lineHeight = `${lh}`;
      });
      return lh;
    };
    let chosenLh = baseLineHeight;
    for (let i = 0; i < 11; i++) {
      const mid = (lo + hi) / 2;
      const lh = applySize(mid);
      const textBlocks = content.querySelectorAll('[data-mushaf-text="true"]');
      let hasHorizontalOverflow = content.scrollWidth > innerW + 1;
      if (!hasHorizontalOverflow) {
        textBlocks.forEach((el) => {
          if (el.scrollWidth > el.clientWidth + 1) hasHorizontalOverflow = true;
        });
      }
      const fits = content.scrollHeight <= maxH && !hasHorizontalOverflow;
      if (fits) {
        best = mid;
        chosenLh = lh;
        lo = mid;
      } else {
        hi = mid;
      }
    }
    const finalSize = Math.floor(best * 10) / 10;
    applySize(finalSize);
    setFitFontSize(finalSize);
    setFitLineHeight(chosenLh);
  }, [baseLineHeight, isBaqarahStart, isFatihah, segments]);
  const computeFitTajweedLines = reactExports.useCallback(() => {
    const container = containerRef.current;
    const content = contentRef.current;
    if (!container || !content || !tajweedRows || tajweedRows.length === 0) return;
    const cs = getComputedStyle(container);
    const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
    const padY = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
    const sideSafety = container.clientWidth < 500 ? 6 : 8;
    const availW = container.clientWidth - padX - sideSafety;
    const availH = container.clientHeight - padY - 6;
    if (availW <= 40 || availH <= 40) return;
    const lineEls = content.querySelectorAll('[data-tajweed-line="true"]');
    const isSpecialOpening = isFatihah || isBaqarahStart;
    const maxAllowed = isSpecialOpening ? 38 : 30;
    const minAllowed = 10;
    const lineLh = Math.min(Math.max(baseLineHeight * 0.72, 1.44), 1.62);
    const prevHeight = content.style.height;
    content.style.height = "auto";
    let lo = minAllowed;
    let hi = maxAllowed;
    let best = minAllowed;
    for (let i = 0; i < 12; i += 1) {
      const mid = (lo + hi) / 2;
      content.style.fontSize = `${mid}px`;
      content.style.lineHeight = `${lineLh}`;
      const minGapPx = Math.max(3.5, mid * 0.22);
      let widest = 0;
      lineEls.forEach((lineEl) => {
        const toks = lineEl.querySelectorAll(':scope > [data-tj-tok="true"]');
        let total = 0;
        toks.forEach((t) => {
          total += t.getBoundingClientRect().width;
        });
        if (toks.length > 1) {
          const isCentered = lineEl.dataset.tjCenter === "true";
          total += (toks.length - 1) * (isCentered ? Math.max(5, mid * 0.36) : minGapPx);
        }
        if (total > widest) widest = total;
      });
      const fitsWidth = widest <= availW;
      const fitsHeight = content.scrollHeight <= availH;
      if (fitsWidth && fitsHeight) {
        best = mid;
        lo = mid;
      } else {
        hi = mid;
      }
    }
    content.style.height = prevHeight;
    const finalSize = Math.floor(best * 10) / 10;
    content.style.fontSize = `${finalSize}px`;
    content.style.lineHeight = `${lineLh}`;
    setFitFontSize(finalSize);
    setFitLineHeight(lineLh);
  }, [baseLineHeight, isBaqarahStart, isFatihah, tajweedRows]);
  const computeFit = reactExports.useCallback(() => {
    if (useQcfExact || useQcfTajweedExact) computeFitQcf();
    else if (useTajweedExactLines) computeFitTajweedLines();
    else computeFitFallback();
  }, [
    useQcfExact,
    useQcfTajweedExact,
    useTajweedExactLines,
    computeFitQcf,
    computeFitTajweedLines,
    computeFitFallback
  ]);
  reactExports.useLayoutEffect(() => {
    computeFit();
    const raf = requestAnimationFrame(() => computeFit());
    return () => cancelAnimationFrame(raf);
  }, [
    computeFit,
    fontClassName,
    pageNum,
    tajweedEnabled,
    tajweedLayout,
    tajweedMap,
    madinahLayout,
    tajweedRows
  ]);
  reactExports.useEffect(() => {
    var _a2, _b, _c, _d;
    const container = containerRef.current;
    if (!container) return;
    const ro = new ResizeObserver(() => {
      computeFit();
    });
    ro.observe(container);
    let cancelled = false;
    if ((_a2 = document.fonts) == null ? void 0 : _a2.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) computeFit();
      }).catch(() => {
      });
    }
    if ((activeQcfLayout == null ? void 0 : activeQcfLayout.fontFamily) && ((_b = document.fonts) == null ? void 0 : _b.load)) {
      document.fonts.load(`20px '${activeQcfLayout.fontFamily}'`).then(() => {
        if (!cancelled) requestAnimationFrame(() => computeFit());
      }).catch(() => {
      });
    }
    const handleFontsDone = () => {
      if (!cancelled) requestAnimationFrame(() => computeFit());
    };
    (_d = (_c = document.fonts) == null ? void 0 : _c.addEventListener) == null ? void 0 : _d.call(_c, "loadingdone", handleFontsDone);
    return () => {
      var _a3, _b2;
      cancelled = true;
      ro.disconnect();
      (_b2 = (_a3 = document.fonts) == null ? void 0 : _a3.removeEventListener) == null ? void 0 : _b2.call(_a3, "loadingdone", handleFontsDone);
    };
  }, [computeFit, activeQcfLayout == null ? void 0 : activeQcfLayout.fontFamily]);
  const frameColor = paper.frame;
  const classicGold = paper.isDark ? "#D9B96D" : "#B58E3E";
  const classicLapis = paper.isDark ? "#2B5B84" : "#1B3B5A";
  const classicSoftBorder = paper.isDark ? "rgba(217,185,109,0.34)" : "rgba(181,142,62,0.48)";
  const classicOuterLine = paper.isDark ? "rgba(43,91,132,0.72)" : "#10263B";
  const noteAccent = paper.isDark ? "#6CC7B4" : "#0B4F43";
  const noteDashBg = `repeating-linear-gradient(to left, ${noteAccent} 0 4px, transparent 4px 7px)`;
  const getAyahAnnotation = (key) => classifyAyahAnnotations(highlightsByAyah.get(key) ?? []);
  const getHighlightStyle = (key) => {
    const isPlaying = playingAyahKey === key;
    const isSelected = selectedAyahKey === key;
    const isFocused = focusedAyahKey === key;
    const isPressed = pressedAyahKey === key;
    const ann = getAyahAnnotation(key);
    let bg;
    let boxShadow;
    if (isPressed) {
      bg = paper.isDark ? "rgba(217, 185, 109, 0.24)" : "rgba(11, 79, 67, 0.14)";
    } else if (isPlaying) {
      bg = paper.isDark ? "rgba(108, 199, 180, 0.25)" : "rgba(11, 79, 67, 0.14)";
    } else if (isSelected) {
      bg = paper.isDark ? "rgba(217, 185, 109, 0.28)" : "rgba(154, 123, 62, 0.18)";
    } else if (isFocused) {
      bg = paper.isDark ? "rgba(217, 185, 109, 0.34)" : "rgba(212, 168, 67, 0.30)";
      boxShadow = paper.isDark ? "inset 0 -2px 0 rgba(217, 185, 109, 0.85)" : "inset 0 -2px 0 rgba(168, 124, 32, 0.65)";
    } else if (ann.hasColorHighlight) {
      bg = `${colorIntToHex(ann.highlightColor)}${paper.isDark ? "33" : "2E"}`;
    }
    const isHifzHidden = shouldHideAyahInHifz(hifzHideEnabled, hifzRevealedKeys, key);
    const hifzStyle = hifzHideEnabled ? isHifzHidden ? {
      filter: "blur(6px)",
      opacity: 0.42,
      transition: "filter 180ms ease, opacity 180ms ease"
    } : {
      transition: "filter 180ms ease, opacity 180ms ease"
    } : {};
    if (ann.hasNote) {
      return {
        backgroundColor: bg,
        boxShadow,
        backgroundImage: noteDashBg,
        backgroundSize: "100% 1.75px",
        backgroundPosition: "bottom center",
        backgroundRepeat: "no-repeat",
        ...hifzStyle
      };
    }
    return { backgroundColor: bg, boxShadow, ...hifzStyle };
  };
  const renderNoteBadge = (ayahObj, noteText) => {
    if (!ayahObj) return null;
    const preview = noteText.length > 60 ? `${noteText.slice(0, 60)}…` : noteText;
    return /* @__PURE__ */ jsxRuntimeExports.jsx(
      "button",
      {
        type: "button",
        "data-note-badge": "true",
        "aria-label": `قراءة ملاحظة سورة ${ayahObj.surahName} آية ${ayahObj.numberInSurah}`,
        title: `ملاحظة: ${preview}`,
        onPointerDown: (e) => e.stopPropagation(),
        onPointerUp: (e) => e.stopPropagation(),
        onTouchStart: (e) => e.stopPropagation(),
        onClick: (e) => {
          e.stopPropagation();
          e.preventDefault();
          onOpenNotePreview == null ? void 0 : onOpenNotePreview(ayahObj);
        },
        className: "absolute -top-1.5 -left-1.5 z-20 w-[15px] h-[15px] sm:w-[17px] sm:h-[17px] rounded-full flex items-center justify-center shadow-sm ring-[1.5px] cursor-pointer transition-transform hover:scale-110 active:scale-95",
        style: {
          backgroundColor: paper.isDark ? "#6CC7B4" : "#0B4F43",
          color: paper.isDark ? "#0B1210" : "#FFFFFF",
          borderColor: paper.bg,
          ["--tw-ring-color"]: paper.bg
        },
        children: /* @__PURE__ */ jsxRuntimeExports.jsx(StickyNote, { className: "w-[8.5px] h-[8.5px] sm:w-[9.5px] sm:h-[9.5px]", strokeWidth: 2.5 })
      }
    );
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: "relative flex flex-col h-full w-full select-none mushaf-no-callout overflow-hidden",
      style: {
        backgroundColor: paper.bg,
        color: paper.text
      },
      onClick: () => {
        if (longPressFiredRef.current) {
          longPressFiredRef.current = false;
          return;
        }
        if (suppressTapRef == null ? void 0 : suppressTapRef.current) {
          suppressTapRef.current = false;
          return;
        }
        onToggleToolbar == null ? void 0 : onToggleToolbar();
      },
      children: [
        spineSide === "right" && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "pointer-events-none absolute inset-y-0 left-0 w-10 mushaf-spine-left z-10" }),
        spineSide === "left" && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "pointer-events-none absolute inset-y-0 right-0 w-10 mushaf-spine-right z-10" }),
        isBookmarked && /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            className: "pointer-events-none absolute top-0 left-7 z-20 w-4 h-7 rounded-b-sm shadow-sm opacity-95",
            style: { backgroundColor: frameColor },
            title: "صفحة محفوظة"
          }
        ),
        tajweedEnabled ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 min-h-0 flex flex-col px-[1px] sm:px-2.5 lg:px-3 pt-[2px] sm:pt-2.5 pb-[1px] sm:pb-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative z-10 shrink-0 flex items-end justify-between px-2.5 sm:px-5 -mb-[5px] sm:-mb-[6px]", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                className: "px-2 sm:px-3.5 py-0.5 sm:py-1 rounded-t-[4px] rounded-b-[2px] text-[10px] sm:text-[11.5px] font-amiri font-bold leading-normal whitespace-nowrap shadow-xs",
                style: {
                  backgroundColor: paper.bg,
                  color: paper.isDark ? "#E9EEEB" : "#142019",
                  border: `1.5px solid ${paper.isDark ? "#D9B96D" : "#0E723B"}`,
                  boxShadow: `inset 0 0 0 1px ${paper.isDark ? "rgba(217,185,109,0.28)" : "rgba(201,162,61,0.55)"}`
                },
                children: [
                  getJuzArabicName(juzNum) || (juzNum ? `الجزء ${toArabicDigits(juzNum)}` : ""),
                  hizbNum ? /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "hidden sm:inline opacity-65 font-tajawal text-[9.5px] font-medium mr-1.5", children: [
                    "· الحزب ",
                    toArabicDigits(hizbNum)
                  ] }) : null
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "div",
              {
                className: "px-2 sm:px-3.5 py-0.5 rounded-t-[4px] rounded-b-[2px] text-[14.5px] sm:text-[17px] leading-normal whitespace-nowrap shadow-xs flex items-center",
                style: {
                  backgroundColor: paper.bg,
                  color: paper.isDark ? "#E9EEEB" : "#142019",
                  border: `1.5px solid ${paper.isDark ? "#D9B96D" : "#0E723B"}`,
                  boxShadow: `inset 0 0 0 1px ${paper.isDark ? "rgba(217,185,109,0.28)" : "rgba(201,162,61,0.55)"}`
                },
                children: primarySurah ? /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "span",
                  {
                    "aria-label": `سورة ${primarySurah.arabicName}`,
                    className: "font-surah-name leading-none inline-block py-0.5",
                    children: `${String(primarySurah.id).padStart(3, "0")}surah`
                  }
                ) : null
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "div",
            {
              className: "flex-1 min-h-0 flex flex-col p-[3px] sm:p-[8px] rounded-[4px]",
              style: {
                backgroundImage: buildOrnateBorderBg(paper.isDark),
                backgroundSize: "14px 14px",
                border: `1px solid ${paper.isDark ? "#1E4632" : "#084C26"}`,
                boxShadow: `inset 0 0 0 1px ${paper.isDark ? "#D9B96D" : "#D4AF37"}`
              },
              children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "div",
                {
                  className: "flex-1 min-h-0 flex flex-col overflow-hidden rounded-[2px]",
                  style: {
                    backgroundColor: paper.bg,
                    border: `1px solid ${paper.isDark ? "#D9B96D" : "#C9A23D"}`
                  },
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "div",
                      {
                        ref: containerRef,
                        "data-mushaf-frame": "true",
                        className: `relative flex-1 min-h-0 flex flex-col justify-center overflow-hidden px-[2px] sm:px-2.5 ${isFatihah || isBaqarahStart ? "py-2.5 sm:py-6" : "pt-3.5 sm:pt-4 pb-1 sm:pb-1.5"}`,
                        style: {
                          borderBottom: `1px solid ${paper.isDark ? "rgba(217,185,109,0.2)" : "rgba(14,114,59,0.16)"}`
                        },
                        children: useQcfTajweedExact && tajweedLayout ? (
                          /* Official Quran Foundation / KFGQPC QCF V4 COLRv1 Verified Tajweed Mushaf */
                          /* @__PURE__ */ jsxRuntimeExports.jsx(
                            "div",
                            {
                              ref: contentRef,
                              className: `w-full h-full flex flex-col ${tajweedLayout.isSpecialOpening ? "justify-center gap-2 sm:gap-2.5" : "justify-between"}`,
                              style: { fontSize: `${qcfFontSize}px` },
                              children: tajweedLayout.rows.map((row, idx) => {
                                if (row.type === "surah-header") {
                                  const surahMeta = getSurahById(row.surah);
                                  return /* @__PURE__ */ jsxRuntimeExports.jsx(
                                    "div",
                                    {
                                      "data-qcf-surah-header": "true",
                                      className: `shrink-0 flex items-center justify-center ${tajweedLayout.isSpecialOpening ? "mb-1" : idx > 0 ? "pt-1.5 pb-0.5" : "pb-0.5"}`,
                                      children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-full max-w-[98%]", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                                        IslamicFrame,
                                        {
                                          variant: "tajweed",
                                          title: `سُورَةُ ${surahMeta.arabicName}`,
                                          surahNumber: surahMeta.id,
                                          verseCount: surahMeta.verseCount,
                                          isDark: paper.isDark,
                                          textColor: paper.text,
                                          compact: true
                                        }
                                      ) })
                                    },
                                    `qcf4-h-${row.surah}-${idx}`
                                  );
                                }
                                if (row.type === "basmala") {
                                  return /* @__PURE__ */ jsxRuntimeExports.jsx(
                                    "div",
                                    {
                                      "data-qcf-basmala": "true",
                                      className: "shrink-0 flex items-center justify-center py-0.5 sm:py-1",
                                      children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                                        BasmalaCalligraphy,
                                        {
                                          color: paper.text,
                                          heightPx: Math.max(
                                            24,
                                            Math.min(
                                              tajweedLayout.isSpecialOpening ? 48 : 38,
                                              qcfFontSize * 1.62
                                            )
                                          )
                                        }
                                      )
                                    },
                                    `qcf4-b-${row.surah}-${idx}`
                                  );
                                }
                                const paletteName = getQcfTajweedPaletteName(pageNum, paper.isDark);
                                return /* @__PURE__ */ jsxRuntimeExports.jsx(
                                  "div",
                                  {
                                    "data-qcf-line": "true",
                                    "data-qcf4-line": "true",
                                    className: "w-fit mx-auto flex items-center justify-center whitespace-nowrap leading-[1.3]",
                                    style: {
                                      fontFamily: `'${tajweedLayout.fontFamily}', 'Amiri Quran', serif`,
                                      fontPalette: paletteName,
                                      color: paper.text,
                                      letterSpacing: 0
                                    },
                                    children: row.tokens.map((tok, tIdx) => {
                                      const ann = getAyahAnnotation(tok.verseKey);
                                      const hlStyle = getHighlightStyle(tok.verseKey);
                                      const ayahObj = ayahLookup.get(tok.verseKey);
                                      return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                                        "span",
                                        {
                                          "data-ayah-btn": "true",
                                          "data-search-focused": focusedAyahKey === tok.verseKey ? "true" : void 0,
                                          "data-has-note": ann.hasNote ? "true" : void 0,
                                          "data-note-only": ann.isNoteOnly ? "true" : void 0,
                                          role: "button",
                                          tabIndex: -1,
                                          ...getAyahGestureProps(ayahObj, tok.verseKey),
                                          className: `relative inline-block cursor-pointer transition-colors rounded-[3px] mushaf-no-callout ${!tok.isEnd ? "mushaf-qcf4-ink" : ""}`,
                                          style: {
                                            ...hlStyle,
                                            paddingInline: "0.005em"
                                          },
                                          children: [
                                            tok.code,
                                            tok.isEnd && ann.hasNote && renderNoteBadge(ayahObj, ann.noteText)
                                          ]
                                        },
                                        `${tok.verseKey}-${tIdx}`
                                      );
                                    })
                                  },
                                  `qcf4-l-${row.lineNumber}-${idx}`
                                );
                              })
                            }
                          )
                        ) : !isLayoutFailed ? /* @__PURE__ */ jsxRuntimeExports.jsx(
                          MushafPageLoader,
                          {
                            pageNum,
                            variant: "tajweed",
                            isDark: paper.isDark,
                            textColor: paper.text,
                            mutedColor: paper.muted
                          }
                        ) : useTajweedExactLines && tajweedRows ? /* @__PURE__ */ jsxRuntimeExports.jsx(
                          "div",
                          {
                            ref: contentRef,
                            className: `w-full h-full flex flex-col ${isFatihah || isBaqarahStart ? "justify-center gap-2 sm:gap-2.5" : "justify-between"}`,
                            style: { fontSize: `${fitFontSize}px`, lineHeight: fitLineHeight },
                            children: tajweedRows.map((row, idx) => {
                              if (row.type === "surah-header") {
                                const surahMeta = getSurahById(row.surah);
                                return /* @__PURE__ */ jsxRuntimeExports.jsx(
                                  "div",
                                  {
                                    className: `shrink-0 flex items-center justify-center ${isFatihah || isBaqarahStart ? "mb-1" : idx > 0 ? "pt-1.5 pb-0.5" : "pb-0.5"}`,
                                    children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-full max-w-[98%]", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                                      IslamicFrame,
                                      {
                                        variant: "tajweed",
                                        title: `سُورَةُ ${surahMeta.arabicName}`,
                                        surahNumber: surahMeta.id,
                                        verseCount: surahMeta.verseCount,
                                        isDark: paper.isDark,
                                        textColor: paper.text,
                                        compact: true
                                      }
                                    ) })
                                  },
                                  `tj-h-${row.surah}-${idx}`
                                );
                              }
                              if (row.type === "basmala") {
                                return /* @__PURE__ */ jsxRuntimeExports.jsx(
                                  "div",
                                  {
                                    className: "shrink-0 flex items-center justify-center py-1",
                                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                                      BasmalaCalligraphy,
                                      {
                                        color: paper.text,
                                        heightPx: Math.max(24, Math.min(46, fitFontSize * 1.65))
                                      }
                                    )
                                  },
                                  `tj-b-${row.surah}-${idx}`
                                );
                              }
                              return /* @__PURE__ */ jsxRuntimeExports.jsx(
                                "div",
                                {
                                  "data-tajweed-line": "true",
                                  "data-tj-center": row.shouldCenter ? "true" : "false",
                                  className: `${fontClassName} w-full flex items-center whitespace-nowrap ${row.shouldCenter ? "justify-center" : "justify-between"}`,
                                  style: {
                                    color: paper.text,
                                    gap: row.shouldCenter ? "0.38em" : void 0
                                  },
                                  children: row.tokens.map((tok, tIdx) => {
                                    const hlStyle = getHighlightStyle(tok.verseKey);
                                    const ayahObj = ayahLookup.get(tok.verseKey);
                                    const ann = getAyahAnnotation(tok.verseKey);
                                    if (tok.type === "end") {
                                      return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                                        "span",
                                        {
                                          "data-tj-tok": "true",
                                          "data-ayah-btn": "true",
                                          "data-search-focused": focusedAyahKey === tok.verseKey ? "true" : void 0,
                                          "data-has-note": ann.hasNote ? "true" : void 0,
                                          "data-note-only": ann.isNoteOnly ? "true" : void 0,
                                          role: "button",
                                          tabIndex: -1,
                                          ...getAyahGestureProps(ayahObj, tok.verseKey),
                                          className: "relative inline-flex items-center shrink-0 cursor-pointer rounded mushaf-no-callout",
                                          style: hlStyle,
                                          children: [
                                            /* @__PURE__ */ jsxRuntimeExports.jsx(
                                              AyahMarker,
                                              {
                                                number: tok.ayah,
                                                color: paper.isDark ? "#D9B96D" : "#1E3A2F",
                                                hasNote: false,
                                                noteColor: paper.isDark ? "#6CC7B4" : "#0B4F43"
                                              }
                                            ),
                                            ann.hasNote && renderNoteBadge(ayahObj, ann.noteText)
                                          ]
                                        },
                                        `tj-e-${tok.verseKey}-${tIdx}`
                                      );
                                    }
                                    return /* @__PURE__ */ jsxRuntimeExports.jsx(
                                      "span",
                                      {
                                        "data-tj-tok": "true",
                                        "data-ayah-btn": "true",
                                        "data-has-note": ann.hasNote ? "true" : void 0,
                                        "data-note-only": ann.isNoteOnly ? "true" : void 0,
                                        role: "button",
                                        tabIndex: -1,
                                        ...getAyahGestureProps(ayahObj, tok.verseKey),
                                        className: "inline-block shrink-0 cursor-pointer transition-colors rounded-[2px] mushaf-no-callout",
                                        style: hlStyle,
                                        children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                                          QuranTajweedText,
                                          {
                                            segments: tok.segments,
                                            fallbackText: "",
                                            isDark: paper.isDark
                                          }
                                        )
                                      },
                                      `tj-w-${tok.verseKey}-${tIdx}`
                                    );
                                  })
                                },
                                `tj-l-${row.lineNumber}-${idx}`
                              );
                            })
                          }
                        ) : /* @__PURE__ */ jsxRuntimeExports.jsx(
                          "div",
                          {
                            ref: contentRef,
                            className: `w-full ${isFatihah || isBaqarahStart ? "max-w-[92%] mx-auto" : ""}`,
                            style: { fontSize: `${fitFontSize}px`, lineHeight: fitLineHeight },
                            children: segments.map((seg) => {
                              const surahMeta = getSurahById(seg.surah);
                              const showSurahHeader = seg.start === 1;
                              const showBasmala = showSurahHeader && seg.surah !== 1 && seg.surah !== 9;
                              return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-1 last:mb-0", children: [
                                showSurahHeader && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "my-1.5", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                                  IslamicFrame,
                                  {
                                    variant: "tajweed",
                                    title: `سُورَةُ ${surahMeta.arabicName}`,
                                    surahNumber: surahMeta.id,
                                    verseCount: surahMeta.verseCount,
                                    isDark: paper.isDark,
                                    textColor: paper.text,
                                    compact: true
                                  }
                                ) }),
                                showBasmala && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center justify-center my-1.5", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                                  BasmalaCalligraphy,
                                  {
                                    color: paper.text,
                                    heightPx: Math.max(24, Math.min(46, fitFontSize * 1.65))
                                  }
                                ) }),
                                /* @__PURE__ */ jsxRuntimeExports.jsx(
                                  "p",
                                  {
                                    "data-mushaf-text": "true",
                                    className: `${fontClassName} ${isFatihah ? "text-center" : "text-justify [text-align-last:center]"}`,
                                    style: {
                                      fontSize: `${fitFontSize}px`,
                                      lineHeight: fitLineHeight,
                                      color: paper.text
                                    },
                                    children: seg.ayahs.map((ayah) => {
                                      const key = `${ayah.surahNumber}_${ayah.numberInSurah}`;
                                      const ann = getAyahAnnotation(key);
                                      const tjSegs = tajweedMap == null ? void 0 : tajweedMap.get(key);
                                      const hlStyle = getHighlightStyle(key);
                                      return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                                        "span",
                                        {
                                          "data-ayah-btn": "true",
                                          "data-search-focused": focusedAyahKey === key ? "true" : void 0,
                                          "data-has-note": ann.hasNote ? "true" : void 0,
                                          "data-note-only": ann.isNoteOnly ? "true" : void 0,
                                          role: "button",
                                          tabIndex: 0,
                                          ...getAyahGestureProps(ayah, key),
                                          onKeyDown: (e) => {
                                            if (e.key === "Enter" || e.key === " ") {
                                              e.preventDefault();
                                              onSelectAyah(ayah);
                                            }
                                          },
                                          className: "rounded transition-colors cursor-pointer mushaf-no-callout",
                                          style: {
                                            ...hlStyle,
                                            boxDecorationBreak: "clone",
                                            WebkitBoxDecorationBreak: "clone"
                                          },
                                          children: [
                                            tjSegs ? /* @__PURE__ */ jsxRuntimeExports.jsx(
                                              QuranTajweedText,
                                              {
                                                segments: tjSegs,
                                                fallbackText: ayah.text,
                                                isDark: paper.isDark
                                              }
                                            ) : ayah.text,
                                            ayah.isSajda && /* @__PURE__ */ jsxRuntimeExports.jsx(
                                              "span",
                                              {
                                                className: "whitespace-nowrap font-normal",
                                                style: {
                                                  color: paper.isDark ? TAJWEED_DARK_PALETTE.ghunnah : TAJWEED_LIGHT_PALETTE.ghunnah,
                                                  fontSize: "0.82em"
                                                },
                                                title: "موضع سجدة تلاوة",
                                                children: "⁠ ۩"
                                              }
                                            ),
                                            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "relative whitespace-nowrap inline-flex items-center", children: [
                                              "⁠ ",
                                              /* @__PURE__ */ jsxRuntimeExports.jsx(
                                                AyahMarker,
                                                {
                                                  number: ayah.numberInSurah,
                                                  color: paper.isDark ? "#D9B96D" : "#1E3A2F",
                                                  hasNote: false,
                                                  noteColor: paper.isDark ? "#6CC7B4" : "#0B4F43"
                                                }
                                              ),
                                              ann.hasNote && renderNoteBadge(ayah, ann.noteText)
                                            ] }),
                                            " "
                                          ]
                                        },
                                        key
                                      );
                                    })
                                  }
                                )
                              ] }, `${seg.surah}-${seg.start}`);
                            })
                          }
                        )
                      }
                    ),
                    onOpenTajweedLegend && /* @__PURE__ */ jsxRuntimeExports.jsx(
                      TajweedLegendStrip,
                      {
                        isDark: paper.isDark,
                        onOpenFullLegend: onOpenTajweedLegend
                      }
                    )
                  ]
                }
              )
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "shrink-0 flex items-center justify-center pt-0.5 sm:pt-1", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            "span",
            {
              className: "text-[13px] sm:text-[15px] font-amiri font-bold tabular-nums leading-none px-3",
              style: { color: paper.text },
              children: toArabicDigits(pageNum)
            }
          ) })
        ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 min-h-0 flex flex-col px-[1px] sm:px-2.5 lg:px-3 pt-[2px] sm:pt-2.5 pb-[1px] sm:pb-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative z-10 shrink-0 flex items-end justify-between px-2.5 sm:px-5 -mb-[5px] sm:-mb-[6px]", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                className: "px-2 sm:px-3.5 py-0.5 sm:py-1 rounded-t-[4px] rounded-b-[2px] text-[10px] sm:text-[11.5px] font-amiri font-bold leading-normal whitespace-nowrap shadow-xs",
                style: {
                  backgroundColor: paper.bg,
                  color: classicLapis,
                  border: `1.5px solid ${classicLapis}`,
                  boxShadow: `inset 0 0 0 1px ${paper.isDark ? "rgba(217,185,109,0.45)" : "rgba(181,142,62,0.6)"}`
                },
                children: [
                  getJuzArabicName(juzNum) || (juzNum ? `الجزء ${toArabicDigits(juzNum)}` : ""),
                  hizbNum ? /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "hidden sm:inline opacity-75 font-tajawal text-[9.5px] font-medium mr-1.5", children: [
                    "· الحزب ",
                    toArabicDigits(hizbNum)
                  ] }) : null
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "div",
              {
                className: "px-2 sm:px-3.5 py-0.5 rounded-t-[4px] rounded-b-[2px] text-[14.5px] sm:text-[17px] leading-normal whitespace-nowrap shadow-xs flex items-center",
                style: {
                  backgroundColor: paper.bg,
                  color: paper.text,
                  border: `1.5px solid ${classicLapis}`,
                  boxShadow: `inset 0 0 0 1px ${paper.isDark ? "rgba(217,185,109,0.45)" : "rgba(181,142,62,0.6)"}`
                },
                children: primarySurah ? /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "span",
                  {
                    "aria-label": `سورة ${primarySurah.arabicName}`,
                    className: "font-surah-name leading-none inline-block py-0.5",
                    children: `${String(primarySurah.id).padStart(3, "0")}surah`
                  }
                ) : null
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "div",
            {
              className: "flex-1 min-h-0 flex flex-col rounded-[4px] sm:rounded-[5px] p-[3px] sm:p-[6px]",
              style: {
                backgroundImage: buildClassicBorderBg(paper.isDark),
                backgroundSize: "14px 14px",
                border: `1px solid ${classicOuterLine}`,
                boxShadow: `inset 0 0 0 1px ${classicGold}`
              },
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                "div",
                {
                  className: "flex-1 min-h-0 flex flex-col rounded-[2px] sm:rounded-[3px] p-[1px] sm:p-[3px]",
                  style: {
                    backgroundColor: paper.bg,
                    border: `1px solid ${classicGold}`
                  },
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "div",
                    {
                      ref: containerRef,
                      "data-mushaf-frame": "true",
                      className: `relative flex-1 min-h-0 flex flex-col justify-center overflow-hidden rounded-[2px] px-[2px] sm:px-2.5 ${isFatihah || isBaqarahStart ? "py-2.5 sm:py-7" : "pt-3.5 sm:pt-4 pb-1 sm:pb-1.5"}`,
                      style: {
                        border: `1px solid ${classicSoftBorder}`,
                        backgroundImage: isFatihah || isBaqarahStart ? paper.isDark ? "radial-gradient(circle at 50% 50%, rgba(217,185,109,0.08), transparent 72%)" : "radial-gradient(circle at 50% 50%, rgba(27,59,90,0.045), transparent 70%)" : paper.isDark ? void 0 : "radial-gradient(circle at 50% 0%, rgba(181,142,62,0.04), transparent 55%)"
                      },
                      children: useClassicQcf4 && classicQcfLayout ? /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "div",
                        {
                          ref: contentRef,
                          className: `w-full h-full flex flex-col ${classicQcfLayout.isSpecialOpening ? "justify-center gap-2 sm:gap-2.5" : "justify-between"}`,
                          style: { fontSize: `${qcfFontSize}px` },
                          children: classicQcfLayout.rows.map((row, idx) => {
                            if (row.type === "surah-header") {
                              const surahMeta = getSurahById(row.surah);
                              return /* @__PURE__ */ jsxRuntimeExports.jsx(
                                "div",
                                {
                                  "data-qcf-surah-header": "true",
                                  className: `shrink-0 flex items-center justify-center ${classicQcfLayout.isSpecialOpening ? "mb-1" : idx > 0 ? "pt-2 pb-0.5" : "pb-0.5"}`,
                                  children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-full max-w-[98%]", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                                    IslamicFrame,
                                    {
                                      variant: "classic",
                                      title: `سُورَةُ ${surahMeta.arabicName}`,
                                      surahNumber: surahMeta.id,
                                      rightText: surahMeta.type,
                                      leftText: `${toArabicDigits(surahMeta.verseCount)} آية`,
                                      isDark: paper.isDark,
                                      frameColor: classicGold,
                                      bgColor: paper.isDark ? "#131E27" : "#FCF8EE",
                                      textColor: paper.text,
                                      compact: true
                                    }
                                  ) })
                                },
                                `h-${row.surah}-${idx}`
                              );
                            }
                            if (row.type === "basmala") {
                              return /* @__PURE__ */ jsxRuntimeExports.jsx(
                                "div",
                                {
                                  "data-qcf-basmala": "true",
                                  className: "shrink-0 flex items-center justify-center py-0.5 sm:py-1",
                                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                                    BasmalaCalligraphy,
                                    {
                                      color: paper.text,
                                      heightPx: Math.max(
                                        24,
                                        Math.min(
                                          classicQcfLayout.isSpecialOpening ? 48 : 38,
                                          qcfFontSize * 1.62
                                        )
                                      )
                                    }
                                  )
                                },
                                `b-${row.surah}-${idx}`
                              );
                            }
                            const classicPaletteName = useClassicQcf4 ? getQcfClassicPaletteName(pageNum, paper.isDark) : void 0;
                            const qcf4Family = getQcfTajweedFontFamily(pageNum);
                            return /* @__PURE__ */ jsxRuntimeExports.jsx(
                              "div",
                              {
                                "data-qcf-line": "true",
                                className: "w-fit mx-auto flex items-center justify-center whitespace-nowrap leading-[1.3]",
                                style: {
                                  fontFamily: `'${classicQcfLayout.fontFamily}', 'Amiri Quran', serif`,
                                  fontPalette: useClassicHybrid ? "normal" : classicPaletteName,
                                  color: paper.text,
                                  letterSpacing: 0
                                },
                                children: row.tokens.map((tok, tIdx) => {
                                  const ann = getAyahAnnotation(tok.verseKey);
                                  const hlStyle = getHighlightStyle(tok.verseKey);
                                  const ayahObj = ayahLookup.get(tok.verseKey);
                                  const useV4ForClassic = useClassicHybrid && (tok.isEnd || shouldUseV4GlyphForClassicToken(pageNum, tok.code));
                                  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                                    "span",
                                    {
                                      "data-ayah-btn": "true",
                                      "data-search-focused": focusedAyahKey === tok.verseKey ? "true" : void 0,
                                      "data-has-note": ann.hasNote ? "true" : void 0,
                                      "data-note-only": ann.isNoteOnly ? "true" : void 0,
                                      "data-qcf-v4-classic": useV4ForClassic ? "true" : void 0,
                                      role: "button",
                                      tabIndex: -1,
                                      ...getAyahGestureProps(ayahObj, tok.verseKey),
                                      className: `relative inline-block cursor-pointer transition-colors rounded-[3px] mushaf-no-callout ${useV4ForClassic && !tok.isEnd ? "mushaf-qcf4-classic-ink" : ""}`,
                                      style: {
                                        ...hlStyle,
                                        color: !useClassicQcf4 && tok.isEnd ? frameColor : paper.text,
                                        paddingInline: useClassicQcf4 ? "0.005em" : void 0,
                                        fontFamily: useV4ForClassic ? `'${qcf4Family}', '${classicQcfLayout.fontFamily}', serif` : void 0,
                                        fontPalette: useV4ForClassic ? classicPaletteName : void 0
                                      },
                                      children: [
                                        tok.code,
                                        tok.isEnd && ann.hasNote && renderNoteBadge(ayahObj, ann.noteText)
                                      ]
                                    },
                                    `${tok.verseKey}-${tIdx}`
                                  );
                                })
                              },
                              `l-${row.lineNumber}-${idx}`
                            );
                          })
                        }
                      ) : !isLayoutFailed ? /* @__PURE__ */ jsxRuntimeExports.jsx(
                        MushafPageLoader,
                        {
                          pageNum,
                          variant: "classic",
                          isDark: paper.isDark,
                          textColor: paper.text,
                          mutedColor: paper.muted
                        }
                      ) : useQcfExact && classicQcfLayout ? /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "div",
                        {
                          ref: contentRef,
                          className: `w-full h-full flex flex-col ${classicQcfLayout.isSpecialOpening ? "justify-center gap-2 sm:gap-2.5" : "justify-between"}`,
                          style: { fontSize: `${qcfFontSize}px` },
                          children: classicQcfLayout.rows.map((row, idx) => {
                            if (row.type === "surah-header") {
                              const surahMeta = getSurahById(row.surah);
                              return /* @__PURE__ */ jsxRuntimeExports.jsx(
                                "div",
                                {
                                  className: `shrink-0 flex items-center justify-center ${classicQcfLayout.isSpecialOpening ? "mb-1" : idx > 0 ? "pt-2 pb-0.5" : "pb-0.5"}`,
                                  children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-full max-w-[98%]", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                                    IslamicFrame,
                                    {
                                      variant: "classic",
                                      title: `سُورَةُ ${surahMeta.arabicName}`,
                                      surahNumber: surahMeta.id,
                                      rightText: surahMeta.type,
                                      leftText: `${toArabicDigits(surahMeta.verseCount)} آية`,
                                      isDark: paper.isDark,
                                      frameColor: classicGold,
                                      bgColor: paper.isDark ? "#131E27" : "#FCF8EE",
                                      textColor: paper.text,
                                      compact: true
                                    }
                                  ) })
                                },
                                `h-v2-${row.surah}-${idx}`
                              );
                            }
                            if (row.type === "basmala") {
                              return /* @__PURE__ */ jsxRuntimeExports.jsx(
                                "div",
                                {
                                  "data-qcf-basmala": "true",
                                  className: "shrink-0 flex items-center justify-center py-0.5 sm:py-1",
                                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                                    BasmalaCalligraphy,
                                    {
                                      color: paper.text,
                                      heightPx: Math.max(
                                        24,
                                        Math.min(
                                          classicQcfLayout.isSpecialOpening ? 48 : 38,
                                          qcfFontSize * 1.62
                                        )
                                      )
                                    }
                                  )
                                },
                                `b-v2-${row.surah}-${idx}`
                              );
                            }
                            return /* @__PURE__ */ jsxRuntimeExports.jsx(
                              "div",
                              {
                                "data-qcf-line": "true",
                                className: "w-fit mx-auto flex items-center justify-center whitespace-nowrap leading-[1.3]",
                                style: {
                                  fontFamily: `'${classicQcfLayout.fontFamily}', 'Amiri Quran', serif`,
                                  color: paper.text,
                                  letterSpacing: 0
                                },
                                children: row.tokens.map((tok, tIdx) => {
                                  const ann = getAyahAnnotation(tok.verseKey);
                                  const hlStyle = getHighlightStyle(tok.verseKey);
                                  const ayahObj = ayahLookup.get(tok.verseKey);
                                  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                                    "span",
                                    {
                                      "data-ayah-btn": "true",
                                      "data-search-focused": focusedAyahKey === tok.verseKey ? "true" : void 0,
                                      "data-has-note": ann.hasNote ? "true" : void 0,
                                      "data-note-only": ann.isNoteOnly ? "true" : void 0,
                                      role: "button",
                                      tabIndex: -1,
                                      ...getAyahGestureProps(ayahObj, tok.verseKey),
                                      className: "relative inline-block cursor-pointer transition-colors rounded-[3px] mushaf-no-callout",
                                      style: {
                                        ...hlStyle,
                                        color: tok.isEnd ? frameColor : paper.text
                                      },
                                      children: [
                                        tok.code,
                                        tok.isEnd && ann.hasNote && renderNoteBadge(ayahObj, ann.noteText)
                                      ]
                                    },
                                    `${tok.verseKey}-${tIdx}`
                                  );
                                })
                              },
                              `l-v2-${row.lineNumber}-${idx}`
                            );
                          })
                        }
                      ) : (
                        /* Seamless Unified Frame ONLY when offline/failed to load local QCF fonts */
                        /* @__PURE__ */ jsxRuntimeExports.jsx(
                          "div",
                          {
                            ref: contentRef,
                            className: `w-full ${isFatihah || isBaqarahStart ? "max-w-[92%] mx-auto" : ""}`,
                            style: { fontSize: `${fitFontSize}px`, lineHeight: fitLineHeight },
                            children: segments.map((seg) => {
                              const surahMeta = getSurahById(seg.surah);
                              const showSurahHeader = seg.start === 1;
                              const showBasmala = showSurahHeader && seg.surah !== 1 && seg.surah !== 9;
                              return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-1 last:mb-0", children: [
                                showSurahHeader && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "my-1.5", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                                  IslamicFrame,
                                  {
                                    variant: "classic",
                                    title: `سُورَةُ ${surahMeta.arabicName}`,
                                    surahNumber: surahMeta.id,
                                    rightText: surahMeta.type,
                                    leftText: `${toArabicDigits(surahMeta.verseCount)} آية`,
                                    isDark: paper.isDark,
                                    frameColor,
                                    bgColor: paper.isDark ? "#151D1A" : "rgba(154,123,62,0.08)",
                                    textColor: paper.text,
                                    compact: true
                                  }
                                ) }),
                                showBasmala && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center justify-center my-1.5", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                                  BasmalaCalligraphy,
                                  {
                                    color: paper.text,
                                    heightPx: Math.max(24, Math.min(46, fitFontSize * 1.65))
                                  }
                                ) }),
                                /* @__PURE__ */ jsxRuntimeExports.jsx(
                                  "p",
                                  {
                                    "data-mushaf-text": "true",
                                    className: `${fontClassName} ${isFatihah ? "text-center" : "text-justify [text-align-last:center]"}`,
                                    style: {
                                      fontSize: `${fitFontSize}px`,
                                      lineHeight: fitLineHeight,
                                      color: paper.text
                                    },
                                    children: seg.ayahs.map((ayah) => {
                                      const key = `${ayah.surahNumber}_${ayah.numberInSurah}`;
                                      const ann = getAyahAnnotation(key);
                                      const tjSegs = tajweedEnabled ? tajweedMap == null ? void 0 : tajweedMap.get(key) : void 0;
                                      const hlStyle = getHighlightStyle(key);
                                      return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                                        "span",
                                        {
                                          "data-ayah-btn": "true",
                                          "data-search-focused": focusedAyahKey === key ? "true" : void 0,
                                          "data-has-note": ann.hasNote ? "true" : void 0,
                                          "data-note-only": ann.isNoteOnly ? "true" : void 0,
                                          role: "button",
                                          tabIndex: 0,
                                          ...getAyahGestureProps(ayah, key),
                                          onKeyDown: (e) => {
                                            if (e.key === "Enter" || e.key === " ") {
                                              e.preventDefault();
                                              onSelectAyah(ayah);
                                            }
                                          },
                                          className: "rounded px-[1px] transition-colors cursor-pointer mushaf-no-callout",
                                          style: {
                                            ...hlStyle,
                                            boxDecorationBreak: "clone",
                                            WebkitBoxDecorationBreak: "clone"
                                          },
                                          children: [
                                            tajweedEnabled && tjSegs ? /* @__PURE__ */ jsxRuntimeExports.jsx(
                                              QuranTajweedText,
                                              {
                                                segments: tjSegs,
                                                fallbackText: ayah.text,
                                                isDark: paper.isDark
                                              }
                                            ) : ayah.text,
                                            ayah.isSajda && /* @__PURE__ */ jsxRuntimeExports.jsx(
                                              "span",
                                              {
                                                className: "whitespace-nowrap font-normal",
                                                style: { color: frameColor, fontSize: "0.82em" },
                                                title: "موضع سجدة تلاوة",
                                                children: "⁠ ۩"
                                              }
                                            ),
                                            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "relative whitespace-nowrap inline-flex items-center", children: [
                                              "⁠ ",
                                              /* @__PURE__ */ jsxRuntimeExports.jsx(
                                                AyahMarker,
                                                {
                                                  number: ayah.numberInSurah,
                                                  color: frameColor,
                                                  hasNote: false,
                                                  noteColor: paper.isDark ? "#6CC7B4" : "#0B4F43"
                                                }
                                              ),
                                              ann.hasNote && renderNoteBadge(ayah, ann.noteText)
                                            ] }),
                                            " "
                                          ]
                                        },
                                        key
                                      );
                                    })
                                  }
                                )
                              ] }, `${seg.surah}-${seg.start}`);
                            })
                          }
                        )
                      )
                    }
                  )
                }
              )
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "shrink-0 flex items-center justify-center gap-2 sm:gap-2.5 pt-0.5 sm:pt-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "span",
              {
                "aria-hidden": "true",
                className: "w-8 sm:w-14 h-px opacity-45",
                style: { backgroundColor: classicGold }
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "span",
              {
                className: "inline-flex items-center justify-center text-[11.5px] sm:text-[13px] font-amiri font-bold tabular-nums px-3 sm:px-3.5 py-0.5 rounded-[4px] leading-tight",
                style: {
                  color: "#F7F1E1",
                  backgroundColor: paper.isDark ? "#10283D" : "#1B3B5A",
                  border: `1.25px solid ${classicGold}`,
                  boxShadow: `inset 0 0 0 1px ${paper.isDark ? "rgba(217,185,109,0.28)" : "rgba(247,241,225,0.25)"}`
                },
                children: toArabicDigits(pageNum)
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "span",
              {
                "aria-hidden": "true",
                className: "w-8 sm:w-14 h-px opacity-45",
                style: { backgroundColor: classicGold }
              }
            )
          ] })
        ] })
      ]
    }
  );
});
MushafSheet.displayName = "MushafSheet";
const QuranBookView = ({
  pageNum,
  rightSegments,
  leftSegments,
  rightMadinahLayout,
  leftMadinahLayout,
  rightPageNum,
  leftPageNum,
  isSpreadActive,
  twoPageSpreadPref,
  onToggleTwoPageSpread,
  fontClassName,
  baseLineHeight,
  paper,
  selectedAyahKey,
  focusedAyahKey = null,
  playingAyahKey,
  highlightsByAyah,
  tajweedEnabled,
  tajweedLoading,
  rightTajweedLayout = null,
  leftTajweedLayout = null,
  rightTajweedMap,
  leftTajweedMap,
  onToggleTajweed,
  onOpenTajweedLegend,
  onOpenJump,
  onOpenDisplay,
  onLogWirdPage,
  onJumpToWirdTurn,
  wirdStatus,
  onSelectAyah,
  onOpenNotePreview,
  onPrevPage,
  onNextPage,
  onExitBookMode,
  isBookmarked,
  onToggleBookmark,
  rightLayoutFailed = false,
  leftLayoutFailed = false,
  hifzHideEnabled = false,
  hifzRevealedKeys,
  onRevealAyah,
  onOpenHifz,
  onChromeVisibleChange
}) => {
  const [chromeVisible, setChromeVisible] = reactExports.useState(true);
  reactExports.useEffect(() => {
    onChromeVisibleChange == null ? void 0 : onChromeVisibleChange(chromeVisible);
  }, [chromeVisible, onChromeVisibleChange]);
  const [turnAnim, setTurnAnim] = reactExports.useState(null);
  const [zoomScale, setZoomScale] = reactExports.useState(MIN_ZOOM);
  const [zoomOffset, setZoomOffset] = reactExports.useState({ x: 0, y: 0 });
  const [isZoomInteracting, setIsZoomInteracting] = reactExports.useState(false);
  const autoHideTimerRef = reactExports.useRef(null);
  const prevPageRef = reactExports.useRef(pageNum);
  const turnTimerRef = reactExports.useRef(null);
  const dragXRef = reactExports.useRef(0);
  const dragRafRef = reactExports.useRef(null);
  const bookFrameRef = reactExports.useRef(null);
  const pagesWrapperRef = reactExports.useRef(null);
  const suppressTapRef = reactExports.useRef(false);
  const cancelRightLongPressRef = reactExports.useRef(null);
  const cancelLeftLongPressRef = reactExports.useRef(null);
  const zoomScaleRef = reactExports.useRef(MIN_ZOOM);
  const zoomOffsetRef = reactExports.useRef({ x: 0, y: 0 });
  zoomScaleRef.current = zoomScale;
  zoomOffsetRef.current = zoomOffset;
  const pinchStartRef = reactExports.useRef(null);
  const panStartRef = reactExports.useRef(null);
  const touchStartRef = reactExports.useRef(null);
  const resetZoom = reactExports.useCallback(() => {
    pinchStartRef.current = null;
    panStartRef.current = null;
    setIsZoomInteracting(false);
    setZoomScale(MIN_ZOOM);
    setZoomOffset({ x: 0, y: 0 });
  }, []);
  const suppressTrailingTap = reactExports.useCallback((ms = 220) => {
    suppressTapRef.current = true;
    window.setTimeout(() => {
      suppressTapRef.current = false;
    }, ms);
  }, []);
  reactExports.useEffect(() => {
    autoHideTimerRef.current = window.setTimeout(() => {
      autoHideTimerRef.current = null;
      setChromeVisible(false);
    }, 3800);
    return () => {
      if (autoHideTimerRef.current !== null) {
        window.clearTimeout(autoHideTimerRef.current);
        autoHideTimerRef.current = null;
      }
    };
  }, []);
  const applyDragTransform = reactExports.useCallback((x, dragging) => {
    dragXRef.current = x;
    if (dragRafRef.current !== null) {
      window.cancelAnimationFrame(dragRafRef.current);
      dragRafRef.current = null;
    }
    const wrapper = pagesWrapperRef.current;
    if (!wrapper) return;
    if (dragging) {
      wrapper.style.transition = "none";
      dragRafRef.current = window.requestAnimationFrame(() => {
        dragRafRef.current = null;
        if (pagesWrapperRef.current) {
          pagesWrapperRef.current.style.transform = `translate3d(${dragXRef.current}px, 0, 0)`;
        }
      });
    } else {
      wrapper.style.transition = "transform 180ms cubic-bezier(0.22, 1, 0.36, 1)";
      wrapper.style.transform = x !== 0 ? `translate3d(${x}px, 0, 0)` : "";
    }
  }, []);
  reactExports.useEffect(() => {
    return () => {
      if (dragRafRef.current !== null) window.cancelAnimationFrame(dragRafRef.current);
      if (turnTimerRef.current !== null) window.clearTimeout(turnTimerRef.current);
    };
  }, []);
  reactExports.useEffect(() => {
    const prev = prevPageRef.current;
    if (prev !== pageNum) {
      const dir = pageNum > prev ? "next" : "prev";
      prevPageRef.current = pageNum;
      const wrapper = pagesWrapperRef.current;
      if (wrapper && typeof wrapper.animate === "function") {
        const startX = dir === "next" ? "-9%" : "9%";
        wrapper.animate(
          [
            { opacity: 0.65, transform: `translate3d(${startX}, 0, 0)` },
            { opacity: 1, transform: "translate3d(0, 0, 0)" }
          ],
          {
            duration: 185,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            fill: "none"
          }
        );
      }
      setTurnAnim((cur) => ({ dir, seq: ((cur == null ? void 0 : cur.seq) ?? 0) + 1 }));
      if (turnTimerRef.current !== null) window.clearTimeout(turnTimerRef.current);
      turnTimerRef.current = window.setTimeout(() => {
        setTurnAnim(null);
        turnTimerRef.current = null;
      }, 210);
    }
  }, [pageNum]);
  reactExports.useEffect(() => {
    resetZoom();
  }, [pageNum, tajweedEnabled, resetZoom]);
  reactExports.useEffect(() => {
    return () => {
      if (turnTimerRef.current !== null) window.clearTimeout(turnTimerRef.current);
    };
  }, []);
  const toggleToolbar = reactExports.useCallback(() => {
    if (autoHideTimerRef.current !== null) {
      window.clearTimeout(autoHideTimerRef.current);
      autoHideTimerRef.current = null;
    }
    setChromeVisible((v) => !v);
  }, []);
  const canGoNext = isSpreadActive && leftPageNum ? leftPageNum < 604 : pageNum < 604;
  const canGoPrev = pageNum > 1;
  const getBookRect = () => {
    const el = bookFrameRef.current;
    if (!el) return { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
    const r = el.getBoundingClientRect();
    return { left: r.left, top: r.top, width: r.width, height: r.height };
  };
  const handleTouchStart = (e) => {
    var _a, _b;
    if (e.touches.length === 2) {
      (_a = cancelRightLongPressRef.current) == null ? void 0 : _a.call(cancelRightLongPressRef);
      (_b = cancelLeftLongPressRef.current) == null ? void 0 : _b.call(cancelLeftLongPressRef);
      touchStartRef.current = null;
      panStartRef.current = null;
      applyDragTransform(0, false);
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      pinchStartRef.current = {
        dist: getTouchDistance(t1, t2),
        mid: getTouchMidpoint(t1, t2),
        startScale: zoomScaleRef.current,
        startOffset: { ...zoomOffsetRef.current },
        rect: getBookRect()
      };
      setIsZoomInteracting(true);
      suppressTrailingTap(260);
      return;
    }
    if (e.touches.length !== 1) return;
    if (zoomScaleRef.current > 1.02) {
      touchStartRef.current = null;
      panStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
        startOffset: { ...zoomOffsetRef.current },
        rect: getBookRect(),
        moved: false
      };
      return;
    }
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
      time: performance.now(),
      locked: null
    };
  };
  const handleTouchMove = (e) => {
    var _a, _b, _c, _d;
    if (e.touches.length === 2 && pinchStartRef.current) {
      const p = pinchStartRef.current;
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const currentDist = getTouchDistance(t1, t2);
      const currentMid = getTouchMidpoint(t1, t2);
      const next = computePinchTransform({
        startScale: p.startScale,
        startOffset: p.startOffset,
        startDist: p.dist,
        currentDist,
        startMid: p.mid,
        currentMid,
        rect: p.rect
      });
      setZoomScale(next.scale);
      setZoomOffset(next.offset);
      return;
    }
    if (pinchStartRef.current) return;
    if (panStartRef.current && e.touches.length === 1) {
      const pan = panStartRef.current;
      const dx2 = e.touches[0].clientX - pan.x;
      const dy2 = e.touches[0].clientY - pan.y;
      if (!pan.moved && Math.hypot(dx2, dy2) > 8) {
        pan.moved = true;
        (_a = cancelRightLongPressRef.current) == null ? void 0 : _a.call(cancelRightLongPressRef);
        (_b = cancelLeftLongPressRef.current) == null ? void 0 : _b.call(cancelLeftLongPressRef);
        setIsZoomInteracting(true);
      }
      if (pan.moved) {
        const clamped = clampZoomOffset(
          zoomScaleRef.current,
          pan.startOffset.x + dx2,
          pan.startOffset.y + dy2,
          pan.rect.width,
          pan.rect.height
        );
        setZoomOffset(clamped);
      }
      return;
    }
    const start = touchStartRef.current;
    if (!start || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - start.x;
    const dy = e.touches[0].clientY - start.y;
    if (start.locked === null) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.15) {
        start.locked = "horizontal";
        (_c = cancelRightLongPressRef.current) == null ? void 0 : _c.call(cancelRightLongPressRef);
        (_d = cancelLeftLongPressRef.current) == null ? void 0 : _d.call(cancelLeftLongPressRef);
      } else if (Math.abs(dy) > 12) {
        start.locked = "vertical";
        return;
      } else {
        return;
      }
    }
    if (start.locked !== "horizontal") return;
    const atEdge = dx > 0 && !canGoNext || dx < 0 && !canGoPrev;
    const visualDx = atEdge ? dx * 0.24 : dx * 0.72;
    applyDragTransform(Math.max(-140, Math.min(140, visualDx)), true);
  };
  const handleTouchEnd = (e) => {
    if (pinchStartRef.current) {
      if (e.touches.length < 2) {
        pinchStartRef.current = null;
        setIsZoomInteracting(false);
        suppressTrailingTap(240);
        if (shouldSnapResetZoom(zoomScaleRef.current)) {
          setZoomScale(MIN_ZOOM);
          setZoomOffset({ x: 0, y: 0 });
        } else if (e.touches.length === 1) {
          panStartRef.current = {
            x: e.touches[0].clientX,
            y: e.touches[0].clientY,
            startOffset: { ...zoomOffsetRef.current },
            rect: getBookRect(),
            moved: true
          };
        }
      }
      return;
    }
    if (panStartRef.current) {
      const wasMoved = panStartRef.current.moved;
      panStartRef.current = null;
      setIsZoomInteracting(false);
      if (wasMoved) {
        suppressTrailingTap(200);
      }
      return;
    }
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    const elapsed = Math.max(1, performance.now() - start.time);
    const velocity = Math.abs(dx) / elapsed;
    applyDragTransform(0, false);
    if (start.locked === "horizontal" || Math.abs(dx) > 14) {
      suppressTrailingTap(180);
    }
    if (Math.abs(dy) > Math.abs(dx) * 0.85) return;
    const shouldTurn = Math.abs(dx) >= 48 || Math.abs(dx) >= 24 && velocity >= 0.32;
    if (!shouldTurn) return;
    if (dx > 0 && canGoNext) {
      onNextPage();
    } else if (dx < 0 && canGoPrev) {
      onPrevPage();
    }
  };
  const handleWheelZoom = (e) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
    const targetScale = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoomScaleRef.current * factor));
    const next = computeWheelZoomTransform({
      currentScale: zoomScaleRef.current,
      currentOffset: zoomOffsetRef.current,
      targetScale,
      focalPoint: { x: e.clientX, y: e.clientY },
      rect: getBookRect()
    });
    setZoomScale(next.scale);
    setZoomOffset(next.offset);
  };
  const primarySurah = rightSegments[0] ? getSurahById(rightSegments[0].surah) : null;
  const activeBookmarked = isBookmarked(rightPageNum) || (isSpreadActive && leftPageNum ? isBookmarked(leftPageNum) : false);
  const isZoomed = zoomScale > 1.04;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: "fixed inset-0 z-40 h-[100dvh] w-full overflow-hidden flex flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]",
      style: {
        backgroundColor: paper.bg
      },
      onTouchStart: handleTouchStart,
      onTouchMove: handleTouchMove,
      onTouchEnd: handleTouchEnd,
      onTouchCancel: () => {
        touchStartRef.current = null;
        pinchStartRef.current = null;
        panStartRef.current = null;
        setIsZoomInteracting(false);
        applyDragTransform(0, false);
      },
      onWheel: handleWheelZoom,
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            className: `fixed top-0 inset-x-0 z-50 transition-all duration-200 ${chromeVisible ? "opacity-100 translate-y-0 pointer-events-auto" : "opacity-0 -translate-y-2 pointer-events-none"}`,
            children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mx-auto max-w-6xl px-2 sm:px-6 pt-[max(0.5rem,env(safe-area-inset-top))]", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                className: "flex items-center justify-between gap-1.5 sm:gap-2 rounded-2xl border px-2 sm:px-3 py-1.5 sm:py-2 shadow-lg",
                style: {
                  backgroundColor: paper.isDark ? "rgba(16, 22, 20, 0.92)" : "rgba(255, 252, 245, 0.94)",
                  borderColor: paper.border,
                  color: paper.text
                },
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1 sm:gap-1.5 min-w-0", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "button",
                      {
                        type: "button",
                        onClick: onExitBookMode,
                        "aria-label": "العودة للقرآن",
                        className: "h-9 w-9 rounded-xl flex items-center justify-center border hover:opacity-80 cursor-pointer shrink-0",
                        style: { borderColor: paper.border },
                        children: /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowRight, { className: "w-4 h-4" })
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "button",
                      {
                        type: "button",
                        onClick: onOpenJump,
                        "aria-label": "الفهرس والانتقال السريع",
                        className: "h-9 px-2 sm:px-2.5 rounded-xl border flex items-center gap-1 sm:gap-1.5 hover:opacity-85 cursor-pointer min-w-0",
                        style: { borderColor: paper.border },
                        children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx(List, { className: "w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0", style: { color: paper.frame } }),
                          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-right min-w-0 leading-tight", children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[11px] sm:text-xs font-bold truncate", children: primarySurah ? `سورة ${primarySurah.arabicName}` : "الفهرس" }),
                            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[10px] tabular-nums truncate", style: { color: paper.muted }, children: isSpreadActive && leftPageNum ? `ص ${toArabicDigits(rightPageNum)}–${toArabicDigits(leftPageNum)}` : `ص ${toArabicDigits(pageNum)}` })
                          ] })
                        ]
                      }
                    )
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1 sm:gap-1.5 shrink-0", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "div",
                      {
                        className: "inline-flex h-9 rounded-xl border p-0.5 text-[11px] sm:text-xs font-bold",
                        style: { borderColor: paper.border },
                        role: "group",
                        "aria-label": "اختيار المصحف",
                        children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx(
                            "button",
                            {
                              type: "button",
                              onClick: () => {
                                if (tajweedEnabled) onToggleTajweed();
                              },
                              "aria-pressed": !tajweedEnabled,
                              "aria-label": "المصحف العادي غير المجود",
                              className: `px-2 sm:px-2.5 rounded-[9px] transition-colors cursor-pointer whitespace-nowrap ${!tajweedEnabled ? "bg-[var(--primary)] text-white dark:text-[#0D1311]" : "opacity-70 hover:opacity-100"}`,
                              children: "عادي"
                            }
                          ),
                          /* @__PURE__ */ jsxRuntimeExports.jsxs(
                            "button",
                            {
                              type: "button",
                              onClick: () => {
                                if (!tajweedEnabled) onToggleTajweed();
                              },
                              "aria-pressed": tajweedEnabled,
                              "aria-label": "مصحف التجويد الملوّن",
                              className: `px-2 sm:px-2.5 rounded-[9px] transition-colors inline-flex items-center gap-1 cursor-pointer whitespace-nowrap ${tajweedEnabled ? "bg-[#0E723B] text-white" : "opacity-70 hover:opacity-100"}`,
                              children: [
                                /* @__PURE__ */ jsxRuntimeExports.jsx(Palette, { className: "w-3 h-3" }),
                                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: tajweedLoading ? "animate-pulse" : "", children: "مجوّد" })
                              ]
                            }
                          )
                        ]
                      }
                    ),
                    tajweedEnabled && /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "button",
                      {
                        type: "button",
                        onClick: onOpenTajweedLegend,
                        "aria-label": "دليل ألوان التجويد",
                        className: "hidden sm:inline-flex h-9 px-2.5 rounded-xl border text-xs font-medium items-center cursor-pointer",
                        style: { borderColor: paper.border, color: paper.text },
                        children: "الألوان"
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "button",
                      {
                        type: "button",
                        onClick: onToggleTwoPageSpread,
                        "aria-label": twoPageSpreadPref ? "صفحة واحدة" : "صفحتان متقابلتان",
                        title: twoPageSpreadPref ? "عرض صفحة واحدة" : "عرض صفحتين",
                        className: "hidden lg:inline-flex h-9 px-2.5 rounded-xl border text-xs font-medium items-center gap-1.5 cursor-pointer",
                        style: { borderColor: paper.border, color: paper.text },
                        children: twoPageSpreadPref ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx(Square, { className: "w-3.5 h-3.5" }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "صفحة" })
                        ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx(Columns2, { className: "w-3.5 h-3.5" }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "صفحتان" })
                        ] })
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "button",
                      {
                        type: "button",
                        onClick: onToggleBookmark,
                        "aria-label": "حفظ علامة مرجعية",
                        title: activeBookmarked ? "إزالة العلامة" : "حفظ علامة",
                        className: "h-9 w-9 rounded-xl border flex items-center justify-center cursor-pointer",
                        style: {
                          borderColor: activeBookmarked ? paper.frame : paper.border,
                          color: activeBookmarked ? paper.frame : paper.text
                        },
                        children: /* @__PURE__ */ jsxRuntimeExports.jsx(Bookmark, { className: "w-4 h-4", fill: activeBookmarked ? "currentColor" : "none" })
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "button",
                      {
                        type: "button",
                        onClick: onOpenDisplay,
                        "aria-label": "مظهر المصحف",
                        title: "مظهر المصحف",
                        className: "h-9 px-2.5 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer",
                        style: { borderColor: paper.border, color: paper.text },
                        children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx(SlidersHorizontal, { className: "w-3.5 h-3.5" }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "hidden sm:inline", children: "المظهر" })
                        ]
                      }
                    )
                  ] })
                ]
              }
            ) })
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            className: `flex-1 min-h-0 w-full flex items-center justify-center p-0 sm:p-2.5 lg:p-4 ${paper.isDark ? "sm:bg-[#090D0B]" : "sm:bg-[#E5DFD0]"}`,
            children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                ref: bookFrameRef,
                "data-mushaf-zoom-surface": "true",
                "data-zoom-scale": zoomScale.toFixed(2),
                className: `relative h-full w-full overflow-hidden touch-none sm:rounded-xl sm:shadow-2xl ${isSpreadActive ? "max-w-[1380px] border" : "max-w-[720px] border-0 sm:border"}`,
                style: {
                  borderColor: paper.border,
                  backgroundColor: paper.bg
                },
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "div",
                    {
                      "data-mushaf-zoom-layer": "true",
                      className: "h-full w-full",
                      style: {
                        transform: zoomScale !== 1 || zoomOffset.x !== 0 || zoomOffset.y !== 0 ? `translate3d(${zoomOffset.x}px, ${zoomOffset.y}px, 0) scale(${zoomScale})` : void 0,
                        transformOrigin: "center center",
                        transition: isZoomInteracting ? "none" : "transform 180ms cubic-bezier(0.22, 1, 0.36, 1)",
                        willChange: "transform"
                      },
                      children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
                        "div",
                        {
                          ref: pagesWrapperRef,
                          className: `h-full w-full ${isSpreadActive ? "grid grid-cols-2" : "flex flex-col"}`,
                          style: {
                            transition: "transform 180ms cubic-bezier(0.22, 1, 0.36, 1)",
                            willChange: "transform"
                          },
                          children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx(
                              MushafSheet,
                              {
                                pageNum: rightPageNum,
                                segments: rightSegments,
                                madinahLayout: rightMadinahLayout,
                                fontClassName,
                                baseLineHeight,
                                paper,
                                selectedAyahKey,
                                focusedAyahKey,
                                playingAyahKey,
                                highlightsByAyah,
                                tajweedEnabled,
                                tajweedLayout: rightTajweedLayout,
                                tajweedMap: rightTajweedMap,
                                onSelectAyah,
                                onOpenNotePreview,
                                spineSide: isSpreadActive ? "right" : null,
                                isBookmarked: isBookmarked(rightPageNum),
                                onOpenTajweedLegend,
                                onToggleToolbar: toggleToolbar,
                                suppressTapRef,
                                cancelLongPressRef: cancelRightLongPressRef,
                                isLayoutFailed: rightLayoutFailed,
                                hifzHideEnabled,
                                hifzRevealedKeys,
                                onRevealAyah
                              }
                            ),
                            isSpreadActive && leftPageNum && leftSegments && /* @__PURE__ */ jsxRuntimeExports.jsx(
                              MushafSheet,
                              {
                                pageNum: leftPageNum,
                                segments: leftSegments,
                                madinahLayout: leftMadinahLayout,
                                fontClassName,
                                baseLineHeight,
                                paper,
                                selectedAyahKey,
                                focusedAyahKey,
                                playingAyahKey,
                                highlightsByAyah,
                                tajweedEnabled,
                                tajweedLayout: leftTajweedLayout,
                                tajweedMap: leftTajweedMap,
                                onSelectAyah,
                                onOpenNotePreview,
                                spineSide: "left",
                                isBookmarked: isBookmarked(leftPageNum),
                                onOpenTajweedLegend,
                                onToggleToolbar: toggleToolbar,
                                suppressTapRef,
                                cancelLongPressRef: cancelLeftLongPressRef,
                                isLayoutFailed: leftLayoutFailed,
                                hifzHideEnabled,
                                hifzRevealedKeys,
                                onRevealAyah
                              }
                            )
                          ]
                        }
                      )
                    }
                  ),
                  isZoomed && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "button",
                    {
                      type: "button",
                      onClick: (e) => {
                        e.stopPropagation();
                        resetZoom();
                      },
                      "aria-label": "إعادة ضبط التكبير",
                      className: "absolute top-3 left-3 z-30 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold shadow-md cursor-pointer transition-opacity hover:opacity-90",
                      style: {
                        backgroundColor: paper.isDark ? "rgba(16, 22, 20, 0.90)" : "rgba(255, 252, 245, 0.94)",
                        borderColor: paper.border,
                        color: paper.text
                      },
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCcw, { className: "w-3.5 h-3.5", style: { color: paper.frame } }),
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "tabular-nums", dir: "ltr", children: [
                          toArabicDigits(zoomScale.toFixed(1)),
                          "×"
                        ] }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "إعادة الضبط" })
                      ]
                    }
                  ),
                  turnAnim && /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "div",
                    {
                      "aria-hidden": "true",
                      className: `pointer-events-none absolute inset-0 z-20 ${turnAnim.dir === "next" ? "mushaf-veil-next" : "mushaf-veil-prev"}`,
                      style: {
                        background: turnAnim.dir === "next" ? paper.isDark ? "linear-gradient(to left, transparent 10%, rgba(0,0,0,0.48) 55%, rgba(217,185,109,0.10) 100%)" : "linear-gradient(to left, transparent 10%, rgba(92,70,32,0.16) 55%, rgba(255,252,244,0.38) 100%)" : paper.isDark ? "linear-gradient(to right, transparent 10%, rgba(0,0,0,0.48) 55%, rgba(217,185,109,0.10) 100%)" : "linear-gradient(to right, transparent 10%, rgba(92,70,32,0.16) 55%, rgba(255,252,244,0.38) 100%)"
                      }
                    },
                    `veil-${turnAnim.seq}`
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      onClick: (e) => {
                        e.stopPropagation();
                        onPrevPage();
                      },
                      disabled: pageNum <= 1,
                      "aria-label": "الصفحة السابقة",
                      className: `hidden sm:flex absolute right-1.5 top-1/2 -translate-y-1/2 z-30 h-11 w-9 items-center justify-center rounded-full border transition-opacity cursor-pointer disabled:opacity-20 ${chromeVisible ? "opacity-90" : "opacity-20 hover:opacity-85"}`,
                      style: {
                        backgroundColor: paper.isDark ? "rgba(16,22,20,0.78)" : "rgba(255,252,245,0.86)",
                        borderColor: paper.border,
                        color: paper.text
                      },
                      children: /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronRight, { className: "w-5 h-5" })
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      onClick: (e) => {
                        e.stopPropagation();
                        onNextPage();
                      },
                      disabled: isSpreadActive && leftPageNum ? leftPageNum >= 604 : pageNum >= 604,
                      "aria-label": "الصفحة التالية",
                      className: `hidden sm:flex absolute left-1.5 top-1/2 -translate-y-1/2 z-30 h-11 w-9 items-center justify-center rounded-full border transition-opacity cursor-pointer disabled:opacity-20 ${chromeVisible ? "opacity-90" : "opacity-20 hover:opacity-85"}`,
                      style: {
                        backgroundColor: paper.isDark ? "rgba(16,22,20,0.78)" : "rgba(255,252,245,0.86)",
                        borderColor: paper.border,
                        color: paper.text
                      },
                      children: /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { className: "w-5 h-5" })
                    }
                  )
                ]
              }
            )
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            style: { bottom: "var(--awrad-reader-player-h, 0px)" },
            className: `fixed inset-x-0 z-50 transition-all duration-200 pointer-events-none ${chromeVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"}`,
            children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mx-auto max-w-lg px-3 pb-[max(0.65rem,env(safe-area-inset-bottom))] flex justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                className: "pointer-events-auto flex items-center gap-2.5 sm:gap-3 rounded-full border px-3.5 sm:px-4 py-1 text-xs font-medium shadow-lg",
                style: {
                  backgroundColor: paper.isDark ? "rgba(16, 22, 20, 0.90)" : "rgba(255, 252, 245, 0.94)",
                  borderColor: paper.border,
                  color: paper.muted
                },
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      onClick: onPrevPage,
                      disabled: pageNum <= 1,
                      className: "min-h-[34px] px-1 hover:text-[var(--primary)] disabled:opacity-30 cursor-pointer whitespace-nowrap",
                      children: "السابقة"
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "button",
                    {
                      type: "button",
                      onClick: onOpenJump,
                      className: "min-h-[34px] px-1 tabular-nums font-bold hover:opacity-80 cursor-pointer whitespace-nowrap",
                      style: { color: paper.text },
                      children: [
                        toArabicDigits(pageNum),
                        " / ",
                        toArabicDigits(604)
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      onClick: onNextPage,
                      disabled: isSpreadActive && leftPageNum ? leftPageNum >= 604 : pageNum >= 604,
                      className: "min-h-[34px] px-1 hover:text-[var(--primary)] disabled:opacity-30 cursor-pointer whitespace-nowrap",
                      children: "التالية"
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "h-3.5 w-px opacity-40", style: { backgroundColor: paper.border } }),
                  (wirdStatus == null ? void 0 : wirdStatus.isKhatmComplete) ? /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "button",
                    {
                      type: "button",
                      onClick: onLogWirdPage,
                      "aria-label": "تمت الختمة",
                      "data-testid": "reader-wird-complete",
                      className: "min-h-[34px] px-1.5 inline-flex items-center gap-1 font-bold hover:opacity-85 cursor-pointer whitespace-nowrap tabular-nums",
                      style: { color: paper.isDark ? "#7CEAA4" : "#0E723B" },
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-3.5 h-3.5" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تمت" })
                      ]
                    }
                  ) : (wirdStatus == null ? void 0 : wirdStatus.canLogCurrentPage) ? /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "button",
                    {
                      type: "button",
                      onClick: onLogWirdPage,
                      "aria-label": "تسجيل الصفحة في الورد اليومي",
                      "data-testid": "reader-wird-button",
                      className: "min-h-[34px] px-1.5 inline-flex items-center gap-1 font-bold hover:opacity-85 cursor-pointer whitespace-nowrap tabular-nums",
                      style: {
                        color: wirdStatus.isGoalMet ? paper.isDark ? "#7CEAA4" : "#0E723B" : paper.isDark ? "#6CC7B4" : "#0B4F43"
                      },
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "w-3.5 h-3.5" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                          "ورد ",
                          toArabicDigits(wirdStatus.pagesToday),
                          "/",
                          toArabicDigits(wirdStatus.goal)
                        ] })
                      ]
                    }
                  ) : (wirdStatus == null ? void 0 : wirdStatus.isCurrentPageRead) ? /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "span",
                    {
                      "data-testid": "reader-wird-logged",
                      className: "min-h-[34px] px-1.5 inline-flex items-center gap-1 font-bold whitespace-nowrap tabular-nums",
                      style: {
                        color: wirdStatus.isGoalMet ? paper.isDark ? "#7CEAA4" : "#0E723B" : paper.isDark ? "#D9B96D" : "#8B6832"
                      },
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-3.5 h-3.5" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                          toArabicDigits(wirdStatus.pagesToday),
                          "/",
                          toArabicDigits(wirdStatus.goal)
                        ] })
                      ]
                    }
                  ) : wirdStatus ? /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      onClick: onJumpToWirdTurn,
                      "aria-label": `الانتقال إلى صفحة وردك ${toArabicDigits(wirdStatus.nextExpectedPage)}`,
                      "data-testid": "reader-wird-jump-turn",
                      className: "min-h-[34px] px-1.5 inline-flex items-center gap-1 text-[11px] font-bold hover:opacity-85 cursor-pointer whitespace-nowrap tabular-nums",
                      style: { color: paper.isDark ? "#D9B96D" : "#8B6832" },
                      children: /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                        "وردك ص ",
                        toArabicDigits(wirdStatus.nextExpectedPage)
                      ] })
                    }
                  ) : /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "button",
                    {
                      type: "button",
                      onClick: onLogWirdPage,
                      "aria-label": "تسجيل الصفحة في الورد اليومي",
                      "data-testid": "reader-wird-button",
                      className: "min-h-[34px] px-1.5 inline-flex items-center gap-1 font-bold hover:opacity-85 cursor-pointer whitespace-nowrap tabular-nums",
                      style: { color: paper.isDark ? "#6CC7B4" : "#0B4F43" },
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "w-3.5 h-3.5" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "ورد" })
                      ]
                    }
                  ),
                  onOpenHifz && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "h-3.5 w-px opacity-40", style: { backgroundColor: paper.border } }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "button",
                      {
                        type: "button",
                        onClick: onOpenHifz,
                        "aria-label": "وضع الحفظ والمراجعة",
                        "data-testid": "reader-hifz-button",
                        className: "min-h-[34px] px-1 inline-flex items-center gap-1 font-bold hover:opacity-85 cursor-pointer whitespace-nowrap",
                        style: {
                          color: hifzHideEnabled ? paper.isDark ? "#D9B96D" : "#8B6832" : paper.muted
                        },
                        children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx(EyeOff, { className: "w-3.5 h-3.5" }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "حفظ" })
                        ]
                      }
                    )
                  ] })
                ]
              }
            ) })
          }
        )
      ]
    }
  );
};
const REPEAT_OPTIONS = [1, 2, 3, 5];
const AyahActionMenu = ({
  ayah,
  tafsirText,
  tafsirLoading,
  isPlayingThis,
  isOfflinePlayback = false,
  currentReciterId,
  existingHighlights,
  repeatCount,
  isPageBookmarked,
  initialView = "menu",
  onRepeatCountChange,
  onReciterChange,
  onTogglePlay,
  onToggleBookmark,
  onSaveHighlight,
  onDeleteHighlight,
  onCopy,
  onShare,
  onClose
}) => {
  const [view, setView] = reactExports.useState(initialView);
  const annotation = classifyAyahAnnotations(existingHighlights);
  const existingPrimary = annotation.primary;
  const [selectedColor, setSelectedColor] = reactExports.useState(
    annotation.hasColorHighlight ? annotation.highlightColor : HIGHLIGHT_SWATCHES[0].value
  );
  const [noteColor, setNoteColor] = reactExports.useState(
    annotation.hasColorHighlight ? annotation.highlightColor : 0
  );
  const [note, setNote] = reactExports.useState(annotation.noteText);
  const [copied, setCopied] = reactExports.useState(false);
  const [offlineState, setOfflineState] = reactExports.useState(null);
  const [surahDownloaded, setSurahDownloaded] = reactExports.useState(false);
  const [downloading, setDownloading] = reactExports.useState(false);
  const [downloadProgress, setDownloadProgress] = reactExports.useState(0);
  const [downloadError, setDownloadError] = reactExports.useState(null);
  const downloadAbortRef = reactExports.useRef(null);
  const reciter = getReciterById(currentReciterId);
  const surahMeta = getSurahById(ayah.surahNumber);
  reactExports.useEffect(() => {
    return () => {
      var _a;
      (_a = downloadAbortRef.current) == null ? void 0 : _a.abort();
    };
  }, []);
  reactExports.useEffect(() => {
    setView(initialView);
    setDownloadError(null);
  }, [ayah.surahNumber, ayah.numberInSurah, initialView]);
  const highlightsSignature = existingHighlights.map((h) => `${h.id}:${h.color}:${h.note}`).join("|");
  reactExports.useEffect(() => {
    const info = classifyAyahAnnotations(existingHighlights);
    setSelectedColor(info.hasColorHighlight ? info.highlightColor : HIGHLIGHT_SWATCHES[0].value);
    setNoteColor(info.hasColorHighlight ? info.highlightColor : 0);
    setNote(info.noteText);
  }, [ayah.surahNumber, ayah.numberInSurah, highlightsSignature]);
  reactExports.useEffect(() => {
    if (view !== "audio") return;
    let active = true;
    const refresh = async () => {
      const [ready, fullDl] = await Promise.all([
        downloadService.isOfflineAyahReady(currentReciterId, ayah.surahNumber, ayah.numberInSurah),
        downloadService.isSurahDownloaded(currentReciterId, ayah.surahNumber)
      ]);
      if (!active) return;
      setOfflineState(ready);
      setSurahDownloaded(fullDl);
    };
    void refresh();
    const unsub = downloadService.subscribe(() => void refresh());
    return () => {
      active = false;
      unsub();
    };
  }, [view, currentReciterId, ayah.surahNumber, ayah.numberInSurah]);
  const handleCancelDownload = () => {
    var _a;
    (_a = downloadAbortRef.current) == null ? void 0 : _a.abort();
    downloadAbortRef.current = null;
    setDownloading(false);
    setDownloadProgress(0);
    setDownloadError(null);
  };
  const handleDownloadForOffline = async () => {
    if (downloading) return;
    const controller = new AbortController();
    downloadAbortRef.current = controller;
    setDownloading(true);
    setDownloadProgress(0);
    setDownloadError(null);
    let fullSaved = false;
    try {
      if (reciter.qdcId) {
        await downloadService.downloadSurah(
          reciter,
          ayah.surahNumber,
          (p) => setDownloadProgress(p),
          controller.signal
        );
        fullSaved = true;
      } else {
        await downloadService.downloadSurah(
          reciter,
          ayah.surahNumber,
          (p) => setDownloadProgress(p * 0.45),
          controller.signal
        );
        fullSaved = true;
        await downloadService.downloadSurahAyahsOffline(
          reciter,
          ayah.surahNumber,
          surahMeta.verseCount,
          (p) => setDownloadProgress(0.45 + p * 0.55),
          controller.signal
        );
      }
    } catch (err) {
      if (isAbortError(err) || controller.signal.aborted) return;
      setDownloadError(
        fullSaved ? "تم تحميل السورة كاملة، لكن تعذر تحميل بعض مقاطع الآيات." : "تعذر التحميل. تحقق من الاتصال بالإنترنت."
      );
    } finally {
      if (downloadAbortRef.current === controller) {
        downloadAbortRef.current = null;
        setDownloading(false);
      }
    }
  };
  const handleCopy = () => {
    onCopy();
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };
  const viewTitle = {
    menu: `سورة ${ayah.surahName} · الآية ${toArabicDigits(ayah.numberInSurah)}`,
    tafsir: "التفسير الميسر",
    audio: "استماع بصوت الشيخ",
    highlight: "تظليل الآية",
    note: "ملاحظة وتدبّر"
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col max-h-[84vh] bg-[var(--surface)] text-[var(--ink)]", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-4 sm:px-5 py-3.5 border-b border-[var(--line)] flex items-center justify-between gap-3 shrink-0", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 min-w-0", children: [
        view !== "menu" && /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => setView("menu"),
            "aria-label": "العودة للقائمة",
            className: "w-8 h-8 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)] cursor-pointer shrink-0",
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowRight, { className: "w-4 h-4" })
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-tajawal font-bold text-sm sm:text-base truncate leading-tight", children: viewTitle[view] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-[var(--ink-muted)] tabular-nums truncate mt-0.5", children: view === "menu" ? `الجزء ${toArabicDigits(ayah.juz)} · صفحة ${toArabicDigits(ayah.page)}` : `سورة ${ayah.surahName} · الآية ${toArabicDigits(ayah.numberInSurah)}` })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: onClose,
          "aria-label": "إغلاق القائمة",
          className: "w-8 h-8 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer shrink-0",
          children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4" })
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-4", children: [
      view === "menu" && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "px-3.5 py-2.5 rounded-xl bg-[var(--canvas)] border border-[var(--line)]", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "font-uthmanic text-lg leading-[1.9] text-right text-[var(--ink)] line-clamp-2", children: [
          ayah.text,
          /* @__PURE__ */ jsxRuntimeExports.jsx(AyahMarker, { number: ayah.numberInSurah, color: "var(--brass)" })
        ] }) }),
        annotation.hasNote && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => setView("note"),
            className: "w-full text-right rounded-xl border-r-4 border-[var(--primary)] bg-[var(--primary-soft)]/50 px-3.5 py-2.5 flex items-start gap-2.5 hover:bg-[var(--primary-soft)]/70 transition-colors cursor-pointer",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(StickyNote, { className: "w-4 h-4 text-[var(--primary)] shrink-0 mt-0.5" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[11px] font-bold text-[var(--primary)]", children: "ملاحظتك المحفوظة" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-[var(--ink)] leading-relaxed line-clamp-2 mt-0.5", children: annotation.noteText })
              ] })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-2.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => setView("tafsir"),
              className: "flex flex-col items-start gap-2 rounded-xl border border-[var(--line)] bg-[var(--canvas)] hover:border-[var(--primary)]/50 hover:bg-[var(--primary-soft)]/40 p-3.5 text-right transition-colors cursor-pointer",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-9 h-9 rounded-lg bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(BookOpenText, { className: "w-4 h-4" }) }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 w-full", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm font-bold text-[var(--ink)]", children: "التفسير الميسر" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[11px] text-[var(--ink-muted)] mt-0.5 truncate", children: "عرض معنى الآية" })
                ] })
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => setView("audio"),
              className: "flex flex-col items-start gap-2 rounded-xl border border-[var(--line)] bg-[var(--canvas)] hover:border-[var(--primary)]/50 hover:bg-[var(--primary-soft)]/40 p-3.5 text-right transition-colors cursor-pointer",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-9 h-9 rounded-lg bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center", children: isPlayingThis ? /* @__PURE__ */ jsxRuntimeExports.jsx(Pause, { className: "w-4 h-4" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Headphones, { className: "w-4 h-4" }) }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 w-full", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm font-bold text-[var(--ink)]", children: isPlayingThis ? "يتلو الآن..." : "استماع بصوت الشيخ" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[11px] text-[var(--ink-muted)] mt-0.5 truncate", children: reciter.name })
                ] })
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => setView("highlight"),
              className: "flex flex-col items-start gap-2 rounded-xl border border-[var(--line)] bg-[var(--canvas)] hover:border-[var(--brass)]/60 hover:bg-[var(--brass-soft)]/50 p-3.5 text-right transition-colors cursor-pointer",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "span",
                  {
                    className: "w-9 h-9 rounded-lg flex items-center justify-center",
                    style: {
                      backgroundColor: annotation.hasColorHighlight ? `${colorIntToHex(annotation.highlightColor)}28` : "var(--brass-soft)",
                      color: annotation.hasColorHighlight ? colorIntToHex(annotation.highlightColor) : "var(--brass)"
                    },
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(Highlighter, { className: "w-4 h-4" })
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 w-full", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm font-bold text-[var(--ink)]", children: annotation.hasColorHighlight ? "تعديل التظليل" : "تظليل الآية" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[11px] text-[var(--ink-muted)] mt-0.5 truncate", children: annotation.hasColorHighlight ? "الآية مظللة حالياً" : "اختر لون التمييز" })
                ] })
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => setView("note"),
              className: "flex flex-col items-start gap-2 rounded-xl border border-[var(--line)] bg-[var(--canvas)] hover:border-[var(--primary)]/50 hover:bg-[var(--primary-soft)]/40 p-3.5 text-right transition-colors cursor-pointer",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-9 h-9 rounded-lg bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(StickyNote, { className: "w-4 h-4" }) }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 w-full", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm font-bold text-[var(--ink)]", children: "ملاحظة وتدبّر" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[11px] text-[var(--ink-muted)] mt-0.5 truncate", children: annotation.hasNote ? "عرض وتعديل الملاحظة" : "أضف خاطرة بدون تظليل" })
                ] })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pt-2 border-t border-[var(--line)] flex items-center justify-between gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: onToggleBookmark,
              className: `flex-1 h-9 px-2.5 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${isPageBookmarked ? "bg-[var(--brass-soft)] text-[var(--brass)] font-bold" : "hover:bg-[var(--surface-muted)] text-[var(--ink-muted)] hover:text-[var(--ink)]"}`,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Bookmark, { className: `w-3.5 h-3.5 ${isPageBookmarked ? "fill-current" : ""}` }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: isPageBookmarked ? "الصفحة محفوظة" : "حفظ علامة" })
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: handleCopy,
              className: "flex-1 h-9 px-2.5 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[var(--surface-muted)] text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors cursor-pointer whitespace-nowrap",
              children: [
                copied ? /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-3.5 h-3.5 text-[var(--primary)]" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Copy, { className: "w-3.5 h-3.5" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: copied ? "تم النسخ" : "نسخ" })
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: onShare,
              className: "flex-1 h-9 px-2.5 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[var(--surface-muted)] text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors cursor-pointer whitespace-nowrap",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Share2, { className: "w-3.5 h-3.5" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "مشاركة" })
              ]
            }
          )
        ] })
      ] }),
      view === "tafsir" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-4 rounded-xl bg-[var(--canvas)] border border-[var(--line)]", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "font-uthmanic text-xl leading-[2.05] text-right text-[var(--ink)]", children: [
          ayah.text,
          /* @__PURE__ */ jsxRuntimeExports.jsx(AyahMarker, { number: ayah.numberInSurah, color: "var(--brass)" })
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between text-xs text-[var(--ink-muted)]", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-[var(--ink)]", children: "التفسير الميسر" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "مجمع الملك فهد" })
          ] }),
          tafsirLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-[var(--ink-muted)] py-4", children: "جاري تحميل التفسير..." }) : /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[15px] leading-[2] text-[var(--ink)]", children: tafsirText })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pt-2 border-t border-[var(--line)] flex items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: handleCopy,
              className: "flex-1 h-9 rounded-lg border border-[var(--line)] hover:bg-[var(--surface-muted)] text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer",
              children: [
                copied ? /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-3.5 h-3.5 text-[var(--primary)]" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Copy, { className: "w-3.5 h-3.5" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: copied ? "تم النسخ" : "نسخ الآية" })
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: onShare,
              className: "flex-1 h-9 rounded-lg border border-[var(--line)] hover:bg-[var(--surface-muted)] text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Share2, { className: "w-3.5 h-3.5" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "مشاركة" })
              ]
            }
          )
        ] })
      ] }),
      view === "audio" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "px-3.5 py-2.5 rounded-xl bg-[var(--canvas)] border border-[var(--line)]", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "font-uthmanic text-lg leading-[1.9] text-right text-[var(--ink)] line-clamp-2", children: [
          ayah.text,
          /* @__PURE__ */ jsxRuntimeExports.jsx(AyahMarker, { number: ayah.numberInSurah, color: "var(--brass)" })
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: onTogglePlay,
              className: "h-11 px-5 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] text-sm font-bold inline-flex items-center gap-2 hover:opacity-90 cursor-pointer shrink-0 whitespace-nowrap",
              children: [
                isPlayingThis ? /* @__PURE__ */ jsxRuntimeExports.jsx(Pause, { className: "w-4 h-4" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Play, { className: "w-4 h-4" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: isPlayingThis ? "إيقاف" : "تشغيل الآية" })
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "select",
            {
              value: currentReciterId,
              onChange: (e) => onReciterChange(e.target.value),
              "aria-label": "اختيار القارئ",
              className: "flex-1 min-w-0 h-11 px-3 rounded-xl border border-[var(--line)] bg-[var(--canvas)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--primary)]",
              children: UNIFIED_RECITERS.map((r) => /* @__PURE__ */ jsxRuntimeExports.jsxs("option", { value: r.id, children: [
                r.name,
                r.qdcId ? " ★" : ""
              ] }, r.id))
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 text-xs", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1.5 text-[var(--ink-muted)]", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Repeat, { className: "w-3.5 h-3.5" }),
            "عدد مرات التكرار:"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center gap-1", children: REPEAT_OPTIONS.map((opt) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => onRepeatCountChange(opt),
              className: `h-8 px-2.5 rounded-lg text-xs font-bold tabular-nums transition-colors cursor-pointer ${repeatCount === opt ? "bg-[var(--primary-soft)] text-[var(--primary)] border border-[var(--primary)]/30" : "border border-[var(--line)] text-[var(--ink-muted)] hover:bg-[var(--surface-muted)]"}`,
              children: [
                opt,
                "×"
              ]
            },
            opt
          )) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "rounded-xl border border-[var(--line)] bg-[var(--canvas)] p-3 space-y-2", children: offlineState === "surah-slice" || offlineState === "ayah-clip" && surahDownloaded ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 text-xs text-[var(--primary)] font-medium", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-4 h-4 shrink-0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
            "سورة ",
            ayah.surahName,
            " متاحة محلياً — تعمل هذه الآية دون إنترنت."
          ] })
        ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          (offlineState === "ayah-clip" || isPlayingThis && isOfflinePlayback) && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 text-[11px] text-[var(--primary)] font-medium", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-3.5 h-3.5 shrink-0" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "هذه الآية محفوظة محلياً وتعمل دون إنترنت." })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[11px] text-[var(--ink-muted)] leading-snug inline-flex items-center gap-1.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(WifiOff, { className: "w-3.5 h-3.5 shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                "حمّل سورة ",
                ayah.surahName,
                " للاستماع دون إنترنت"
              ] })
            ] }),
            downloading ? /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: handleCancelDownload,
                className: "h-8 px-3 rounded-lg border border-red-300 dark:border-red-800 text-red-600 dark:text-red-400 text-[11px] font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "w-3.5 h-3.5 animate-spin" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "tabular-nums", children: [
                    Math.round(downloadProgress * 100),
                    "% · إلغاء"
                  ] })
                ]
              }
            ) : /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: () => void handleDownloadForOffline(),
                className: "h-8 px-3 rounded-lg border border-[var(--primary)] text-[var(--primary)] hover:bg-[var(--primary-soft)] text-[11px] font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { className: "w-3.5 h-3.5" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تحميل" })
                ]
              }
            )
          ] }),
          downloading && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-1.5 w-full rounded-full bg-[var(--line)] overflow-hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            "div",
            {
              className: "h-full bg-[var(--primary)] transition-all duration-150",
              style: { width: `${Math.max(4, Math.round(downloadProgress * 100))}%` }
            }
          ) }),
          downloadError && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-red-600", children: downloadError })
        ] }) })
      ] }),
      view === "highlight" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            className: "p-4 rounded-xl border border-[var(--line)] transition-colors",
            style: { backgroundColor: `${colorIntToHex(selectedColor)}24` },
            children: /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "font-uthmanic text-xl leading-[2.05] text-right text-[var(--ink)]", children: [
              ayah.text,
              /* @__PURE__ */ jsxRuntimeExports.jsx(AyahMarker, { number: ayah.numberInSurah, color: "var(--brass)" })
            ] })
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs font-bold text-[var(--ink-muted)]", children: "اختر لون التظليل" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center justify-between gap-2", children: HIGHLIGHT_SWATCHES.map((sw) => {
            const active = selectedColor === sw.value;
            return /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => setSelectedColor(sw.value),
                "aria-label": sw.name,
                title: sw.name,
                className: `w-10 h-10 rounded-full transition-transform cursor-pointer flex items-center justify-center ${active ? "ring-2 ring-offset-2 ring-[var(--primary)] scale-110" : "opacity-80 hover:opacity-100"}`,
                style: { backgroundColor: colorIntToHex(sw.value) },
                children: active && /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-4 h-4 text-white drop-shadow" })
              },
              sw.value
            );
          }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 pt-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: () => {
                onSaveHighlight(selectedColor, note.trim());
                onClose();
              },
              className: "flex-1 h-10 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] font-bold text-sm hover:opacity-90 cursor-pointer",
              children: annotation.hasColorHighlight ? "تحديث التظليل" : "حفظ التظليل"
            }
          ),
          annotation.hasColorHighlight && existingPrimary && /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => {
                if (annotation.hasNote) {
                  onSaveHighlight(0, annotation.noteText);
                } else {
                  onDeleteHighlight(existingPrimary.id);
                }
                onClose();
              },
              "aria-label": "إزالة التظليل",
              className: "h-10 px-4 rounded-xl border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "w-4 h-4" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: annotation.hasNote ? "إزالة اللون" : "حذف" })
              ]
            }
          )
        ] })
      ] }),
      view === "note" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "px-3.5 py-2.5 rounded-xl bg-[var(--canvas)] border border-[var(--line)]", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "font-uthmanic text-lg leading-[1.9] text-right text-[var(--ink)] line-clamp-2", children: [
          ayah.text,
          /* @__PURE__ */ jsxRuntimeExports.jsx(AyahMarker, { number: ayah.numberInSurah, color: "var(--brass)" })
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "textarea",
          {
            value: note,
            onChange: (e) => setNote(e.target.value),
            rows: 4,
            autoFocus: true,
            placeholder: "اكتب خاطرة أو تدبّراً أو ملاحظة حفظ لهذه الآية...",
            className: "w-full rounded-xl border border-[var(--line)] bg-[var(--canvas)] px-3.5 py-3 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--primary)] resize-none leading-relaxed"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[11px] font-medium text-[var(--ink-muted)]", children: "تمييز الآية (اختياري):" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 flex-wrap", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => setNoteColor(0),
                  className: `h-7 px-2.5 rounded-full text-[11px] font-bold border transition-colors cursor-pointer whitespace-nowrap ${noteColor === 0 ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]" : "border-[var(--line)] text-[var(--ink-muted)] hover:text-[var(--ink)]"}`,
                  children: "بدون تظليل"
                }
              ),
              HIGHLIGHT_SWATCHES.map((sw) => {
                const active = noteColor === sw.value;
                return /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => setNoteColor(sw.value),
                    "aria-label": sw.name,
                    title: sw.name,
                    className: `w-7 h-7 rounded-full cursor-pointer flex items-center justify-center ${active ? "ring-2 ring-offset-1 ring-[var(--primary)]" : "opacity-75"}`,
                    style: { backgroundColor: colorIntToHex(sw.value) },
                    children: active && /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-3.5 h-3.5 text-white drop-shadow" })
                  },
                  sw.value
                );
              })
            ] }),
            annotation.hasNote && existingPrimary && /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: () => {
                  if (annotation.hasColorHighlight) {
                    onSaveHighlight(annotation.highlightColor, "");
                  } else {
                    onDeleteHighlight(existingPrimary.id);
                  }
                  onClose();
                },
                className: "text-xs text-red-600 dark:text-red-400 inline-flex items-center gap-1 hover:underline cursor-pointer shrink-0",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "w-3.5 h-3.5" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "حذف" })
                ]
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            disabled: note.trim().length === 0,
            onClick: () => {
              onSaveHighlight(noteColor, note.trim());
              onClose();
            },
            className: "w-full h-10 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] font-bold text-sm hover:opacity-90 disabled:opacity-45 cursor-pointer",
            children: annotation.hasNote ? "تحديث الملاحظة" : "حفظ الملاحظة"
          }
        )
      ] })
    ] })
  ] });
};
const NotePreviewSheet = ({
  ayah,
  note,
  highlightColor,
  onEditNote,
  onOpenAyahMenu,
  onDeleteNote,
  onClose
}) => {
  useBackButton(Boolean(ayah), onClose);
  reactExports.useEffect(() => {
    if (!ayah) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [ayah, onClose]);
  if (!ayah) return null;
  const hasColor = highlightColor > 0;
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      className: "fixed inset-0 z-[65] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] p-0 sm:p-6",
      onClick: onClose,
      role: "dialog",
      "aria-modal": "true",
      "aria-label": `ملاحظة على سورة ${ayah.surahName} آية ${ayah.numberInSurah}`,
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "w-full sm:max-w-md max-h-[82vh] rounded-t-3xl sm:rounded-2xl bg-[var(--surface)] text-[var(--ink)] border border-[var(--line)] shadow-2xl flex flex-col overflow-hidden",
          onClick: (e) => e.stopPropagation(),
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "sm:hidden flex justify-center pt-2.5 pb-1 shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-10 h-1 rounded-full bg-[var(--line)]" }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-5 py-3.5 border-b border-[var(--line)] flex items-center justify-between gap-3 shrink-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-9 h-9 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(StickyNote, { className: "w-4 h-4" }) }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "font-tajawal font-bold text-sm leading-snug flex items-center gap-2", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "ملاحظة على الآية" }),
                    hasColor && /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "span",
                      {
                        className: "w-2.5 h-2.5 rounded-full shrink-0",
                        style: { backgroundColor: colorIntToHex(highlightColor) },
                        title: "الآية مظللة أيضاً"
                      }
                    )
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-[11px] text-[var(--ink-muted)] mt-0.5 tabular-nums", children: [
                    "سورة ",
                    ayah.surahName,
                    " · آية ",
                    toArabicDigits(ayah.numberInSurah),
                    " · ص",
                    " ",
                    toArabicDigits(ayah.page)
                  ] })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: onClose,
                  "aria-label": "إغلاق الملاحظة",
                  className: "w-8 h-8 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer shrink-0",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4" })
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 overflow-y-auto px-5 py-4 space-y-4", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "div",
                {
                  className: "px-4 py-3 rounded-xl border border-[var(--line)] bg-[var(--canvas)]",
                  style: hasColor ? { backgroundColor: `${colorIntToHex(highlightColor)}1E` } : void 0,
                  children: /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "font-uthmanic text-lg leading-[2] text-right text-[var(--ink)] line-clamp-3", children: [
                    ayah.text,
                    /* @__PURE__ */ jsxRuntimeExports.jsx(AyahMarker, { number: ayah.numberInSurah, color: "var(--brass)" })
                  ] })
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-xl border-r-4 border-[var(--primary)] bg-[var(--primary-soft)]/45 px-4 py-3.5 space-y-1.5", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[11px] font-bold text-[var(--primary)]", children: "نص الملاحظة" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm leading-[1.9] text-[var(--ink)] whitespace-pre-wrap break-words", children: note })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-5 py-3.5 border-t border-[var(--line)] flex items-center gap-2 shrink-0 bg-[var(--surface)]", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: onEditNote,
                  className: "flex-1 h-10 px-3 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:opacity-90 cursor-pointer whitespace-nowrap",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(PencilLine, { className: "w-3.5 h-3.5" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تعديل الملاحظة" })
                  ]
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: onOpenAyahMenu,
                  className: "h-10 px-3 rounded-xl border border-[var(--line)] hover:bg-[var(--surface-muted)] text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Ellipsis, { className: "w-3.5 h-3.5" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "خيارات الآية" })
                  ]
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: onDeleteNote,
                  "aria-label": "حذف الملاحظة",
                  title: "حذف الملاحظة",
                  className: "w-10 h-10 rounded-xl border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center justify-center cursor-pointer shrink-0",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "w-4 h-4" })
                }
              )
            ] })
          ]
        }
      )
    }
  );
};
const ALL_PAGES = Array.from({ length: TOTAL_QURAN_PAGES }, (_, i) => i + 1);
const QuranJumpDrawer = ({
  open,
  currentPage,
  juzList,
  hizbList,
  bookmarks,
  onJump,
  onClose
}) => {
  const [tab, setTab] = reactExports.useState("surah");
  const [query, setQuery] = reactExports.useState("");
  const [hizbQuery, setHizbQuery] = reactExports.useState("");
  const [pageFilter, setPageFilter] = reactExports.useState("");
  const [sliderPage, setSliderPage] = reactExports.useState(currentPage);
  const [pageInput, setPageInput] = reactExports.useState(String(currentPage));
  const scrollContainerRef = reactExports.useRef(null);
  useBackButton(open, onClose);
  reactExports.useEffect(() => {
    if (open) {
      setSliderPage(currentPage);
      setPageInput(String(currentPage));
    }
  }, [open, currentPage]);
  const handleJumpPage = (rawPage) => {
    const safe = Math.max(1, Math.min(TOTAL_QURAN_PAGES, Math.round(rawPage)));
    onJump(safe);
    onClose();
  };
  const filteredSurahs = reactExports.useMemo(() => {
    const q = normalizeArabic(query);
    if (!q) return SURAHS_DATA;
    return SURAHS_DATA.filter(
      (s) => normalizeArabic(s.arabicName).includes(q) || s.englishName.toLowerCase().includes(query.trim().toLowerCase()) || String(s.id) === query.trim()
    );
  }, [query]);
  const filteredHizbs = reactExports.useMemo(() => {
    const trimmed = hizbQuery.trim();
    if (!trimmed) return hizbList;
    const q = normalizeArabic(trimmed);
    return hizbList.filter(
      (h) => String(h.hizb) === trimmed || toArabicDigits(h.hizb).includes(trimmed) || `الحزب ${toArabicDigits(h.hizb)}`.includes(trimmed) || normalizeArabic(getSurahNameArabic(h.startSurah)).includes(q) || String(h.juz) === trimmed
    );
  }, [hizbList, hizbQuery]);
  const activeSurahId = reactExports.useMemo(() => getPrimarySurahForPage(currentPage).id, [currentPage]);
  const activeJuz = reactExports.useMemo(() => {
    let active = 1;
    for (const j of juzList) {
      if (currentPage >= j.startPage) active = j.juz;
      else break;
    }
    return active;
  }, [juzList, currentPage]);
  const activeHizb = reactExports.useMemo(() => {
    let active = 1;
    for (const h of hizbList) {
      if (currentPage >= h.startPage) active = h.hizb;
      else break;
    }
    return active;
  }, [hizbList, currentPage]);
  reactExports.useEffect(() => {
    if (!open || tab === "bookmarks") return;
    if (tab === "surah" && query.trim().length > 0) return;
    if (tab === "hizb" && hizbQuery.trim().length > 0) return;
    if (tab === "page" && pageFilter.trim().length > 0) return;
    const raf = requestAnimationFrame(() => {
      const container = scrollContainerRef.current;
      if (!container) return;
      const activeEl = container.querySelector('[data-active-jump-item="true"]');
      if (!activeEl) return;
      const containerRect = container.getBoundingClientRect();
      const itemRect = activeEl.getBoundingClientRect();
      const offsetTop = itemRect.top - containerRect.top + container.scrollTop;
      container.scrollTop = computeCenteredScrollTop(
        container.clientHeight,
        offsetTop,
        itemRect.height,
        container.scrollHeight
      );
    });
    return () => cancelAnimationFrame(raf);
  }, [open, tab, currentPage, query, hizbQuery, pageFilter, juzList.length, hizbList.length]);
  const filteredPages = reactExports.useMemo(() => {
    const trimmed = pageFilter.trim();
    if (!trimmed) return ALL_PAGES;
    return ALL_PAGES.filter(
      (p) => String(p).startsWith(trimmed) || toArabicDigits(p).startsWith(trimmed) || normalizeArabic(getPrimarySurahForPage(p).arabicName).includes(normalizeArabic(trimmed))
    );
  }, [pageFilter]);
  if (!open) return null;
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      className: "fixed inset-0 z-50 flex justify-start bg-black/50 backdrop-blur-[2px]",
      onClick: onClose,
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "aside",
        {
          className: "w-full max-w-sm h-full bg-[var(--surface)] text-[var(--ink)] border-l border-[var(--line)] shadow-2xl flex flex-col",
          onClick: (e) => e.stopPropagation(),
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-5 py-4 border-b border-[var(--line)] flex items-center justify-between", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-tajawal font-bold text-base", children: "الانتقال السريع" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: onClose,
                  "aria-label": "إغلاق",
                  className: "w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4" })
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "form",
              {
                onSubmit: (e) => {
                  e.preventDefault();
                  const parsed = parseInt(pageInput, 10);
                  handleJumpPage(Number.isFinite(parsed) ? parsed : sliderPage);
                },
                className: "px-5 py-4 border-b border-[var(--line)] space-y-2.5",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between text-xs text-[var(--ink-muted)]", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "الانتقال المباشر إلى صفحة" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-bold text-[var(--ink)] tabular-nums", children: [
                      toArabicDigits(sliderPage),
                      " / ",
                      toArabicDigits(TOTAL_QURAN_PAGES)
                    ] })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "input",
                    {
                      type: "range",
                      min: 1,
                      max: TOTAL_QURAN_PAGES,
                      value: sliderPage,
                      onChange: (e) => {
                        const val = Number(e.target.value);
                        setSliderPage(val);
                        setPageInput(String(val));
                      },
                      className: "w-full accent-[var(--primary)] cursor-pointer"
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "input",
                      {
                        type: "number",
                        min: 1,
                        max: TOTAL_QURAN_PAGES,
                        inputMode: "numeric",
                        "aria-label": "رقم الصفحة",
                        value: pageInput,
                        onChange: (e) => {
                          setPageInput(e.target.value);
                          const parsed = parseInt(e.target.value, 10);
                          if (Number.isFinite(parsed) && parsed >= 1 && parsed <= TOTAL_QURAN_PAGES) {
                            setSliderPage(parsed);
                          }
                        },
                        className: "w-24 h-8 px-2.5 rounded-lg border border-[var(--line)] bg-[var(--canvas)] text-xs font-bold tabular-nums text-center focus:outline-none focus:border-[var(--primary)]"
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "button",
                      {
                        type: "submit",
                        className: "flex-1 h-8 px-3 rounded-lg bg-[var(--primary)] text-white dark:text-[#0B1210] text-xs font-bold cursor-pointer whitespace-nowrap",
                        children: "انتقال إلى الصفحة"
                      }
                    )
                  ] })
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "px-2 pt-2.5 grid grid-cols-5 border-b border-[var(--line)]", children: [
              { id: "surah", label: "السور" },
              { id: "juz", label: "الأجزاء" },
              { id: "hizb", label: "الأحزاب" },
              { id: "page", label: "الصفحة" },
              { id: "bookmarks", label: "العلامات" }
            ].map((t) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: () => setTab(t.id),
                className: `relative pb-2.5 px-1 text-[12px] sm:text-[13px] font-medium text-center transition-colors cursor-pointer whitespace-nowrap ${tab === t.id ? "text-[var(--primary)] font-bold" : "text-[var(--ink-muted)]"}`,
                children: [
                  t.label,
                  tab === t.id && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "absolute bottom-0 right-1 left-1 h-[2px] bg-[var(--primary)] rounded-t-full" })
                ]
              },
              t.id
            )) }),
            tab === "surah" && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-3 border-b border-[var(--line)]", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "w-4 h-4 text-[var(--ink-muted)] absolute right-3 top-1/2 -translate-y-1/2" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "text",
                  value: query,
                  onChange: (e) => setQuery(e.target.value),
                  placeholder: "ابحث باسم السورة أو رقمها...",
                  className: "w-full h-9 pr-9 pl-3 rounded-lg border border-[var(--line)] bg-[var(--canvas)] text-sm focus:outline-none focus:border-[var(--primary)]"
                }
              )
            ] }) }),
            tab === "hizb" && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-3 border-b border-[var(--line)]", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "w-4 h-4 text-[var(--ink-muted)] absolute right-3 top-1/2 -translate-y-1/2" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "text",
                  value: hizbQuery,
                  onChange: (e) => setHizbQuery(e.target.value),
                  placeholder: "ابحث برقم الحزب (1 - 60) أو السورة...",
                  className: "w-full h-9 pr-9 pl-3 rounded-lg border border-[var(--line)] bg-[var(--canvas)] text-sm focus:outline-none focus:border-[var(--primary)]"
                }
              )
            ] }) }),
            tab === "page" && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-3 border-b border-[var(--line)]", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "w-4 h-4 text-[var(--ink-muted)] absolute right-3 top-1/2 -translate-y-1/2" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "text",
                  inputMode: "numeric",
                  value: pageFilter,
                  onChange: (e) => setPageFilter(e.target.value),
                  placeholder: "اكتب رقم الصفحة (1 - 604) أو اسم السورة...",
                  className: "w-full h-9 pr-9 pl-3 rounded-lg border border-[var(--line)] bg-[var(--canvas)] text-sm focus:outline-none focus:border-[var(--primary)]"
                }
              )
            ] }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { ref: scrollContainerRef, className: "flex-1 overflow-y-auto divide-y divide-[var(--line)]", children: [
              tab === "surah" && filteredSurahs.map((s) => {
                const isCurrent = s.id === activeSurahId;
                return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    "data-active-jump-item": isCurrent ? "true" : void 0,
                    "aria-current": isCurrent ? "true" : void 0,
                    onClick: () => handleJumpPage(s.startPage),
                    className: `w-full px-5 py-3 flex items-center justify-between text-right transition-colors cursor-pointer ${isCurrent ? "bg-[var(--primary-soft)]/70" : "hover:bg-[var(--surface-muted)]"}`,
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-bold tabular-nums text-[var(--brass)] w-6", children: s.id }),
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: `font-bold text-sm ${isCurrent ? "text-[var(--primary)]" : ""}`, children: s.arabicName }),
                          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-[11px] text-[var(--ink-muted)]", children: [
                            s.type,
                            " · ",
                            s.verseCount,
                            " آية"
                          ] })
                        ] })
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: `text-xs tabular-nums ${isCurrent ? "font-bold text-[var(--primary)]" : "text-[var(--ink-muted)]"}`, children: [
                        "ص ",
                        s.startPage
                      ] })
                    ]
                  },
                  s.id
                );
              }),
              tab === "juz" && juzList.map((j) => {
                const isCurrent = j.juz === activeJuz;
                return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    "data-active-jump-item": isCurrent ? "true" : void 0,
                    "aria-current": isCurrent ? "true" : void 0,
                    onClick: () => handleJumpPage(j.startPage),
                    className: `w-full px-5 py-3 flex items-center justify-between text-right transition-colors cursor-pointer ${isCurrent ? "bg-[var(--primary-soft)]/70" : "hover:bg-[var(--surface-muted)]"}`,
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `font-bold text-sm ${isCurrent ? "text-[var(--primary)]" : ""}`, children: [
                          "الجزء ",
                          toArabicDigits(j.juz)
                        ] }),
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-[11px] text-[var(--ink-muted)]", children: [
                          "بداية سورة ",
                          getSurahNameArabic(j.startSurah)
                        ] })
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: `text-xs tabular-nums ${isCurrent ? "font-bold text-[var(--primary)]" : "text-[var(--ink-muted)]"}`, children: [
                        "ص ",
                        j.startPage
                      ] })
                    ]
                  },
                  j.juz
                );
              }),
              tab === "hizb" && (filteredHizbs.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-8 text-center text-sm text-[var(--ink-muted)]", children: "لا توجد أحزاب مطابقة للبحث." }) : filteredHizbs.map((h) => {
                const isCurrent = h.hizb === activeHizb;
                return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    "data-active-jump-item": isCurrent ? "true" : void 0,
                    "aria-current": isCurrent ? "true" : void 0,
                    onClick: () => handleJumpPage(h.startPage),
                    className: `w-full px-5 py-3 flex items-center justify-between text-right transition-colors cursor-pointer ${isCurrent ? "bg-[var(--primary-soft)]/70" : "hover:bg-[var(--surface-muted)]"}`,
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-bold tabular-nums text-[var(--brass)] w-6", children: h.hizb }),
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsxs(
                            "div",
                            {
                              className: `font-bold text-sm ${isCurrent ? "text-[var(--primary)]" : ""}`,
                              children: [
                                "الحزب ",
                                toArabicDigits(h.hizb)
                              ]
                            }
                          ),
                          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-[11px] text-[var(--ink-muted)]", children: [
                            "الجزء ",
                            toArabicDigits(h.juz),
                            " · سورة ",
                            getSurahNameArabic(h.startSurah),
                            " · آية",
                            " ",
                            toArabicDigits(h.startAyah)
                          ] })
                        ] })
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: `text-xs tabular-nums ${isCurrent ? "font-bold text-[var(--primary)]" : "text-[var(--ink-muted)]"}`, children: [
                        "ص ",
                        h.startPage
                      ] })
                    ]
                  },
                  h.hizb
                );
              })),
              tab === "page" && (filteredPages.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-8 text-center text-sm text-[var(--ink-muted)]", children: "لا توجد صفحات مطابقة." }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-3 grid grid-cols-3 gap-2", children: filteredPages.slice(0, 604).map((p) => {
                const isCurrent = p === currentPage;
                const surah = getPrimarySurahForPage(p);
                return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    "data-active-jump-item": isCurrent ? "true" : void 0,
                    "aria-current": isCurrent ? "true" : void 0,
                    onClick: () => handleJumpPage(p),
                    className: `rounded-lg border px-2 py-2.5 text-center transition-colors cursor-pointer ${isCurrent ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]" : "border-[var(--line)] bg-[var(--canvas)] hover:border-[var(--primary)]/45"}`,
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm font-bold tabular-nums leading-tight", children: toArabicDigits(p) }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[10px] text-[var(--ink-muted)] mt-0.5 truncate", children: surah.arabicName })
                    ]
                  },
                  p
                );
              }) })),
              tab === "bookmarks" && (bookmarks.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-8 text-center text-sm text-[var(--ink-muted)]", children: "لا توجد علامات مرجعية محفوظة بعد." }) : bookmarks.map((bm) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => handleJumpPage(bm.page),
                  className: "w-full px-5 py-3 flex items-center justify-between text-right hover:bg-[var(--surface-muted)] transition-colors cursor-pointer",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(Bookmark, { className: "w-4 h-4 text-[var(--brass)] fill-current" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "font-bold text-sm", children: [
                          "سورة ",
                          bm.surahName
                        ] }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[11px] text-[var(--ink-muted)]", children: bm.label || `الجزء ${toArabicDigits(bm.juz)}` })
                      ] })
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs tabular-nums text-[var(--ink-muted)]", children: [
                      "ص ",
                      bm.page
                    ] })
                  ]
                },
                bm.page
              )))
            ] })
          ]
        }
      )
    }
  );
};
const PAPER_ORDER = ["parchment", "crisp", "sepia", "night"];
const QuranDisplayPopover = ({
  open,
  onOpenTajweedLegend,
  onClose
}) => {
  const {
    quranPaperMode,
    setQuranPaperMode,
    tajweedEnabled,
    setTajweedEnabled,
    twoPageSpread,
    setTwoPageSpread,
    keepScreenAwake,
    setKeepScreenAwake,
    autoFollowAudio,
    setAutoFollowAudio,
    resetQuranSettings
  } = useSettings();
  const { showToast } = useToast();
  useBackButton(open, onClose);
  const [v2State, setV2State] = reactExports.useState({
    cached: 0,
    total: 604,
    downloading: false,
    progress: 0
  });
  const [v4State, setV4State] = reactExports.useState({
    cached: 0,
    total: 604,
    downloading: false,
    progress: 0
  });
  const abortRef = reactExports.useRef({});
  reactExports.useEffect(() => {
    if (!open) return;
    let active = true;
    Promise.all([
      madinahPageService.getOfflineCacheStatus("v2"),
      madinahPageService.getOfflineCacheStatus("v4")
    ]).then(([s2, s4]) => {
      if (!active) return;
      setV2State((prev) => ({ ...prev, cached: s2.cached, total: s2.total }));
      setV4State((prev) => ({ ...prev, cached: s4.cached, total: s4.total }));
    }).catch(() => void 0);
    return () => {
      active = false;
    };
  }, [open]);
  if (!open) return null;
  const startCache = async (edition) => {
    const setState = edition === "v2" ? setV2State : setV4State;
    const label = edition === "v2" ? "المصحف العادي" : "مصحف التجويد";
    const controller = new AbortController();
    abortRef.current[edition] = controller;
    setState((prev) => ({ ...prev, downloading: true, progress: prev.cached }));
    try {
      await madinahPageService.cacheEditionOffline(
        edition,
        (done, total) => {
          setState((prev) => ({ ...prev, progress: done, total }));
        },
        controller.signal
      );
      const status = await madinahPageService.getOfflineCacheStatus(edition);
      setState({ cached: status.cached, total: status.total, downloading: false, progress: status.cached });
      if (!controller.signal.aborted && status.cached >= status.total) {
        showToast(`تم حفظ ${label} بالكامل في المتصفح للعمل بدون إنترنت`);
      }
    } catch {
      setState((prev) => ({ ...prev, downloading: false }));
      showToast(`تعذر إكمال حفظ ${label}`);
    } finally {
      delete abortRef.current[edition];
    }
  };
  const cancelCache = (edition) => {
    var _a;
    (_a = abortRef.current[edition]) == null ? void 0 : _a.abort();
    const setState = edition === "v2" ? setV2State : setV4State;
    setState((prev) => ({ ...prev, downloading: false }));
  };
  const renderCacheRow = (edition, title, sizeLabel, st) => {
    const isComplete = st.cached >= st.total;
    const pct = st.total > 0 ? Math.round((st.downloading ? st.progress : st.cached) / st.total * 100) : 0;
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-xl border border-[var(--line)] bg-[var(--canvas)] px-3 py-2.5 space-y-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs font-bold text-[var(--ink)] flex items-center gap-1.5", children: [
            isComplete && /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-3.5 h-3.5 text-[#0E7C3A] dark:text-[#4ADE80] shrink-0" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: title })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[10px] text-[var(--ink-muted)] mt-0.5", children: isComplete ? `محفوظ بالكامل (${toArabicDigits(st.total)} صفحة)` : st.downloading ? `جاري الحفظ ${toArabicDigits(st.progress)} / ${toArabicDigits(st.total)} صفحة` : `محفوظ ${toArabicDigits(st.cached)} / ${toArabicDigits(st.total)} صفحة · ${sizeLabel}` })
        ] }),
        !isComplete && (st.downloading ? /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => cancelCache(edition),
            className: "h-7 px-2.5 rounded-lg border border-[var(--line)] text-[11px] font-bold text-[var(--ink-muted)] cursor-pointer shrink-0",
            children: "إيقاف"
          }
        ) : /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => void startCache(edition),
            className: "h-7 px-2.5 rounded-lg bg-[var(--primary)] text-white dark:text-[#0B1210] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer shrink-0",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(HardDriveDownload, { className: "w-3.5 h-3.5" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "حفظ" })
            ]
          }
        ))
      ] }),
      (st.downloading || st.cached > 0 && !isComplete) && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-1.5 w-full rounded-full bg-[var(--line)] overflow-hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        "div",
        {
          className: "h-full bg-[var(--primary)] transition-all duration-200",
          style: { width: `${pct}%` }
        }
      ) })
    ] });
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      className: "fixed inset-0 z-[65] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/45 backdrop-blur-[2px]",
      onClick: onClose,
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "w-full max-w-md max-h-[88vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] shadow-2xl p-5 space-y-5",
          onClick: (e) => e.stopPropagation(),
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-tajawal font-bold text-base", children: "مظهر المصحف" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: resetQuranSettings,
                  className: "text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] inline-flex items-center gap-1 cursor-pointer",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCcw, { className: "w-3.5 h-3.5" }),
                    "افتراضي"
                  ]
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "hidden lg:flex items-center justify-between rounded-xl border border-[var(--line)] bg-[var(--canvas)] px-3.5 py-2.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 text-xs font-bold text-[var(--ink)]", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Columns2, { className: "w-4 h-4 text-[var(--brass)]" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "عرض صفحتين متقابلتين" })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => setTwoPageSpread(!twoPageSpread),
                  className: `h-7 px-3 rounded-lg text-xs font-bold cursor-pointer transition-colors ${twoPageSpread ? "bg-[var(--primary)] text-white dark:text-[#0D1311]" : "border border-[var(--line)] text-[var(--ink-muted)]"}`,
                  children: twoPageSpread ? "مفعّل" : "متوقف"
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-xl border border-[var(--line)] bg-[var(--canvas)] divide-y divide-[var(--line)]", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-3 px-3.5 py-2.5", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 text-xs font-bold text-[var(--ink)] min-w-0", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Sun, { className: "w-4 h-4 text-[var(--brass)] shrink-0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: "إبقاء الشاشة مضاءة" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    role: "switch",
                    "aria-checked": keepScreenAwake,
                    "aria-label": "إبقاء الشاشة مضاءة أثناء القراءة",
                    onClick: () => setKeepScreenAwake(!keepScreenAwake),
                    className: `relative w-10 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${keepScreenAwake ? "bg-[var(--primary)]" : "bg-[var(--line)]"}`,
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "span",
                      {
                        className: `absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${keepScreenAwake ? "left-0.5" : "right-0.5"}`
                      }
                    )
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-3 px-3.5 py-2.5", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 text-xs font-bold text-[var(--ink)] min-w-0", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Headphones, { className: "w-4 h-4 text-[var(--primary)] shrink-0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: "متابعة الآية تلقائياً" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    role: "switch",
                    "aria-checked": autoFollowAudio,
                    "aria-label": "متابعة الآية تلقائياً مع التلاوة",
                    onClick: () => setAutoFollowAudio(!autoFollowAudio),
                    className: `relative w-10 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${autoFollowAudio ? "bg-[var(--primary)]" : "bg-[var(--line)]"}`,
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "span",
                      {
                        className: `absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${autoFollowAudio ? "left-0.5" : "right-0.5"}`
                      }
                    )
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs font-medium text-[var(--ink-muted)]", children: "نوع المصحف" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => setTajweedEnabled(false),
                    className: `h-14 rounded-xl border text-xs font-medium flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${!tajweedEnabled ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)] font-bold" : "border-[var(--line)] text-[var(--ink-muted)] hover:bg-[var(--surface-muted)]"}`,
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold", children: "المصحف العادي" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px] opacity-80", children: "محلي · غير مجوّد" })
                    ]
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => setTajweedEnabled(true),
                    className: `h-14 rounded-xl border text-xs font-medium flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${tajweedEnabled ? "border-[#0E723B] bg-[#0E723B]/12 text-[#0E723B] dark:border-[#4ADE80]/60 dark:text-[#7CEAA4] font-bold" : "border-[var(--line)] text-[var(--ink-muted)] hover:bg-[var(--surface-muted)]"}`,
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-bold inline-flex items-center gap-1", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(Palette, { className: "w-3.5 h-3.5" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "مصحف التجويد" })
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px] opacity-80", children: "محلي · ملوّن بالأحكام" })
                    ]
                  }
                )
              ] }),
              onOpenTajweedLegend && tajweedEnabled && /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => {
                    onClose();
                    onOpenTajweedLegend();
                  },
                  className: "text-[11px] font-bold text-[var(--primary)] hover:underline cursor-pointer",
                  children: "عرض دليل ألوان التجويد ←"
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs font-medium text-[var(--ink-muted)]", children: "لون ورق المصحف" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-4 gap-2", children: PAPER_ORDER.map((mode) => {
                const t = QURAN_PAPER_THEMES[mode];
                const active = quranPaperMode === mode;
                return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => setQuranPaperMode(mode),
                    className: `flex flex-col items-center gap-1.5 px-1 py-2 rounded-xl border transition-all cursor-pointer ${active ? "border-[var(--primary)] ring-1 ring-[var(--primary)]" : "border-[var(--line)]"}`,
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "span",
                        {
                          className: "w-8 h-8 rounded-full border shrink-0",
                          style: { backgroundColor: t.bg, borderColor: t.border }
                        }
                      ),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px] font-medium text-center leading-tight", children: t.name })
                    ]
                  },
                  mode
                );
              }) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs font-medium text-[var(--ink-muted)]", children: "التخزين المحلي في المتصفح (لوضع الطيران)" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
                renderCacheRow("v2", "المصحف العادي (QCF V2)", "٩٣ م.ب", v2State),
                renderCacheRow("v4", "مصحف التجويد (QCF V4)", "٤٩ م.ب", v4State)
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-[11px] text-[var(--ink-muted)] bg-[var(--canvas)] rounded-xl px-3.5 py-2.5 border border-[var(--line)] leading-relaxed", children: [
              "المصحفان مدمجان ",
              /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "محلياً بالكامل" }),
              " داخل التطبيق (جميع الـ ٦٠٤ صفحات) ولا يحتاجان لأي خوادم خارجية لعرض ",
              /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "المصحف العادي QCF V2" }),
              " أو",
              " ",
              /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "مصحف التجويد QCF V4" }),
              "."
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: onClose,
                className: "w-full h-10 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] font-bold text-sm cursor-pointer",
                children: "تم"
              }
            )
          ]
        }
      )
    }
  );
};
const TajweedLegendModal = ({
  open,
  onClose,
  paperIsDark
}) => {
  const { resolvedDark } = useSettings();
  useBackButton(open, onClose);
  if (!open) return null;
  const useDarkSwatches = paperIsDark ?? resolvedDark;
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      className: "fixed inset-0 z-[70] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4 backdrop-blur-[2px]",
      onClick: onClose,
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "w-full max-w-lg rounded-t-3xl border border-[var(--line)] bg-[var(--surface)] shadow-2xl sm:rounded-3xl overflow-hidden",
          onClick: (e) => e.stopPropagation(),
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between border-b border-[var(--line)] px-5 py-4", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-base font-bold text-[var(--ink)]", children: "دليل ألوان مصحف التجويد" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-[var(--ink-muted)] mt-0.5", children: "نسخة مصحف التجويد الرسمية المدمجة محلياً QCF V4 (رواية حفص عن عاصم)" })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: onClose,
                  "aria-label": "إغلاق",
                  className: "flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] transition cursor-pointer",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "h-4 w-4" })
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "max-h-[68vh] overflow-y-auto px-5 py-4 space-y-3", children: TAJWEED_LEGEND_GROUPS.map((group) => {
              const swatch = useDarkSwatches ? group.darkColor : group.lightColor;
              return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "div",
                {
                  className: "flex items-start gap-3.5 rounded-2xl border border-[var(--line)] bg-[var(--surface-muted)]/60 p-3.5",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "span",
                      {
                        className: "mt-0.5 h-5 w-5 shrink-0 rounded-full ring-2 ring-black/10 dark:ring-white/15",
                        style: { backgroundColor: swatch }
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm font-bold text-[var(--ink)]", children: group.label }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs text-[var(--ink-muted)] mt-0.5 leading-relaxed", children: group.description })
                    ] })
                  ]
                },
                group.label
              );
            }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "border-t border-[var(--line)] px-5 py-3 flex justify-end", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: onClose,
                className: "rounded-xl bg-[var(--primary)] px-5 py-2 text-xs font-bold text-white dark:text-[#0D1311]",
                children: "فهمت"
              }
            ) })
          ]
        }
      )
    }
  );
};
const AYAH_REPEATS = [1, 2, 3, 5];
const RANGE_LOOPS = [
  { value: 1, label: "١" },
  { value: 3, label: "٣" },
  { value: 5, label: "٥" },
  { value: 10, label: "١٠" },
  { value: 0, label: "∞" }
];
const HifzModal = ({
  open,
  surahNumber,
  defaultStartAyah,
  defaultEndAyah,
  hideAyatEnabled,
  revealedCount,
  activeRange,
  onToggleHideAyat,
  onRevealAll,
  onHideAllAgain,
  onStartRangeLoop,
  onStopRangeLoop,
  onClose
}) => {
  const surahMeta = getSurahById(surahNumber);
  const [startDraft, setStartDraft] = reactExports.useState(String(defaultStartAyah));
  const [endDraft, setEndDraft] = reactExports.useState(String(defaultEndAyah));
  const [repeatsPerAyah, setRepeatsPerAyah] = reactExports.useState(2);
  const [rangeLoops, setRangeLoops] = reactExports.useState(3);
  useBackButton(open, onClose);
  reactExports.useEffect(() => {
    if (!open) return;
    if (activeRange && activeRange.surah === surahNumber) {
      setStartDraft(String(activeRange.startAyah));
      setEndDraft(String(activeRange.endAyah));
      setRepeatsPerAyah(activeRange.repeatsPerAyah);
      setRangeLoops(activeRange.rangeLoops);
    } else {
      const clamped2 = clampHifzRange(defaultStartAyah, defaultEndAyah, surahMeta.verseCount);
      setStartDraft(String(clamped2.startAyah));
      setEndDraft(String(clamped2.endAyah));
    }
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, surahNumber, defaultStartAyah, defaultEndAyah, surahMeta.verseCount, activeRange, onClose]);
  if (!open) return null;
  const parsedStart = parseInt(startDraft, 10);
  const parsedEnd = parseInt(endDraft, 10);
  const clamped = clampHifzRange(
    Number.isFinite(parsedStart) ? parsedStart : defaultStartAyah,
    Number.isFinite(parsedEnd) ? parsedEnd : defaultEndAyah,
    surahMeta.verseCount
  );
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      className: "fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-[2px] p-0 sm:p-5",
      onClick: onClose,
      role: "dialog",
      "aria-modal": "true",
      "aria-label": "وضع الحفظ والمراجعة",
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "w-full sm:max-w-md max-h-[88vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-[var(--surface)] text-[var(--ink)] border border-[var(--line)] shadow-2xl p-5 space-y-5",
          onClick: (e) => e.stopPropagation(),
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-tajawal font-bold text-base", children: "وضع الحفظ والمراجعة" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-[var(--ink-muted)] mt-0.5 tabular-nums", children: [
                  "سورة ",
                  surahMeta.arabicName,
                  " · ",
                  toArabicDigits(surahMeta.verseCount),
                  " آية"
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: onClose,
                  "aria-label": "إغلاق",
                  className: "w-8 h-8 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4" })
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border border-[var(--line)] bg-[var(--canvas)] p-4 space-y-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-3", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [
                  hideAyatEnabled ? /* @__PURE__ */ jsxRuntimeExports.jsx(EyeOff, { className: "w-4 h-4 text-[var(--primary)] shrink-0" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Eye, { className: "w-4 h-4 text-[var(--brass)] shrink-0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm font-bold", children: "إخفاء الآيات للتسميع" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[11px] text-[var(--ink-muted)] mt-0.5", children: "اضغط على أي آية مخفية لكشفها ومراجعة حفظك" })
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    role: "switch",
                    "aria-checked": hideAyatEnabled,
                    "aria-label": "تفعيل إخفاء الآيات",
                    onClick: () => onToggleHideAyat(!hideAyatEnabled),
                    className: `relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${hideAyatEnabled ? "bg-[var(--primary)]" : "bg-[var(--line)]"}`,
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "span",
                      {
                        className: `absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${hideAyatEnabled ? "left-0.5" : "right-0.5"}`
                      }
                    )
                  }
                )
              ] }),
              hideAyatEnabled && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 pt-1", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: onRevealAll,
                    className: "flex-1 h-9 rounded-lg border border-[var(--line)] bg-[var(--surface)] text-xs font-bold text-[var(--primary)] hover:bg-[var(--primary-soft)]/50 cursor-pointer",
                    children: "كشف آيات الصفحة"
                  }
                ),
                revealedCount > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: onHideAllAgain,
                    className: "flex-1 h-9 rounded-lg border border-[var(--line)] bg-[var(--surface)] text-xs font-medium text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer",
                    children: "إخفاء الكل مجدداً"
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border border-[var(--line)] bg-[var(--canvas)] p-4 space-y-3.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 text-sm font-bold", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Repeat, { className: "w-4 h-4 text-[var(--primary)]" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تكرار مقطع صوتي للحفظ" })
                ] }),
                activeRange && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[11px] font-bold text-[var(--brass)] tabular-nums", children: [
                  "نشط (",
                  toArabicDigits(activeRange.startAyah),
                  "–",
                  toArabicDigits(activeRange.endAyah),
                  ")"
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "space-y-1 text-xs", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[var(--ink-muted)] font-medium", children: "من آية" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "input",
                    {
                      type: "number",
                      inputMode: "numeric",
                      min: 1,
                      max: surahMeta.verseCount,
                      value: startDraft,
                      onChange: (e) => setStartDraft(e.target.value),
                      onBlur: () => setStartDraft(String(clamped.startAyah)),
                      className: "w-full h-10 px-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-sm font-bold tabular-nums focus:outline-none focus:border-[var(--primary)]"
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "space-y-1 text-xs", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[var(--ink-muted)] font-medium", children: "إلى آية" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "input",
                    {
                      type: "number",
                      inputMode: "numeric",
                      min: 1,
                      max: surahMeta.verseCount,
                      value: endDraft,
                      onChange: (e) => setEndDraft(e.target.value),
                      onBlur: () => setEndDraft(String(clamped.endAyah)),
                      className: "w-full h-10 px-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-sm font-bold tabular-nums focus:outline-none focus:border-[var(--primary)]"
                    }
                  )
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs text-[var(--ink-muted)] font-medium", children: "تكرار كل آية" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-4 gap-1.5", children: AYAH_REPEATS.map((r) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => setRepeatsPerAyah(r),
                    className: `h-9 rounded-lg border text-xs font-bold tabular-nums cursor-pointer ${repeatsPerAyah === r ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]" : "border-[var(--line)] bg-[var(--surface)] text-[var(--ink-muted)]"}`,
                    children: [
                      toArabicDigits(r),
                      "×"
                    ]
                  },
                  r
                )) })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs text-[var(--ink-muted)] font-medium", children: "عدد دورات المقطع" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-5 gap-1.5", children: RANGE_LOOPS.map((l) => /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => setRangeLoops(l.value),
                    className: `h-9 rounded-lg border text-xs font-bold tabular-nums cursor-pointer ${rangeLoops === l.value ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]" : "border-[var(--line)] bg-[var(--surface)] text-[var(--ink-muted)]"}`,
                    children: l.label
                  },
                  l.value
                )) })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 pt-1", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => {
                      onStartRangeLoop(
                        surahNumber,
                        clamped.startAyah,
                        clamped.endAyah,
                        repeatsPerAyah,
                        rangeLoops
                      );
                      onClose();
                    },
                    className: "flex-1 h-10 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] text-sm font-bold inline-flex items-center justify-center gap-2 hover:opacity-90 cursor-pointer",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(Play, { className: "w-4 h-4 fill-current" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                        "بدء التكرار (",
                        toArabicDigits(clamped.startAyah),
                        "–",
                        toArabicDigits(clamped.endAyah),
                        ")"
                      ] })
                    ]
                  }
                ),
                activeRange && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => {
                      onStopRangeLoop();
                      onClose();
                    },
                    "aria-label": "إيقاف التكرار",
                    className: "h-10 px-3.5 rounded-xl border border-red-300 dark:border-red-800/60 bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 text-xs font-bold inline-flex items-center gap-1 cursor-pointer",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(Square, { className: "w-3.5 h-3.5 fill-current" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "إيقاف" })
                    ]
                  }
                )
              ] })
            ] })
          ]
        }
      )
    }
  );
};
const THEME_IDS = ["parchment", "emerald", "night"];
const AyahShareCardModal = ({ ayah, onClose }) => {
  const [themeId, setThemeId] = reactExports.useState("parchment");
  const [copied, setCopied] = reactExports.useState(false);
  const canvasRef = reactExports.useRef(null);
  const { showToast } = useToast();
  useBackButton(Boolean(ayah), onClose);
  useBackButton(Boolean(ayah), onClose);
  reactExports.useEffect(() => {
    var _a;
    if (!ayah || !canvasRef.current) return;
    let active = true;
    const draw = () => {
      if (!active || !canvasRef.current) return;
      renderAyahCardToCanvas(canvasRef.current, {
        ayahText: ayah.text,
        surahName: ayah.surahName,
        ayahNumber: ayah.numberInSurah,
        juz: ayah.juz,
        themeId
      });
    };
    draw();
    if ((_a = document.fonts) == null ? void 0 : _a.ready) {
      void document.fonts.ready.then(draw);
    }
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      active = false;
      window.removeEventListener("keydown", onKey);
    };
  }, [ayah, themeId, onClose]);
  if (!ayah) return null;
  const fileName = `awrad-surah-${ayah.surahNumber}-ayah-${ayah.numberInSurah}.png`;
  const plainText = `﴿${ayah.text}﴾
[سورة ${ayah.surahName}: ${toArabicDigits(ayah.numberInSurah)}]`;
  const handleDownload = async () => {
    await exportCardImage(canvasRef.current, fileName, "تم حفظ بطاقة الآية", showToast);
  };
  const handleShare = async () => {
    await shareCardImage(
      canvasRef.current,
      fileName,
      "مشاركة بطاقة الآية",
      plainText,
      "تم حفظ بطاقة الآية",
      showToast
    );
  };
  const handleCopyText = async () => {
    const ok = await copyCardText(plainText, "تم نسخ الآية", showToast);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      className: "fixed inset-0 z-[75] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-[2px] p-0 sm:p-5",
      onClick: onClose,
      role: "dialog",
      "aria-modal": "true",
      "aria-label": "بطاقة مشاركة الآية",
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "w-full sm:max-w-md max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-[var(--surface)] text-[var(--ink)] border border-[var(--line)] shadow-2xl p-4 sm:p-5 space-y-4",
          onClick: (e) => e.stopPropagation(),
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-tajawal font-bold text-base", children: "بطاقة مشاركة الآية" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-[var(--ink-muted)] mt-0.5", children: [
                  "سورة ",
                  ayah.surahName,
                  " · الآية ",
                  toArabicDigits(ayah.numberInSurah)
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: onClose,
                  "aria-label": "إغلاق",
                  className: "w-8 h-8 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4" })
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "rounded-xl overflow-hidden border border-[var(--line)] bg-[var(--canvas)] flex items-center justify-center p-2", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
              "canvas",
              {
                ref: canvasRef,
                className: "w-full max-w-[290px] aspect-[4/5] rounded-lg shadow-sm"
              }
            ) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-3 gap-2", children: THEME_IDS.map((id) => {
              const t = AYAH_CARD_THEMES[id];
              const active = themeId === id;
              return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => setThemeId(id),
                  className: `h-10 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-all ${active ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]" : "border-[var(--line)] bg-[var(--canvas)] text-[var(--ink-muted)]"}`,
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "span",
                      {
                        className: "w-4 h-4 rounded-full border shrink-0",
                        style: { backgroundColor: t.bgTop, borderColor: t.border }
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: t.label })
                  ]
                },
                id
              );
            }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => void handleShare(),
                  className: "flex-1 h-11 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] text-sm font-bold inline-flex items-center justify-center gap-2 hover:opacity-90 cursor-pointer",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Share2, { className: "w-4 h-4" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "مشاركة البطاقة" })
                  ]
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => void handleDownload(),
                  "aria-label": "حفظ كصورة",
                  className: "h-11 px-4 rounded-xl border border-[var(--line)] bg-[var(--canvas)] text-sm font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[var(--surface-muted)] cursor-pointer",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { className: "w-4 h-4" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "حفظ" })
                  ]
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => void handleCopyText(),
                  "aria-label": "نسخ النص",
                  className: "h-11 w-11 rounded-xl border border-[var(--line)] bg-[var(--canvas)] inline-flex items-center justify-center hover:bg-[var(--surface-muted)] cursor-pointer shrink-0",
                  children: copied ? /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-4 h-4 text-[var(--primary)]" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Copy, { className: "w-4 h-4" })
                }
              )
            ] })
          ]
        }
      )
    }
  );
};
function useWakeLock(enabled) {
  const sentinelRef = reactExports.useRef(null);
  reactExports.useEffect(() => {
    var _a, _b;
    let active = true;
    const win = window;
    (_b = (_a = win.AwradNative) == null ? void 0 : _a.setKeepScreenOn) == null ? void 0 : _b.call(_a, enabled);
    const release = async () => {
      const current = sentinelRef.current;
      sentinelRef.current = null;
      if (current && !current.released) {
        try {
          await current.release();
        } catch {
        }
      }
    };
    const acquire = async () => {
      var _a2;
      if (!active || !enabled) return;
      if (document.visibilityState !== "visible") return;
      const nav = navigator;
      if (!((_a2 = nav.wakeLock) == null ? void 0 : _a2.request)) return;
      try {
        await release();
        const lock = await nav.wakeLock.request("screen");
        if (!active || !enabled) {
          await lock.release().catch(() => void 0);
          return;
        }
        sentinelRef.current = lock;
      } catch {
      }
    };
    if (enabled) {
      void acquire();
    } else {
      void release();
    }
    const onVisibility = () => {
      if (!enabled) return;
      if (document.visibilityState === "visible") {
        void acquire();
      } else {
        void release();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      var _a2, _b2;
      active = false;
      document.removeEventListener("visibilitychange", onVisibility);
      (_b2 = (_a2 = win.AwradNative) == null ? void 0 : _a2.setKeepScreenOn) == null ? void 0 : _b2.call(_a2, false);
      void release();
    };
  }, [enabled]);
}
const EMPTY_HIGHLIGHTS = [];
const QuranReadingScreen = ({
  initialPage,
  isWirdMode = false,
  focusAyah,
  onBack,
  onFocusModeChange,
  onReaderChromeChange,
  onHifzModeChange
}) => {
  var _a, _b;
  const {
    quranPaperMode,
    quranFontId,
    tajweedEnabled,
    setTajweedEnabled,
    twoPageSpread,
    setTwoPageSpread,
    wirdDailyGoal,
    keepScreenAwake,
    autoFollowAudio,
    resolvedDark
  } = useSettings();
  const { showToast } = useToast();
  const paper = QURAN_PAPER_THEMES[quranPaperMode];
  const fontMeta = getQuranFontMeta(quranFontId);
  useWakeLock(keepScreenAwake);
  const clampedInitialPage = Math.max(1, Math.min(TOTAL_QURAN_PAGES, initialPage));
  const [pageNum, setPageNum] = reactExports.useState(clampedInitialPage);
  const [segments, setSegments] = reactExports.useState([]);
  const [facingSegments, setFacingSegments] = reactExports.useState(null);
  const [madinahLayouts, setMadinahLayouts] = reactExports.useState(() => {
    const map = /* @__PURE__ */ new Map();
    for (const p of [clampedInitialPage, clampedInitialPage + 1, clampedInitialPage - 1]) {
      const hit = madinahPageService.getCached(p);
      if (hit) map.set(p, hit);
    }
    return map;
  });
  const [tajweedLayouts, setTajweedLayouts] = reactExports.useState(() => {
    const map = /* @__PURE__ */ new Map();
    for (const p of [clampedInitialPage, clampedInitialPage + 1, clampedInitialPage - 1]) {
      const hit = madinahPageService.getCachedTajweed(p);
      if (hit) map.set(p, hit);
    }
    return map;
  });
  const madinahLayoutsRef = reactExports.useRef(madinahLayouts);
  const tajweedLayoutsRef = reactExports.useRef(tajweedLayouts);
  madinahLayoutsRef.current = madinahLayouts;
  tajweedLayoutsRef.current = tajweedLayouts;
  const [tafsirReady, setTafsirReady] = reactExports.useState(false);
  const [tajweedPages, setTajweedPages] = reactExports.useState(
    () => /* @__PURE__ */ new Map()
  );
  const [tajweedLoading, setTajweedLoading] = reactExports.useState(false);
  const [tajweedLegendOpen, setTajweedLegendOpen] = reactExports.useState(false);
  const [failedV4Pages, setFailedV4Pages] = reactExports.useState(() => /* @__PURE__ */ new Set());
  const failedTajweedPagesRef = reactExports.useRef(/* @__PURE__ */ new Set());
  const consumedFocusRef = reactExports.useRef(null);
  const focusPageRef = reactExports.useRef(null);
  const focusTimerRef = reactExports.useRef(null);
  const showToastRef = reactExports.useRef(showToast);
  showToastRef.current = showToast;
  const [focusedAyahKey, setFocusedAyahKey] = reactExports.useState(null);
  const [selectedAyah, setSelectedAyah] = reactExports.useState(null);
  const [selectedMenuInitialView, setSelectedMenuInitialView] = reactExports.useState("menu");
  const [notePreviewAyah, setNotePreviewAyah] = reactExports.useState(null);
  useBackButton(Boolean(selectedAyah), () => setSelectedAyah(null));
  useBackButton(Boolean(selectedAyah), () => setSelectedAyah(null));
  const [jumpOpen, setJumpOpen] = reactExports.useState(false);
  const [displayOpen, setDisplayOpen] = reactExports.useState(false);
  const [khatmModalOpen, setKhatmModalOpen] = reactExports.useState(false);
  const [hifzOpen, setHifzOpen] = reactExports.useState(false);
  const [hifzHideEnabled, setHifzHideEnabled] = reactExports.useState(false);
  const [hifzRevealedKeys, setHifzRevealedKeys] = reactExports.useState(() => /* @__PURE__ */ new Set());
  const [shareCardAyah, setShareCardAyah] = reactExports.useState(null);
  const lastAutoFollowKeyRef = reactExports.useRef(null);
  const [wirdTick, setWirdTick] = reactExports.useState(0);
  const [repeatCount, setRepeatCount] = reactExports.useState(1);
  reactExports.useEffect(() => {
    setHifzRevealedKeys((prev) => prev.size > 0 ? /* @__PURE__ */ new Set() : prev);
  }, [pageNum, hifzHideEnabled]);
  reactExports.useEffect(() => {
    return wirdService.subscribe(() => setWirdTick((t) => t + 1));
  }, []);
  const [isDesktopWide, setIsDesktopWide] = reactExports.useState(
    () => typeof window !== "undefined" ? window.innerWidth >= 1024 : false
  );
  const isSpreadActive = twoPageSpread && isDesktopWide;
  const rightPageNum = isSpreadActive ? pageNum % 2 === 1 ? pageNum : Math.max(1, pageNum - 1) : pageNum;
  const leftPageNum = isSpreadActive && rightPageNum < TOTAL_QURAN_PAGES ? rightPageNum + 1 : null;
  const wirdConfig = reactExports.useMemo(
    () => wirdService.getConfig(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [wirdTick, wirdDailyGoal]
  );
  const wirdStatus = reactExports.useMemo(() => {
    const todayPages = wirdService.getTodayPages();
    const range = wirdService.getTodayRange();
    const goal = Math.max(1, range.effectiveGoal);
    const nextExpectedPage = wirdService.getNextExpectedPage();
    const isKhatmComplete = wirdService.isKhatmComplete();
    const rangeCount = todayPages.filter(
      (p) => p >= wirdConfig.startPage && p <= wirdConfig.endPage
    ).length;
    const isSpreadTurnVisible = !isKhatmComplete && (nextExpectedPage === pageNum || isSpreadActive && (nextExpectedPage === rightPageNum || nextExpectedPage === leftPageNum));
    const targetLogPage = isSpreadTurnVisible ? nextExpectedPage : pageNum;
    const isCurrentPageRead = todayPages.includes(pageNum);
    const canLogCurrentPage = wirdService.canLogPage(targetLogPage);
    return {
      pagesToday: rangeCount,
      goal,
      nextExpectedPage,
      targetLogPage,
      startPage: wirdConfig.startPage,
      endPage: wirdConfig.endPage,
      isCurrentTurn: isSpreadTurnVisible,
      canLogCurrentPage,
      isCurrentPageRead,
      isGoalMet: rangeCount >= goal,
      isKhatmComplete,
      isWirdMode
    };
  }, [wirdTick, pageNum, rightPageNum, leftPageNum, isSpreadActive, wirdConfig.dailyGoalPages, wirdConfig.startPage, wirdConfig.endPage, isWirdMode]);
  const [juzList, setJuzList] = reactExports.useState([]);
  const [hizbList, setHizbList] = reactExports.useState([]);
  const [bookmarks, setBookmarks] = reactExports.useState(() => wirdService.getBookmarks());
  const [highlights, setHighlights] = reactExports.useState(() => wirdService.getAllHighlights());
  const [audioSnap, setAudioSnap] = reactExports.useState(() => audioService.getSnapshot());
  reactExports.useEffect(() => {
    const onResize = () => setIsDesktopWide(window.innerWidth >= 1024);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  reactExports.useEffect(() => {
    const unsub = audioService.subscribe(() => setAudioSnap(audioService.getSnapshot()));
    quranService.getJuzIndex().then(setJuzList).catch(() => void 0);
    quranService.getHizbIndex().then(setHizbList).catch(() => void 0);
    tafsirService.loadTafsir().then(() => setTafsirReady(true)).catch(() => void 0);
    return unsub;
  }, []);
  reactExports.useEffect(() => {
    onFocusModeChange == null ? void 0 : onFocusModeChange(true);
    return () => {
      onFocusModeChange == null ? void 0 : onFocusModeChange(false);
      onReaderChromeChange == null ? void 0 : onReaderChromeChange(true);
      onHifzModeChange == null ? void 0 : onHifzModeChange(false);
    };
  }, [onFocusModeChange, onReaderChromeChange, onHifzModeChange]);
  reactExports.useEffect(() => {
    onHifzModeChange == null ? void 0 : onHifzModeChange(hifzHideEnabled);
    audioService.setHifzModeSuppressed(hifzHideEnabled);
    return () => {
      audioService.setHifzModeSuppressed(false);
    };
  }, [hifzHideEnabled, onHifzModeChange]);
  reactExports.useEffect(() => {
    var _a2, _b2;
    const win = window;
    (_b2 = (_a2 = win.AwradNative) == null ? void 0 : _a2.setChromeColor) == null ? void 0 : _b2.call(_a2, paper.bg, paper.isDark);
    return () => {
      var _a3, _b3;
      (_b3 = (_a3 = win.AwradNative) == null ? void 0 : _a3.setDarkMode) == null ? void 0 : _b3.call(_a3, resolvedDark);
    };
  }, [paper.bg, paper.isDark, resolvedDark]);
  reactExports.useEffect(() => {
    let active = true;
    const loadMain = quranService.getPageSegments(rightPageNum);
    const loadFacing = leftPageNum ? quranService.getPageSegments(leftPageNum) : Promise.resolve(null);
    Promise.all([loadMain, loadFacing]).then(([mainSegs, faceSegs]) => {
      if (!active) return;
      setSegments(mainSegs);
      setFacingSegments(faceSegs);
      wirdService.saveBrowsePage(pageNum);
      if (focusAyah) {
        const focusKey = `${focusAyah.surah}:${focusAyah.ayah}`;
        if (consumedFocusRef.current !== focusKey) {
          const all = [...mainSegs, ...faceSegs ?? []];
          for (const seg of all) {
            const match = seg.ayahs.find(
              (a) => a.surahNumber === focusAyah.surah && a.numberInSurah === focusAyah.ayah
            );
            if (match) {
              consumedFocusRef.current = focusKey;
              focusPageRef.current = match.page;
              setFocusedAyahKey(`${match.surahNumber}_${match.numberInSurah}`);
              showToastRef.current(
                `سورة ${match.surahName} · آية ${toArabicDigits(match.numberInSurah)}`
              );
              if (focusTimerRef.current !== null) {
                window.clearTimeout(focusTimerRef.current);
              }
              focusTimerRef.current = window.setTimeout(() => {
                setFocusedAyahKey(null);
                focusTimerRef.current = null;
              }, 8e3);
              break;
            }
          }
        }
      }
    }).catch(() => void 0);
    return () => {
      active = false;
    };
  }, [pageNum, rightPageNum, leftPageNum, focusAyah, isWirdMode]);
  reactExports.useEffect(() => {
    if (focusPageRef.current !== null && focusPageRef.current !== rightPageNum && focusPageRef.current !== leftPageNum) {
      focusPageRef.current = null;
      if (focusTimerRef.current !== null) {
        window.clearTimeout(focusTimerRef.current);
        focusTimerRef.current = null;
      }
      setFocusedAyahKey(null);
    }
  }, [rightPageNum, leftPageNum]);
  reactExports.useEffect(() => {
    return () => {
      if (focusTimerRef.current !== null) {
        window.clearTimeout(focusTimerRef.current);
        focusTimerRef.current = null;
      }
    };
  }, []);
  reactExports.useEffect(() => {
    if (!wirdConfig.autoTrack || !wirdStatus.canLogCurrentPage) return;
    const targetPage = wirdStatus.targetLogPage;
    const delayMs = Math.max(20, wirdConfig.autoTrackDelaySec || 40) * 1e3;
    let timerId = null;
    const clear = () => {
      if (timerId !== null) {
        window.clearTimeout(timerId);
        timerId = null;
      }
    };
    const schedule = () => {
      clear();
      if (document.visibilityState !== "visible") return;
      timerId = window.setTimeout(() => {
        if (document.visibilityState !== "visible") return;
        const res = wirdService.markPageRead(targetPage, true);
        if (!res.added) return;
        if (res.justCompletedKhatm) {
          setKhatmModalOpen(true);
        } else if (res.justCompletedGoal) {
          showToast(
            `تقبّل الله! أتممت ورد اليوم (${toArabicDigits(res.count)} / ${toArabicDigits(res.goal)})`
          );
        } else {
          showToast(
            `تم تسجيل صفحة ${toArabicDigits(targetPage)} في ورد اليوم (${toArabicDigits(res.count)} / ${toArabicDigits(res.goal)})`
          );
        }
      }, delayMs);
    };
    schedule();
    document.addEventListener("visibilitychange", schedule);
    return () => {
      clear();
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [wirdConfig.autoTrack, wirdConfig.autoTrackDelaySec, wirdStatus.canLogCurrentPage, wirdStatus.targetLogPage, showToast]);
  reactExports.useEffect(() => {
    let active = true;
    const targets = [rightPageNum];
    if (leftPageNum) targets.push(leftPageNum);
    const neighbors = [
      rightPageNum + 1,
      rightPageNum - 1,
      rightPageNum + 2
    ].filter((n) => n >= 1 && n <= TOTAL_QURAN_PAGES && !targets.includes(n));
    if (!tajweedEnabled) {
      targets.forEach((p) => {
        const cachedV2 = madinahPageService.getCached(p);
        if (cachedV2) {
          if (!madinahLayoutsRef.current.has(p)) {
            setMadinahLayouts((prev) => {
              if (prev.has(p)) return prev;
              const next = new Map(prev);
              next.set(p, cachedV2);
              return next;
            });
          }
        } else {
          madinahPageService.loadPage(p).then((v2Layout) => {
            if (!active || !v2Layout) return;
            setMadinahLayouts((prev) => {
              if (prev.has(p)) return prev;
              const next = new Map(prev);
              next.set(p, v2Layout);
              return next;
            });
          }).catch(() => void 0);
        }
        const cachedV4 = madinahPageService.getCachedTajweed(p);
        if (cachedV4) {
          if (!tajweedLayoutsRef.current.has(p)) {
            setTajweedLayouts((prev) => {
              if (prev.has(p)) return prev;
              const next = new Map(prev);
              next.set(p, cachedV4);
              return next;
            });
          }
          return;
        }
        madinahPageService.loadTajweedPage(p).then((layout) => {
          if (!active) return;
          if (layout) {
            setTajweedLayouts((prev) => {
              if (prev.has(p)) return prev;
              const next = new Map(prev);
              next.set(p, layout);
              return next;
            });
            setFailedV4Pages((prev) => {
              if (!prev.has(p)) return prev;
              const next = new Set(prev);
              next.delete(p);
              return next;
            });
          } else {
            setFailedV4Pages((prev) => {
              if (prev.has(p)) return prev;
              const next = new Set(prev);
              next.add(p);
              return next;
            });
          }
        }).catch(() => void 0);
      });
      madinahPageService.prefetch(neighbors);
      madinahPageService.prefetchTajweed(neighbors);
    } else {
      const immediateHits = [];
      const missingV4 = [];
      for (const p of targets) {
        const cachedV4 = madinahPageService.getCachedTajweed(p);
        if (cachedV4) {
          if (!tajweedLayoutsRef.current.has(p)) {
            immediateHits.push({ page: p, layout: cachedV4 });
          }
        } else {
          missingV4.push(p);
        }
      }
      if (immediateHits.length > 0) {
        setTajweedLayouts((prev) => {
          const next = new Map(prev);
          for (const h of immediateHits) next.set(h.page, h.layout);
          return next;
        });
      }
      if (missingV4.length > 0) {
        setTajweedLoading(true);
        Promise.all(
          missingV4.map(async (p) => ({
            page: p,
            layout: await madinahPageService.loadTajweedPage(p)
          }))
        ).then((results) => {
          if (!active) return;
          setTajweedLayouts((prev) => {
            const next = new Map(prev);
            for (const r of results) {
              if (r.layout) next.set(r.page, r.layout);
            }
            return next;
          });
          setFailedV4Pages((prev) => {
            const next = new Set(prev);
            let changed = false;
            for (const r of results) {
              if (!r.layout && !next.has(r.page)) {
                next.add(r.page);
                changed = true;
              } else if (r.layout && next.has(r.page)) {
                next.delete(r.page);
                changed = true;
              }
            }
            return changed ? next : prev;
          });
        }).finally(() => {
          if (active) setTajweedLoading(false);
        });
      }
      targets.forEach((p) => {
        if (madinahLayoutsRef.current.has(p)) return;
        madinahPageService.loadLayoutOnly(p).then((layout) => {
          if (!active || !layout) return;
          setMadinahLayouts((prev) => {
            if (prev.has(p)) return prev;
            const next = new Map(prev);
            next.set(p, layout);
            return next;
          });
        }).catch(() => void 0);
      });
      madinahPageService.prefetchTajweed(neighbors);
    }
    return () => {
      active = false;
    };
  }, [tajweedEnabled, rightPageNum, leftPageNum]);
  reactExports.useEffect(() => {
    if (!tajweedEnabled) return;
    let active = true;
    const pagesToLoad = [rightPageNum];
    if (leftPageNum) pagesToLoad.push(leftPageNum);
    const missing = pagesToLoad.filter(
      (p) => failedV4Pages.has(p) && !tajweedLayouts.has(p) && !tajweedPages.has(p) && !failedTajweedPagesRef.current.has(p)
    );
    if (missing.length === 0) return;
    setTajweedLoading(true);
    Promise.all(
      missing.map(async (p) => ({ page: p, map: await tajweedService.loadPageTajweed(p) }))
    ).then((results) => {
      if (!active) return;
      setTajweedPages((prev) => {
        const next = new Map(prev);
        for (const r of results) {
          next.set(r.page, r.map);
          failedTajweedPagesRef.current.delete(r.page);
        }
        return next;
      });
    }).catch(() => {
      if (active) {
        for (const p of missing) {
          failedTajweedPagesRef.current.add(p);
        }
        showToast("تعذر تحميل ألوان التجويد لهذه الصفحة.");
      }
    }).finally(() => {
      if (active) setTajweedLoading(false);
    });
    return () => {
      active = false;
    };
  }, [tajweedEnabled, rightPageNum, leftPageNum, failedV4Pages, tajweedPages, tajweedLayouts, showToast]);
  const goPrevPage = reactExports.useCallback(() => {
    const step = isSpreadActive ? 2 : 1;
    setPageNum((p) => {
      if (isSpreadActive) {
        const pairStart = p % 2 === 1 ? p : p - 1;
        return Math.max(1, pairStart - step);
      }
      return Math.max(1, p - 1);
    });
  }, [isSpreadActive]);
  const goNextPage = reactExports.useCallback(() => {
    const step = isSpreadActive ? 2 : 1;
    setPageNum((p) => {
      if (isSpreadActive) {
        const pairStart = p % 2 === 1 ? p : p - 1;
        return Math.min(TOTAL_QURAN_PAGES, pairStart + step);
      }
      return Math.min(TOTAL_QURAN_PAGES, p + 1);
    });
  }, [isSpreadActive]);
  reactExports.useEffect(() => {
    const onKey = (e) => {
      const target = e.target;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT")) {
        return;
      }
      if (e.key === "ArrowLeft") goNextPage();
      else if (e.key === "ArrowRight") goPrevPage();
      else if (e.key === "Escape") {
        if (selectedAyah) setSelectedAyah(null);
        else if (jumpOpen) setJumpOpen(false);
        else if (displayOpen) setDisplayOpen(false);
        else if (tajweedLegendOpen) setTajweedLegendOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goNextPage, goPrevPage, selectedAyah, jumpOpen, displayOpen, tajweedLegendOpen]);
  const highlightsByAyah = reactExports.useMemo(() => {
    const map = /* @__PURE__ */ new Map();
    for (const h of highlights) {
      const k = `${h.surahId}_${h.ayahId}`;
      const arr = map.get(k);
      if (arr) arr.push(h);
      else map.set(k, [h]);
    }
    return map;
  }, [highlights]);
  const currentJuz = ((_b = (_a = segments[0]) == null ? void 0 : _a.ayahs[0]) == null ? void 0 : _b.juz) ?? 1;
  const isPageBookmarked = bookmarks.some((b) => b.page === pageNum);
  const selectedKey = selectedAyah ? `${selectedAyah.surahNumber}_${selectedAyah.numberInSurah}` : null;
  const activeSurah = audioSnap.currentSurah;
  const activeAyahNum = audioSnap.activeAyah ?? (audioSnap.isAyahPlayback ? audioSnap.currentAyah : null);
  const playingKey = activeSurah !== null && activeAyahNum !== null ? `${activeSurah}_${activeAyahNum}` : null;
  reactExports.useEffect(() => {
    if (!autoFollowAudio || !audioSnap.isPlaying || activeSurah === null || activeAyahNum === null) {
      return;
    }
    const transitionKey = `${activeSurah}_${activeAyahNum}`;
    if (lastAutoFollowKeyRef.current === transitionKey) return;
    lastAutoFollowKeyRef.current = transitionKey;
    let cancelled = false;
    quranService.getPageForAyah(activeSurah, activeAyahNum).then((targetPage) => {
      if (cancelled || !targetPage) return;
      const alreadyVisible = targetPage === pageNum || targetPage === rightPageNum || targetPage === leftPageNum;
      if (!alreadyVisible) {
        setPageNum(targetPage);
      }
    }).catch(() => void 0);
    return () => {
      cancelled = true;
    };
  }, [autoFollowAudio, audioSnap.isPlaying, activeSurah, activeAyahNum, pageNum, rightPageNum, leftPageNum]);
  const hifzDefaults = reactExports.useMemo(() => {
    const primary = getPrimarySurahForPage(rightPageNum);
    const matchingAyahs = [];
    for (const seg of segments) {
      for (const a of seg.ayahs) {
        if (a.surahNumber === primary.id) matchingAyahs.push(a.numberInSurah);
      }
    }
    return {
      surahNumber: primary.id,
      startAyah: matchingAyahs.length > 0 ? Math.min(...matchingAyahs) : 1,
      endAyah: matchingAyahs.length > 0 ? Math.max(...matchingAyahs) : Math.min(5, primary.verseCount)
    };
  }, [rightPageNum, segments]);
  const handleRevealAyah = reactExports.useCallback((key) => {
    setHifzRevealedKeys((prev) => {
      if (prev.has(key)) return prev;
      const next = new Set(prev);
      next.add(key);
      return next;
    });
  }, []);
  const handleRevealAllPageAyat = reactExports.useCallback(() => {
    const next = /* @__PURE__ */ new Set();
    for (const seg of [...segments, ...facingSegments ?? []]) {
      for (const a of seg.ayahs) next.add(`${a.surahNumber}_${a.numberInSurah}`);
    }
    setHifzRevealedKeys(next);
  }, [segments, facingSegments]);
  const handleToggleBookmark = () => {
    const targetPage = isSpreadActive ? rightPageNum : pageNum;
    const surah = getPrimarySurahForPage(targetPage);
    const added = wirdService.toggleBookmark({
      page: targetPage,
      surahNumber: surah.id,
      surahName: surah.arabicName,
      juz: currentJuz
    });
    setBookmarks(wirdService.getBookmarks());
    showToast(
      added ? `تم حفظ العلامة المرجعية لصفحة ${toArabicDigits(targetPage)}` : `تمت إزالة العلامة المرجعية من صفحة ${toArabicDigits(targetPage)}`
    );
  };
  const handleLogWirdPage = () => {
    if (wirdStatus.isKhatmComplete) {
      setKhatmModalOpen(true);
      return;
    }
    if (!wirdStatus.canLogCurrentPage) {
      showToast(
        `الصفحة التي عليها الدور هي ص ${toArabicDigits(wirdStatus.nextExpectedPage)}`
      );
      return;
    }
    const targetPage = wirdStatus.targetLogPage;
    const res = wirdService.markPageRead(targetPage, true);
    if (!res.added) {
      if (res.reason === "out-of-order") {
        showToast(`صفحة وردك الحالية هي ص ${toArabicDigits(res.expectedPage)}`);
      } else if (res.reason === "already-read") {
        showToast("هذه الصفحة مسجلة بالفعل في ورد اليوم");
      }
      return;
    }
    if (res.justCompletedKhatm) {
      setKhatmModalOpen(true);
      return;
    }
    if (res.justCompletedGoal) {
      showToast(
        `تقبّل الله! أتممت ورد اليوم (${toArabicDigits(res.count)} / ${toArabicDigits(res.goal)})`
      );
      return;
    }
    showToast(
      `تم تسجيل الصفحة في ورد اليوم (${toArabicDigits(res.count)} / ${toArabicDigits(res.goal)})`
    );
  };
  const handlePlayAyah = async (ayah) => {
    const key = `${ayah.surahNumber}_${ayah.numberInSurah}`;
    if (playingKey === key) {
      if (audioSnap.isPlaying) {
        audioService.pause();
        return;
      }
      if (audioSnap.position > 0 && !audioSnap.error && repeatCount === audioSnap.repeatTarget) {
        void audioService.resume();
        return;
      }
    }
    try {
      await audioService.playAyah(ayah.surahNumber, ayah.numberInSurah, repeatCount);
    } catch {
      showToast("تعذر تشغيل الآية. إذا كنت غير متصل بالإنترنت فحمّل السورة أولاً.");
    }
  };
  const handleCopyAyah = async (ayah) => {
    const text = `﴿${ayah.rawText ?? ayah.text}﴾ [سورة ${ayah.surahName}: ${ayah.numberInSurah}]`;
    try {
      await navigator.clipboard.writeText(text);
      showToast("تم نسخ الآية");
    } catch {
      showToast("تعذر النسخ");
    }
  };
  const handleShareAyah = (ayah) => {
    setSelectedAyah(null);
    setShareCardAyah(ayah);
  };
  const handleSaveHighlight = (color, note) => {
    if (!selectedAyah) return;
    const id = `${selectedAyah.surahNumber}_${selectedAyah.numberInSurah}`;
    const trimmedNote = note.trim();
    if (color === 0 && trimmedNote.length === 0) {
      wirdService.removeHighlight(id);
      setHighlights(wirdService.getAllHighlights());
      showToast("تمت إزالة التظليل والملاحظة");
      return;
    }
    wirdService.saveHighlight({
      id,
      surahId: selectedAyah.surahNumber,
      ayahId: selectedAyah.numberInSurah,
      page: selectedAyah.page,
      wordIndices: [],
      selectedText: selectedAyah.rawText ?? selectedAyah.text,
      note: trimmedNote,
      color,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    });
    setHighlights(wirdService.getAllHighlights());
    if (color === 0) {
      showToast("تم حفظ الملاحظة");
    } else if (trimmedNote.length > 0) {
      showToast("تم حفظ التظليل والملاحظة");
    } else {
      showToast("تم حفظ التظليل");
    }
  };
  const handleDeleteHighlight = (id) => {
    const existing = highlights.find((h) => h.id === id);
    wirdService.removeHighlight(id);
    setHighlights(wirdService.getAllHighlights());
    showToast(existing && existing.color === 0 ? "تم حذف الملاحظة" : "تم حذف التظليل");
  };
  const handleDeleteNoteFromPreview = (ayah) => {
    const key = `${ayah.surahNumber}_${ayah.numberInSurah}`;
    const ann = classifyAyahAnnotations(highlightsByAyah.get(key) ?? []);
    if (ann.hasColorHighlight && ann.primary) {
      wirdService.saveHighlight({
        ...ann.primary,
        note: "",
        color: ann.highlightColor
      });
    } else if (ann.primary) {
      wirdService.removeHighlight(ann.primary.id);
    }
    setHighlights(wirdService.getAllHighlights());
    setNotePreviewAyah(null);
    showToast("تم حذف الملاحظة");
  };
  const handleToggleTajweed = () => {
    const next = !tajweedEnabled;
    if (next) {
      failedTajweedPagesRef.current.clear();
      showToast("تم تفعيل مصحف التجويد الملوّن");
    }
    setTajweedEnabled(next);
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-h-screen pb-0 transition-colors", style: { backgroundColor: paper.bg }, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      QuranBookView,
      {
        pageNum,
        rightPageNum,
        leftPageNum,
        rightSegments: segments,
        leftSegments: facingSegments,
        rightMadinahLayout: madinahLayouts.get(rightPageNum) ?? null,
        leftMadinahLayout: leftPageNum ? madinahLayouts.get(leftPageNum) ?? null : null,
        rightTajweedLayout: tajweedLayouts.get(rightPageNum) ?? null,
        leftTajweedLayout: leftPageNum ? tajweedLayouts.get(leftPageNum) ?? null : null,
        isSpreadActive,
        twoPageSpreadPref: twoPageSpread,
        onToggleTwoPageSpread: () => setTwoPageSpread(!twoPageSpread),
        fontClassName: fontMeta.className,
        baseLineHeight: fontMeta.defaultLineHeight,
        paper,
        selectedAyahKey: selectedKey,
        focusedAyahKey,
        playingAyahKey: playingKey,
        highlightsByAyah,
        tajweedEnabled,
        tajweedLoading,
        rightTajweedMap: tajweedPages.get(rightPageNum),
        leftTajweedMap: leftPageNum ? tajweedPages.get(leftPageNum) : void 0,
        onToggleTajweed: handleToggleTajweed,
        onOpenTajweedLegend: () => setTajweedLegendOpen(true),
        onOpenJump: () => setJumpOpen(true),
        onOpenDisplay: () => setDisplayOpen(true),
        onLogWirdPage: handleLogWirdPage,
        onJumpToWirdTurn: () => setPageNum(wirdStatus.nextExpectedPage),
        wirdStatus,
        onSelectAyah: (ayah) => {
          const key = `${ayah.surahNumber}_${ayah.numberInSurah}`;
          if (shouldHideAyahInHifz(hifzHideEnabled, hifzRevealedKeys, key)) {
            handleRevealAyah(key);
            return;
          }
          if (focusTimerRef.current !== null) {
            window.clearTimeout(focusTimerRef.current);
            focusTimerRef.current = null;
          }
          setFocusedAyahKey(null);
          setSelectedMenuInitialView("menu");
          setSelectedAyah(ayah);
        },
        onOpenNotePreview: (ayah) => setNotePreviewAyah(ayah),
        onPrevPage: goPrevPage,
        onNextPage: goNextPage,
        onExitBookMode: onBack,
        isBookmarked: (p) => bookmarks.some((b) => b.page === p),
        onToggleBookmark: handleToggleBookmark,
        rightLayoutFailed: failedV4Pages.has(rightPageNum),
        leftLayoutFailed: leftPageNum ? failedV4Pages.has(leftPageNum) : false,
        hifzHideEnabled,
        hifzRevealedKeys,
        onRevealAyah: handleRevealAyah,
        onOpenHifz: () => setHifzOpen(true),
        onChromeVisibleChange: onReaderChromeChange
      }
    ),
    notePreviewAyah && (() => {
      const previewKey = `${notePreviewAyah.surahNumber}_${notePreviewAyah.numberInSurah}`;
      const ann = classifyAyahAnnotations(highlightsByAyah.get(previewKey) ?? []);
      return /* @__PURE__ */ jsxRuntimeExports.jsx(
        NotePreviewSheet,
        {
          ayah: notePreviewAyah,
          note: ann.noteText,
          highlightColor: ann.highlightColor,
          onEditNote: () => {
            const target = notePreviewAyah;
            setNotePreviewAyah(null);
            setSelectedMenuInitialView("note");
            setSelectedAyah(target);
          },
          onOpenAyahMenu: () => {
            const target = notePreviewAyah;
            setNotePreviewAyah(null);
            setSelectedMenuInitialView("menu");
            setSelectedAyah(target);
          },
          onDeleteNote: () => handleDeleteNoteFromPreview(notePreviewAyah),
          onClose: () => setNotePreviewAyah(null)
        }
      );
    })(),
    selectedAyah && /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        className: "fixed inset-0 z-[60] flex items-end lg:items-center justify-center bg-black/50 backdrop-blur-[2px] p-0 lg:p-6",
        onClick: () => setSelectedAyah(null),
        children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            className: "w-full lg:max-w-md max-h-[85vh] rounded-t-2xl lg:rounded-2xl overflow-hidden shadow-2xl border border-[var(--line)] flex flex-col bg-[var(--surface)]",
            onClick: (e) => e.stopPropagation(),
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(
              AyahActionMenu,
              {
                ayah: selectedAyah,
                tafsirText: tafsirReady ? tafsirService.getTafsir(selectedAyah.surahNumber, selectedAyah.numberInSurah) : "",
                tafsirLoading: !tafsirReady,
                isPlayingThis: playingKey === selectedKey && audioSnap.isPlaying,
                isOfflinePlayback: audioSnap.isOfflineSource,
                currentReciterId: audioSnap.currentReciter.id,
                existingHighlights: selectedKey ? highlightsByAyah.get(selectedKey) ?? EMPTY_HIGHLIGHTS : EMPTY_HIGHLIGHTS,
                repeatCount,
                isPageBookmarked,
                initialView: selectedMenuInitialView,
                onRepeatCountChange: setRepeatCount,
                onReciterChange: (id) => audioService.changeReciter(getReciterById(id)),
                onTogglePlay: () => handlePlayAyah(selectedAyah),
                onToggleBookmark: handleToggleBookmark,
                onSaveHighlight: handleSaveHighlight,
                onDeleteHighlight: handleDeleteHighlight,
                onCopy: () => handleCopyAyah(selectedAyah),
                onShare: () => handleShareAyah(selectedAyah),
                onClose: () => setSelectedAyah(null)
              }
            )
          }
        )
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      QuranJumpDrawer,
      {
        open: jumpOpen,
        currentPage: pageNum,
        juzList,
        hizbList,
        bookmarks,
        onJump: setPageNum,
        onClose: () => setJumpOpen(false)
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      QuranDisplayPopover,
      {
        open: displayOpen,
        onOpenTajweedLegend: () => setTajweedLegendOpen(true),
        onClose: () => setDisplayOpen(false)
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      TajweedLegendModal,
      {
        open: tajweedLegendOpen,
        onClose: () => setTajweedLegendOpen(false),
        paperIsDark: paper.isDark
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      HifzModal,
      {
        open: hifzOpen,
        surahNumber: hifzDefaults.surahNumber,
        defaultStartAyah: hifzDefaults.startAyah,
        defaultEndAyah: hifzDefaults.endAyah,
        hideAyatEnabled: hifzHideEnabled,
        revealedCount: hifzRevealedKeys.size,
        activeRange: audioSnap.hifzRange,
        onToggleHideAyat: (enabled) => {
          setHifzHideEnabled(enabled);
          showToast(
            enabled ? "تم تفعيل إخفاء الآيات — اضغط على أي آية لكشفها" : "تم إيقاف وضع إخفاء الآيات"
          );
        },
        onRevealAll: handleRevealAllPageAyat,
        onHideAllAgain: () => setHifzRevealedKeys(/* @__PURE__ */ new Set()),
        onStartRangeLoop: (surah, startAyah, endAyah, repeatsPerAyah, rangeLoops) => {
          void audioService.startHifzRange(surah, startAyah, endAyah, repeatsPerAyah, rangeLoops).catch(() => {
            showToast("تعذر بدء التكرار الصوتي. تأكد من الاتصال بالإنترنت أو حمل السورة أولاً.");
          });
        },
        onStopRangeLoop: () => audioService.stopHifzRange(),
        onClose: () => setHifzOpen(false)
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(AyahShareCardModal, { ayah: shareCardAyah, onClose: () => setShareCardAyah(null) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Modal, { open: khatmModalOpen, onClose: () => setKhatmModalOpen(false), maxWidthClass: "max-w-sm", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-6 text-center space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs font-bold text-[var(--brass)]", children: "تهنئة مباركة" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-amiri font-bold text-3xl text-[var(--primary)]", children: "مبارك إتمام الختمة" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-[var(--ink-muted)] leading-7", children: wirdConfig.startPage !== 1 || wirdConfig.endPage !== TOTAL_QURAN_PAGES ? `تقبّل الله منك تلاوتك وإتمام نطاق ص ${toArabicDigits(wirdConfig.startPage)} – ${toArabicDigits(wirdConfig.endPage)}. هل ترغب في بدء دورة جديدة من صفحة ${toArabicDigits(wirdConfig.startPage)}؟` : "تقبّل الله منك تلاوتك وجعل القرآن ربيع قلبك ونور صدرك. هل ترغب في بدء ختمة جديدة من سورة الفاتحة؟" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-2 pt-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => {
              const total = wirdService.startNewKhatm(true);
              setKhatmModalOpen(false);
              setPageNum(wirdConfig.startPage);
              showToast(`بارك الله فيك! بدأت الدورة رقم ${toArabicDigits(total + 1)}`);
            },
            className: "w-full h-11 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] font-bold text-sm cursor-pointer hover:opacity-90",
            children: "بدء ختمة جديدة"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => setKhatmModalOpen(false),
            className: "w-full h-10 rounded-xl border border-[var(--line)] text-sm font-medium text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer",
            children: "البقاء في هذه الصفحة"
          }
        )
      ] })
    ] }) })
  ] });
};
export {
  QuranReadingScreen
};
