import { u as useToast, r as reactExports, K as normalizeArabic, j as jsxRuntimeExports, X, t as toArabicDigits, N as ChevronDown, e as Copy, S as Share2 } from "./index-BJl7sYVU.js";
import { A as AppBar } from "./AppBar-CXOwm9z9.js";
import { H as HadithShareCardModal } from "./HadithShareCardModal-DwZNUNYf.js";
import { b as favoriteHadithStorage, f as formatHadithCountLabel, c as splitHadithIsnad, d as formatHadithForShare } from "./hadithService-NGe9d-du.js";
import { S as Search } from "./search-F4-NCEpU.js";
import { H as Heart } from "./heart-CaztYJ8G.js";
import { I as Image } from "./image-BmxHcRC2.js";
import { T as Trash2 } from "./trash-2-8vqJQiT8.js";
import "./arrow-right-v0B63ARF.js";
const HadithFavoritesScreen = ({ onBack }) => {
  const { showToast } = useToast();
  const [favorites, setFavorites] = reactExports.useState(
    () => [...favoriteHadithStorage.getFavorites()].reverse()
  );
  const [query, setQuery] = reactExports.useState("");
  const [expandedIsnadKeys, setExpandedIsnadKeys] = reactExports.useState(/* @__PURE__ */ new Set());
  const [shareCard, setShareCard] = reactExports.useState(null);
  const filtered = reactExports.useMemo(() => {
    const q = normalizeArabic(query).replace(/\s+/g, " ");
    if (!q) return favorites;
    return favorites.filter(
      (item) => normalizeArabic(item.text).replace(/\s+/g, " ").includes(q) || normalizeArabic(item.source || "").replace(/\s+/g, " ").includes(q) || normalizeArabic(item.narrator || "").replace(/\s+/g, " ").includes(q)
    );
  }, [favorites, query]);
  const handleDelete = (item) => {
    favoriteHadithStorage.toggleFavorite(item);
    setFavorites([...favoriteHadithStorage.getFavorites()].reverse());
    showToast("تم الحذف من المفضلة");
  };
  const toggleIsnad = (key) => {
    setExpandedIsnadKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };
  const buildShareText = (item) => {
    const parsed = splitHadithIsnad(item.text);
    return formatHadithForShare({
      text: parsed.matn,
      narrator: item.narrator || parsed.narrator,
      number: item.number,
      source: item.source
    });
  };
  const handleCopy = async (item) => {
    try {
      await navigator.clipboard.writeText(buildShareText(item));
      showToast("تم نسخ الحديث مع مصدره");
    } catch {
      showToast("تعذر النسخ", true);
    }
  };
  const handleShare = async (item) => {
    const text = buildShareText(item);
    if (navigator.share) {
      try {
        await navigator.share({ text });
        return;
      } catch {
      }
    }
    await handleCopy(item);
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-h-screen bg-[var(--canvas)] text-[var(--ink)] pb-24 lg:pb-14", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      AppBar,
      {
        title: "الأحاديث المفضلة",
        subtitle: favorites.length > 0 ? formatHadithCountLabel(favorites.length) : void 0,
        onBack
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("main", { className: "max-w-3xl mx-auto px-4 sm:px-6 pt-5 space-y-4", children: [
      favorites.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "w-4 h-4 text-[var(--ink-muted)] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "text",
            value: query,
            onChange: (e) => setQuery(e.target.value),
            placeholder: "ابحث داخل مفضلتك...",
            className: "w-full h-11 pr-10 pl-9 rounded-xl bg-[var(--surface)] border border-[var(--line)] text-sm focus:outline-none focus:border-[var(--primary)]"
          }
        ),
        query && /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => setQuery(""),
            "aria-label": "مسح البحث",
            className: "absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] cursor-pointer",
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4" })
          }
        )
      ] }),
      favorites.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border border-[var(--line)] bg-[var(--surface)] py-16 px-6 text-center space-y-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Heart, { className: "w-10 h-10 mx-auto text-[var(--ink-muted)] opacity-50" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-medium text-[var(--ink)]", children: "لا توجد أحاديث مفضلة بعد" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-[var(--ink-muted)]", children: "اضغط على أيقونة القلب بجانب أي حديث لحفظه هنا والرجوع إليه سريعاً." })
      ] }) : filtered.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "rounded-2xl border border-[var(--line)] bg-[var(--surface)] py-12 text-center text-sm text-[var(--ink-muted)]", children: "لا توجد نتائج مطابقة داخل المفضلة" }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-4", children: filtered.map((item, idx) => {
        const cardKey = `${item.source}_${item.number ?? idx}_${item.text.slice(0, 32)}`;
        const parsed = splitHadithIsnad(item.text);
        const isExpanded = expandedIsnadKeys.has(cardKey);
        const narratorLabel = item.narrator || parsed.narrator;
        return /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "article",
          {
            className: "rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 space-y-3.5",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 text-xs border-b border-[var(--line)] pb-3", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-[var(--primary)] truncate", children: narratorLabel ? `عن ${narratorLabel} · ${item.source}` : item.source }),
                item.number !== void 0 && item.number > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-bold text-[var(--brass)] tabular-nums shrink-0", children: [
                  "رقم ",
                  toArabicDigits(item.number)
                ] })
              ] }),
              parsed.isnad && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => toggleIsnad(cardKey),
                    "aria-expanded": isExpanded,
                    className: "inline-flex items-center gap-1.5 text-xs font-bold text-[var(--ink-muted)] hover:text-[var(--primary)] cursor-pointer",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        ChevronDown,
                        {
                          className: `w-4 h-4 transition-transform duration-200 ${isExpanded ? "rotate-180" : ""}`
                        }
                      ),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: isExpanded ? "إخفاء السند" : "عرض السند" })
                    ]
                  }
                ),
                isExpanded && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[13px] leading-[1.8] text-[var(--ink-muted)] bg-[var(--canvas)] border border-[var(--line)] rounded-xl px-3.5 py-2.5 select-text", children: parsed.isnad })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-amiri text-[21px] leading-[1.95] text-right sm:text-justify select-text", children: parsed.matn }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-end gap-1 pt-2 border-t border-[var(--line)]", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => setShareCard({
                      text: parsed.matn,
                      narrator: narratorLabel,
                      number: item.number,
                      source: item.source
                    }),
                    "aria-label": "بطاقة صورة للمشاركة",
                    className: "w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer",
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(Image, { className: "w-4 h-4" })
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => void handleCopy(item),
                    "aria-label": "نسخ",
                    className: "w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer",
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(Copy, { className: "w-4 h-4" })
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => void handleShare(item),
                    "aria-label": "مشاركة",
                    className: "w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer",
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(Share2, { className: "w-4 h-4" })
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => handleDelete(item),
                    "aria-label": "حذف",
                    className: "w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:text-red-500 hover:bg-[var(--surface-muted)] cursor-pointer",
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "w-4 h-4" })
                  }
                )
              ] })
            ]
          },
          cardKey
        );
      }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(HadithShareCardModal, { hadith: shareCard, onClose: () => setShareCard(null) })
  ] });
};
export {
  HadithFavoritesScreen
};
