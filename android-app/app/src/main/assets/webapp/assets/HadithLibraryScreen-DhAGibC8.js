import { c as createLucideIcon, r as reactExports, u as useToast, O as useBackButton, j as jsxRuntimeExports, X, B as BookOpen, t as toArabicDigits, b as ChevronLeft, L as LoaderCircle, v as Sparkles, S as Share2, C as Check, e as Copy, M as React, Q as Download, T as Library } from "./index-BJl7sYVU.js";
import { A as AppBar } from "./AppBar-CXOwm9z9.js";
import { M as Modal } from "./Modal-XqpILMf4.js";
import { e as buildHadithSnippet, r as rankOnlineHadithResults, i as splitHadithTextForHighlight, d as formatHadithForShare, h as hadithPrefsStorage, a as hadithDownloadManager, c as splitHadithIsnad, f as formatHadithCountLabel, g as getBookMetaById, s as splitByHighlightQuery } from "./hadithService-NGe9d-du.js";
import { S as Search } from "./search-F4-NCEpU.js";
import { W as WifiOff } from "./wifi-off-BQYDr18X.js";
import { H as HadithShareCardModal } from "./HadithShareCardModal-DwZNUNYf.js";
import { H as Heart } from "./heart-CaztYJ8G.js";
import { B as BookmarkCheck } from "./bookmark-check-D-wup24K.js";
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
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["path", { d: "M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20", key: "13o1zl" }],
  ["path", { d: "M2 12h20", key: "9i4pu4" }]
];
const Globe = createLucideIcon("globe", __iconNode);
const API_BASE = "https://hadeethenc.com/api/v1";
const detailCache = /* @__PURE__ */ new Map();
const searchCache = /* @__PURE__ */ new Map();
const categoryListCache = /* @__PURE__ */ new Map();
let rootsCache = null;
async function fetchJson(url, timeoutMs = 12e3, externalSignal) {
  const controller = new AbortController();
  let timedOut = false;
  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      throw new DOMException("Aborted", "AbortError");
    }
    externalSignal.addEventListener("abort", onExternalAbort, { once: true });
  }
  const timer = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (res.status === 204) {
      return null;
    }
    if (!res.ok) {
      throw new Error(`تعذر الاتصال بموسوعة الأحاديث (كود ${res.status})`);
    }
    const text = await res.text();
    if (!text.trim()) {
      return null;
    }
    return JSON.parse(text);
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      if ((externalSignal == null ? void 0 : externalSignal.aborted) && !timedOut) {
        throw err;
      }
      throw new Error("استغرق الاتصال وقتاً طويلاً. تحقق من جودة الإنترنت وحاول مجدداً.");
    }
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      throw new Error("لا يوجد اتصال بالإنترنت حالياً. يمكنك التصفح من «المكتبة المحلية» بدون إنترنت.");
    }
    if (err instanceof Error) throw err;
    throw new Error("حدث خطأ أثناء الاتصال بالخدمة.");
  } finally {
    window.clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener("abort", onExternalAbort);
    }
  }
}
const hadithOnlineService = {
  async getRootCategories() {
    if (rootsCache) return rootsCache;
    const raw = await fetchJson(`${API_BASE}/categories/roots/?language=ar`);
    const list = (Array.isArray(raw) ? raw : []).map((c) => ({
      id: String(c.id),
      title: String(c.title || "").trim(),
      hadeethsCount: String(c.hadeeths_count || "0"),
      parentId: c.parent_id ? String(c.parent_id) : null
    }));
    rootsCache = list;
    return list;
  },
  async searchHadiths(phrase, signal) {
    const q = phrase.trim();
    if (q.length < 3) return [];
    const cacheKey = q.toLowerCase();
    const cached = searchCache.get(cacheKey);
    if (cached) return cached;
    const url = `${API_BASE}/hadeeths/search/?phrase=${encodeURIComponent(q)}&language=ar`;
    const raw = await fetchJson(url, 12e3, signal);
    const list = (Array.isArray(raw) ? raw : []).filter((item) => item && item.id).map((item) => ({
      id: String(item.id),
      title: String(item.title || "").trim(),
      hadithText: String(item.hadith_text || "").trim()
    }));
    searchCache.set(cacheKey, list);
    return list;
  },
  async getHadithsByCategory(categoryId, perPage = 25) {
    const cacheKey = `${categoryId}:${perPage}`;
    const cached = categoryListCache.get(cacheKey);
    if (cached) return cached;
    const url = `${API_BASE}/hadeeths/list/?language=ar&category_id=${encodeURIComponent(categoryId)}&page=1&per_page=${perPage}`;
    const raw = await fetchJson(url);
    const items = Array.isArray(raw == null ? void 0 : raw.data) ? raw.data : [];
    const list = items.map((item) => ({
      id: String(item.id),
      title: String(item.title || "").trim(),
      hadithText: ""
    }));
    categoryListCache.set(cacheKey, list);
    return list;
  },
  async getHadithDetail(id) {
    const cached = detailCache.get(id);
    if (cached) return cached;
    const url = `${API_BASE}/hadeeths/one/?id=${encodeURIComponent(id)}&language=ar`;
    const raw = await fetchJson(url);
    if (!raw) {
      throw new Error("لم يتم العثور على تفاصيل هذا الحديث");
    }
    const detail = {
      id: String(raw.id || id),
      title: String(raw.title || "").trim(),
      hadeeth: String(raw.hadeeth || "").trim(),
      attribution: String(raw.attribution || "").trim(),
      grade: String(raw.grade || "").trim(),
      explanation: String(raw.explanation || "").trim(),
      hints: Array.isArray(raw.hints) ? raw.hints.map((h) => String(h || "").trim()).filter(Boolean) : [],
      wordsMeanings: Array.isArray(raw.words_meanings) ? raw.words_meanings.filter((w) => w && (w.word || w.meaning)).map((w) => ({
        word: String(w.word || "").trim(),
        meaning: String(w.meaning || "").trim()
      })) : [],
      reference: String(raw.reference || "").trim()
    };
    detailCache.set(id, detail);
    return detail;
  }
};
const SUGGESTED_QUERIES = ["النية", "بر الوالدين", "الصدق", "الصدقة", "التوكل", "حسن الخلق"];
function gradeBadgeTone(grade) {
  const g = grade.trim();
  if (g.includes("صحيح") || g.includes("متفق عليه")) {
    return "bg-[#1D6A4E]/10 text-[#1D6A4E] border-[#1D6A4E]/25 dark:bg-[#66B08E]/15 dark:text-[#66B08E] dark:border-[#66B08E]/30";
  }
  if (g.includes("حسن")) {
    return "bg-[#B88D3B]/10 text-[#8B661F] border-[#B88D3B]/25 dark:text-[#E5C178] dark:border-[#E5C178]/30";
  }
  if (g.includes("ضعيف") || g.includes("موضوع")) {
    return "bg-[#B44141]/10 text-[#B44141] border-[#B44141]/25 dark:text-[#E58A8A] dark:border-[#E58A8A]/30";
  }
  return "bg-[var(--surface-muted)] text-[var(--ink-muted)] border-[var(--line)]";
}
const HighlightedText$1 = ({ text, query }) => {
  const segments = splitHadithTextForHighlight(text, query);
  return /* @__PURE__ */ jsxRuntimeExports.jsx(jsxRuntimeExports.Fragment, { children: segments.map(
    (seg, i) => seg.highlighted ? /* @__PURE__ */ jsxRuntimeExports.jsx(
      "mark",
      {
        className: "bg-[#D9B96D]/45 text-[var(--ink)] rounded px-0.5 font-semibold",
        children: seg.text
      },
      i
    ) : /* @__PURE__ */ jsxRuntimeExports.jsx(React.Fragment, { children: seg.text }, i)
  ) });
};
const HadithOnlinePanel = ({ onShareCard }) => {
  const [query, setQuery] = reactExports.useState("");
  const [activeQuery, setActiveQuery] = reactExports.useState("");
  const [categories, setCategories] = reactExports.useState([]);
  const [loadingCategories, setLoadingCategories] = reactExports.useState(true);
  const [selectedCategory, setSelectedCategory] = reactExports.useState(null);
  const [results, setResults] = reactExports.useState([]);
  const [loadingResults, setLoadingResults] = reactExports.useState(false);
  const [error, setError] = reactExports.useState(null);
  const [detail, setDetail] = reactExports.useState(null);
  const [loadingDetail, setLoadingDetail] = reactExports.useState(false);
  const [detailError, setDetailError] = reactExports.useState(null);
  const [copiedId, setCopiedId] = reactExports.useState(null);
  const resultsReqIdRef = reactExports.useRef(0);
  const detailReqIdRef = reactExports.useRef(0);
  const searchAbortRef = reactExports.useRef(null);
  const skipNextDebounceRef = reactExports.useRef(false);
  const { showToast } = useToast();
  reactExports.useEffect(() => {
    let mounted = true;
    const loadCats = async () => {
      setLoadingCategories(true);
      try {
        const list = await hadithOnlineService.getRootCategories();
        if (mounted) {
          setCategories(list);
          setError(null);
        }
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : "تعذر تحميل التصنيفات");
        }
      } finally {
        if (mounted) setLoadingCategories(false);
      }
    };
    void loadCats();
    return () => {
      var _a;
      mounted = false;
      (_a = searchAbortRef.current) == null ? void 0 : _a.abort();
    };
  }, []);
  useBackButton(Boolean(detail || loadingDetail || detailError), () => {
    setDetail(null);
    setDetailError(null);
  });
  useBackButton(Boolean(detail || loadingDetail || detailError), () => {
    setDetail(null);
    setDetailError(null);
  });
  reactExports.useEffect(() => {
    if (!detail && !loadingDetail && !detailError) return;
    const onKey = (e) => {
      if (e.key === "Escape") {
        setDetail(null);
        setDetailError(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [detail, loadingDetail, detailError]);
  const runSearch = async (phrase, options) => {
    var _a, _b;
    const clean = phrase.trim();
    if (!clean) {
      resultsReqIdRef.current += 1;
      (_a = searchAbortRef.current) == null ? void 0 : _a.abort();
      setActiveQuery("");
      setSelectedCategory(null);
      setResults([]);
      setLoadingResults(false);
      setError(null);
      return;
    }
    if (options == null ? void 0 : options.syncInput) {
      skipNextDebounceRef.current = true;
      setQuery(clean);
    }
    if (clean.length < 3) {
      return;
    }
    (_b = searchAbortRef.current) == null ? void 0 : _b.abort();
    const controller = new AbortController();
    searchAbortRef.current = controller;
    const reqId = ++resultsReqIdRef.current;
    setActiveQuery(clean);
    setSelectedCategory(null);
    setLoadingResults(true);
    setError(null);
    try {
      const list = await hadithOnlineService.searchHadiths(clean, controller.signal);
      if (reqId === resultsReqIdRef.current) {
        setResults(rankOnlineHadithResults(list, clean));
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      if (reqId === resultsReqIdRef.current) {
        setResults([]);
        setError(err instanceof Error ? err.message : "تعذر البحث حالياً");
      }
    } finally {
      if (reqId === resultsReqIdRef.current) {
        setLoadingResults(false);
      }
    }
  };
  reactExports.useEffect(() => {
    var _a, _b;
    if (skipNextDebounceRef.current) {
      skipNextDebounceRef.current = false;
      return;
    }
    const clean = query.trim();
    if (!clean) {
      if (activeQuery) {
        resultsReqIdRef.current += 1;
        (_a = searchAbortRef.current) == null ? void 0 : _a.abort();
        setActiveQuery("");
        setResults([]);
        setLoadingResults(false);
        setError(null);
      }
      return;
    }
    if (clean.length < 3) {
      (_b = searchAbortRef.current) == null ? void 0 : _b.abort();
      if (activeQuery) {
        resultsReqIdRef.current += 1;
        setActiveQuery("");
        setResults([]);
        setLoadingResults(false);
        setError(null);
      }
      return;
    }
    if (clean === activeQuery && !selectedCategory) {
      return;
    }
    const timer = window.setTimeout(() => {
      void runSearch(clean, { syncInput: false });
    }, 350);
    return () => {
      window.clearTimeout(timer);
    };
  }, [query]);
  const openCategory = async (cat) => {
    var _a;
    (_a = searchAbortRef.current) == null ? void 0 : _a.abort();
    const reqId = ++resultsReqIdRef.current;
    setSelectedCategory(cat);
    setActiveQuery("");
    setLoadingResults(true);
    setError(null);
    try {
      const list = await hadithOnlineService.getHadithsByCategory(cat.id, 30);
      if (reqId === resultsReqIdRef.current) {
        setResults(list);
      }
    } catch (err) {
      if (reqId === resultsReqIdRef.current) {
        setResults([]);
        setError(err instanceof Error ? err.message : "تعذر تحميل أحاديث هذا الباب");
      }
    } finally {
      if (reqId === resultsReqIdRef.current) {
        setLoadingResults(false);
      }
    }
  };
  const openDetail = async (id) => {
    const reqId = ++detailReqIdRef.current;
    setDetail(null);
    setDetailError(null);
    setLoadingDetail(true);
    try {
      const data = await hadithOnlineService.getHadithDetail(id);
      if (reqId === detailReqIdRef.current) {
        setDetail(data);
      }
    } catch (err) {
      if (reqId === detailReqIdRef.current) {
        setDetailError(err instanceof Error ? err.message : "تعذر تحميل شرح الحديث");
      }
    } finally {
      if (reqId === detailReqIdRef.current) {
        setLoadingDetail(false);
      }
    }
  };
  const closeDetail = () => {
    detailReqIdRef.current += 1;
    setDetail(null);
    setDetailError(null);
    setLoadingDetail(false);
  };
  const handleCopyDetail = async (d) => {
    const sourceParts = [d.attribution || "موسوعة الأحاديث النبوية (HadeethEnc.com)"];
    if (d.grade) sourceParts.push(d.grade);
    const full = [
      formatHadithForShare({
        text: d.hadeeth,
        source: sourceParts.join(" · ")
      }),
      d.explanation ? `
الشرح:
${d.explanation}` : ""
    ].filter(Boolean).join("\n");
    try {
      await navigator.clipboard.writeText(full);
      setCopiedId(d.id);
      showToast("تم نسخ الحديث مع درجته وشرحه");
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      showToast("تعذر النسخ", true);
    }
  };
  const clearView = () => {
    var _a;
    resultsReqIdRef.current += 1;
    (_a = searchAbortRef.current) == null ? void 0 : _a.abort();
    setQuery("");
    setActiveQuery("");
    setSelectedCategory(null);
    setResults([]);
    setLoadingResults(false);
    setError(null);
  };
  const trimmedQuery = query.trim();
  const isQueryTooShort = trimmedQuery.length > 0 && trimmedQuery.length < 3;
  const highlightQuery = !selectedCategory ? trimmedQuery || activeQuery : "";
  const showHomeState = !loadingResults && !activeQuery && !selectedCategory;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "form",
      {
        onSubmit: (e) => {
          e.preventDefault();
          void runSearch(query, { syncInput: true });
        },
        className: "rounded-2xl bg-[var(--surface)] border border-[var(--line)] p-3.5 sm:p-4 space-y-3",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-start justify-between gap-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 text-[var(--primary)]", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Globe, { className: "w-4 h-4 shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-bold", children: "بحث مباشر عبر الإنترنت" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-[var(--ink-muted)] mt-1 leading-relaxed", children: "ابدأ بكتابة نص الحديث أو كلمة مفتاحية لتظهر النتائج تلقائياً مع تظليل الجزء المطابق ودرجة الصحة والشرح." })
          ] }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative flex-1", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "w-4 h-4 text-[var(--ink-muted)] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "input",
                  {
                    type: "search",
                    value: query,
                    onChange: (e) => setQuery(e.target.value),
                    placeholder: "اكتب جزءاً من الحديث... مثال: إنما الأعمال",
                    className: "w-full h-11 pr-9 pl-9 rounded-xl bg-[var(--canvas)] border border-[var(--line)] text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--primary)] [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden"
                  }
                ),
                query && /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: clearView,
                    "aria-label": "مسح البحث",
                    className: "w-7 h-7 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] absolute left-2 top-1/2 -translate-y-1/2 cursor-pointer",
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-3.5 h-3.5" })
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "submit",
                  disabled: trimmedQuery.length < 3 || loadingResults,
                  className: "h-11 px-4 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] text-sm font-bold hover:opacity-90 disabled:opacity-50 cursor-pointer shrink-0",
                  children: "بحث"
                }
              )
            ] }),
            isQueryTooShort && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-[var(--ink-muted)] pr-1", children: "اكتب ٣ أحرف على الأقل للبحث المباشر." })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap items-center gap-1.5", children: SUGGESTED_QUERIES.map((term) => /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: () => void runSearch(term, { syncInput: true }),
              className: "px-2.5 py-1 rounded-lg text-xs border border-[var(--line)] bg-[var(--canvas)] text-[var(--ink-muted)] hover:text-[var(--primary)] hover:border-[var(--primary)]/40 transition-colors cursor-pointer",
              children: term
            },
            term
          )) })
        ]
      }
    ),
    error && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border border-[#B44141]/30 bg-[#B44141]/5 p-4 flex items-start gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(WifiOff, { className: "w-5 h-5 text-[#B44141] shrink-0 mt-0.5" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 min-w-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-medium text-[var(--ink)]", children: error }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-[var(--ink-muted)] mt-1", children: "إذا انقطع الاتصال يمكنك قراءة «الأربعين النووية» والكتب المحمّلة من تبويب «المكتبة المحلية»." })
      ] })
    ] }),
    showHomeState && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between px-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-sm font-bold text-[var(--ink)]", children: "تصفّح حسب الموضوع" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-[var(--ink-muted)]", children: "موسوعة الأحاديث النبوية" })
      ] }),
      loadingCategories ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5", children: [0, 1, 2, 3, 4, 5].map((i) => /* @__PURE__ */ jsxRuntimeExports.jsx(
        "div",
        {
          className: "h-16 rounded-2xl bg-[var(--surface)] border border-[var(--line)] animate-pulse"
        },
        i
      )) }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5", children: categories.map((cat) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: () => void openCategory(cat),
          className: "w-full text-right rounded-2xl bg-[var(--surface)] border border-[var(--line)] hover:border-[var(--primary)]/40 p-4 flex items-center justify-between gap-3 transition-colors cursor-pointer",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(BookOpen, { className: "w-4 h-4" }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-bold text-[var(--ink)] truncate", children: cat.title }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-[var(--ink-muted)] mt-0.5", children: [
                  toArabicDigits(cat.hadeethsCount),
                  " حديث"
                ] })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { className: "w-4 h-4 text-[var(--ink-muted)] shrink-0" })
          ]
        },
        cat.id
      )) })
    ] }),
    (loadingResults || activeQuery || selectedCategory) && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 px-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-sm font-bold text-[var(--ink)] truncate", children: selectedCategory ? selectedCategory.title : `نتائج البحث عن «${activeQuery}»` }),
          !loadingResults && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-[var(--ink-muted)] mt-0.5", children: results.length === 0 ? "لم يُعثر على نتائج مطابقة" : results.length === 1 ? "نتيجة واحدة — اضغط لعرض الدرجة والشرح" : results.length === 2 ? "نتيجتان — اضغط لعرض الدرجة والشرح" : results.length <= 10 ? `${toArabicDigits(results.length)} نتائج — اضغط لعرض الدرجة والشرح` : `${toArabicDigits(results.length)} نتيجة — اضغط لعرض الدرجة والشرح` })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: clearView,
            className: "text-xs font-bold text-[var(--primary)] hover:underline shrink-0 cursor-pointer",
            children: "عودة للتصنيفات"
          }
        )
      ] }),
      loadingResults ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col items-center justify-center py-12 text-[var(--ink-muted)] gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "w-6 h-6 animate-spin text-[var(--primary)]" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs", children: "جاري البحث في موسوعة الأحاديث النبوية..." })
      ] }) : results.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl bg-[var(--surface)] border border-[var(--line)] p-8 text-center", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-medium text-[var(--ink)]", children: "لا توجد نتائج مطابقة لبحثك" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-[var(--ink-muted)] mt-1", children: "جرّب كلمة أقصر أو لفظاً أساسياً من الحديث" })
      ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2.5", children: results.map((item) => {
        const snippet = item.hadithText ? buildHadithSnippet(item.hadithText, highlightQuery, 240) : "";
        return /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => void openDetail(item.id),
            className: "w-full text-right rounded-2xl bg-[var(--surface)] border border-[var(--line)] hover:border-[var(--primary)]/40 p-4 transition-colors cursor-pointer space-y-2",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-bold text-[var(--primary)] leading-relaxed", children: highlightQuery ? /* @__PURE__ */ jsxRuntimeExports.jsx(HighlightedText$1, { text: item.title, query: highlightQuery }) : item.title }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { className: "w-4 h-4 text-[var(--ink-muted)] shrink-0 mt-1" })
              ] }),
              snippet && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-amiri text-[17px] leading-[1.95] text-[var(--ink)]", children: highlightQuery ? /* @__PURE__ */ jsxRuntimeExports.jsx(HighlightedText$1, { text: snippet, query: highlightQuery }) : snippet })
            ]
          },
          item.id
        );
      }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-xl border border-[var(--line)] bg-[var(--surface-muted)]/50 px-3.5 py-2.5 text-center text-[11px] text-[var(--ink-muted)] leading-relaxed", children: [
      "تُعرض درجات الصحة والشروح ومعاني المفردات مباشرةً من",
      " ",
      /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "text-[var(--ink)] font-semibold", children: "موسوعة الأحاديث النبوية (HadeethEnc.com)" }),
      " ",
      "دون أي تعديل على النصوص."
    ] }),
    (loadingDetail || detail || detailError) && /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        className: "fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-[2px] p-0 sm:p-5",
        onClick: closeDetail,
        role: "dialog",
        "aria-modal": "true",
        "aria-label": "درجة الحديث وشرحه",
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: "w-full sm:max-w-2xl max-h-[90vh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[var(--surface)] text-[var(--ink)] border border-[var(--line)] shadow-2xl overflow-hidden",
            onClick: (e) => e.stopPropagation(),
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-4 sm:px-5 py-3.5 border-b border-[var(--line)] flex items-center justify-between gap-3 shrink-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-tajawal font-bold text-sm sm:text-base truncate", children: (detail == null ? void 0 : detail.title) || "تفاصيل الحديث وشرحه" }),
                  (detail == null ? void 0 : detail.attribution) && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-[var(--ink-muted)] truncate mt-0.5", children: detail.attribution })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: closeDetail,
                    "aria-label": "إغلاق",
                    className: "w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer shrink-0",
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4" })
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 overflow-y-auto p-4 sm:p-5 space-y-5", children: [
                loadingDetail && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "py-14 flex flex-col items-center justify-center gap-2 text-[var(--ink-muted)]", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "w-6 h-6 animate-spin text-[var(--primary)]" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs", children: "جاري تحميل درجة الحديث وشرحه..." })
                ] }),
                detailError && !loadingDetail && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "rounded-xl border border-[#B44141]/30 bg-[#B44141]/5 p-4 text-sm text-[var(--ink)]", children: detailError }),
                detail && !loadingDetail && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [
                    detail.grade && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "span",
                      {
                        className: `inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs font-bold ${gradeBadgeTone(detail.grade)}`,
                        children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-3.5 h-3.5" }),
                          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                            "الحكم: ",
                            detail.grade
                          ] })
                        ]
                      }
                    ),
                    detail.attribution && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "inline-flex items-center px-3 py-1 rounded-lg border border-[var(--line)] bg-[var(--canvas)] text-xs text-[var(--ink-muted)]", children: detail.attribution })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "rounded-2xl bg-[var(--canvas)] border border-[var(--line)] p-4 sm:p-5", children: /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-amiri text-[21px] sm:text-[23px] leading-[2] text-[var(--ink)] text-right", children: highlightQuery ? /* @__PURE__ */ jsxRuntimeExports.jsx(HighlightedText$1, { text: detail.hadeeth, query: highlightQuery }) : detail.hadeeth }) }),
                  detail.explanation && /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "space-y-2", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-bold text-[var(--primary)]", children: "الشرح" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[15px] leading-[1.95] text-[var(--ink)] whitespace-pre-line", children: detail.explanation })
                  ] }),
                  detail.wordsMeanings.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "space-y-2", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-bold text-[var(--primary)]", children: "معاني المفردات" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "rounded-2xl border border-[var(--line)] divide-y divide-[var(--line)] overflow-hidden", children: detail.wordsMeanings.map((wm, idx) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3 bg-[var(--canvas)] text-sm leading-relaxed", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-bold text-[var(--ink)]", children: [
                        wm.word,
                        ": "
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[var(--ink-muted)]", children: wm.meaning })
                    ] }, idx)) })
                  ] }),
                  detail.hints.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "space-y-2", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-bold text-[var(--primary)]", children: "من فوائد الحديث" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "space-y-2", children: detail.hints.map((hint, idx) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "li",
                      {
                        className: "flex items-start gap-2.5 text-sm leading-relaxed text-[var(--ink)]",
                        children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-6 h-6 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5", children: toArabicDigits(idx + 1) }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: hint })
                        ]
                      },
                      idx
                    )) })
                  ] }),
                  detail.reference && /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "rounded-xl bg-[var(--surface-muted)]/60 border border-[var(--line)] p-3.5 text-xs text-[var(--ink-muted)] leading-relaxed", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "text-[var(--ink)]", children: "المراجع: " }),
                    detail.reference
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-center text-[var(--ink-muted)]", children: "المصدر: موسوعة الأحاديث النبوية (HadeethEnc.com)" })
                ] })
              ] }),
              detail && !loadingDetail && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-4 sm:px-5 py-3 border-t border-[var(--line)] bg-[var(--surface)] flex items-center gap-2 shrink-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => onShareCard({
                      text: detail.hadeeth,
                      source: detail.attribution || "موسوعة الأحاديث النبوية",
                      grade: detail.grade || null
                    }),
                    className: "flex-1 h-10 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 hover:opacity-90 cursor-pointer",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(Share2, { className: "w-4 h-4" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "بطاقة مشاركة" })
                    ]
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => void handleCopyDetail(detail),
                    className: "h-10 px-4 rounded-xl border border-[var(--line)] bg-[var(--canvas)] text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[var(--surface-muted)] cursor-pointer",
                    children: [
                      copiedId === detail.id ? /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-4 h-4 text-[var(--primary)]" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Copy, { className: "w-4 h-4" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "نسخ" })
                    ]
                  }
                )
              ] })
            ]
          }
        )
      }
    )
  ] });
};
const HighlightedText = ({ text, query }) => {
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
const HadithLibraryScreen = ({
  initialTab = "library",
  onBack,
  onNavigate
}) => {
  const { showToast, showNoInternetToast } = useToast();
  const [activeTab, setActiveTab] = reactExports.useState(initialTab);
  const [books, setBooks] = reactExports.useState([]);
  const [isLoading, setIsLoading] = reactExports.useState(true);
  const [isOpening, setIsOpening] = reactExports.useState(false);
  const [hadithOfDay, setHadithOfDay] = reactExports.useState(null);
  const [lastRead, setLastRead] = reactExports.useState(
    () => hadithPrefsStorage.getLastRead()
  );
  const [showDownloadSheet, setShowDownloadSheet] = reactExports.useState(false);
  const [availableIds, setAvailableIds] = reactExports.useState(/* @__PURE__ */ new Set());
  const [downloadProgress, setDownloadProgress] = reactExports.useState({});
  const [fileSizes, setFileSizes] = reactExports.useState({});
  const [showSearch, setShowSearch] = reactExports.useState(false);
  const [searchQuery, setSearchQuery] = reactExports.useState("");
  const [searchBookFilter, setSearchBookFilter] = reactExports.useState("all");
  const [searchResults, setSearchResults] = reactExports.useState([]);
  const [isSearching, setIsSearching] = reactExports.useState(false);
  const [deleteTarget, setDeleteTarget] = reactExports.useState(null);
  const [shareCard, setShareCard] = reactExports.useState(null);
  const refreshBooks = async () => {
    setIsLoading(true);
    const active = await hadithDownloadManager.getActiveBooks();
    setBooks(active);
    setAvailableIds(new Set(active.map((b) => b.id)));
    setLastRead(hadithPrefsStorage.getLastRead());
    setIsLoading(false);
  };
  reactExports.useEffect(() => {
    void refreshBooks();
    void hadithDownloadManager.getHadithOfDay().then((item) => {
      if (item) setHadithOfDay(item);
    });
  }, []);
  reactExports.useEffect(() => {
    if (!showDownloadSheet) return;
    hadithDownloadManager.books.forEach((book) => {
      if (book.isAsset) return;
      if (!fileSizes[book.id] && book.downloadUrl) {
        void hadithDownloadManager.getFileSize(book.downloadUrl).then((size) => {
          if (size) {
            setFileSizes((prev) => ({ ...prev, [book.id]: size }));
          }
        });
      }
    });
  }, [showDownloadSheet]);
  reactExports.useEffect(() => {
    if (!showSearch || searchQuery.trim().length < 2) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setIsSearching(true);
      const res = await hadithDownloadManager.searchDownloadedBooks(
        searchQuery,
        searchBookFilter
      );
      if (!cancelled) {
        setSearchResults(res);
        setIsSearching(false);
      }
    }, 300);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [searchQuery, searchBookFilter, showSearch]);
  const hadithOfDaySplit = reactExports.useMemo(
    () => hadithOfDay ? splitHadithIsnad(hadithOfDay.hadith.text) : null,
    [hadithOfDay]
  );
  const canResumeLastRead = reactExports.useMemo(
    () => Boolean(lastRead && availableIds.has(lastRead.bookId)),
    [lastRead, availableIds]
  );
  const handleOpenBook = async (meta) => {
    setIsOpening(true);
    try {
      const hadithBook = await hadithDownloadManager.loadParsedBook(meta);
      onNavigate({ name: "hadith-chapters", book: hadithBook, bookId: meta.id });
    } catch (e) {
      showToast(e instanceof Error ? e.message : "خطأ في فتح الكتاب", true);
    } finally {
      setIsOpening(false);
    }
  };
  const handleResumeLastRead = async () => {
    if (!lastRead) return;
    const meta = getBookMetaById(lastRead.bookId);
    if (!meta) return;
    setIsOpening(true);
    try {
      const hadithBook = await hadithDownloadManager.loadParsedBook(meta);
      const chapter = hadithBook.chapters.find((c) => c.id === lastRead.chapterId) || hadithBook.chapters[0];
      if (!chapter) {
        onNavigate({ name: "hadith-chapters", book: hadithBook, bookId: meta.id });
        return;
      }
      onNavigate({
        name: "hadith-list",
        chapter,
        bookTitle: hadithBook.title || meta.title,
        bookId: meta.id,
        focusHadithNumber: lastRead.hadithNumber
      });
    } catch (e) {
      showToast(e instanceof Error ? e.message : "تعذر متابعة القراءة", true);
    } finally {
      setIsOpening(false);
    }
  };
  const handleDownloadBook = async (book) => {
    setDownloadProgress((p) => ({ ...p, [book.id]: 0.01 }));
    try {
      await hadithDownloadManager.downloadBookWithProgress(book, (prog) => {
        setDownloadProgress((p) => ({ ...p, [book.id]: prog }));
      });
      showToast(`تم تحميل ${book.title} بنجاح`);
      await refreshBooks();
    } catch (e) {
      const msg = e instanceof Error ? e.message : "";
      if (msg.includes("Failed to fetch") || msg.includes("NetworkError")) {
        showNoInternetToast();
      } else {
        showToast(msg || "فشل التحميل", true);
      }
    } finally {
      setDownloadProgress((p) => {
        const next = { ...p };
        delete next[book.id];
        return next;
      });
    }
  };
  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleteTarget.isAsset) return;
    await hadithDownloadManager.deleteBook(deleteTarget.id);
    setDeleteTarget(null);
    showToast("تم حذف الكتاب");
    await refreshBooks();
  };
  const handleCopyDaily = async () => {
    if (!hadithOfDay || !hadithOfDaySplit) return;
    const text = formatHadithForShare({
      text: hadithOfDaySplit.matn,
      narrator: hadithOfDaySplit.narrator,
      number: hadithOfDay.hadith.number,
      source: hadithOfDay.bookTitle
    });
    try {
      await navigator.clipboard.writeText(text);
      showToast("تم نسخ حديث اليوم مع مصدره");
    } catch {
      showToast("تعذر النسخ", true);
    }
  };
  const openSearchHit = (hit) => {
    const q = searchQuery.trim();
    setShowSearch(false);
    onNavigate({
      name: "hadith-list",
      chapter: hit.chapter,
      bookTitle: hit.bookTitle,
      bookId: hit.bookId,
      focusHadithNumber: hit.hadith.number,
      highlightQuery: q
    });
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-h-screen bg-[var(--canvas)] text-[var(--ink)] pb-28 lg:pb-16", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "lg:hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsx(AppBar, { title: "الحديث الشريف", onBack }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("main", { className: "max-w-6xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 space-y-5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row sm:items-end justify-between gap-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "hidden lg:block font-amiri font-bold text-4xl leading-[1.6] pb-1", children: "الحديث الشريف" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-[var(--ink-muted)] mt-1", children: activeTab === "library" ? "دواوين السنة النبوية للتحميل والقراءة والبحث بدون إنترنت." : "بحث مباشر في موسوعة الأحاديث النبوية لمعرفة درجة الصحة والشرح والفوائد." })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => onNavigate({ name: "hadith-favorites" }),
              className: "h-10 px-3 sm:px-4 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[var(--surface-muted)] cursor-pointer whitespace-nowrap flex-1 sm:flex-initial",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Heart, { className: "w-4 h-4 text-[var(--brass)] shrink-0" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "المفضلة" })
              ]
            }
          ),
          activeTab === "library" && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: () => setShowSearch(true),
                className: "h-10 px-3 sm:px-4 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[var(--surface-muted)] cursor-pointer whitespace-nowrap flex-1 sm:flex-initial",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "w-4 h-4 shrink-0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "بحث محلي" })
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: () => setShowDownloadSheet(true),
                className: "h-10 px-3 sm:px-4 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 hover:opacity-90 cursor-pointer whitespace-nowrap flex-1 sm:flex-initial",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { className: "w-4 h-4 shrink-0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تحميل كتب" })
                ]
              }
            )
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          role: "tablist",
          "aria-label": "أقسام الحديث الشريف",
          className: "grid grid-cols-2 p-1 rounded-2xl bg-[var(--surface)] border border-[var(--line)] max-w-md",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                role: "tab",
                "aria-selected": activeTab === "library",
                onClick: () => setActiveTab("library"),
                className: `h-10 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${activeTab === "library" ? "bg-[var(--primary)] text-white dark:text-[#0B1210] shadow-xs" : "text-[var(--ink-muted)] hover:text-[var(--ink)]"}`,
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Library, { className: "w-4 h-4" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "المكتبة المحلية" })
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                role: "tab",
                "aria-selected": activeTab === "online",
                onClick: () => setActiveTab("online"),
                className: `h-10 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${activeTab === "online" ? "bg-[var(--primary)] text-white dark:text-[#0B1210] shadow-xs" : "text-[var(--ink-muted)] hover:text-[var(--ink)]"}`,
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Globe, { className: "w-4 h-4" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "البحث والشرح" })
                ]
              }
            )
          ]
        }
      ),
      activeTab === "online" ? /* @__PURE__ */ jsxRuntimeExports.jsx(HadithOnlinePanel, { onShareCard: (payload) => setShareCard(payload) }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-5", children: [
        canResumeLastRead && lastRead && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => void handleResumeLastRead(),
            className: "w-full text-right rounded-2xl border border-[var(--primary)]/30 bg-[var(--primary-soft)]/60 hover:bg-[var(--primary-soft)] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 transition-colors cursor-pointer",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 min-w-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-9 h-9 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(BookmarkCheck, { className: "w-4 h-4" }) }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs font-bold text-[var(--primary)]", children: "أكمل القراءة" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-sm font-medium text-[var(--ink)] truncate mt-0.5", children: [
                    lastRead.chapterTitle && lastRead.chapterTitle !== lastRead.bookTitle ? `${lastRead.bookTitle} · ${lastRead.chapterTitle}` : lastRead.bookTitle,
                    " ",
                    "— حديث رقم ",
                    toArabicDigits(lastRead.hadithNumber)
                  ] })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { className: "w-4 h-4 text-[var(--primary)] shrink-0" })
            ]
          }
        ),
        hadithOfDay && hadithOfDaySplit && /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6 space-y-3.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 text-xs", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-[var(--brass)]", children: "حديث اليوم" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[var(--ink-muted)] truncate", children: [
                "· ",
                hadithOfDay.bookTitle,
                " (رقم ",
                toArabicDigits(hadithOfDay.hadith.number),
                ")"
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => onNavigate({
                  name: "hadith-list",
                  chapter: hadithOfDay.chapter,
                  bookTitle: hadithOfDay.bookTitle,
                  bookId: hadithOfDay.bookId,
                  focusHadithNumber: hadithOfDay.hadith.number
                }),
                className: "text-[var(--primary)] font-bold hover:underline shrink-0 cursor-pointer",
                children: "اقرأ في الكتاب"
              }
            )
          ] }),
          hadithOfDaySplit.narrator && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs font-medium text-[var(--ink-muted)]", children: [
            "عن ",
            hadithOfDaySplit.narrator
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-amiri text-[20px] sm:text-[22px] leading-[1.95] text-[var(--ink)] line-clamp-4", children: hadithOfDaySplit.matn }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-end gap-1 pt-2 border-t border-[var(--line)]", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: () => void handleCopyDaily(),
                "aria-label": "نسخ حديث اليوم",
                className: "h-9 px-3 rounded-lg text-xs font-medium text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)] inline-flex items-center gap-1.5 cursor-pointer",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Copy, { className: "w-3.5 h-3.5" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "نسخ" })
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: () => setShareCard({
                  text: hadithOfDaySplit.matn,
                  narrator: hadithOfDaySplit.narrator,
                  number: hadithOfDay.hadith.number,
                  source: hadithOfDay.bookTitle
                }),
                "aria-label": "مشاركة حديث اليوم كصورة",
                className: "h-9 px-3 rounded-lg text-xs font-medium text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)] inline-flex items-center gap-1.5 cursor-pointer",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Share2, { className: "w-3.5 h-3.5" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "بطاقة مشاركة" })
                ]
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between px-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "text-sm font-bold text-[var(--ink)]", children: [
              "كتبك المتاحة بدون إنترنت (",
              toArabicDigits(books.length),
              " من",
              " ",
              toArabicDigits(hadithDownloadManager.books.length),
              ")"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => setShowDownloadSheet(true),
                className: "text-xs font-bold text-[var(--primary)] hover:underline cursor-pointer",
                children: "استعراض جميع الكتب"
              }
            )
          ] }),
          isLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex justify-center py-20", children: /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "w-7 h-7 animate-spin text-[var(--primary)]" }) }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4", children: books.map((book) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "div",
            {
              className: "relative group rounded-2xl border border-[var(--line)] bg-[var(--surface)] hover:border-[var(--primary)]/50 transition-colors flex flex-col",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => void handleOpenBook(book),
                    className: "w-full h-full text-right p-5 sm:p-6 flex flex-col justify-between gap-5 cursor-pointer rounded-2xl",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-3 w-full", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-11 h-11 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(BookOpen, { className: "w-5 h-5" }) }),
                        book.isAsset && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[var(--primary-soft)] text-[var(--primary)]", children: "مدمج محلياً" })
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-amiri font-bold text-2xl text-[var(--ink)] leading-snug", children: book.title }),
                        book.author && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-[var(--ink-muted)] truncate", children: book.author }),
                        book.approxCount && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs font-medium text-[var(--brass)] pt-0.5 tabular-nums", children: [
                          "نحو ",
                          formatHadithCountLabel(book.approxCount)
                        ] })
                      ] })
                    ]
                  }
                ),
                !book.isAsset && /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => setDeleteTarget(book),
                    "aria-label": `حذف ${book.title}`,
                    className: "absolute top-4 left-4 w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:text-red-500 hover:bg-[var(--surface-muted)] cursor-pointer",
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "w-4 h-4" })
                  }
                )
              ]
            },
            book.id
          )) })
        ] })
      ] })
    ] }),
    isOpening && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "fixed inset-0 z-50 bg-black/40 flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-[var(--surface)] border border-[var(--line)] rounded-2xl px-6 py-5 flex items-center gap-3 shadow-xl", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "w-5 h-5 animate-spin text-[var(--primary)]" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-sm", children: "جاري فتح الكتاب..." })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      Modal,
      {
        open: showDownloadSheet,
        onClose: () => setShowDownloadSheet(false),
        alignBottom: true,
        maxWidthClass: "max-w-lg",
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col max-h-[82vh]", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-5 py-4 border-b border-[var(--line)] flex items-center justify-between", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-bold text-base", children: "تحميل كتب الحديث" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-[var(--ink-muted)] mt-0.5", children: [
                toArabicDigits(hadithDownloadManager.books.length),
                " كتاباً معتمداً للقراءة بدون إنترنت"
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => setShowDownloadSheet(false),
                "aria-label": "إغلاق",
                className: "p-1.5 rounded-full text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer",
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-5 h-5" })
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-y-auto divide-y divide-[var(--line)]", children: hadithDownloadManager.books.map((book) => {
            const isAvailable = availableIds.has(book.id);
            const progress = downloadProgress[book.id];
            const isDownloading = progress !== void 0;
            const sizeLabel = fileSizes[book.id];
            return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-5 py-3.5 flex items-center justify-between gap-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-bold text-sm text-[var(--ink)]", children: book.title }),
                book.author && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[11px] text-[var(--ink-muted)] truncate mt-0.5", children: book.author }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs text-[var(--ink-muted)] mt-0.5 tabular-nums flex items-center gap-1.5 flex-wrap", children: [
                  book.approxCount && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: formatHadithCountLabel(book.approxCount) }),
                  book.isAsset ? /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[var(--primary)] font-medium", children: "· مدمج مع التطبيق" }) : isAvailable ? /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[var(--primary)] font-medium", children: "· محمّل محلياً" }) : sizeLabel ? /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                    "· الحجم: ",
                    sizeLabel
                  ] }) : null
                ] })
              ] }),
              isAvailable ? /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-5 h-5 text-[var(--primary)] shrink-0" }) : isDownloading ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 text-xs font-bold text-[var(--primary)] tabular-nums shrink-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "w-4 h-4 animate-spin" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                  toArabicDigits(Math.round(progress * 100)),
                  "%"
                ] })
              ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => void handleDownloadBook(book),
                  "aria-label": `تحميل ${book.title}`,
                  className: "w-9 h-9 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center hover:opacity-90 cursor-pointer shrink-0",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { className: "w-4 h-4" })
                }
              )
            ] }, book.id);
          }) })
        ] })
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      Modal,
      {
        open: deleteTarget !== null,
        onClose: () => setDeleteTarget(null),
        maxWidthClass: "max-w-sm",
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-6 space-y-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-bold text-lg", children: "حذف الكتاب" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm text-[var(--ink-muted)]", children: [
            "هل أنت متأكد من حذف ",
            deleteTarget == null ? void 0 : deleteTarget.title,
            " من جهازك؟ يمكنك إعادة تحميله لاحقاً."
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-end gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => setDeleteTarget(null),
                className: "h-9 px-4 rounded-lg text-sm text-[var(--ink-muted)] cursor-pointer",
                children: "إلغاء"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => void handleConfirmDelete(),
                className: "h-9 px-4 rounded-lg text-sm font-bold text-red-600 hover:bg-red-500/10 cursor-pointer",
                children: "حذف"
              }
            )
          ] })
        ] })
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      Modal,
      {
        open: showSearch,
        onClose: () => {
          setShowSearch(false);
          setSearchQuery("");
        },
        maxWidthClass: "max-w-lg",
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-5 flex flex-col max-h-[84vh] space-y-3.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 border border-[var(--line)] rounded-xl px-3.5 h-11 bg-[var(--canvas)]", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "w-4 h-4 text-[var(--ink-muted)] shrink-0" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "text",
                value: searchQuery,
                onChange: (e) => setSearchQuery(e.target.value),
                placeholder: "ابحث في الكتب المتاحة محلياً...",
                autoFocus: true,
                className: "flex-1 bg-transparent text-sm focus:outline-none"
              }
            ),
            searchQuery && /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => setSearchQuery(""),
                "aria-label": "مسح البحث",
                className: "cursor-pointer",
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4 text-[var(--ink-muted)]" })
              }
            )
          ] }),
          books.length > 1 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 overflow-x-auto pb-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => setSearchBookFilter("all"),
                className: `px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 cursor-pointer transition-colors ${searchBookFilter === "all" ? "bg-[var(--primary)] text-white dark:text-[#0B1210]" : "bg-[var(--canvas)] border border-[var(--line)] text-[var(--ink-muted)]"}`,
                children: "جميع الكتب"
              }
            ),
            books.map((b) => /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => setSearchBookFilter(b.id),
                className: `px-3 py-1.5 rounded-lg text-xs font-medium shrink-0 cursor-pointer transition-colors ${searchBookFilter === b.id ? "bg-[var(--primary)] text-white dark:text-[#0B1210] font-bold" : "bg-[var(--canvas)] border border-[var(--line)] text-[var(--ink-muted)]"}`,
                children: b.title
              },
              b.id
            ))
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-y-auto space-y-2.5", children: isSearching ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex justify-center py-10", children: /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "w-5 h-5 animate-spin text-[var(--primary)]" }) }) : searchQuery.trim().length < 2 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-center text-xs text-[var(--ink-muted)] py-8", children: "اكتب كلمتين أو حرفين على الأقل للبحث الفوري في كتبك المحلية" }) : searchResults.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-center text-sm text-[var(--ink-muted)] py-8", children: "لا توجد نتائج مطابقة في الكتب المحلية" }) : searchResults.map((res, idx) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => openSearchHit(res),
              className: "w-full text-right rounded-xl border border-[var(--line)] bg-[var(--canvas)] hover:border-[var(--primary)]/40 p-4 transition-colors cursor-pointer space-y-2",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 text-xs", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-[var(--primary)] truncate", children: res.chapterTitle && res.chapterTitle !== res.bookTitle ? `${res.bookTitle} · ${res.chapterTitle}` : res.bookTitle }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "tabular-nums text-[var(--brass)] font-bold shrink-0", children: [
                    "رقم ",
                    toArabicDigits(res.hadith.number)
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-amiri text-lg leading-[1.9] line-clamp-4", children: /* @__PURE__ */ jsxRuntimeExports.jsx(HighlightedText, { text: res.hadith.text, query: searchQuery }) })
              ]
            },
            `${res.bookId}_${res.hadith.id}_${idx}`
          )) })
        ] })
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(HadithShareCardModal, { hadith: shareCard, onClose: () => setShareCard(null) })
  ] });
};
export {
  HadithLibraryScreen
};
