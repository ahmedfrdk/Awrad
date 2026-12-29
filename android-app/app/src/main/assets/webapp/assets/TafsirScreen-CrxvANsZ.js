import { r as reactExports, bb as quranService, t as toArabicDigits, j as jsxRuntimeExports, L as LoaderCircle } from "./index-BJl7sYVU.js";
import { A as AppBar } from "./AppBar-CXOwm9z9.js";
import { t as tafsirService } from "./tafsirService-BejFMHN-.js";
import "./arrow-right-v0B63ARF.js";
const TafsirScreen = ({
  surahNumber,
  surahName,
  filterPageNumber,
  onBack
}) => {
  const [rows, setRows] = reactExports.useState([]);
  const [isLoading, setIsLoading] = reactExports.useState(true);
  const [error, setError] = reactExports.useState(null);
  reactExports.useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError(null);
    Promise.all([tafsirService.loadTafsir(), quranService.getSurahAyahs(surahNumber)]).then(([, ayahs]) => {
      if (!active) return;
      const filtered = filterPageNumber ? ayahs.filter((a) => a.page === filterPageNumber) : ayahs;
      setRows(
        filtered.map((a) => ({
          ayah: a.numberInSurah,
          ayahText: a.rawText ?? a.text,
          tafsirText: tafsirService.getTafsir(surahNumber, a.numberInSurah)
        }))
      );
      setIsLoading(false);
    }).catch(() => {
      if (!active) return;
      setError("خطأ في تحميل التفسير");
      setIsLoading(false);
    });
    return () => {
      active = false;
    };
  }, [surahNumber, filterPageNumber]);
  const title = filterPageNumber ? `تفسير الصفحة ${toArabicDigits(filterPageNumber)}` : `تفسير سورة ${surahName}`;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-h-screen bg-[var(--canvas)] text-[var(--ink)] pb-24 lg:pb-14", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(AppBar, { title, subtitle: "التفسير الميسر", onBack }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("main", { className: "max-w-3xl mx-auto px-4 sm:px-6 pt-5", children: isLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center justify-center py-24", children: /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "w-7 h-7 animate-spin text-[var(--primary)]" }) }) : error ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-center py-24 text-red-600 font-bold text-sm", children: error }) : rows.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-center py-24 text-[var(--ink-muted)] text-sm", children: "لا توجد بيانات لهذا الجزء" }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-4", children: rows.map((item) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "article",
      {
        className: "rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6 space-y-3",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs font-bold text-[var(--brass)] tabular-nums", children: [
            "الآية ",
            toArabicDigits(item.ayah)
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-uthmanic text-2xl leading-[2.1] text-right", children: item.ayahText }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "pt-3 border-t border-[var(--line)] text-sm sm:text-[15px] leading-[1.95] text-[var(--ink-muted)]", children: item.tafsirText })
        ]
      },
      item.ayah
    )) }) })
  ] });
};
export {
  TafsirScreen
};
