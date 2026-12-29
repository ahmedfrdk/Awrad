import { c as createLucideIcon, u as useToast, r as reactExports, i as detectAzkarPeriod, k as getTodayDateKey, l as filterAzkarCategories, m as searchAzkarItems, n as resolveCountsForToday, a as computeCategoryProgress, j as jsxRuntimeExports, t as toArabicDigits, P as Plus, X, L as LoaderCircle, s as stripAzkarBraces, o as buildAzkarSnippet, b as ChevronLeft, f as formatAzkarCountLabel, C as Check, q as Sun, V as Volume2, H as House, B as BookOpen, v as Sparkles, w as HandHeart, h as getNormalizedMatchRanges } from "./index-BJl7sYVU.js";
import { A as AppBar } from "./AppBar-CXOwm9z9.js";
import { M as Modal } from "./Modal-XqpILMf4.js";
import { a as azkarService } from "./azkarService-H9h8frbK.js";
import { S as Search } from "./search-F4-NCEpU.js";
import { P as Pencil } from "./pencil-D5iPWPo3.js";
import { T as Trash2 } from "./trash-2-8vqJQiT8.js";
import { H as Heart } from "./heart-CaztYJ8G.js";
import "./arrow-right-v0B63ARF.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$e = [
  ["path", { d: "M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8", key: "1k78r4" }],
  ["path", { d: "M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4", key: "fb3tl2" }],
  ["path", { d: "M12 4v6", key: "1dcgq2" }],
  ["path", { d: "M2 18h20", key: "ajqnye" }]
];
const BedDouble = createLucideIcon("bed-double", __iconNode$e);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$d = [
  [
    "path",
    {
      d: "M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2",
      key: "5owen"
    }
  ],
  ["circle", { cx: "7", cy: "17", r: "2", key: "u2ysq9" }],
  ["path", { d: "M9 17h6", key: "r8uit2" }],
  ["circle", { cx: "17", cy: "17", r: "2", key: "axvx0g" }]
];
const Car = createLucideIcon("car", __iconNode$d);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$c = [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["path", { d: "M8 12h8", key: "1wcyev" }]
];
const CircleMinus = createLucideIcon("circle-minus", __iconNode$c);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$b = [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["path", { d: "M8 12h8", key: "1wcyev" }],
  ["path", { d: "M12 8v8", key: "napkw2" }]
];
const CirclePlus = createLucideIcon("circle-plus", __iconNode$b);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$a = [
  ["path", { d: "M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242", key: "1pljnt" }],
  ["path", { d: "M16 14v6", key: "1j4efv" }],
  ["path", { d: "M8 14v6", key: "17c4r9" }],
  ["path", { d: "M12 16v6", key: "c8a4gj" }]
];
const CloudRain = createLucideIcon("cloud-rain", __iconNode$a);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$9 = [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["path", { d: "M6 12c0-1.7.7-3.2 1.8-4.2", key: "oqkarx" }],
  ["circle", { cx: "12", cy: "12", r: "2", key: "1c9p78" }],
  ["path", { d: "M18 12c0 1.7-.7 3.2-1.8 4.2", key: "1eah9h" }]
];
const Disc3 = createLucideIcon("disc-3", __iconNode$9);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$8 = [
  [
    "path",
    {
      d: "M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05z",
      key: "1ptgy4"
    }
  ],
  [
    "path",
    {
      d: "M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97",
      key: "1sl1rz"
    }
  ]
];
const Droplets = createLucideIcon("droplets", __iconNode$8);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$7 = [
  ["path", { d: "M10 18v-7", key: "wt116b" }],
  [
    "path",
    {
      d: "M11.12 2.198a2 2 0 0 1 1.76.006l7.866 3.847c.476.233.31.949-.22.949H3.474c-.53 0-.695-.716-.22-.949z",
      key: "1m329m"
    }
  ],
  ["path", { d: "M14 18v-7", key: "vav6t3" }],
  ["path", { d: "M18 18v-7", key: "aexdmj" }],
  ["path", { d: "M3 22h18", key: "8prr45" }],
  ["path", { d: "M6 18v-7", key: "1ivflk" }]
];
const Landmark = createLucideIcon("landmark", __iconNode$7);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$6 = [
  ["path", { d: "M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9", key: "4ay0iu" }],
  ["path", { d: "M20 3v4", key: "1olli1" }],
  ["path", { d: "M22 5h-4", key: "1gvqau" }]
];
const MoonStar = createLucideIcon("moon-star", __iconNode$6);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$5 = [
  [
    "path",
    {
      d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
      key: "oel41y"
    }
  ]
];
const Shield = createLucideIcon("shield", __iconNode$5);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$4 = [
  [
    "path",
    {
      d: "M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z",
      key: "1wgbhj"
    }
  ]
];
const Shirt = createLucideIcon("shirt", __iconNode$4);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$3 = [
  ["path", { d: "M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z", key: "hou9p0" }],
  ["path", { d: "M3 6h18", key: "d0wm0j" }],
  ["path", { d: "M16 10a4 4 0 0 1-8 0", key: "1ltviw" }]
];
const ShoppingBag = createLucideIcon("shopping-bag", __iconNode$3);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$2 = [
  [
    "path",
    {
      d: "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z",
      key: "r04s7s"
    }
  ]
];
const Star = createLucideIcon("star", __iconNode$2);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [
  ["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", key: "1yyitq" }],
  ["path", { d: "M16 3.128a4 4 0 0 1 0 7.744", key: "16gr8j" }],
  ["path", { d: "M22 21v-2a4 4 0 0 0-3-3.87", key: "kshegd" }],
  ["circle", { cx: "9", cy: "7", r: "4", key: "nufk8" }]
];
const Users = createLucideIcon("users", __iconNode$1);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["path", { d: "M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2", key: "cjf0a3" }],
  ["path", { d: "M7 2v20", key: "1473qp" }],
  ["path", { d: "M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7", key: "j28e5" }]
];
const Utensils = createLucideIcon("utensils", __iconNode);
function getCategoryIcon(title) {
  if (title === "مسبحة") return /* @__PURE__ */ jsxRuntimeExports.jsx(Disc3, { className: "w-5 h-5" });
  if (title.includes("الصباح")) return /* @__PURE__ */ jsxRuntimeExports.jsx(Sun, { className: "w-5 h-5" });
  if (title.includes("المساء")) return /* @__PURE__ */ jsxRuntimeExports.jsx(MoonStar, { className: "w-5 h-5" });
  if (title.includes("نوم") || title.includes("الاستيقاظ")) return /* @__PURE__ */ jsxRuntimeExports.jsx(BedDouble, { className: "w-5 h-5" });
  if (title.includes("مسجد")) return /* @__PURE__ */ jsxRuntimeExports.jsx(Landmark, { className: "w-5 h-5" });
  if (title.includes("وضوء") || title.includes("الخلاء")) return /* @__PURE__ */ jsxRuntimeExports.jsx(Droplets, { className: "w-5 h-5" });
  if (title.includes("أذان") || title.includes("الأذان")) return /* @__PURE__ */ jsxRuntimeExports.jsx(Volume2, { className: "w-5 h-5" });
  if (title.includes("الطعام")) return /* @__PURE__ */ jsxRuntimeExports.jsx(Utensils, { className: "w-5 h-5" });
  if (title.includes("اللباس")) return /* @__PURE__ */ jsxRuntimeExports.jsx(Shirt, { className: "w-5 h-5" });
  if (title.includes("المنزل")) return /* @__PURE__ */ jsxRuntimeExports.jsx(House, { className: "w-5 h-5" });
  if (title.includes("سفر") || title.includes("الركوب")) return /* @__PURE__ */ jsxRuntimeExports.jsx(Car, { className: "w-5 h-5" });
  if (title.includes("المطر")) return /* @__PURE__ */ jsxRuntimeExports.jsx(CloudRain, { className: "w-5 h-5" });
  if (title.includes("السوق")) return /* @__PURE__ */ jsxRuntimeExports.jsx(ShoppingBag, { className: "w-5 h-5" });
  if (title.includes("الرقية")) return /* @__PURE__ */ jsxRuntimeExports.jsx(Shield, { className: "w-5 h-5" });
  if (title.includes("قرآنية")) return /* @__PURE__ */ jsxRuntimeExports.jsx(BookOpen, { className: "w-5 h-5" });
  if (title.includes("المجلس")) return /* @__PURE__ */ jsxRuntimeExports.jsx(Users, { className: "w-5 h-5" });
  if (title.includes("النبي")) return /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-5 h-5" });
  if (title.includes("الهم") || title.includes("كرب") || title.includes("حزن") || title.includes("المريض"))
    return /* @__PURE__ */ jsxRuntimeExports.jsx(Heart, { className: "w-5 h-5" });
  if (title.includes("صلاة") || title.includes("الاستخارة"))
    return /* @__PURE__ */ jsxRuntimeExports.jsx(HandHeart, { className: "w-5 h-5" });
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Star, { className: "w-5 h-5" });
}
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
const AzkarScreen = ({
  onBack,
  onNavigate,
  initialCategory,
  onConsumeInitialCategory
}) => {
  const { showToast } = useToast();
  const [categories, setCategories] = reactExports.useState([]);
  const [progressMap, setProgressMap] = reactExports.useState({});
  const [isLoading, setIsLoading] = reactExports.useState(true);
  const [searchQuery, setSearchQuery] = reactExports.useState("");
  const [showAddSheet, setShowAddSheet] = reactExports.useState(false);
  const [editingOriginalTitle, setEditingOriginalTitle] = reactExports.useState(null);
  const [newTitle, setNewTitle] = reactExports.useState("");
  const [newItems, setNewItems] = reactExports.useState([]);
  const [currentText, setCurrentText] = reactExports.useState("");
  const [currentCount, setCurrentCount] = reactExports.useState(1);
  const [deleteTarget, setDeleteTarget] = reactExports.useState(null);
  const handledInitialRef = reactExports.useRef(null);
  const period = detectAzkarPeriod((/* @__PURE__ */ new Date()).getHours());
  const todayKey = getTodayDateKey();
  const loadData = async () => {
    setIsLoading(true);
    const staticData = await azkarService.getAzkarCategories();
    const customData = azkarService.getCustomAzkar();
    setCategories([...staticData, ...customData]);
    setProgressMap(azkarService.getProgressMap());
    setIsLoading(false);
  };
  reactExports.useEffect(() => {
    void loadData();
  }, []);
  reactExports.useEffect(() => {
    if (!initialCategory || isLoading || categories.length === 0) return;
    if (handledInitialRef.current === initialCategory) return;
    const keyword = initialCategory === "sabah" ? "الصباح" : "المساء";
    const match = categories.find(
      (cat) => !cat.isCustom && !cat.isTasbeeh && cat.category.includes(keyword)
    );
    if (match) {
      handledInitialRef.current = initialCategory;
      onConsumeInitialCategory == null ? void 0 : onConsumeInitialCategory();
      onNavigate({
        name: "azkar-detail",
        title: match.category,
        azkarList: match.array
      });
    }
  }, [initialCategory, isLoading, categories, onNavigate, onConsumeInitialCategory]);
  const trimmedQuery = searchQuery.trim();
  const isItemSearchActive = trimmedQuery.length >= 2;
  const filteredCategories = reactExports.useMemo(
    () => filterAzkarCategories(categories, searchQuery),
    [categories, searchQuery]
  );
  const searchHits = reactExports.useMemo(
    () => isItemSearchActive ? searchAzkarItems(categories, trimmedQuery) : [],
    [categories, isItemSearchActive, trimmedQuery]
  );
  const openCreateModal = () => {
    setEditingOriginalTitle(null);
    setNewTitle("");
    setNewItems([]);
    setCurrentText("");
    setCurrentCount(1);
    setShowAddSheet(true);
  };
  const openEditModal = (cat) => {
    setEditingOriginalTitle(cat.category);
    setNewTitle(cat.category);
    setNewItems(cat.array.map((it) => ({ ...it })));
    setCurrentText("");
    setCurrentCount(1);
    setShowAddSheet(true);
  };
  const handleAddItem = () => {
    const trimmed = currentText.trim();
    if (!trimmed) return;
    setNewItems((prev) => [
      ...prev,
      {
        text: trimmed,
        count: currentCount === 0 ? 1 : currentCount,
        hideCounter: currentCount === 0,
        fadl: ""
      }
    ]);
    setCurrentText("");
    setCurrentCount(1);
  };
  const handleSaveCategory = () => {
    const trimmedTitle = newTitle.trim();
    if (!trimmedTitle || newItems.length === 0) return;
    if (editingOriginalTitle) {
      azkarService.updateCustomCategory(editingOriginalTitle, {
        category: trimmedTitle,
        array: newItems
      });
      showToast("تم تحديث المجموعة بنجاح");
    } else {
      azkarService.saveCustomCategory({ category: trimmedTitle, array: newItems });
      showToast("تمت إضافة المجموعة بنجاح");
    }
    setShowAddSheet(false);
    setEditingOriginalTitle(null);
    setNewTitle("");
    setNewItems([]);
    setCurrentText("");
    setCurrentCount(1);
    void loadData();
  };
  const handleDeleteCategory = () => {
    if (!deleteTarget) return;
    azkarService.removeCustomCategory(deleteTarget);
    setDeleteTarget(null);
    showToast("تم الحذف");
    void loadData();
  };
  const completedCategoriesToday = reactExports.useMemo(() => {
    return categories.reduce((acc, cat) => {
      if (cat.isTasbeeh || cat.array.length === 0) return acc;
      const counts = resolveCountsForToday(cat.array, progressMap[cat.category], todayKey);
      const summary = computeCategoryProgress(cat.array, counts);
      return summary.isCompleted ? acc + 1 : acc;
    }, 0);
  }, [categories, progressMap, todayKey]);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-h-screen bg-[var(--canvas)] text-[var(--ink)] pb-28 lg:pb-16", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "lg:hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsx(AppBar, { title: "الأذكار", onBack }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("main", { className: "max-w-6xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 space-y-5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row sm:items-end justify-between gap-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "hidden lg:block font-amiri font-bold text-4xl leading-[1.6] pb-1", children: "الأذكار وحصن المسلم" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm text-[var(--ink-muted)] mt-1", children: [
            "الأنسب الآن: ",
            period.title,
            " · ",
            period.subtitle,
            completedCategoriesToday > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
              " ",
              "· أتممت اليوم ",
              toArabicDigits(completedCategoriesToday)
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: () => onNavigate({ name: "tasbeeh" }),
              className: "h-10 px-4 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-sm font-medium hover:bg-[var(--surface-muted)] cursor-pointer whitespace-nowrap",
              children: "المسبحة الرقمية"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: openCreateModal,
              className: "h-10 px-4 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] text-sm font-bold inline-flex items-center gap-1.5 hover:opacity-90 cursor-pointer whitespace-nowrap",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "w-4 h-4" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "ذكر مخصص" })
              ]
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "w-4 h-4 text-[var(--ink-muted)] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "search",
            value: searchQuery,
            onChange: (e) => setSearchQuery(e.target.value),
            placeholder: "ابحث في المجموعات أو نصوص الأذكار...",
            "aria-label": "ابحث في الأذكار",
            className: "w-full h-11 pr-11 pl-10 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-sm focus:outline-none focus:border-[var(--primary)] transition-colors [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden"
          }
        ),
        searchQuery && /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => setSearchQuery(""),
            "aria-label": "مسح البحث",
            className: "w-8 h-8 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] absolute left-2 top-1/2 -translate-y-1/2 cursor-pointer",
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4" })
          }
        )
      ] }),
      isLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex justify-center py-24", children: /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "w-7 h-7 animate-spin text-[var(--primary)]" }) }) : filteredCategories.length === 0 && searchHits.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-center py-16 space-y-2 rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-6", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-bold text-base", children: "لا توجد نتائج مطابقة" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-[var(--ink-muted)]", children: "جرّب البحث بكلمة أخرى أو امسح عبارة البحث لعرض جميع المجموعات." })
      ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-6", children: [
        isItemSearchActive && searchHits.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { "data-testid": "azkar-search-results", className: "space-y-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center justify-between gap-2", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "font-bold text-sm text-[var(--ink)]", children: [
            "الأذكار المطابقة",
            " ",
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[var(--ink-muted)] font-medium tabular-nums", children: [
              "(",
              toArabicDigits(searchHits.length),
              ")"
            ] })
          ] }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-3", children: searchHits.map((hit, hitIdx) => {
            const cleanText = stripAzkarBraces(hit.item.text || "");
            const snippet = buildAzkarSnippet(cleanText, trimmedQuery);
            return /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: () => onNavigate({
                  name: "azkar-detail",
                  title: hit.categoryTitle,
                  azkarList: hit.azkarList,
                  focusIndex: hit.itemIndex,
                  highlightQuery: trimmedQuery
                }),
                className: "w-full rounded-2xl border border-[var(--line)] bg-[var(--surface)] hover:border-[var(--primary)]/50 p-4 sm:p-5 text-right transition-colors cursor-pointer space-y-3",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-3", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 min-w-0", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-7 h-7 rounded-lg bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center shrink-0 [&>svg]:w-4 [&>svg]:h-4", children: getCategoryIcon(hit.categoryTitle) }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-sm text-[var(--primary)] truncate", children: hit.categoryTitle }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs text-[var(--ink-muted)] tabular-nums shrink-0", children: [
                        "· ذكر ",
                        toArabicDigits(hit.itemIndex + 1),
                        " من",
                        " ",
                        toArabicDigits(hit.azkarList.length),
                        hit.isCustom ? " · مخصصة" : ""
                      ] })
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { className: "w-4 h-4 text-[var(--ink-muted)] shrink-0" })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-amiri text-lg sm:text-xl leading-[2] text-[var(--ink)] line-clamp-4", children: renderHighlightedText(snippet, trimmedQuery) }),
                  hit.matchedIn === "fadl" && hit.item.fadl && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-[var(--ink-muted)] leading-6 border-t border-[var(--line)] pt-2", children: [
                    "الفضل: ",
                    renderHighlightedText(hit.item.fadl, trimmedQuery)
                  ] })
                ]
              },
              `${hit.categoryTitle}_${hit.itemIndex}_${hitIdx}`
            );
          }) })
        ] }),
        filteredCategories.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "space-y-3", children: [
          isItemSearchActive && searchHits.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "font-bold text-sm text-[var(--ink)]", children: [
            "المجموعات المطابقة",
            " ",
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[var(--ink-muted)] font-medium tabular-nums", children: [
              "(",
              toArabicDigits(filteredCategories.length),
              ")"
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5", children: filteredCategories.map((cat, idx) => {
            const isSuggested = period.key === "sabah" && cat.category.includes("الصباح") || period.key === "massa" && cat.category.includes("المساء") || period.key === "sleep" && cat.category.includes("النوم");
            const resolvedCounts = cat.isTasbeeh ? {} : resolveCountsForToday(cat.array, progressMap[cat.category], todayKey);
            const progress = cat.isTasbeeh ? { countableTotal: 0, completedCount: 0, isCompleted: false, hasStarted: false } : computeCategoryProgress(cat.array, resolvedCounts);
            const countLabel = cat.isTasbeeh ? "عداد تسبيح رقمي" : formatAzkarCountLabel(cat.array.length, cat.category);
            let statusText = "";
            if (progress.isCompleted) {
              statusText = "تمت اليوم";
            } else if (progress.hasStarted) {
              statusText = `${toArabicDigits(progress.completedCount)}/${toArabicDigits(progress.countableTotal)} مكتمل`;
            } else if (isSuggested) {
              statusText = "موصى بها الآن";
            }
            return /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                className: `rounded-xl border transition-colors flex items-center justify-between gap-1 ${progress.isCompleted ? "border-[var(--primary)]/45 bg-[var(--primary-soft)]/50" : isSuggested ? "border-[var(--brass)]/50 bg-[var(--brass-soft)]/60" : "border-[var(--line)] bg-[var(--surface)] hover:border-[var(--primary)]/45"}`,
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "button",
                    {
                      type: "button",
                      onClick: () => {
                        if (cat.isTasbeeh || cat.category === "مسبحة") {
                          onNavigate({ name: "tasbeeh" });
                        } else {
                          onNavigate({
                            name: "azkar-detail",
                            title: cat.category,
                            azkarList: cat.array
                          });
                        }
                      },
                      className: "flex-1 min-w-0 p-4 sm:p-5 flex items-center justify-between gap-3 text-right cursor-pointer",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 flex items-center gap-3.5 min-w-0", children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx(
                            "div",
                            {
                              className: `w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${progress.isCompleted ? "bg-[var(--primary)] text-white dark:text-[#0B1210]" : "bg-[var(--primary-soft)] text-[var(--primary)]"}`,
                              children: progress.isCompleted ? /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-5 h-5" }) : getCategoryIcon(cat.category)
                            }
                          ),
                          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-bold text-base truncate", children: cat.category }),
                            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs text-[var(--ink-muted)] mt-0.5 tabular-nums truncate", children: [
                              countLabel,
                              statusText ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                                " ",
                                "·",
                                " ",
                                /* @__PURE__ */ jsxRuntimeExports.jsx(
                                  "span",
                                  {
                                    className: progress.isCompleted ? "text-[var(--primary)] font-bold" : progress.hasStarted ? "text-[var(--primary)] font-medium" : "text-[var(--brass)] font-medium",
                                    children: statusText
                                  }
                                )
                              ] }) : null
                            ] })
                          ] })
                        ] }),
                        !cat.isCustom && /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { className: "w-4 h-4 text-[var(--ink-muted)] shrink-0" })
                      ]
                    }
                  ),
                  cat.isCustom && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-0.5 pl-2 shrink-0", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "button",
                      {
                        type: "button",
                        onClick: () => openEditModal(cat),
                        "aria-label": `تعديل ${cat.category}`,
                        className: "w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--primary)] hover:bg-[var(--surface-muted)] cursor-pointer",
                        children: /* @__PURE__ */ jsxRuntimeExports.jsx(Pencil, { className: "w-4 h-4" })
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "button",
                      {
                        type: "button",
                        onClick: () => setDeleteTarget(cat.category),
                        "aria-label": `حذف ${cat.category}`,
                        className: "w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:text-red-500 hover:bg-red-500/10 cursor-pointer",
                        children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "w-4 h-4" })
                      }
                    )
                  ] })
                ]
              },
              `${cat.category}_${idx}`
            );
          }) })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      Modal,
      {
        open: showAddSheet,
        onClose: () => setShowAddSheet(false),
        alignBottom: true,
        maxWidthClass: "max-w-lg",
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col max-h-[85vh]", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between px-5 py-4 border-b border-[var(--line)]", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-bold text-base", children: editingOriginalTitle ? "تعديل مجموعة الأذكار" : "مجموعة أذكار جديدة" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => setShowAddSheet(false),
                "aria-label": "إغلاق",
                className: "w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer",
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-5 h-5" })
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-5 overflow-y-auto space-y-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "label",
                {
                  htmlFor: "custom-azkar-title",
                  className: "block font-bold text-xs text-[var(--ink-muted)] mb-1.5",
                  children: "عنوان المجموعة"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  id: "custom-azkar-title",
                  type: "text",
                  value: newTitle,
                  onChange: (e) => setNewTitle(e.target.value),
                  placeholder: "مثال: أورادي الخاصة",
                  className: "w-full h-11 px-4 rounded-xl border border-[var(--line)] bg-[var(--canvas)] text-sm focus:outline-none focus:border-[var(--primary)]"
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3.5 bg-[var(--canvas)] rounded-xl border border-[var(--line)] space-y-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "textarea",
                {
                  value: currentText,
                  onChange: (e) => setCurrentText(e.target.value),
                  rows: 2,
                  placeholder: "اكتب نص الذكر هنا...",
                  "aria-label": "نص الذكر الجديد",
                  className: "w-full bg-transparent text-sm focus:outline-none resize-none"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 flex-wrap", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-[var(--ink-muted)]", children: "التكرار:" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => setCurrentCount((c) => Math.max(0, c - 1)),
                    "aria-label": "تقليل التكرار",
                    className: "text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer",
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(CircleMinus, { className: "w-5 h-5" })
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-xs min-w-[60px] text-center tabular-nums", children: currentCount === 0 ? "قراءة فقط" : toArabicDigits(currentCount) }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => setCurrentCount((c) => c + 1),
                    "aria-label": "زيادة التكرار",
                    className: "text-[var(--primary)] cursor-pointer",
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(CirclePlus, { className: "w-5 h-5" })
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: handleAddItem,
                    className: "mr-auto h-9 px-3 rounded-lg border border-[var(--primary)] text-[var(--primary)] text-xs font-bold inline-flex items-center gap-1 cursor-pointer",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-3.5 h-3.5" }),
                      "إضافة"
                    ]
                  }
                )
              ] })
            ] }),
            newItems.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2", children: newItems.map((item, idx) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                className: "flex items-center gap-3 p-2.5 rounded-xl bg-[var(--canvas)] border border-[var(--line)]",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-bold tabular-nums text-[var(--primary)] w-6 text-center", children: toArabicDigits(idx + 1) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 min-w-0", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm truncate", children: item.text }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[11px] text-[var(--ink-muted)]", children: item.hideCounter ? "قراءة فقط" : `العدد: ${toArabicDigits(item.count)}` })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => setNewItems((prev) => prev.filter((_, i) => i !== idx)),
                      "aria-label": `حذف الذكر ${toArabicDigits(idx + 1)}`,
                      className: "p-1.5 text-red-500 cursor-pointer",
                      children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "w-4 h-4" })
                    }
                  )
                ]
              },
              idx
            )) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                disabled: !newTitle.trim() || newItems.length === 0,
                onClick: handleSaveCategory,
                className: "w-full h-11 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] font-bold text-sm disabled:opacity-40 cursor-pointer",
                children: newItems.length === 0 ? "أضف ذكراً واحداً على الأقل" : editingOriginalTitle ? `حفظ التعديلات (${toArabicDigits(newItems.length)})` : `حفظ المجموعة (${toArabicDigits(newItems.length)})`
              }
            )
          ] })
        ] })
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Modal, { open: deleteTarget !== null, onClose: () => setDeleteTarget(null), maxWidthClass: "max-w-sm", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-6 space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-bold text-lg", children: "حذف المجموعة" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm text-[var(--ink-muted)]", children: [
        'هل أنت متأكد من حذف "',
        deleteTarget,
        '"؟'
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
            onClick: handleDeleteCategory,
            className: "h-9 px-4 rounded-lg text-sm font-bold text-red-600 hover:bg-red-500/10 cursor-pointer",
            children: "حذف"
          }
        )
      ] })
    ] }) })
  ] });
};
export {
  AzkarScreen
};
