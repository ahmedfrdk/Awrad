import { c as createLucideIcon, u as useToast, r as reactExports, K as normalizeArabic, j as jsxRuntimeExports, X, t as toArabicDigits, b as ChevronLeft, M as React } from "./index-BJl7sYVU.js";
import { A as AppBar } from "./AppBar-CXOwm9z9.js";
import { M as Modal } from "./Modal-XqpILMf4.js";
import { g as getBookMetaById, h as hadithPrefsStorage, f as formatHadithCountLabel, s as splitByHighlightQuery, a as hadithDownloadManager } from "./hadithService-NGe9d-du.js";
import { S as Search } from "./search-F4-NCEpU.js";
import { T as Trash2 } from "./trash-2-8vqJQiT8.js";
import { B as BookmarkCheck } from "./bookmark-check-D-wup24K.js";
import "./arrow-right-v0B63ARF.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["line", { x1: "4", x2: "20", y1: "9", y2: "9", key: "4lhtct" }],
  ["line", { x1: "4", x2: "20", y1: "15", y2: "15", key: "vyu0kd" }],
  ["line", { x1: "10", x2: "8", y1: "3", y2: "21", key: "1ggp8o" }],
  ["line", { x1: "16", x2: "14", y1: "3", y2: "21", key: "weycgp" }]
];
const Hash = createLucideIcon("hash", __iconNode);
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
const HadithChaptersScreen = ({
  book,
  bookId,
  onBack,
  onNavigate
}) => {
  const { showToast } = useToast();
  const [chapterQuery, setChapterQuery] = reactExports.useState("");
  const [jumpNumber, setJumpNumber] = reactExports.useState("");
  const [showSearch, setShowSearch] = reactExports.useState(false);
  const [query, setQuery] = reactExports.useState("");
  const [showDelete, setShowDelete] = reactExports.useState(false);
  const meta = getBookMetaById(bookId);
  const isBundled = Boolean(meta == null ? void 0 : meta.isAsset);
  const lastRead = reactExports.useMemo(() => hadithPrefsStorage.getLastRead(), []);
  const lastReadChapterId = (lastRead == null ? void 0 : lastRead.bookId) === bookId ? lastRead.chapterId : null;
  const filteredChapters = reactExports.useMemo(() => {
    const q = normalizeArabic(chapterQuery).replace(/\s+/g, " ");
    if (!q) return book.chapters;
    return book.chapters.filter(
      (ch) => normalizeArabic(ch.title).replace(/\s+/g, " ").includes(q)
    );
  }, [book.chapters, chapterQuery]);
  const searchResults = reactExports.useMemo(() => {
    const q = normalizeArabic(query).replace(/\s+/g, " ");
    if (!q || q.length < 2) return [];
    const matches = [];
    for (const ch of book.chapters) {
      for (const h of ch.hadiths) {
        if (normalizeArabic(h.text).replace(/\s+/g, " ").includes(q)) {
          matches.push({ chapter: ch, text: h.text, number: h.number });
          if (matches.length >= 60) return matches;
        }
      }
    }
    return matches;
  }, [book, query]);
  const totalHadiths = reactExports.useMemo(
    () => book.chapters.reduce((sum, ch) => sum + ch.hadiths.length, 0),
    [book.chapters]
  );
  const handleJumpToNumber = (e) => {
    e.preventDefault();
    const cleaned = jumpNumber.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632)).trim();
    const num = parseInt(cleaned, 10);
    if (!Number.isFinite(num) || num <= 0) {
      showToast("أدخل رقم حديث صحيح", true);
      return;
    }
    for (const ch of book.chapters) {
      const found = ch.hadiths.find((h) => h.number === num);
      if (found) {
        setJumpNumber("");
        onNavigate({
          name: "hadith-list",
          chapter: ch,
          bookTitle: book.title,
          bookId,
          focusHadithNumber: found.number
        });
        return;
      }
    }
    showToast(`لم يُعثر على حديث رقم ${toArabicDigits(num)}`, true);
  };
  const handleDelete = async () => {
    if (isBundled) return;
    await hadithDownloadManager.deleteBook(bookId);
    showToast("تم حذف الكتاب");
    setShowDelete(false);
    onBack();
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-h-screen bg-[var(--canvas)] text-[var(--ink)] pb-24 lg:pb-14", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      AppBar,
      {
        title: book.title,
        subtitle: formatHadithCountLabel(totalHadiths),
        onBack,
        actions: /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: () => setShowSearch(true),
              "aria-label": "بحث في الكتاب",
              className: "w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer",
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "w-4 h-4" })
            }
          ),
          !isBundled && /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: () => setShowDelete(true),
              "aria-label": "حذف الكتاب",
              className: "w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:text-red-500 hover:bg-[var(--surface-muted)] cursor-pointer",
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "w-4 h-4" })
            }
          )
        ] })
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("main", { className: "max-w-3xl mx-auto px-4 sm:px-6 pt-5 space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5", children: [
        book.chapters.length > 3 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative flex-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "w-4 h-4 text-[var(--ink-muted)] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              type: "text",
              value: chapterQuery,
              onChange: (e) => setChapterQuery(e.target.value),
              placeholder: "تصفية الأبواب...",
              className: "w-full h-10 pr-9 pl-8 rounded-xl bg-[var(--surface)] border border-[var(--line)] text-sm focus:outline-none focus:border-[var(--primary)]"
            }
          ),
          chapterQuery && /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: () => setChapterQuery(""),
              "aria-label": "مسح التصفية",
              className: "absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] cursor-pointer",
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-3.5 h-3.5" })
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit: handleJumpToNumber, className: "flex items-center gap-1.5 sm:w-52", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative flex-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Hash, { className: "w-3.5 h-3.5 text-[var(--ink-muted)] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "text",
                inputMode: "numeric",
                value: jumpNumber,
                onChange: (e) => setJumpNumber(e.target.value),
                placeholder: "انتقال لرقم...",
                className: "w-full h-10 pr-8 pl-2.5 rounded-xl bg-[var(--surface)] border border-[var(--line)] text-xs focus:outline-none focus:border-[var(--primary)]"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "submit",
              className: "h-10 px-3 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] text-xs font-bold hover:opacity-90 cursor-pointer shrink-0",
              children: "انتقال"
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2.5", children: filteredChapters.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "rounded-2xl border border-[var(--line)] bg-[var(--surface)] py-12 text-center text-sm text-[var(--ink-muted)]", children: "لا توجد أبواب مطابقة للتصفية" }) : filteredChapters.map((chapter, index) => {
        const isLastRead = lastReadChapterId === chapter.id;
        return /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => onNavigate({
              name: "hadith-list",
              chapter,
              bookTitle: book.title,
              bookId
            }),
            className: `w-full rounded-xl border p-4 flex items-center gap-4 text-right transition-colors cursor-pointer ${isLastRead ? "border-[var(--primary)]/50 bg-[var(--primary-soft)]/40" : "border-[var(--line)] bg-[var(--surface)] hover:border-[var(--primary)]/45"}`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-9 h-9 rounded-lg bg-[var(--canvas)] border border-[var(--line)] text-[var(--brass)] font-bold text-sm flex items-center justify-center shrink-0 tabular-nums", children: toArabicDigits(index + 1) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 min-w-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-amiri font-bold text-xl leading-snug truncate", children: chapter.title }),
                  isLastRead && /* @__PURE__ */ jsxRuntimeExports.jsx(BookmarkCheck, { className: "w-4 h-4 text-[var(--primary)] shrink-0" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs text-[var(--ink-muted)] mt-0.5 tabular-nums", children: [
                  formatHadithCountLabel(chapter.hadiths.length),
                  isLastRead && lastRead ? ` · آخر قراءة: رقم ${toArabicDigits(lastRead.hadithNumber)}` : ""
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { className: "w-4 h-4 text-[var(--ink-muted)] shrink-0" })
            ]
          },
          chapter.id
        );
      }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      Modal,
      {
        open: showSearch,
        onClose: () => {
          setShowSearch(false);
          setQuery("");
        },
        maxWidthClass: "max-w-lg",
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-5 flex flex-col max-h-[82vh] space-y-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 border border-[var(--line)] rounded-xl px-3.5 h-11 bg-[var(--canvas)]", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "w-4 h-4 text-[var(--ink-muted)] shrink-0" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "text",
                value: query,
                onChange: (e) => setQuery(e.target.value),
                placeholder: `ابحث في ${book.title}...`,
                autoFocus: true,
                className: "flex-1 bg-transparent text-sm focus:outline-none"
              }
            ),
            query && /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => setQuery(""), className: "cursor-pointer", children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4 text-[var(--ink-muted)]" }) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-y-auto space-y-2.5", children: query.trim().length >= 2 && searchResults.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-center text-sm text-[var(--ink-muted)] py-8", children: "لا توجد نتائج مطابقة" }) : searchResults.map((res, idx) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => {
                const q = query.trim();
                setShowSearch(false);
                onNavigate({
                  name: "hadith-list",
                  chapter: res.chapter,
                  bookTitle: book.title,
                  bookId,
                  focusHadithNumber: res.number,
                  highlightQuery: q
                });
              },
              className: "w-full text-right rounded-xl border border-[var(--line)] bg-[var(--canvas)] hover:border-[var(--primary)]/40 p-4 transition-colors cursor-pointer space-y-2",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 text-xs", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-[var(--primary)] truncate", children: res.chapter.title }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-bold text-[var(--brass)] tabular-nums shrink-0", children: [
                    "رقم ",
                    toArabicDigits(res.number)
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-amiri text-lg leading-[1.9] line-clamp-4", children: /* @__PURE__ */ jsxRuntimeExports.jsx(HighlightedText, { text: res.text, query }) })
              ]
            },
            `${res.chapter.id}_${res.number}_${idx}`
          )) })
        ] })
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Modal, { open: showDelete, onClose: () => setShowDelete(false), maxWidthClass: "max-w-sm", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-6 space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-bold text-lg", children: "حذف الكتاب" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm text-[var(--ink-muted)]", children: [
        "هل أنت متأكد من حذف ",
        book.title,
        "؟"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-end gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => setShowDelete(false),
            className: "h-9 px-4 rounded-lg text-sm text-[var(--ink-muted)] cursor-pointer",
            children: "إلغاء"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => void handleDelete(),
            className: "h-9 px-4 rounded-lg text-sm font-bold text-red-600 hover:bg-red-500/10 cursor-pointer",
            children: "حذف"
          }
        )
      ] })
    ] }) })
  ] });
};
export {
  HadithChaptersScreen
};
