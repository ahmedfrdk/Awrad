import { c as createLucideIcon, u as useToast, r as reactExports, y as audioService, z as downloadService, D as getSurahById, E as getSurahNameArabic, j as jsxRuntimeExports, F as formatDownloadedSurahsCount, L as LoaderCircle, t as toArabicDigits, G as Pause, I as Play, J as getSurahOfflineAyahStatus } from "./index-BJl7sYVU.js";
import { A as AppBar } from "./AppBar-CXOwm9z9.js";
import { M as Modal } from "./Modal-XqpILMf4.js";
import { T as Trash2 } from "./trash-2-8vqJQiT8.js";
import { C as CircleCheck } from "./circle-check-lg--masV.js";
import "./arrow-right-v0B63ARF.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["path", { d: "m2 2 20 20", key: "1ooewy" }],
  ["path", { d: "M5.782 5.782A7 7 0 0 0 9 19h8.5a4.5 4.5 0 0 0 1.307-.193", key: "yfwify" }],
  [
    "path",
    { d: "M21.532 16.5A4.5 4.5 0 0 0 17.5 10h-1.79A7.008 7.008 0 0 0 10 5.07", key: "jlfiyv" }
  ]
];
const CloudOff = createLucideIcon("cloud-off", __iconNode);
const DownloadedSurahsScreen = ({
  reciter,
  onBack
}) => {
  const { showToast } = useToast();
  const [surahIds, setSurahIds] = reactExports.useState([]);
  const [metaMap, setMetaMap] = reactExports.useState({});
  const [isLoading, setIsLoading] = reactExports.useState(true);
  const [audioSnap, setAudioSnap] = reactExports.useState(() => audioService.getSnapshot());
  const [pendingDeleteId, setPendingDeleteId] = reactExports.useState(null);
  const [isDeleting, setIsDeleting] = reactExports.useState(false);
  const loadDownloads = reactExports.useCallback(async () => {
    setIsLoading(true);
    const ids = await downloadService.getDownloadedSurahsForReciter(reciter.id);
    setSurahIds(ids);
    const nextMeta = {};
    await Promise.all(
      ids.map(async (id) => {
        const [hasTimings, cachedCount] = await Promise.all([
          downloadService.hasSurahTimings(reciter.id, id),
          downloadService.getCachedAyahCount(reciter.id, id)
        ]);
        const verseCount = getSurahById(id).verseCount;
        nextMeta[id] = {
          status: getSurahOfflineAyahStatus(hasTimings, cachedCount, verseCount),
          cachedAyahCount: cachedCount,
          verseCount
        };
      })
    );
    setMetaMap(nextMeta);
    setIsLoading(false);
  }, [reciter.id]);
  reactExports.useEffect(() => {
    void loadDownloads();
    const unsubAudio = audioService.subscribe(() => setAudioSnap(audioService.getSnapshot()));
    const unsubDl = downloadService.subscribe(() => void loadDownloads());
    return () => {
      unsubAudio();
      unsubDl();
    };
  }, [loadDownloads]);
  const handleTogglePlay = async (surahId, idx) => {
    const isCurrent = audioSnap.currentSurah === surahId && audioSnap.currentReciter.id === reciter.id && !audioSnap.isAyahPlayback;
    if (isCurrent) {
      if (audioSnap.isPlaying) audioService.pause();
      else void audioService.resume();
      return;
    }
    try {
      await audioService.playDownloadedPlaylist(reciter, surahIds, idx);
    } catch {
      showToast("تعذر تشغيل السورة", true);
    }
  };
  const handleConfirmDelete = async () => {
    if (pendingDeleteId === null || isDeleting) return;
    const targetId = pendingDeleteId;
    setIsDeleting(true);
    try {
      await downloadService.deleteSurah(reciter.id, targetId);
      setPendingDeleteId(null);
      showToast(`تم حذف سورة ${getSurahNameArabic(targetId)} من التنزيلات`);
    } catch {
      showToast("تعذر حذف السورة، حاول مرة أخرى", true);
    } finally {
      setIsDeleting(false);
    }
  };
  const renderStatusText = (meta) => {
    if (!meta || meta.status === "surah-only") {
      return /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "جاهز للاستماع للسورة كاملة دون إنترنت" });
    }
    if (meta.status === "full-timings") {
      return /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-start gap-1 text-[var(--primary)] font-medium", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-3.5 h-3.5 shrink-0 mt-0.5" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "متاح للسورة كاملة وآية بآية (توقيت دقيق)" })
      ] });
    }
    if (meta.status === "full-clips") {
      return /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-start gap-1 text-[var(--primary)] font-medium", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-3.5 h-3.5 shrink-0 mt-0.5" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
          "متاح للسورة كاملة وجميع الآيات (",
          toArabicDigits(meta.verseCount),
          ") دون إنترنت"
        ] })
      ] });
    }
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
      "السورة كاملة · ",
      toArabicDigits(meta.cachedAyahCount),
      " من ",
      toArabicDigits(meta.verseCount),
      " آية محفوظة"
    ] });
  };
  const pendingSurahName = pendingDeleteId !== null ? getSurahNameArabic(pendingDeleteId) : "";
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: `min-h-screen bg-[var(--canvas)] text-[var(--ink)] ${audioSnap.showPlayer ? "pb-56 sm:pb-40 lg:pb-28" : "pb-28 lg:pb-16"}`,
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          AppBar,
          {
            title: reciter.name,
            subtitle: isLoading ? "السور المحملة محلياً" : surahIds.length > 0 ? formatDownloadedSurahsCount(surahIds.length) : "لا توجد تنزيلات بعد",
            onBack
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("main", { className: "max-w-3xl mx-auto px-4 sm:px-6 pt-5", children: isLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex justify-center py-24", children: /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "w-7 h-7 animate-spin text-[var(--primary)]" }) }) : surahIds.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border border-[var(--line)] bg-[var(--surface)] py-16 text-center space-y-3 px-6", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(CloudOff, { className: "w-10 h-10 mx-auto text-[var(--ink-muted)] opacity-50" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-[var(--ink-muted)] leading-relaxed", children: "لا توجد تنزيلات لهذا القارئ بعد. يمكنك تحميل أي سورة مباشرة من قائمة السور أو من داخل صفحة الآية." })
        ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-3", children: surahIds.map((surahId, idx) => {
          const surahName = getSurahNameArabic(surahId);
          const isCurrent = !audioSnap.isAyahPlayback && audioSnap.currentSurah === surahId && audioSnap.currentReciter.id === reciter.id;
          const isThisPlaying = isCurrent && audioSnap.isPlaying;
          const isThisLoading = isCurrent && audioSnap.isLoading;
          return /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "div",
            {
              className: "rounded-2xl border border-[var(--line)] bg-[var(--surface)] hover:border-[var(--primary)]/40 overflow-hidden transition-colors",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-4 py-3.5 flex items-center gap-3", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-9 h-9 rounded-xl bg-[var(--canvas)] border border-[var(--line)] text-[var(--brass)] font-bold text-sm flex items-center justify-center shrink-0 tabular-nums", children: toArabicDigits(surahId) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 min-w-0", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "font-amiri font-bold text-xl leading-tight", children: [
                      "سورة ",
                      surahName
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[11px] text-[var(--ink-muted)] mt-0.5 leading-snug", children: renderStatusText(metaMap[surahId]) })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => void handleTogglePlay(surahId, idx),
                      "data-testid": `dl-play-${surahId}`,
                      "aria-label": isThisPlaying ? `إيقاف سورة ${surahName}` : `تشغيل سورة ${surahName}`,
                      className: "w-10 h-10 rounded-full bg-[var(--primary)] text-white dark:text-[#0B1210] flex items-center justify-center shrink-0 cursor-pointer hover:opacity-90 active:scale-95 transition-all",
                      children: isThisLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "w-4 h-4 animate-spin" }) : isThisPlaying ? /* @__PURE__ */ jsxRuntimeExports.jsx(Pause, { className: "w-4 h-4 fill-current" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Play, { className: "w-4 h-4 fill-current translate-x-[1px]" })
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "px-4 py-2 border-t border-[var(--line)]/60 bg-[var(--canvas)]/35 flex items-center justify-between gap-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => setPendingDeleteId(surahId),
                    "data-testid": `dl-remove-${surahId}`,
                    "aria-label": `إزالة سورة ${surahName} من التنزيلات`,
                    className: "h-8 px-2.5 -mr-1.5 rounded-lg inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--ink-muted)] hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer whitespace-nowrap",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "w-3.5 h-3.5" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "إزالة من التنزيلات" })
                    ]
                  }
                ) })
              ]
            },
            surahId
          );
        }) }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Modal,
          {
            open: pendingDeleteId !== null,
            onClose: () => {
              if (!isDeleting) setPendingDeleteId(null);
            },
            disableBackdropClose: isDeleting,
            maxWidthClass: "max-w-sm",
            children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                className: "p-6 text-center space-y-4",
                role: "alertdialog",
                "aria-modal": "true",
                "aria-labelledby": "confirm-delete-surah-title",
                "data-testid": "dl-confirm-modal",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-12 h-12 mx-auto rounded-2xl bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-center border border-red-500/20", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "w-5 h-5" }) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "h2",
                      {
                        id: "confirm-delete-surah-title",
                        className: "font-tajawal font-bold text-lg text-[var(--ink)]",
                        children: [
                          "حذف سورة ",
                          pendingSurahName,
                          "؟"
                        ]
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed", children: [
                      "هل أنت متأكد من رغبتك في إزالة سورة",
                      " ",
                      /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "text-[var(--ink)] font-bold", children: pendingSurahName }),
                      " بصوت",
                      " ",
                      /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "text-[var(--ink)] font-bold", children: reciter.name }),
                      " من التنزيلات؟ لن تتمكن من الاستماع إليها بدون إنترنت إلا بعد إعادة تحميلها."
                    ] })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-2.5 pt-1", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "button",
                      {
                        type: "button",
                        disabled: isDeleting,
                        onClick: () => setPendingDeleteId(null),
                        "data-testid": "dl-confirm-cancel",
                        className: "h-11 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-sm font-medium text-[var(--ink)] hover:bg-[var(--surface-muted)] disabled:opacity-50 transition-colors cursor-pointer",
                        children: "إلغاء"
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "button",
                      {
                        type: "button",
                        disabled: isDeleting,
                        onClick: () => void handleConfirmDelete(),
                        "data-testid": "dl-confirm-delete",
                        className: "h-11 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold inline-flex items-center justify-center gap-1.5 disabled:opacity-70 transition-colors cursor-pointer",
                        children: isDeleting ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "w-4 h-4 animate-spin" }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "جارٍ الحذف" })
                        ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "نعم، حذف" })
                      }
                    )
                  ] })
                ]
              }
            )
          }
        )
      ]
    }
  );
};
export {
  DownloadedSurahsScreen
};
