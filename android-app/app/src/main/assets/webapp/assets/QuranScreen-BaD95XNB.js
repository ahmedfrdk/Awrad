import { r as reactExports, O as useBackButton, K as normalizeArabic, a$ as UNIFIED_RECITERS, j as jsxRuntimeExports, I as Play, Q as Download, t as toArabicDigits, X, a_ as Headphones, v as Sparkles, C as Check, a7 as useSettings, u as useToast, at as wirdService, y as audioService, b3 as getPrimarySurahForPage, bc as computeKhatmRangeProgress, z as downloadService, bb as quranService, b5 as madinahPageService, b2 as SURAHS_DATA, L as LoaderCircle, bd as ArrowLeft, a5 as SlidersHorizontal, G as Pause, E as getSurahNameArabic, aX as colorIntToHex, be as HardDrive, bf as formatDownloadedRecitersSummary, F as formatDownloadedSurahsCount, bg as WirdPlanModal, bh as getUthmaniHighlightRanges, b1 as isAbortError, b4 as TOTAL_QURAN_PAGES } from "./index-BJl7sYVU.js";
import { A as AppBar } from "./AppBar-CXOwm9z9.js";
import { S as Search } from "./search-F4-NCEpU.js";
import { C as CircleCheck } from "./circle-check-lg--masV.js";
import { B as BookOpenText, H as Highlighter, S as StickyNote } from "./sticky-note-6tjYMCIz.js";
import { P as Palette } from "./palette-Ce1XpgTF.js";
import { B as Bookmark } from "./bookmark-5v1DwLv3.js";
import { T as Trash2 } from "./trash-2-8vqJQiT8.js";
import "./arrow-right-v0B63ARF.js";
const ReciterPickerModal = ({
  open,
  mode,
  surah,
  activeReciterId,
  downloadedReciterIds,
  onSelect,
  onClose
}) => {
  const [query, setQuery] = reactExports.useState("");
  const [filter, setFilter] = reactExports.useState("all");
  const listRef = reactExports.useRef(null);
  useBackButton(open, onClose);
  reactExports.useEffect(() => {
    if (!open) return;
    setQuery("");
    setFilter("all");
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);
  const filteredReciters = reactExports.useMemo(() => {
    const q = normalizeArabic(query.trim());
    return UNIFIED_RECITERS.filter((r) => {
      if (filter === "timed" && !r.qdcId) return false;
      if ((filter === "مرتل" || filter === "مجود") && r.style !== filter) return false;
      if (!q) return true;
      return normalizeArabic(r.name).includes(q) || (r.style ? normalizeArabic(r.style).includes(q) : false);
    });
  }, [query, filter]);
  reactExports.useEffect(() => {
    if (!open || query.trim() || filter !== "all") return;
    const raf = requestAnimationFrame(() => {
      const container = listRef.current;
      if (!container) return;
      const activeEl = container.querySelector('[data-active-reciter="true"]');
      if (!activeEl) return;
      const cRect = container.getBoundingClientRect();
      const eRect = activeEl.getBoundingClientRect();
      const offsetTop = eRect.top - cRect.top + container.scrollTop;
      const target = offsetTop - container.clientHeight / 2 + eRect.height / 2;
      container.scrollTop = Math.max(0, target);
    });
    return () => cancelAnimationFrame(raf);
  }, [open, activeReciterId, query, filter]);
  if (!open || !surah) return null;
  const isPlay = mode === "play";
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      className: "fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-[2px] p-0 sm:p-5",
      onClick: onClose,
      role: "dialog",
      "aria-modal": "true",
      "aria-label": isPlay ? `اختيار قارئ لتشغيل سورة ${surah.arabicName}` : `اختيار قارئ لتحميل سورة ${surah.arabicName}`,
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "w-full sm:max-w-lg max-h-[86vh] rounded-t-3xl sm:rounded-2xl bg-[var(--surface)] text-[var(--ink)] border border-[var(--line)] shadow-2xl flex flex-col overflow-hidden",
          onClick: (e) => e.stopPropagation(),
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "sm:hidden flex justify-center pt-2.5 pb-1 shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-10 h-1 rounded-full bg-[var(--line)]" }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-5 pt-3 pb-3.5 border-b border-[var(--line)] flex items-center justify-between gap-3 shrink-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 min-w-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-10 h-10 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center shrink-0", children: isPlay ? /* @__PURE__ */ jsxRuntimeExports.jsx(Play, { className: "w-4 h-4 fill-current" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { className: "w-4 h-4" }) }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-tajawal font-bold text-base leading-snug", children: isPlay ? "اختر القارئ للاستماع" : "اختر القارئ للتحميل" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-[var(--ink-muted)] truncate mt-0.5 tabular-nums", children: [
                    "سورة ",
                    surah.arabicName,
                    " · ",
                    surah.type,
                    " · ",
                    toArabicDigits(surah.verseCount),
                    " آية"
                  ] })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: onClose,
                  "aria-label": "إغلاق قائمة القراء",
                  className: "w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer shrink-0",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4" })
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-5 py-3 border-b border-[var(--line)] space-y-2.5 bg-[var(--canvas)]/60 shrink-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "w-4 h-4 text-[var(--ink-muted)] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "input",
                  {
                    type: "text",
                    value: query,
                    onChange: (e) => setQuery(e.target.value),
                    placeholder: "ابحث باسم الشيخ أو القارئ...",
                    "aria-label": "ابحث باسم القارئ",
                    className: "w-full h-10 pr-9 pl-9 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--primary)]"
                  }
                ),
                query && /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => setQuery(""),
                    "aria-label": "مسح البحث",
                    className: "w-7 h-7 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] absolute left-1.5 top-1/2 -translate-y-1/2 cursor-pointer",
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-3.5 h-3.5" })
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center gap-1.5 overflow-x-auto pb-0.5", children: [
                { id: "all", label: `الكل (${UNIFIED_RECITERS.length})` },
                { id: "مرتل", label: "مرتل" },
                { id: "مجود", label: "مجود" },
                { id: "timed", label: "توقيت دقيق ★" }
              ].map((f) => /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => setFilter(f.id),
                  className: `px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer shrink-0 ${filter === f.id ? "bg-[var(--primary)] text-white dark:text-[#0B1210] font-bold" : "bg-[var(--surface)] border border-[var(--line)] text-[var(--ink-muted)] hover:text-[var(--ink)]"}`,
                  children: f.label
                },
                f.id
              )) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { ref: listRef, className: "flex-1 overflow-y-auto px-3 py-2.5 space-y-1.5", children: filteredReciters.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "py-12 text-center text-sm text-[var(--ink-muted)]", children: "لا يوجد قارئ مطابق لبحثك." }) : filteredReciters.map((reciter) => {
              const isActive = reciter.id === activeReciterId;
              const isDownloaded = (downloadedReciterIds == null ? void 0 : downloadedReciterIds.has(reciter.id)) ?? false;
              return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  "data-active-reciter": isActive ? "true" : void 0,
                  onClick: () => onSelect(reciter),
                  className: `w-full rounded-xl border px-3.5 py-3 flex items-center justify-between gap-3 text-right transition-all cursor-pointer ${isActive ? "border-[var(--primary)] bg-[var(--primary-soft)]/55 shadow-sm" : "border-[var(--line)] bg-[var(--surface)] hover:border-[var(--primary)]/45 hover:bg-[var(--surface-muted)]/60"}`,
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 min-w-0", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "span",
                        {
                          className: `w-9 h-9 rounded-full flex items-center justify-center shrink-0 border ${isActive ? "bg-[var(--primary)] text-white dark:text-[#0B1210] border-transparent" : "bg-[var(--canvas)] text-[var(--primary)] border-[var(--line)]"}`,
                          children: /* @__PURE__ */ jsxRuntimeExports.jsx(Headphones, { className: "w-4 h-4" })
                        }
                      ),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 flex-wrap", children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-sm leading-snug text-[var(--ink)]", children: reciter.name }),
                          isActive && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px] font-bold px-1.5 py-0.5 rounded bg-[var(--primary)]/15 text-[var(--primary)]", children: "الحالي" })
                        ] }),
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 text-[11px] text-[var(--ink-muted)] mt-0.5 flex-wrap", children: [
                          reciter.style && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: reciter.style }),
                          reciter.qdcId && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-0.5 text-[var(--brass)] font-semibold", children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-3 h-3" }),
                            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "دقة آيات" })
                          ] }),
                          isDownloaded && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-0.5 text-[var(--primary)] font-semibold", children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-3 h-3" }),
                            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "محمّلة" })
                          ] })
                        ] })
                      ] })
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "span",
                      {
                        className: `w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${isPlay ? "bg-[var(--primary-soft)] text-[var(--primary)]" : isDownloaded ? "bg-[var(--primary-soft)] text-[var(--primary)]" : "bg-[var(--canvas)] border border-[var(--line)] text-[var(--ink-muted)]"}`,
                        children: isPlay ? /* @__PURE__ */ jsxRuntimeExports.jsx(Play, { className: "w-3.5 h-3.5 fill-current translate-x-[1px]" }) : isDownloaded ? /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { className: "w-3.5 h-3.5" })
                      }
                    )
                  ]
                },
                reciter.id
              );
            }) })
          ]
        }
      )
    }
  );
};
function renderHighlightedAyah(text, cleanText, query) {
  const ranges = getUthmaniHighlightRanges(text, cleanText, query);
  if (ranges.length === 0) return text;
  const nodes = [];
  let cursor = 0;
  ranges.forEach(([start, end], idx) => {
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
        `${start}-${end}-${idx}`
      )
    );
    cursor = end;
  });
  if (cursor < text.length) {
    nodes.push(text.slice(cursor));
  }
  return nodes;
}
const QuranScreen = ({ onBack, onNavigate, initialTab }) => {
  const { wirdDailyGoal, setQuranReadingMode, tajweedEnabled, setTajweedEnabled } = useSettings();
  const { showToast } = useToast();
  const [tab, setTab] = reactExports.useState(initialTab ?? "surahs");
  reactExports.useEffect(() => {
    if (initialTab) {
      setTab(initialTab);
    }
  }, [initialTab]);
  const [searchQuery, setSearchQuery] = reactExports.useState("");
  const [revelationFilter, setRevelationFilter] = reactExports.useState("all");
  const [reciterFilter, setReciterFilter] = reactExports.useState("all");
  const [verseHits, setVerseHits] = reactExports.useState([]);
  const [isSearchingVerses, setIsSearchingVerses] = reactExports.useState(false);
  const [juzList, setJuzList] = reactExports.useState([]);
  const [sajdas, setSajdas] = reactExports.useState([]);
  const [bookmarks, setBookmarks] = reactExports.useState(() => wirdService.getBookmarks());
  const [highlights, setHighlights] = reactExports.useState(() => wirdService.getAllHighlights());
  const [audioSnap, setAudioSnap] = reactExports.useState(() => audioService.getSnapshot());
  const [downloadedCounts, setDownloadedCounts] = reactExports.useState({});
  const [downloadedSurahIds, setDownloadedSurahIds] = reactExports.useState(() => /* @__PURE__ */ new Set());
  const [downloadingSurahId, setDownloadingSurahId] = reactExports.useState(null);
  const [downloadProgress, setDownloadProgress] = reactExports.useState(0);
  const downloadAbortRef = reactExports.useRef(null);
  const [pickerState, setPickerState] = reactExports.useState(
    null
  );
  const [pickerDownloadedIds, setPickerDownloadedIds] = reactExports.useState(() => /* @__PURE__ */ new Set());
  const [wirdPlanOpen, setWirdPlanOpen] = reactExports.useState(false);
  const [wirdTick, setWirdTick] = reactExports.useState(0);
  reactExports.useEffect(() => {
    return wirdService.subscribe(() => setWirdTick((t) => t + 1));
  }, []);
  const wirdState = reactExports.useMemo(() => {
    const config = wirdService.getConfig();
    const wirdPage = wirdService.getWirdPage();
    const pagesToday = wirdService.getPagesReadToday();
    const range = wirdService.getTodayRange();
    const isKhatmComplete = wirdService.isKhatmComplete();
    return { config, wirdPage, pagesToday, range, isKhatmComplete };
  }, [wirdTick, wirdDailyGoal]);
  const lastPage = wirdState.wirdPage;
  const lastSurah = getPrimarySurahForPage(lastPage);
  const khatm = computeKhatmRangeProgress(
    lastPage,
    wirdState.config.startPage,
    wirdState.config.endPage,
    wirdState.config.dailyGoalPages,
    wirdState.isKhatmComplete
  );
  const dailyGoalPct = Math.min(
    100,
    Math.round(wirdState.pagesToday / Math.max(1, wirdState.range.effectiveGoal) * 100)
  );
  const refreshDownloadedCounts = reactExports.useCallback(() => {
    Promise.all(
      UNIFIED_RECITERS.map(async (r) => ({
        id: r.id,
        count: await downloadService.getDownloadedSurahCount(r.id)
      }))
    ).then((rows) => {
      const map = {};
      for (const row of rows) map[row.id] = row.count;
      setDownloadedCounts(map);
    }).catch(() => void 0);
  }, []);
  reactExports.useEffect(() => {
    const unsubAudio = audioService.subscribe(() => setAudioSnap(audioService.getSnapshot()));
    const unsubDl = downloadService.subscribe(() => {
      downloadService.getDownloadedSurahsForReciter(audioService.currentReciter.id).then((ids) => setDownloadedSurahIds(new Set(ids))).catch(() => void 0);
      refreshDownloadedCounts();
    });
    quranService.getJuzIndex().then(setJuzList).catch(() => void 0);
    quranService.getSajdaAyahs().then(setSajdas).catch(() => void 0);
    refreshDownloadedCounts();
    madinahPageService.preloadAll(lastPage, tajweedEnabled ? "v4" : "v2");
    return () => {
      unsubAudio();
      unsubDl();
    };
  }, [refreshDownloadedCounts, lastPage, tajweedEnabled]);
  reactExports.useEffect(() => {
    return () => {
      var _a;
      (_a = downloadAbortRef.current) == null ? void 0 : _a.abort();
    };
  }, []);
  reactExports.useEffect(() => {
    downloadService.getDownloadedSurahsForReciter(audioSnap.currentReciter.id).then((ids) => setDownloadedSurahIds(new Set(ids))).catch(() => void 0);
  }, [audioSnap.currentReciter.id]);
  reactExports.useEffect(() => {
    if (tab === "audio") {
      refreshDownloadedCounts();
    }
  }, [tab, refreshDownloadedCounts]);
  reactExports.useEffect(() => {
    if (!pickerState) {
      setPickerDownloadedIds(/* @__PURE__ */ new Set());
      return;
    }
    let cancelled = false;
    Promise.all(
      UNIFIED_RECITERS.map(async (r) => ({
        id: r.id,
        ok: await downloadService.isSurahDownloaded(r.id, pickerState.surah.id)
      }))
    ).then((rows) => {
      if (cancelled) return;
      const set = /* @__PURE__ */ new Set();
      for (const row of rows) {
        if (row.ok) set.add(row.id);
      }
      setPickerDownloadedIds(set);
    }).catch(() => void 0);
    return () => {
      cancelled = true;
    };
  }, [pickerState]);
  reactExports.useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) {
      setVerseHits([]);
      setIsSearchingVerses(false);
      return;
    }
    let cancelled = false;
    setIsSearchingVerses(true);
    const id = window.setTimeout(() => {
      quranService.searchVerses(trimmed).then((hits) => {
        if (!cancelled) {
          setVerseHits(hits);
          setIsSearchingVerses(false);
        }
      }).catch(() => {
        if (!cancelled) setIsSearchingVerses(false);
      });
    }, 120);
    return () => {
      cancelled = true;
      window.clearTimeout(id);
    };
  }, [searchQuery]);
  const trimmedQuery = searchQuery.trim();
  const isSearchActive = trimmedQuery.length > 0;
  const showVerseResults = trimmedQuery.length >= 2;
  const filteredSurahs = reactExports.useMemo(() => {
    if (revelationFilter === "all") return SURAHS_DATA;
    return SURAHS_DATA.filter((s) => s.type === revelationFilter);
  }, [revelationFilter]);
  const downloadedStats = reactExports.useMemo(() => {
    let recitersWithDownloads = 0;
    let totalSurahs = 0;
    for (const r of UNIFIED_RECITERS) {
      const c = downloadedCounts[r.id] ?? 0;
      if (c > 0) {
        recitersWithDownloads += 1;
        totalSurahs += c;
      }
    }
    return { recitersWithDownloads, totalSurahs };
  }, [downloadedCounts]);
  const filteredReciters = reactExports.useMemo(() => {
    if (reciterFilter === "all") return UNIFIED_RECITERS;
    if (reciterFilter === "downloaded") {
      return UNIFIED_RECITERS.filter((r) => (downloadedCounts[r.id] ?? 0) > 0);
    }
    if (reciterFilter === "timed") return UNIFIED_RECITERS.filter((r) => Boolean(r.qdcId));
    return UNIFIED_RECITERS.filter((r) => r.style === reciterFilter);
  }, [reciterFilter, downloadedCounts]);
  const handlePlaySurah = async (surah, explicitReciter) => {
    try {
      const isCurrentSurah = audioSnap.currentSurah === surah.id && !audioSnap.isAyahPlayback && (!explicitReciter || explicitReciter.id === audioSnap.currentReciter.id);
      if (isCurrentSurah && !explicitReciter) {
        if (audioSnap.isLoading) return;
        if (audioSnap.isPlaying) {
          audioService.pause();
        } else {
          await audioService.resume();
        }
        return;
      }
      if (explicitReciter && explicitReciter.id !== audioService.currentReciter.id) {
        audioService.changeReciter(explicitReciter, true);
      }
      await audioService.playSurah(surah.id);
    } catch {
      showToast("تعذر تشغيل السورة حالياً. تحقق من الاتصال.", true);
    }
  };
  const handleOpenPlayPicker = (surah) => {
    const isCurrentSurah = audioSnap.currentSurah === surah.id && !audioSnap.isAyahPlayback;
    if (isCurrentSurah) {
      void handlePlaySurah(surah);
      return;
    }
    setPickerState({ mode: "play", surah });
  };
  const handleOpenDownloadPicker = (surah) => {
    if (downloadingSurahId !== null) return;
    setPickerState({ mode: "download", surah });
  };
  const handleCancelDownload = () => {
    var _a;
    (_a = downloadAbortRef.current) == null ? void 0 : _a.abort();
    downloadAbortRef.current = null;
    setDownloadingSurahId(null);
    setDownloadProgress(0);
    showToast("تم إلغاء التحميل");
  };
  const handleDownloadSurah = async (surah, explicitReciter) => {
    if (downloadingSurahId !== null) return;
    const reciter = explicitReciter ?? audioSnap.currentReciter;
    if (explicitReciter && explicitReciter.id !== audioService.currentReciter.id) {
      audioService.changeReciter(explicitReciter);
    }
    const controller = new AbortController();
    downloadAbortRef.current = controller;
    setDownloadingSurahId(surah.id);
    setDownloadProgress(0);
    let fullSurahSaved = false;
    try {
      if (reciter.qdcId) {
        const res = await downloadService.downloadSurah(
          reciter,
          surah.id,
          (p) => setDownloadProgress(p),
          controller.signal
        );
        fullSurahSaved = true;
        showToast(
          res.hasExactTimings ? `تم تحميل سورة ${surah.arabicName} مع توقيت الآيات للاستماع دون إنترنت` : `تم تحميل سورة ${surah.arabicName} للاستماع دون إنترنت`
        );
      } else {
        await downloadService.downloadSurah(
          reciter,
          surah.id,
          (p) => setDownloadProgress(p * 0.45),
          controller.signal
        );
        fullSurahSaved = true;
        await downloadService.downloadSurahAyahsOffline(
          reciter,
          surah.id,
          surah.verseCount,
          (p) => setDownloadProgress(0.45 + p * 0.55),
          controller.signal
        );
        showToast(`تم تحميل سورة ${surah.arabicName} ومقاطع آياتها دون إنترنت`);
      }
    } catch (err) {
      if (isAbortError(err) || controller.signal.aborted) {
        return;
      }
      if (fullSurahSaved) {
        showToast(
          `تم تحميل سورة ${surah.arabicName} كاملة، لكن تعذر تحميل بعض مقاطع الآيات.`,
          true
        );
      } else {
        showToast("تعذر تحميل السورة. تحقق من الاتصال بالإنترنت.", true);
      }
    } finally {
      if (downloadAbortRef.current === controller) {
        downloadAbortRef.current = null;
        setDownloadingSurahId(null);
        setDownloadProgress(0);
      }
    }
  };
  const handleRemoveBookmark = (page) => {
    wirdService.removeBookmark(page);
    setBookmarks(wirdService.getBookmarks());
    showToast("تمت إزالة العلامة");
  };
  const handleRemoveHighlight = (id) => {
    wirdService.removeHighlight(id);
    setHighlights(wirdService.getAllHighlights());
    showToast("تم حذف التظليل");
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: `min-h-screen bg-[var(--canvas)] text-[var(--ink)] ${audioSnap.showPlayer ? "pb-56 sm:pb-40 lg:pb-28" : "pb-28 lg:pb-16"}`,
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "lg:hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsx(AppBar, { title: "القرآن الكريم", onBack }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("main", { className: "max-w-7xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 space-y-6", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                className: `${isSearchActive ? "lg:col-span-12" : "lg:col-span-7"} flex flex-col justify-between gap-4`,
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "hidden lg:block font-amiri font-bold text-4xl leading-[1.35] text-[var(--ink)]", children: "القرآن الكريم" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm text-[var(--ink-muted)] mt-2", children: [
                      "مصحف المدينة العادي (افتراضي) ومصحف التجويد الملوّن · 114 سورة · ",
                      UNIFIED_RECITERS.length,
                      " قارئاً موحداً."
                    ] })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "w-4 h-4 text-[var(--ink-muted)] absolute right-4 top-1/2 -translate-y-1/2" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "input",
                        {
                          type: "text",
                          value: searchQuery,
                          onChange: (e) => setSearchQuery(e.target.value),
                          placeholder: "ابحث في آيات القرآن الكريم...",
                          "aria-label": "البحث في آيات القرآن الكريم",
                          className: "w-full h-12 pr-11 pl-10 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--primary)]"
                        }
                      ),
                      searchQuery && /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "button",
                        {
                          type: "button",
                          onClick: () => setSearchQuery(""),
                          "aria-label": "مسح البحث",
                          className: "absolute left-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer",
                          children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4" })
                        }
                      )
                    ] }),
                    isSearchActive && !showVerseResults && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "px-4 py-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-xs text-[var(--ink-muted)]", children: "اكتب حرفين على الأقل للبحث في الآيات الكريمة." }),
                    showVerseResults && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "div",
                      {
                        "data-testid": "ayah-search-results",
                        className: "rounded-2xl border border-[var(--line)] bg-[var(--surface)] overflow-hidden shadow-sm",
                        children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-4 sm:px-5 py-3 border-b border-[var(--line)] flex items-center justify-between gap-2 text-xs", children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-[var(--ink)]", children: isSearchingVerses ? "جاري البحث في الآيات..." : `نتائج البحث في الآيات (${toArabicDigits(verseHits.length)})` }),
                            /* @__PURE__ */ jsxRuntimeExports.jsx(
                              "button",
                              {
                                type: "button",
                                onClick: () => setSearchQuery(""),
                                className: "text-[var(--primary)] font-medium hover:underline cursor-pointer",
                                children: "إغلاق البحث"
                              }
                            )
                          ] }),
                          isSearchingVerses ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-5 py-7 flex items-center justify-center gap-2 text-xs text-[var(--ink-muted)]", children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "w-4 h-4 animate-spin text-[var(--primary)]" }),
                            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "جاري البحث دون إنترنت..." })
                          ] }) : verseHits.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-5 py-7 text-sm text-[var(--ink-muted)] text-center", children: [
                            "لا توجد آيات مطابقة لعبارة «",
                            trimmedQuery,
                            "»."
                          ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "divide-y divide-[var(--line)] max-h-[60vh] overflow-y-auto", children: verseHits.map((hit) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                            "button",
                            {
                              type: "button",
                              onClick: () => onNavigate({
                                name: "quran-read",
                                initialPage: hit.page,
                                isWirdMode: false,
                                focusAyah: { surah: hit.surah, ayah: hit.ayah }
                              }),
                              className: "w-full px-4 sm:px-5 py-4 text-right hover:bg-[var(--surface-muted)]/60 transition-colors cursor-pointer space-y-2.5",
                              children: [
                                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 text-xs tabular-nums", children: [
                                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 min-w-0", children: [
                                    /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-bold text-[var(--primary)] truncate", children: [
                                      "سورة ",
                                      hit.surahName
                                    ] }),
                                    /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[var(--ink-muted)]", children: [
                                      "· آية ",
                                      toArabicDigits(hit.ayah),
                                      " · الجزء ",
                                      toArabicDigits(hit.juz)
                                    ] })
                                  ] }),
                                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "shrink-0 text-[var(--brass)] font-bold inline-flex items-center gap-1", children: [
                                    /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                                      "ص ",
                                      toArabicDigits(hit.page)
                                    ] }),
                                    /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowLeft, { className: "w-3.5 h-3.5" })
                                  ] })
                                ] }),
                                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-uthmanic text-[21px] sm:text-[22px] leading-[2.05] text-[var(--ink)]", children: renderHighlightedAyah(hit.text, hit.cleanText, trimmedQuery) })
                              ]
                            },
                            `${hit.surah}-${hit.ayah}`
                          )) })
                        ]
                      }
                    )
                  ] })
                ]
              }
            ),
            !isSearchActive && /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                "data-testid": "wird-progress-card",
                className: "lg:col-span-5 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 flex flex-col justify-between gap-4",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row lg:flex-col justify-between gap-3.5", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs font-medium text-[var(--brass)]", children: "وردك اليومي المستقل" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsxs(
                          "button",
                          {
                            type: "button",
                            onClick: () => setWirdPlanOpen(true),
                            className: "text-[11px] font-bold text-[var(--primary)] hover:underline inline-flex items-center gap-1 cursor-pointer whitespace-nowrap",
                            children: [
                              /* @__PURE__ */ jsxRuntimeExports.jsx(SlidersHorizontal, { className: "w-3 h-3" }),
                              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تخصيص الخطة" })
                            ]
                          }
                        )
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "font-tajawal font-bold text-xl mt-1 leading-snug", children: [
                        "سورة ",
                        lastSurah.arabicName
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs text-[var(--ink-muted)] mt-1 tabular-nums leading-relaxed", children: khatm.isCustomRange ? `نطاق ص ${toArabicDigits(khatm.startPage)} – ${toArabicDigits(khatm.endPage)} · وردك ص ${toArabicDigits(lastPage)} · ${toArabicDigits(khatm.percent)}%` : `صفحة ${toArabicDigits(lastPage)} من ${toArabicDigits(TOTAL_QURAN_PAGES)} · ${toArabicDigits(khatm.percent)}% من الختمة` }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[11px] font-medium mt-1 tabular-nums text-[var(--ink)]", children: wirdState.range.isGoalMet ? /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[#0E723B] dark:text-[#7CEAA4]", children: [
                        "✓ أتممت ورد اليوم (",
                        toArabicDigits(wirdState.pagesToday),
                        "/",
                        toArabicDigits(wirdState.range.effectiveGoal),
                        ")"
                      ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                        "ورد اليوم: ص ",
                        toArabicDigits(wirdState.range.startPage),
                        " - ",
                        toArabicDigits(wirdState.range.endPage),
                        " · ",
                        toArabicDigits(wirdState.pagesToday),
                        "/",
                        toArabicDigits(wirdState.range.effectiveGoal)
                      ] }) })
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 sm:flex lg:grid gap-2 w-full sm:w-auto lg:w-full shrink-0", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs(
                        "button",
                        {
                          type: "button",
                          onClick: () => {
                            const target = wirdState.range.isGoalMet ? lastPage : wirdState.range.nextPage;
                            setTajweedEnabled(false);
                            setQuranReadingMode("book");
                            onNavigate({ name: "quran-read", initialPage: target, isWirdMode: true });
                          },
                          className: "h-10 px-3 sm:px-4 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 hover:opacity-90 cursor-pointer whitespace-nowrap",
                          children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx(BookOpenText, { className: "w-4 h-4 shrink-0" }),
                            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "المصحف العادي" })
                          ]
                        }
                      ),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs(
                        "button",
                        {
                          type: "button",
                          onClick: () => {
                            const target = wirdState.range.isGoalMet ? lastPage : wirdState.range.nextPage;
                            setTajweedEnabled(true);
                            setQuranReadingMode("book");
                            onNavigate({ name: "quran-read", initialPage: target, isWirdMode: true });
                          },
                          className: "h-10 px-3 sm:px-4 rounded-xl border border-[#0E723B]/45 bg-[#0E723B]/10 text-[#0E723B] dark:border-[#4ADE80]/40 dark:bg-[#0E723B]/25 dark:text-[#7CEAA4] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 hover:opacity-90 cursor-pointer whitespace-nowrap",
                          children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx(Palette, { className: "w-4 h-4 shrink-0" }),
                            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "مصحف التجويد" })
                          ]
                        }
                      )
                    ] })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-1.5 rounded-full bg-[var(--surface-muted)] overflow-hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "div",
                    {
                      className: `h-full rounded-full transition-all duration-300 ${wirdState.range.isGoalMet ? "bg-[#0E723B] dark:bg-[#4ADE80]" : "bg-[var(--brass)]"}`,
                      style: { width: `${dailyGoalPct}%` }
                    }
                  ) })
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "border-b border-[var(--line)]", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-4 sm:flex items-center sm:gap-1 w-full sm:w-auto", children: [
              { id: "surahs", label: "السور", mobileLabel: "السور", count: 114 },
              { id: "juz", label: "الأجزاء", mobileLabel: "الأجزاء", count: 30 },
              {
                id: "saved",
                label: "العلامات والملاحظات",
                mobileLabel: "المحفوظات",
                count: bookmarks.length + highlights.length
              },
              {
                id: "audio",
                label: "القراء والتحميل",
                mobileLabel: "القراء",
                count: UNIFIED_RECITERS.length
              }
            ].map((t) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: () => setTab(t.id),
                className: `relative px-1.5 sm:px-4 py-3 text-xs sm:text-sm text-center whitespace-nowrap transition-colors cursor-pointer ${tab === t.id ? "text-[var(--primary)] font-bold" : "text-[var(--ink-muted)] hover:text-[var(--ink)]"}`,
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "sm:hidden tabular-nums", children: [
                    t.mobileLabel,
                    " (",
                    t.count,
                    ")"
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "hidden sm:inline tabular-nums", children: [
                    t.label,
                    " (",
                    t.count,
                    ")"
                  ] }),
                  tab === t.id && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "absolute bottom-0 right-1.5 left-1.5 sm:right-2 sm:left-2 h-[2px] bg-[var(--primary)] rounded-t-full" })
                ]
              },
              t.id
            )) }),
            tab === "surahs" && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "hidden sm:flex items-center gap-1 text-xs pb-1.5 shrink-0", children: ["all", "مكية", "مدنية"].map((f) => /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => setRevelationFilter(f),
                className: `px-3 py-1 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${revelationFilter === f ? "bg-[var(--primary-soft)] text-[var(--primary)] font-bold" : "text-[var(--ink-muted)] hover:bg-[var(--surface-muted)]"}`,
                children: f === "all" ? "الكل" : f
              },
              f
            )) })
          ] }) }),
          tab === "surahs" && /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "space-y-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs text-[var(--ink-muted)] flex items-center justify-between flex-wrap gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                "القارئ النشط للتشغيل والتحميل:",
                " ",
                /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "text-[var(--ink)]", children: audioSnap.currentReciter.name })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
                downloadedSurahIds.size > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => onNavigate({
                      name: "downloaded-surahs",
                      reciter: audioSnap.currentReciter
                    }),
                    className: "font-medium text-[var(--ink-muted)] hover:text-[var(--primary)] hover:underline cursor-pointer tabular-nums",
                    children: [
                      "إدارة التنزيلات (",
                      downloadedSurahIds.size,
                      ")"
                    ]
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => setTab("audio"),
                    className: "font-bold text-[var(--primary)] hover:underline cursor-pointer",
                    children: [
                      "تغيير القارئ (",
                      UNIFIED_RECITERS.length,
                      " قارئاً) ←"
                    ]
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5", children: filteredSurahs.map((surah) => {
              const isCurrentThis = audioSnap.currentSurah === surah.id && !audioSnap.isAyahPlayback;
              const isPlayingThis = isCurrentThis && audioSnap.isPlaying;
              const isLoadingThis = isCurrentThis && audioSnap.isLoading;
              const isDownloaded = downloadedSurahIds.has(surah.id);
              const isDownloadingThis = downloadingSurahId === surah.id;
              return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "div",
                {
                  className: "group rounded-xl border border-[var(--line)] bg-[var(--surface)] hover:border-[var(--primary)]/45 transition-colors flex items-center justify-between gap-2 p-4",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "button",
                      {
                        type: "button",
                        onClick: () => onNavigate({
                          name: "quran-read",
                          initialPage: surah.startPage,
                          isWirdMode: false
                        }),
                        className: "flex-1 flex items-center gap-3.5 text-right min-w-0 cursor-pointer",
                        children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-lg border border-[var(--line)] bg-[var(--canvas)] flex items-center justify-center shrink-0 font-tajawal font-bold text-sm tabular-nums text-[var(--brass)] group-hover:border-[var(--brass)]/60 transition-colors", children: surah.id }),
                          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-amiri font-bold text-xl leading-tight text-[var(--ink)] truncate", children: surah.arabicName }),
                            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs text-[var(--ink-muted)] mt-0.5 tabular-nums truncate", children: [
                              surah.type,
                              " · ",
                              surah.verseCount,
                              " آية · ص ",
                              surah.startPage
                            ] })
                          ] })
                        ]
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1 shrink-0", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "button",
                        {
                          type: "button",
                          onClick: () => {
                            if (isDownloaded) {
                              onNavigate({
                                name: "downloaded-surahs",
                                reciter: audioSnap.currentReciter
                              });
                            } else if (isDownloadingThis) {
                              handleCancelDownload();
                            } else {
                              handleOpenDownloadPicker(surah);
                            }
                          },
                          disabled: downloadingSurahId !== null && !isDownloadingThis && !isDownloaded,
                          title: isDownloaded ? "محملة محلياً — اضغط لإدارة التنزيلات أو الحذف" : isDownloadingThis ? "إلغاء التحميل" : "تحميل السورة للاستماع دون إنترنت",
                          "aria-label": isDownloaded ? `إدارة تحميل سورة ${surah.arabicName}` : isDownloadingThis ? `إلغاء تحميل سورة ${surah.arabicName}` : `تحميل سورة ${surah.arabicName}`,
                          className: `w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 ${isDownloaded ? "text-[var(--primary)] bg-[var(--primary-soft)] hover:opacity-85" : isDownloadingThis ? "text-[var(--brass)] bg-[var(--brass-soft)]" : "text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--primary)]"}`,
                          children: isDownloadingThis ? /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center text-[10px] font-bold tabular-nums", children: [
                            Math.round(downloadProgress * 100),
                            "%"
                          ] }) : isDownloaded ? /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-4 h-4" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { className: "w-4 h-4" })
                        }
                      ),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "button",
                        {
                          type: "button",
                          onClick: () => handleOpenPlayPicker(surah),
                          "aria-label": isPlayingThis ? `إيقاف سورة ${surah.arabicName}` : `استماع إلى سورة ${surah.arabicName}`,
                          className: `w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${isCurrentThis ? "bg-[var(--primary)] text-white dark:text-[#0B1210]" : "text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--primary)]"}`,
                          children: isLoadingThis ? /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "w-4 h-4 animate-spin" }) : isPlayingThis ? /* @__PURE__ */ jsxRuntimeExports.jsx(Pause, { className: "w-4 h-4 fill-current" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Play, { className: "w-4 h-4 fill-current translate-x-[1px]" })
                        }
                      )
                    ] })
                  ]
                },
                surah.id
              );
            }) })
          ] }),
          tab === "juz" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-8", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5", children: juzList.map((j) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: () => onNavigate({
                  name: "quran-read",
                  initialPage: j.startPage,
                  isWirdMode: false,
                  focusAyah: { surah: j.startSurah, ayah: j.startAyah }
                }),
                className: "rounded-xl border border-[var(--line)] bg-[var(--surface)] hover:border-[var(--primary)]/45 p-4 flex items-center justify-between text-right transition-colors cursor-pointer",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3.5", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-lg border border-[var(--line)] bg-[var(--canvas)] flex items-center justify-center font-bold text-sm tabular-nums text-[var(--primary)]", children: j.juz }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "font-bold text-sm", children: [
                        "الجزء ",
                        toArabicDigits(j.juz)
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs text-[var(--ink-muted)] mt-0.5", children: [
                        "سورة ",
                        getSurahNameArabic(j.startSurah),
                        " · آية ",
                        toArabicDigits(j.startAyah)
                      ] })
                    ] })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs tabular-nums text-[var(--ink-muted)]", children: [
                    "ص ",
                    j.startPage
                  ] })
                ]
              },
              j.juz
            )) }),
            sajdas.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "space-y-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "font-tajawal font-bold text-base", children: [
                "مواضع سجدات التلاوة (",
                sajdas.length,
                ")"
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5", children: sajdas.map((sj) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => onNavigate({
                    name: "quran-read",
                    initialPage: sj.page,
                    isWirdMode: false,
                    focusAyah: { surah: sj.surah, ayah: sj.ayah }
                  }),
                  className: "rounded-xl border border-[var(--line)] bg-[var(--surface)] hover:border-[var(--brass)]/60 px-3.5 py-3 text-right transition-colors cursor-pointer",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-sm font-bold flex items-center justify-between", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: sj.surahName }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[var(--brass)]", children: "۩" })
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs text-[var(--ink-muted)] mt-1 tabular-nums", children: [
                      "آية ",
                      toArabicDigits(sj.ayah),
                      " · ص ",
                      sj.page
                    ] })
                  ]
                },
                `${sj.surah}-${sj.ayah}`
              )) })
            ] })
          ] }),
          tab === "saved" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-2 gap-6", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "rounded-2xl border border-[var(--line)] bg-[var(--surface)] overflow-hidden", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-5 py-4 border-b border-[var(--line)] flex items-center gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Bookmark, { className: "w-4 h-4 text-[var(--brass)]" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "font-bold text-sm", children: [
                  "العلامات المرجعية (",
                  bookmarks.length,
                  ")"
                ] })
              ] }),
              bookmarks.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-8 text-center text-sm text-[var(--ink-muted)]", children: "لا توجد علامات محفوظة. اضغط على أيقونة العلامة داخل صفحة القراءة لحفظ موضعك." }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "divide-y divide-[var(--line)]", children: bookmarks.map((bm) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "div",
                {
                  className: "px-5 py-3.5 flex items-center justify-between gap-3",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "button",
                      {
                        type: "button",
                        onClick: () => onNavigate({ name: "quran-read", initialPage: bm.page, isWirdMode: false }),
                        className: "flex-1 text-right cursor-pointer",
                        children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "font-bold text-sm", children: [
                            "سورة ",
                            bm.surahName
                          ] }),
                          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs text-[var(--ink-muted)] tabular-nums", children: [
                            "صفحة ",
                            bm.page,
                            " · الجزء ",
                            toArabicDigits(bm.juz)
                          ] })
                        ]
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "button",
                      {
                        type: "button",
                        onClick: () => handleRemoveBookmark(bm.page),
                        "aria-label": "حذف العلامة",
                        className: "w-8 h-8 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:text-red-500 cursor-pointer",
                        children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "w-4 h-4" })
                      }
                    )
                  ]
                },
                bm.page
              )) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "rounded-2xl border border-[var(--line)] bg-[var(--surface)] overflow-hidden", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-5 py-4 border-b border-[var(--line)] flex items-center gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Highlighter, { className: "w-4 h-4 text-[var(--primary)]" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "font-bold text-sm", children: [
                  "الآيات المميزة والملاحظات (",
                  highlights.length,
                  ")"
                ] })
              ] }),
              highlights.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-8 text-center text-sm text-[var(--ink-muted)]", children: "اضغط على أي آية أثناء القراءة لتظليلها أو إضافة خاطرة وملاحظة." }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "divide-y divide-[var(--line)]", children: highlights.map((hl) => {
                var _a;
                const surah = getSurahNameArabic(hl.surahId);
                const targetPage = hl.page ?? ((_a = SURAHS_DATA.find((s) => s.id === hl.surahId)) == null ? void 0 : _a.startPage) ?? 1;
                const hasNote = Boolean(hl.note && hl.note.trim().length > 0);
                const isNoteOnly = hasNote && hl.color === 0;
                return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "div",
                  {
                    className: "px-5 py-3.5 flex items-start justify-between gap-3",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs(
                        "button",
                        {
                          type: "button",
                          onClick: () => onNavigate({
                            name: "quran-read",
                            initialPage: targetPage,
                            isWirdMode: false,
                            focusAyah: { surah: hl.surahId, ayah: hl.ayahId }
                          }),
                          className: "flex-1 text-right cursor-pointer space-y-1.5",
                          children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 text-xs text-[var(--ink-muted)] flex-wrap", children: [
                              isNoteOnly ? /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[var(--primary-soft)] text-[var(--primary)] font-bold text-[10px]", children: [
                                /* @__PURE__ */ jsxRuntimeExports.jsx(StickyNote, { className: "w-3 h-3" }),
                                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "ملاحظة" })
                              ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx(
                                "span",
                                {
                                  className: "w-2.5 h-2.5 rounded-full shrink-0",
                                  style: { backgroundColor: colorIntToHex(hl.color) }
                                }
                              ),
                              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-bold text-[var(--ink)]", children: [
                                "سورة ",
                                surah,
                                " · آية ",
                                toArabicDigits(hl.ayahId)
                              ] }),
                              hasNote && !isNoteOnly && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-0.5 text-[10px] font-bold text-[var(--primary)]", children: [
                                /* @__PURE__ */ jsxRuntimeExports.jsx(StickyNote, { className: "w-3 h-3" }),
                                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "ملاحظة" })
                              ] })
                            ] }),
                            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-uthmanic text-base line-clamp-2 text-[var(--ink)]", children: hl.selectedText }),
                            hasNote && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs text-[var(--ink)] bg-[var(--primary-soft)]/45 border-r-2 border-[var(--primary)] px-2.5 py-1.5 rounded-lg leading-relaxed", children: hl.note })
                          ]
                        }
                      ),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "button",
                        {
                          type: "button",
                          onClick: () => handleRemoveHighlight(hl.id),
                          "aria-label": isNoteOnly ? "حذف الملاحظة" : "حذف التظليل",
                          className: "w-8 h-8 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:text-red-500 cursor-pointer shrink-0",
                          children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "w-4 h-4" })
                        }
                      )
                    ]
                  },
                  hl.id
                );
              }) })
            ] })
          ] }),
          tab === "audio" && /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "space-y-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-[var(--ink-muted)] leading-relaxed", children: [
                "جميع القراء الـ ",
                UNIFIED_RECITERS.length,
                " يعملون موحدين لتلاوة",
                " ",
                /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "text-[var(--ink)]", children: "السور الكاملة والآيات الفردية" }),
                " معاً. القراء ذوو العلامة ",
                /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "text-[var(--brass)]", children: "★" }),
                " يدعمون تشغيل أي آية مباشرة من ملف السورة المحمّل دون إنترنت بتوقيت دقيق."
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap items-center gap-1.5 text-xs", children: [
                { id: "all", label: `الكل (${toArabicDigits(UNIFIED_RECITERS.length)})` },
                {
                  id: "downloaded",
                  label: downloadedStats.recitersWithDownloads > 0 ? `المحملة (${toArabicDigits(downloadedStats.recitersWithDownloads)})` : "المحملة"
                },
                { id: "timed", label: "توقيت دقيق ★" },
                { id: "مرتل", label: "مرتل" },
                { id: "مجود", label: "مجود" }
              ].map((f) => {
                const isSelected = reciterFilter === f.id;
                const isDlHighlight = f.id === "downloaded" && downloadedStats.recitersWithDownloads > 0;
                return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => setReciterFilter(f.id),
                    className: `px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap tabular-nums inline-flex items-center gap-1 ${isSelected ? "bg-[var(--primary)] text-white dark:text-[#0B1210] font-bold" : isDlHighlight ? "bg-[var(--primary-soft)] text-[var(--primary)] border border-[var(--primary)]/35 font-bold hover:opacity-90" : "text-[var(--ink-muted)] hover:bg-[var(--surface-muted)]"}`,
                    children: [
                      f.id === "downloaded" && /* @__PURE__ */ jsxRuntimeExports.jsx(HardDrive, { className: "w-3.5 h-3.5" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: f.label })
                    ]
                  },
                  f.id
                );
              }) })
            ] }),
            downloadedStats.totalSurahs > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                "data-testid": "reciters-download-summary",
                className: "rounded-xl border border-[var(--primary)]/30 bg-[var(--primary-soft)]/55 px-4 py-2.5 flex items-center justify-between gap-3 flex-wrap",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 text-xs sm:text-sm font-bold text-[var(--primary)] tabular-nums", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(HardDrive, { className: "w-4 h-4 shrink-0" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: formatDownloadedRecitersSummary(
                      downloadedStats.totalSurahs,
                      downloadedStats.recitersWithDownloads
                    ) })
                  ] }),
                  reciterFilter !== "downloaded" && /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => setReciterFilter("downloaded"),
                      className: "text-xs font-bold text-[var(--primary)] hover:underline cursor-pointer whitespace-nowrap",
                      children: "عرض القراء ذوي التنزيلات ←"
                    }
                  )
                ]
              }
            ),
            filteredReciters.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-6 py-12 text-center space-y-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(HardDrive, { className: "w-8 h-8 mx-auto text-[var(--ink-muted)] opacity-50" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-[var(--ink-muted)]", children: "لا توجد سور محمّلة بعد. يمكنك تحميل أي سورة للاستماع دون إنترنت من قائمة السور." }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => setTab("surahs"),
                  className: "h-9 px-4 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] text-xs font-bold cursor-pointer hover:opacity-90",
                  children: "الانتقال إلى السور"
                }
              )
            ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5", children: filteredReciters.map((reciter) => {
              const isActive = audioSnap.currentReciter.id === reciter.id;
              const dlCount = downloadedCounts[reciter.id] ?? 0;
              const hasDownloads = dlCount > 0;
              return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "div",
                {
                  "data-testid": `reciter-card-${reciter.id}`,
                  "data-downloaded-count": dlCount,
                  className: `rounded-xl border p-4 flex flex-col justify-between gap-3.5 transition-colors ${isActive ? "border-[var(--primary)] bg-[var(--primary-soft)]/50" : hasDownloads ? "border-[var(--primary)]/45 bg-[var(--surface)]" : "border-[var(--line)] bg-[var(--surface)]"}`,
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-start justify-between gap-2.5", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 min-w-0", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "div",
                        {
                          className: `w-10 h-10 rounded-full border flex items-center justify-center shrink-0 ${hasDownloads ? "bg-[var(--primary-soft)] border-[var(--primary)]/35 text-[var(--primary)]" : "bg-[var(--canvas)] border-[var(--line)] text-[var(--primary)]"}`,
                          children: /* @__PURE__ */ jsxRuntimeExports.jsx(Headphones, { className: "w-4 h-4" })
                        }
                      ),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "font-bold text-sm leading-snug flex items-center gap-1.5 flex-wrap", children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: reciter.name }),
                          reciter.qdcId && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                            "span",
                            {
                              className: "inline-flex items-center gap-0.5 text-[10px] font-bold text-[var(--brass)] bg-[var(--brass-soft)] px-1.5 py-0.5 rounded shrink-0",
                              title: "يدعم تشغيل الآيات من ملف السورة المحمّل دون إنترنت",
                              children: [
                                /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-3 h-3" }),
                                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "توقيت دقيق" })
                              ]
                            }
                          )
                        ] }),
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs text-[var(--ink-muted)] mt-0.5 flex items-center gap-1.5 flex-wrap", children: [
                          reciter.style && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: reciter.style }),
                          reciter.style && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "·" }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: reciter.qdcId ? "توقيت آيات دون إنترنت" : "سور + مقاطع آيات" })
                        ] })
                      ] })
                    ] }) }),
                    hasDownloads && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "button",
                      {
                        type: "button",
                        onClick: () => onNavigate({ name: "downloaded-surahs", reciter }),
                        className: "w-full rounded-lg border border-[var(--primary)]/35 bg-[var(--primary-soft)]/80 hover:bg-[var(--primary-soft)] px-3 py-2 flex items-center justify-between gap-2 text-xs font-bold text-[var(--primary)] transition-colors cursor-pointer tabular-nums",
                        children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1.5", children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx(HardDrive, { className: "w-3.5 h-3.5 shrink-0" }),
                            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: formatDownloadedSurahsCount(dlCount) })
                          ] }),
                          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1 text-[11px] opacity-90", children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "استماع وإدارة" }),
                            /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowLeft, { className: "w-3.5 h-3.5" })
                          ] })
                        ]
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "button",
                        {
                          type: "button",
                          onClick: () => {
                            audioService.changeReciter(reciter);
                            showToast(`تم اختيار القارئ ${reciter.name}`);
                          },
                          className: `flex-1 h-9 rounded-lg text-xs font-bold cursor-pointer transition-colors ${isActive ? "bg-[var(--primary)] text-white dark:text-[#0B1210]" : "border border-[var(--line)] hover:bg-[var(--surface-muted)]"}`,
                          children: isActive ? "القارئ النشط" : "اختيار للاستماع"
                        }
                      ),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs(
                        "button",
                        {
                          type: "button",
                          onClick: () => onNavigate({ name: "downloaded-surahs", reciter }),
                          className: `h-9 px-3 rounded-lg border text-xs inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${hasDownloads ? "border-[var(--primary)]/45 bg-[var(--primary-soft)]/60 text-[var(--primary)] font-bold hover:bg-[var(--primary-soft)]" : "border-[var(--line)] hover:bg-[var(--surface-muted)] font-medium"}`,
                          children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { className: "w-3.5 h-3.5" }),
                            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "التنزيلات" }),
                            hasDownloads && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[var(--primary)] text-white dark:text-[#0B1210] text-[11px] font-bold tabular-nums leading-none", children: toArabicDigits(dlCount) }),
                            !hasDownloads && /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowLeft, { className: "w-3 h-3" })
                          ]
                        }
                      )
                    ] })
                  ]
                },
                reciter.id
              );
            }) })
          ] }),
          downloadingSurahId !== null && /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "div",
            {
              className: `fixed left-1/2 -translate-x-1/2 z-[56] rounded-full border border-[var(--line)] bg-[var(--surface)]/95 backdrop-blur-md shadow-xl px-4 py-2 text-xs font-bold flex items-center gap-2.5 whitespace-nowrap transition-all ${audioSnap.showPlayer ? "bottom-[214px] sm:bottom-[142px] lg:bottom-[82px]" : "bottom-20 lg:bottom-6"}`,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "w-3.5 h-3.5 animate-spin text-[var(--primary)] shrink-0" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "tabular-nums", children: [
                  "جاري تحميل سورة ",
                  getSurahNameArabic(downloadingSurahId),
                  " (",
                  Math.round(downloadProgress * 100),
                  "%)"
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: handleCancelDownload,
                    className: "px-2 py-0.5 rounded-full border border-[var(--line)] text-[11px] font-bold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer",
                    children: "إلغاء"
                  }
                )
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            ReciterPickerModal,
            {
              open: pickerState !== null,
              mode: (pickerState == null ? void 0 : pickerState.mode) ?? "play",
              surah: (pickerState == null ? void 0 : pickerState.surah) ?? null,
              activeReciterId: audioSnap.currentReciter.id,
              downloadedReciterIds: pickerDownloadedIds,
              onClose: () => setPickerState(null),
              onSelect: (reciter) => {
                const target = pickerState;
                setPickerState(null);
                if (!target) return;
                if (target.mode === "play") {
                  showToast(`تشغيل سورة ${target.surah.arabicName} بصوت ${reciter.name}`);
                  void handlePlaySurah(target.surah, reciter);
                } else {
                  void handleDownloadSurah(target.surah, reciter);
                }
              }
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            WirdPlanModal,
            {
              open: wirdPlanOpen,
              onClose: () => setWirdPlanOpen(false),
              onStartReading: (page) => onNavigate({ name: "quran-read", initialPage: page, isWirdMode: true })
            }
          )
        ] })
      ]
    }
  );
};
export {
  QuranScreen
};
