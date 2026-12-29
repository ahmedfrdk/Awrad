import { c as createLucideIcon, u as useToast, r as reactExports, a as computeCategoryProgress, j as jsxRuntimeExports, R as RotateCcw, t as toArabicDigits, f as formatAzkarCountLabel, C as Check, b as ChevronLeft, A as AzkarShareCardModal, d as buildInitialCounts, p as parseZikrSegments, S as Share2, e as Copy, g as getArabicCount, s as stripAzkarBraces, h as getNormalizedMatchRanges } from "./index-BJl7sYVU.js";
import { A as AppBar } from "./AppBar-CXOwm9z9.js";
import { a as azkarService } from "./azkarService-H9h8frbK.js";
import { L as List, C as ChevronRight } from "./list-v4d4ZWDu.js";
import { S as Square } from "./square-BnfZQIEH.js";
import "./arrow-right-v0B63ARF.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [
  ["path", { d: "M3.5 13h6", key: "p1my2r" }],
  ["path", { d: "m2 16 4.5-9 4.5 9", key: "ndf0b3" }],
  ["path", { d: "M18 7v9", key: "pknjwm" }],
  ["path", { d: "m14 12 4 4 4-4", key: "buelq4" }]
];
const AArrowDown = createLucideIcon("a-arrow-down", __iconNode$1);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["path", { d: "M3.5 13h6", key: "p1my2r" }],
  ["path", { d: "m2 16 4.5-9 4.5 9", key: "ndf0b3" }],
  ["path", { d: "M18 16V7", key: "ty0viw" }],
  ["path", { d: "m14 11 4-4 4 4", key: "1pu57t" }]
];
const AArrowUp = createLucideIcon("a-arrow-up", __iconNode);
function renderHighlightedText(text, query) {
  const ranges = getNormalizedMatchRanges(text, query);
  if (ranges.length === 0) return text;
  const nodes = [];
  let cursor = 0;
  ranges.forEach(([start, end], i) => {
    if (start > cursor) {
      nodes.push(text.slice(cursor, start));
    }
    nodes.push(
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "mark",
        {
          className: "bg-[#E8D08B]/75 dark:bg-[#D9B96D]/35 text-[var(--ink)] rounded-[4px] px-0.5",
          children: text.slice(start, end)
        },
        `${start}-${end}-${i}`
      )
    );
    cursor = end;
  });
  if (cursor < text.length) {
    nodes.push(text.slice(cursor));
  }
  return nodes;
}
const AzkarDetailScreen = ({
  title,
  azkarList,
  focusIndex,
  highlightQuery,
  onBack
}) => {
  const { showToast } = useToast();
  const hasValidFocus = typeof focusIndex === "number" && focusIndex >= 0 && focusIndex < azkarList.length;
  const trimmedHighlight = (highlightQuery || "").trim();
  const [counts, setCounts] = reactExports.useState(
    () => azkarService.getCategoryCountsForToday(title, azkarList)
  );
  const [fontSize, setFontSize] = reactExports.useState(() => azkarService.getAzkarFontSize());
  const [autoAdvance, setAutoAdvance] = reactExports.useState(() => azkarService.getAutoScroll());
  const [focusView, setFocusView] = reactExports.useState(false);
  const [focusIdx, setFocusIdx] = reactExports.useState(() => {
    if (hasValidFocus) return focusIndex;
    const initial = azkarService.getCategoryCountsForToday(title, azkarList);
    const firstPending = azkarList.findIndex(
      (item, idx) => !item.hideCounter && (initial[idx] ?? item.count ?? 1) > 0
    );
    return firstPending >= 0 ? firstPending : 0;
  });
  const [focusedCardIdx, setFocusedCardIdx] = reactExports.useState(
    () => hasValidFocus ? focusIndex : null
  );
  const [shareItem, setShareItem] = reactExports.useState(null);
  const cardRefs = reactExports.useRef({});
  reactExports.useEffect(() => {
    const loaded = azkarService.getCategoryCountsForToday(title, azkarList);
    setCounts(loaded);
    if (typeof focusIndex === "number" && focusIndex >= 0 && focusIndex < azkarList.length) {
      setFocusIdx(focusIndex);
      setFocusedCardIdx(focusIndex);
      return;
    }
    setFocusedCardIdx(null);
    const firstPending = azkarList.findIndex(
      (item, idx) => !item.hideCounter && (loaded[idx] ?? item.count ?? 1) > 0
    );
    setFocusIdx(firstPending >= 0 ? firstPending : 0);
  }, [title, azkarList, focusIndex]);
  reactExports.useEffect(() => {
    if (typeof focusIndex !== "number" || focusIndex < 0 || focusIndex >= azkarList.length) return;
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        var _a;
        (_a = cardRefs.current[focusIndex]) == null ? void 0 : _a.scrollIntoView({ behavior: "auto", block: "center" });
      });
    });
    const clearTimer = window.setTimeout(() => {
      setFocusedCardIdx((prev) => prev === focusIndex ? null : prev);
    }, 8e3);
    return () => {
      window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
      window.clearTimeout(clearTimer);
    };
  }, [title, azkarList.length, focusIndex]);
  const progress = reactExports.useMemo(
    () => computeCategoryProgress(azkarList, counts),
    [azkarList, counts]
  );
  const persistCounts = (next) => {
    azkarService.saveCategoryCountsForToday(title, next);
  };
  const changeFontSize = (delta) => {
    const next = Math.min(38, Math.max(18, fontSize + delta));
    setFontSize(next);
    azkarService.saveAzkarFontSize(next);
  };
  const toggleAutoAdvance = () => {
    const next = !autoAdvance;
    setAutoAdvance(next);
    azkarService.saveAutoScroll(next);
    showToast(next ? "تم تفعيل الانتقال التلقائي" : "تم إيقاف الانتقال التلقائي");
  };
  const decrement = (idx) => {
    const item = azkarList[idx];
    const maxCount = Math.max(1, (item == null ? void 0 : item.count) || 1);
    const current = counts[idx] ?? maxCount;
    if (current <= 0) return;
    const nextVal = current - 1;
    const nextMap = { ...counts, [idx]: nextVal };
    setCounts(nextMap);
    persistCounts(nextMap);
    if (nextVal === 0) {
      if (typeof navigator !== "undefined" && navigator.vibrate) {
        navigator.vibrate(35);
      }
      const nextPending = azkarList.findIndex(
        (candidate, i) => i > idx && !candidate.hideCounter && (nextMap[i] ?? candidate.count ?? 1) > 0
      );
      const fallbackPending = nextPending >= 0 ? nextPending : azkarList.findIndex(
        (candidate, i) => !candidate.hideCounter && (nextMap[i] ?? candidate.count ?? 1) > 0
      );
      if (fallbackPending >= 0) {
        if (focusView && autoAdvance) {
          window.setTimeout(() => setFocusIdx(fallbackPending), 260);
        } else if (!focusView && autoAdvance) {
          window.setTimeout(() => {
            const target = cardRefs.current[fallbackPending];
            if (target) {
              target.scrollIntoView({ behavior: "smooth", block: "center" });
            }
          }, 220);
        }
      }
    }
  };
  const resetSingle = (e, idx) => {
    var _a;
    e.stopPropagation();
    const original = Math.max(1, ((_a = azkarList[idx]) == null ? void 0 : _a.count) || 1);
    const nextMap = { ...counts, [idx]: original };
    setCounts(nextMap);
    persistCounts(nextMap);
    showToast("تمت إعادة عداد هذا الذكر");
  };
  const resetAll = () => {
    const fresh = buildInitialCounts(azkarList);
    setCounts(fresh);
    azkarService.clearCategoryProgress(title);
    setFocusIdx(0);
    showToast("تمت إعادة ضبط العدادات");
  };
  const handleCopy = async (e, text) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(stripAzkarBraces(text));
      showToast("تم نسخ الذكر");
    } catch {
      showToast("تعذر النسخ", true);
    }
  };
  const renderCard = (azkar, idx, isFocusCard = false) => {
    const originalCount = Math.max(1, azkar.count || 1);
    const currentCount = counts[idx] ?? originalCount;
    const isCompleted = currentCount === 0;
    const isSearchFocused = focusedCardIdx === idx;
    const shouldHighlightMatch = hasValidFocus && idx === focusIndex && trimmedHighlight.length >= 2;
    const segments = parseZikrSegments(azkar.text || "");
    return /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "article",
      {
        ref: (el) => {
          cardRefs.current[idx] = el;
        },
        "data-search-focused": isSearchFocused ? "true" : void 0,
        onClick: azkar.hideCounter ? void 0 : () => decrement(idx),
        className: `rounded-2xl border p-5 sm:p-6 transition-colors scroll-mt-24 ${isFocusCard ? "min-h-[300px] flex flex-col justify-between" : ""} ${azkar.hideCounter ? "" : "cursor-pointer select-none active:scale-[0.996]"} ${isSearchFocused ? isCompleted ? "border-[var(--brass)] ring-2 ring-[var(--brass)]/40 bg-[var(--primary-soft)]/50" : "border-[var(--brass)] ring-2 ring-[var(--brass)]/35 bg-[var(--brass-soft)]/30" : isCompleted ? "border-[var(--primary)]/45 bg-[var(--primary-soft)]/50" : "border-[var(--line)] bg-[var(--surface)] hover:border-[var(--primary)]/35"}`,
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 mb-4 text-xs text-[var(--ink-muted)]", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "tabular-nums font-medium", children: [
                "ذكر ",
                toArabicDigits(idx + 1),
                " من ",
                toArabicDigits(azkarList.length)
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-0.5", children: [
                !azkar.hideCounter && currentCount < originalCount && /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: (e) => resetSingle(e, idx),
                    "aria-label": "إعادة عداد هذا الذكر",
                    className: "w-9 h-9 rounded-full flex items-center justify-center hover:bg-[var(--surface-muted)] text-[var(--ink-muted)] hover:text-[var(--primary)] cursor-pointer",
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCcw, { className: "w-3.5 h-3.5" })
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: (e) => {
                      e.stopPropagation();
                      setShareItem(azkar);
                    },
                    "aria-label": "مشاركة الذكر كبطاقة",
                    className: "w-9 h-9 rounded-full flex items-center justify-center hover:bg-[var(--surface-muted)] text-[var(--ink-muted)] hover:text-[var(--primary)] cursor-pointer",
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(Share2, { className: "w-3.5 h-3.5" })
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: (e) => void handleCopy(e, azkar.text),
                    "aria-label": "نسخ الذكر",
                    className: "w-9 h-9 rounded-full flex items-center justify-center hover:bg-[var(--surface-muted)] text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer",
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(Copy, { className: "w-3.5 h-3.5" })
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-3", children: segments.map(
              (seg, sIdx) => seg.type === "header" ? /* @__PURE__ */ jsxRuntimeExports.jsx(
                "div",
                {
                  className: "font-tajawal font-bold text-sm sm:text-base text-[var(--brass)] text-center my-1",
                  children: shouldHighlightMatch ? renderHighlightedText(seg.text, trimmedHighlight) : seg.text
                },
                sIdx
              ) : /* @__PURE__ */ jsxRuntimeExports.jsx(
                "p",
                {
                  className: "font-amiri text-center text-[var(--ink)] leading-[2.15]",
                  style: { fontSize: `${fontSize}px` },
                  children: shouldHighlightMatch ? renderHighlightedText(seg.text, trimmedHighlight) : seg.text
                },
                sIdx
              )
            ) }),
            azkar.fadl && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs sm:text-sm text-[var(--ink-muted)] text-center mt-4 leading-7", children: shouldHighlightMatch ? renderHighlightedText(azkar.fadl, trimmedHighlight) : azkar.fadl })
          ] }),
          !azkar.hideCounter && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-5 pt-4 border-t border-[var(--line)] flex items-center justify-between gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-[var(--ink-muted)]", children: isCompleted ? "اكتمل الذكر" : "اضغط في أي مكان بالبطاقة للعد" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "div",
              {
                className: `h-10 px-5 rounded-xl font-bold text-sm inline-flex items-center gap-1.5 tabular-nums transition-colors shrink-0 ${isCompleted ? "bg-[var(--primary)] text-white dark:text-[#0B1210]" : "bg-[var(--primary-soft)] text-[var(--primary)]"}`,
                children: isCompleted ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-4 h-4" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تم بحمد الله" })
                ] }) : currentCount === originalCount ? getArabicCount(currentCount) : `متبقي ${toArabicDigits(currentCount)}`
              }
            )
          ] })
        ]
      },
      idx
    );
  };
  const progressPct = progress.countableTotal > 0 ? Math.round(progress.completedCount / progress.countableTotal * 100) : 0;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-h-screen bg-[var(--canvas)] text-[var(--ink)] pb-28 lg:pb-16", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      AppBar,
      {
        title,
        subtitle: progress.countableTotal > 0 ? `${toArabicDigits(progress.completedCount)} من ${toArabicDigits(progress.countableTotal)} مكتمل` : formatAzkarCountLabel(azkarList.length, title),
        onBack,
        actions: progress.countableTotal > 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: resetAll,
            "aria-label": "إعادة ضبط الكل",
            className: "w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer",
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCcw, { className: "w-4 h-4" })
          }
        ) : null
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("main", { className: "max-w-3xl mx-auto px-4 sm:px-6 pt-4 space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 flex-wrap", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "inline-flex items-center gap-1 p-1 rounded-xl border border-[var(--line)] bg-[var(--surface)]", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => setFocusView(false),
              className: `h-8 px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${!focusView ? "bg-[var(--primary-soft)] text-[var(--primary)]" : "text-[var(--ink-muted)] hover:text-[var(--ink)]"}`,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(List, { className: "w-3.5 h-3.5" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "قائمة" })
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => setFocusView(true),
              className: `h-8 px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${focusView ? "bg-[var(--primary-soft)] text-[var(--primary)]" : "text-[var(--ink-muted)] hover:text-[var(--ink)]"}`,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Square, { className: "w-3.5 h-3.5" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "ذكر واحد" })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5", children: [
          progress.countableTotal > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: toggleAutoAdvance,
              className: `h-9 px-3 rounded-xl border text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${autoAdvance ? "border-[var(--primary)]/50 bg-[var(--primary-soft)] text-[var(--primary)]" : "border-[var(--line)] bg-[var(--surface)] text-[var(--ink-muted)]"}`,
              children: autoAdvance ? "انتقال تلقائي: مفعّل" : "انتقال تلقائي"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "inline-flex items-center rounded-xl border border-[var(--line)] bg-[var(--surface)]", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => changeFontSize(-2),
                "aria-label": "تصغير الخط",
                className: "w-9 h-9 flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer",
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(AArrowDown, { className: "w-4 h-4" })
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-px h-4 bg-[var(--line)]", "aria-hidden": "true" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => changeFontSize(2),
                "aria-label": "تكبير الخط",
                className: "w-9 h-9 flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer",
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(AArrowUp, { className: "w-4 h-4" })
              }
            )
          ] })
        ] })
      ] }),
      progress.countableTotal > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-full h-1.5 rounded-full bg-[var(--line)] overflow-hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        "div",
        {
          className: "h-full bg-[var(--primary)] transition-all duration-300",
          style: { width: `${progressPct}%` }
        }
      ) }),
      progress.isCompleted && /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "rounded-2xl border border-[var(--primary)]/45 bg-[var(--primary-soft)]/70 p-6 text-center space-y-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-12 h-12 rounded-full bg-[var(--primary)] text-white dark:text-[#0B1210] mx-auto flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-6 h-6" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-amiri font-bold text-2xl text-[var(--ink)]", children: "تقبّل الله منك وأتمّ عليك نعمته" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed", children: [
          "أتممت بحمد الله جميع أذكار «",
          title,
          "» لليوم (",
          toArabicDigits(progress.countableTotal),
          " من",
          " ",
          toArabicDigits(progress.countableTotal),
          ")."
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-center gap-2 pt-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: onBack,
              className: "h-10 px-5 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] text-sm font-bold cursor-pointer hover:opacity-90",
              children: "العودة للأذكار"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: resetAll,
              className: "h-10 px-4 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-sm font-medium cursor-pointer hover:bg-[var(--surface-muted)]",
              children: "إعادة القراءة"
            }
          )
        ] })
      ] }),
      focusView && azkarList.length > 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
        renderCard(azkarList[Math.min(focusIdx, azkarList.length - 1)], Math.min(focusIdx, azkarList.length - 1), true),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              disabled: focusIdx <= 0,
              onClick: () => setFocusIdx((i) => Math.max(0, i - 1)),
              className: "h-11 px-4 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-sm font-medium inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronRight, { className: "w-4 h-4" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "السابق" })
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs text-[var(--ink-muted)] tabular-nums", children: [
            toArabicDigits(Math.min(focusIdx, azkarList.length - 1) + 1),
            " /",
            " ",
            toArabicDigits(azkarList.length)
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              disabled: focusIdx >= azkarList.length - 1,
              onClick: () => setFocusIdx((i) => Math.min(azkarList.length - 1, i + 1)),
              className: "h-11 px-4 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-sm font-medium inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "التالي" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { className: "w-4 h-4" })
              ]
            }
          )
        ] })
      ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-4", children: azkarList.map((azkar, idx) => renderCard(azkar, idx, false)) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      AzkarShareCardModal,
      {
        item: shareItem,
        categoryTitle: title,
        onClose: () => setShareItem(null)
      }
    )
  ] });
};
export {
  AzkarDetailScreen
};
