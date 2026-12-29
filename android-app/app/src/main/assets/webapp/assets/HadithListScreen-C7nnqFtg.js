import { u as useToast, r as reactExports, j as jsxRuntimeExports, t as toArabicDigits, P as Plus, N as ChevronDown, e as Copy, S as Share2, M as React } from "./index-BJl7sYVU.js";
import { A as AppBar } from "./AppBar-CXOwm9z9.js";
import { H as HadithShareCardModal } from "./HadithShareCardModal-DwZNUNYf.js";
import { h as hadithPrefsStorage, f as formatHadithCountLabel, b as favoriteHadithStorage, c as splitHadithIsnad, d as formatHadithForShare, s as splitByHighlightQuery } from "./hadithService-NGe9d-du.js";
import { M as Minus } from "./minus-BFbBi88c.js";
import { E as Eye, a as EyeOff } from "./eye-DcYO8Ws1.js";
import { B as Bookmark } from "./bookmark-5v1DwLv3.js";
import { I as Image } from "./image-BmxHcRC2.js";
import { H as Heart } from "./heart-CaztYJ8G.js";
import "./arrow-right-v0B63ARF.js";
const PAGE_SIZE = 30;
const HighlightedText = ({ text, query }) => {
  if (!query || query.trim().length < 2) return /* @__PURE__ */ jsxRuntimeExports.jsx(jsxRuntimeExports.Fragment, { children: text });
  const segments = splitByHighlightQuery(text, query);
  return /* @__PURE__ */ jsxRuntimeExports.jsx(jsxRuntimeExports.Fragment, { children: segments.map(
    (seg, i) => seg.highlighted ? /* @__PURE__ */ jsxRuntimeExports.jsx(
      "mark",
      {
        className: "bg-[#D9B96D]/35 text-[var(--ink)] rounded px-0.5 font-semibold",
        children: seg.text
      },
      i
    ) : /* @__PURE__ */ jsxRuntimeExports.jsx(React.Fragment, { children: seg.text }, i)
  ) });
};
const HadithListScreen = ({
  chapter,
  bookTitle,
  bookId,
  focusHadithNumber,
  highlightQuery,
  onBack
}) => {
  const { showToast } = useToast();
  const [fontSize, setFontSize] = reactExports.useState(() => hadithPrefsStorage.getFontSize());
  const [showIsnadDefault, setShowIsnadDefault] = reactExports.useState(
    () => hadithPrefsStorage.getShowIsnadDefault()
  );
  const [savedMarkerNumber, setSavedMarkerNumber] = reactExports.useState(() => {
    var _a;
    const lr = hadithPrefsStorage.getLastRead();
    if (lr && bookId && lr.bookId === bookId && lr.chapterId === chapter.id) {
      return lr.hadithNumber;
    }
    return focusHadithNumber ?? ((_a = chapter.hadiths[0]) == null ? void 0 : _a.number) ?? null;
  });
  const [shareCard, setShareCard] = reactExports.useState(null);
  const initialVisible = reactExports.useMemo(() => {
    if (!focusHadithNumber) return PAGE_SIZE;
    const idx = chapter.hadiths.findIndex((h) => h.number === focusHadithNumber);
    if (idx < 0) return PAGE_SIZE;
    return Math.max(PAGE_SIZE, Math.ceil((idx + 1) / PAGE_SIZE) * PAGE_SIZE);
  }, [chapter.hadiths, focusHadithNumber]);
  const [visibleCount, setVisibleCount] = reactExports.useState(initialVisible);
  const focusedElRef = reactExports.useRef(null);
  reactExports.useEffect(() => {
    if (!bookId || chapter.hadiths.length === 0) return;
    if (!focusHadithNumber) {
      const existing = hadithPrefsStorage.getLastRead();
      if (existing && existing.bookId === bookId && existing.chapterId === chapter.id) {
        return;
      }
    }
    const targetNum = focusHadithNumber ?? chapter.hadiths[0].number;
    hadithPrefsStorage.saveLastRead({
      bookId,
      bookTitle: bookTitle || "الحديث الشريف",
      chapterId: chapter.id,
      chapterTitle: chapter.title,
      hadithNumber: targetNum
    });
  }, [bookId, bookTitle, chapter.id, chapter.title, chapter.hadiths, focusHadithNumber]);
  reactExports.useEffect(() => {
    if (!focusHadithNumber) return;
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        var _a;
        (_a = focusedElRef.current) == null ? void 0 : _a.scrollIntoView({ behavior: "auto", block: "center" });
      });
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
    };
  }, [focusHadithNumber]);
  const updateFontSize = (delta) => {
    const next = Math.min(30, Math.max(16, fontSize + delta));
    setFontSize(next);
    hadithPrefsStorage.saveFontSize(next);
  };
  const toggleShowIsnadDefault = () => {
    const next = !showIsnadDefault;
    setShowIsnadDefault(next);
    hadithPrefsStorage.saveShowIsnadDefault(next);
    showToast(next ? "سيتم إظهار السند افتراضياً" : "سيتم عرض متن الحديث أولاً مع طيّ السند");
  };
  const handleBookmarkPosition = (num) => {
    if (!bookId) return;
    hadithPrefsStorage.saveLastRead({
      bookId,
      bookTitle: bookTitle || "الحديث الشريف",
      chapterId: chapter.id,
      chapterTitle: chapter.title,
      hadithNumber: num
    });
    setSavedMarkerNumber(num);
    showToast(`تم حفظ موضع القراءة عند حديث رقم ${toArabicDigits(num)}`);
  };
  const visibleHadiths = chapter.hadiths.slice(0, visibleCount);
  const remaining = Math.max(0, chapter.hadiths.length - visibleCount);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-h-screen bg-[var(--canvas)] text-[var(--ink)] pb-24 lg:pb-14", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      AppBar,
      {
        title: chapter.title,
        subtitle: bookTitle && bookTitle !== chapter.title ? `${bookTitle} · ${formatHadithCountLabel(chapter.hadiths.length)}` : formatHadithCountLabel(chapter.hadiths.length),
        onBack
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "sticky top-14 lg:top-16 z-10 border-b border-[var(--line)] bg-[var(--canvas)]/95 backdrop-blur-md", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "max-w-3xl mx-auto px-4 sm:px-6 h-12 flex items-center justify-between gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => updateFontSize(-2),
            disabled: fontSize <= 16,
            "aria-label": "تصغير الخط",
            className: "w-8 h-8 rounded-lg border border-[var(--line)] bg-[var(--surface)] flex items-center justify-center hover:bg-[var(--surface-muted)] disabled:opacity-40 cursor-pointer",
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(Minus, { className: "w-3.5 h-3.5" })
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-bold tabular-nums w-8 text-center text-[var(--ink-muted)]", children: toArabicDigits(fontSize) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => updateFontSize(2),
            disabled: fontSize >= 30,
            "aria-label": "تكبير الخط",
            className: "w-8 h-8 rounded-lg border border-[var(--line)] bg-[var(--surface)] flex items-center justify-center hover:bg-[var(--surface-muted)] disabled:opacity-40 cursor-pointer",
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "w-3.5 h-3.5" })
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: toggleShowIsnadDefault,
          className: `h-8 px-3 rounded-lg border text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${showIsnadDefault ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]" : "border-[var(--line)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]"}`,
          children: [
            showIsnadDefault ? /* @__PURE__ */ jsxRuntimeExports.jsx(Eye, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(EyeOff, { className: "w-3.5 h-3.5" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: showIsnadDefault ? "إظهار السند دائماً" : "عرض المتن أولاً" })
          ]
        }
      )
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("main", { className: "max-w-3xl mx-auto px-4 sm:px-6 pt-5 space-y-4", children: [
      visibleHadiths.map((hadith) => {
        const isFocused = focusHadithNumber === hadith.number;
        return /* @__PURE__ */ jsxRuntimeExports.jsx(
          HadithCard,
          {
            hadith,
            chapterTitle: chapter.title,
            bookTitle,
            fontSize,
            showIsnadDefault,
            highlightQuery,
            isFocused,
            isSavedMarker: Boolean(bookId && savedMarkerNumber === hadith.number),
            canSaveMarker: Boolean(bookId),
            onSaveMarker: () => handleBookmarkPosition(hadith.number),
            onOpenShareCard: (payload) => setShareCard(payload),
            cardRef: isFocused ? focusedElRef : void 0
          },
          `${hadith.id}_${hadith.number}`
        );
      }),
      remaining > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "pt-2 text-center", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: () => setVisibleCount((c) => c + PAGE_SIZE),
          className: "h-11 px-6 rounded-xl border border-[var(--line)] bg-[var(--surface)] hover:border-[var(--primary)]/50 text-sm font-bold text-[var(--primary)] cursor-pointer",
          children: [
            "عرض المزيد (",
            formatHadithCountLabel(remaining),
            " متبقية)"
          ]
        }
      ) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(HadithShareCardModal, { hadith: shareCard, onClose: () => setShareCard(null) })
  ] });
};
const HadithCard = ({
  hadith,
  chapterTitle,
  bookTitle,
  fontSize,
  showIsnadDefault,
  highlightQuery,
  isFocused,
  isSavedMarker,
  canSaveMarker,
  onSaveMarker,
  onOpenShareCard,
  cardRef
}) => {
  const { showToast } = useToast();
  const [isFavorite, setIsFavorite] = reactExports.useState(
    () => favoriteHadithStorage.isFavorite(hadith.text)
  );
  const [localIsnadOpen, setLocalIsnadOpen] = reactExports.useState(null);
  const parsed = reactExports.useMemo(() => splitHadithIsnad(hadith.text), [hadith.text]);
  const hasIsnad = Boolean(parsed.isnad);
  const isIsnadExpanded = localIsnadOpen ?? showIsnadDefault;
  const source = bookTitle && bookTitle !== chapterTitle ? `${bookTitle} · ${chapterTitle}` : chapterTitle;
  const narratorLabel = hadith.narrator || parsed.narrator;
  const shareText = formatHadithForShare({
    text: parsed.matn,
    narrator: narratorLabel,
    number: hadith.number,
    source
  });
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      showToast("تم نسخ الحديث مع مصدره");
    } catch {
      showToast("تعذر النسخ", true);
    }
  };
  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ text: shareText });
        return;
      } catch {
      }
    }
    try {
      await navigator.clipboard.writeText(shareText);
      showToast("تم نسخ الحديث للمشاركة");
    } catch {
      showToast("تعذر المشاركة", true);
    }
  };
  const handleToggleFavorite = () => {
    const added = favoriteHadithStorage.toggleFavorite({
      text: hadith.text,
      narrator: narratorLabel,
      number: hadith.number,
      source
    });
    setIsFavorite(added);
    showToast(added ? "تمت الإضافة للمفضلة" : "تم الحذف من المفضلة");
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "article",
    {
      ref: cardRef,
      className: `rounded-2xl border p-5 sm:p-6 space-y-4 transition-colors scroll-mt-32 ${isFocused ? "border-[var(--primary)] bg-[var(--primary-soft)]/30 ring-1 ring-[var(--primary)]/30" : "border-[var(--line)] bg-[var(--surface)]"}`,
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-3 border-b border-[var(--line)] pb-3 text-xs", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-[var(--primary)] truncate", children: narratorLabel ? `عن ${narratorLabel}` : source }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-bold text-[var(--brass)] tabular-nums shrink-0", children: [
            "رقم ",
            toArabicDigits(hadith.number)
          ] })
        ] }),
        hasIsnad && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => setLocalIsnadOpen(!isIsnadExpanded),
              "aria-expanded": isIsnadExpanded,
              className: "inline-flex items-center gap-1.5 text-xs font-bold text-[var(--ink-muted)] hover:text-[var(--primary)] transition-colors cursor-pointer",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  ChevronDown,
                  {
                    className: `w-4 h-4 transition-transform duration-200 ${isIsnadExpanded ? "rotate-180" : ""}`
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: isIsnadExpanded ? "إخفاء السند" : "عرض السند" })
              ]
            }
          ),
          isIsnadExpanded && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[13px] sm:text-sm leading-[1.85] text-[var(--ink-muted)] bg-[var(--canvas)] border border-[var(--line)] rounded-xl px-3.5 py-2.5 select-text", children: /* @__PURE__ */ jsxRuntimeExports.jsx(HighlightedText, { text: parsed.isnad, query: highlightQuery }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "p",
          {
            className: "font-amiri leading-[2] text-right sm:text-justify select-text text-[var(--ink)]",
            style: { fontSize: `${fontSize}px` },
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(HighlightedText, { text: parsed.matn, query: highlightQuery })
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 pt-2 border-t border-[var(--line)]", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { children: canSaveMarker && /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: onSaveMarker,
              "aria-label": "حفظ موضع القراءة",
              className: `h-8 px-2.5 rounded-lg inline-flex items-center gap-1 text-[11px] font-medium hover:bg-[var(--surface-muted)] cursor-pointer ${isSavedMarker ? "text-[var(--primary)] font-bold" : "text-[var(--ink-muted)]"}`,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Bookmark, { className: `w-3.5 h-3.5 ${isSavedMarker ? "fill-current" : ""}` }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: isSavedMarker ? "موضعك الحالي" : "حفظ الموضع" })
              ]
            }
          ) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => onOpenShareCard({
                  text: parsed.matn,
                  narrator: narratorLabel,
                  number: hadith.number,
                  source: bookTitle || chapterTitle
                }),
                "aria-label": "بطاقة صورة للمشاركة",
                className: "w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)] cursor-pointer",
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(Image, { className: "w-4 h-4" })
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => void handleCopy(),
                "aria-label": "نسخ",
                className: "w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)] cursor-pointer",
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(Copy, { className: "w-4 h-4" })
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => void handleShare(),
                "aria-label": "مشاركة",
                className: "w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)] cursor-pointer",
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(Share2, { className: "w-4 h-4" })
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: handleToggleFavorite,
                "aria-label": isFavorite ? "إزالة من المفضلة" : "إضافة للمفضلة",
                className: `w-9 h-9 rounded-full flex items-center justify-center hover:bg-[var(--surface-muted)] cursor-pointer ${isFavorite ? "text-[var(--brass)]" : "text-[var(--ink-muted)]"}`,
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(Heart, { className: `w-4 h-4 ${isFavorite ? "fill-current" : ""}` })
              }
            )
          ] })
        ] })
      ]
    }
  );
};
export {
  HadithListScreen
};
