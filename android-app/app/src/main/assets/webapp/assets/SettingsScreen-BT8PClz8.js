import { c as createLucideIcon, ay as wirdService, bz as getLocalDateIso, bA as saveAndroidBackupFile, a9 as useSettings, u as useToast, r as reactExports, ab as getAndroidAlarmHealth, ag as isAndroidNative, j as jsxRuntimeExports, v as Sun, a5 as Moon, bn as QURAN_PAPER_THEMES, C as Check, V as Volume2, t as toArabicDigits, bB as formatWirdPlanSummary, a7 as SlidersHorizontal, a4 as Bell, bC as Clock, bv as HardDrive, U as Download, bD as PWAInstallButton, W as Library, S as Share2, ap as Compass, B as BookOpen, x as HandHeart, e as Copy, bx as WirdPlanModal, D as downloadService, b as ChevronLeft, be as getReciterById, z as audioService } from "./index-B2Vfc3ls.js";
import { A as AppBar } from "./AppBar-CLwPiaYf.js";
import { M as Modal } from "./Modal-CIGuCI9K.js";
import { B as BellOff, A as AndroidAlarmHealthModal } from "./AndroidAlarmHealthModal-yhjOX3MH.js";
import { P as Palette } from "./palette-1hBpoxPG.js";
import { S as ShieldCheck } from "./triangle-alert-CKSlsXwI.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$5 = [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["path", { d: "M12 16v-4", key: "1dtifu" }],
  ["path", { d: "M12 8h.01", key: "e9boi3" }]
];
const Info = createLucideIcon("info", __iconNode$5);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$4 = [
  ["path", { d: "m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7", key: "132q7q" }],
  ["rect", { x: "2", y: "4", width: "20", height: "16", rx: "2", key: "izxlao" }]
];
const Mail = createLucideIcon("mail", __iconNode$4);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$3 = [
  ["rect", { width: "20", height: "14", x: "2", y: "3", rx: "2", key: "48i651" }],
  ["line", { x1: "8", x2: "16", y1: "21", y2: "21", key: "1svkeh" }],
  ["line", { x1: "12", x2: "12", y1: "17", y2: "21", key: "vw1qmm" }]
];
const Monitor = createLucideIcon("monitor", __iconNode$3);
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
      d: "M16 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z",
      key: "rib7q0"
    }
  ],
  [
    "path",
    {
      d: "M5 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z",
      key: "1ymkrd"
    }
  ]
];
const Quote = createLucideIcon("quote", __iconNode$2);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [
  ["path", { d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8", key: "v9h5vc" }],
  ["path", { d: "M21 3v5h-5", key: "1q7to0" }],
  ["path", { d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16", key: "3uifl3" }],
  ["path", { d: "M8 16H3v5", key: "1cv678" }]
];
const RefreshCw = createLucideIcon("refresh-cw", __iconNode$1);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["path", { d: "M12 3v12", key: "1x0j5s" }],
  ["path", { d: "m17 8-5-5-5 5", key: "7q97r8" }],
  ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }]
];
const Upload = createLucideIcon("upload", __iconNode);
const BACKUP_FORMAT = "awrad-backup-v1";
const BACKUP_ALLOWED_KEYS = [
  "awrad_theme_mode",
  "notifications_enabled",
  "awrad_quran_bookmarks",
  "wird_highlights_v1",
  "awrad_wird_config_v2",
  "awrad_wird_page_v2",
  "awrad_wird_range_complete_v3",
  "awrad_wird_anchor_date_v2",
  "awrad_wird_anchor_page_v2",
  "awrad_wird_history_v2",
  "awrad_wird_completed_khatms_v2",
  "awrad_wird_daily_goal",
  "wird_last_page",
  "awrad_quran_paper_mode",
  "awrad_quran_font_id",
  "awrad_quran_font_size",
  "awrad_quran_tajweed_enabled",
  "awrad_quran_two_page_spread",
  "awrad_quran_keep_awake",
  "awrad_quran_auto_follow_audio",
  "awrad_audio_playback_rate",
  "last_reciter_id",
  "user_custom_azkar",
  "awrad_azkar_progress_v1",
  "awrad_tasbeeh_state_v1",
  "tasbeeh_vib",
  "awrad_azkar_font_size",
  "awrad_azkar_auto_scroll",
  "favorite_hadiths",
  "awrad_hadith_last_read_v1",
  "awrad_hadith_font_size",
  "awrad_hadith_show_isnad",
  "awrad_prayer_settings_v1",
  "awrad_hijri_offset",
  "awrad_prayer_location",
  "awrad_selected_adhan_sound",
  "awrad_selected_alarm_sound",
  "awrad_alerts"
];
const ALLOWED_KEY_SET = new Set(BACKUP_ALLOWED_KEYS);
const MAX_BACKUP_BYTES = 2 * 1024 * 1024;
function computeBackupStats(data) {
  const safeArrayLen = (raw) => {
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };
  const bookmarks = safeArrayLen(data.awrad_quran_bookmarks);
  const customAzkar = safeArrayLen(data.user_custom_azkar);
  const favoriteHadiths = safeArrayLen(data.favorite_hadiths);
  const annotations = safeArrayLen(data.wird_highlights_v1);
  let notesCount = 0;
  let highlightsCount = 0;
  for (const item of annotations) {
    if (item && typeof item === "object") {
      if (typeof item.note === "string" && item.note.trim().length > 0) notesCount += 1;
      if (typeof item.color === "number" && item.color > 0) highlightsCount += 1;
    }
  }
  let historyDaysCount = 0;
  if (data.awrad_wird_history_v2) {
    try {
      const parsed = JSON.parse(data.awrad_wird_history_v2);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        historyDaysCount = Object.keys(parsed).length;
      }
    } catch {
      historyDaysCount = 0;
    }
  }
  const parsedPage = parseInt(data.awrad_wird_page_v2 || data.wird_last_page || "1", 10);
  const wirdPage = Number.isFinite(parsedPage) && parsedPage >= 1 && parsedPage <= 604 ? parsedPage : 1;
  const parsedKhatms = parseInt(data.awrad_wird_completed_khatms_v2 || "0", 10);
  const completedKhatms = Number.isFinite(parsedKhatms) && parsedKhatms >= 0 ? parsedKhatms : 0;
  return {
    bookmarksCount: bookmarks.length,
    notesCount,
    highlightsCount,
    historyDaysCount,
    wirdPage,
    completedKhatms,
    customAzkarCount: customAzkar.length,
    favoriteHadithsCount: favoriteHadiths.length
  };
}
function buildBackupPayload(source, exportedAt = (/* @__PURE__ */ new Date()).toISOString()) {
  const data = {};
  for (const key of BACKUP_ALLOWED_KEYS) {
    const val = source[key];
    if (typeof val === "string") {
      data[key] = val;
    }
  }
  return {
    format: BACKUP_FORMAT,
    exportedAt,
    data
  };
}
function parseAndValidateBackup(rawJson) {
  if (typeof rawJson !== "string" || rawJson.trim().length === 0) {
    return { ok: false, error: "الملف فارغ أو غير صالح." };
  }
  if (rawJson.length > MAX_BACKUP_BYTES) {
    return { ok: false, error: "حجم الملف أكبر من المسموح به للنسخة الاحتياطية." };
  }
  let parsed;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: "تعذر قراءة الملف. تأكد أنه ملف نسخة احتياطية بصيغة JSON." };
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { ok: false, error: "بنية ملف النسخة الاحتياطية غير صحيحة." };
  }
  const obj = parsed;
  if (obj.format !== BACKUP_FORMAT) {
    return { ok: false, error: "هذا الملف ليس نسخة احتياطية متوافقة من تطبيق أوراد." };
  }
  if (!obj.data || typeof obj.data !== "object" || Array.isArray(obj.data)) {
    return { ok: false, error: "بيانات النسخة الاحتياطية مفقودة أو غير صالحة." };
  }
  const cleanData = {};
  for (const [key, val] of Object.entries(obj.data)) {
    if (!ALLOWED_KEY_SET.has(key)) continue;
    if (typeof val !== "string") continue;
    cleanData[key] = val;
  }
  if (Object.keys(cleanData).length === 0) {
    return { ok: false, error: "لا توجد بيانات قابلة للاستعادة داخل هذا الملف." };
  }
  const exportedAt = typeof obj.exportedAt === "string" && obj.exportedAt.length <= 64 ? obj.exportedAt : (/* @__PURE__ */ new Date()).toISOString();
  return {
    ok: true,
    payload: {
      format: BACKUP_FORMAT,
      exportedAt,
      data: cleanData
    },
    stats: computeBackupStats(cleanData)
  };
}
function readAllowedSnapshot() {
  const snapshot = {};
  for (const key of BACKUP_ALLOWED_KEYS) {
    snapshot[key] = localStorage.getItem(key);
  }
  return snapshot;
}
const backupService = {
  getCurrentStats() {
    const map = {};
    for (const key of BACKUP_ALLOWED_KEYS) {
      const val = localStorage.getItem(key);
      if (typeof val === "string") map[key] = val;
    }
    return computeBackupStats(map);
  },
  createPayload() {
    return buildBackupPayload(readAllowedSnapshot(), (/* @__PURE__ */ new Date()).toISOString());
  },
  exportToFile() {
    const payload = this.createPayload();
    const json = JSON.stringify(payload, null, 2);
    const filename = `awrad-backup-${getLocalDateIso()}.json`;
    if (saveAndroidBackupFile(filename, json)) {
      return { filename, viaNativePicker: true };
    }
    const blob = new Blob([json], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1e3);
    return { filename, viaNativePicker: false };
  },
  parseFileText(rawText) {
    return parseAndValidateBackup(rawText);
  },
  applyBackup(payload) {
    for (const [key, val] of Object.entries(payload.data)) {
      localStorage.setItem(key, val);
    }
    wirdService.saveConfig({});
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("awrad:settings-reload"));
      window.dispatchEvent(new CustomEvent("awrad:prayer-sync-needed"));
    }
  }
};
const PAPER_MODES = ["parchment", "crisp", "sepia", "night"];
const CONTACT_EMAIL = "xrsahm464@gmail.com";
const SettingsScreen = ({ onBack, onNavigate }) => {
  const {
    themeMode,
    setThemeMode,
    notificationsEnabled,
    toggleNotifications,
    quranPaperMode,
    setQuranPaperMode,
    tajweedEnabled,
    setTajweedEnabled,
    keepScreenAwake,
    setKeepScreenAwake,
    autoFollowAudio,
    setAutoFollowAudio,
    wirdDailyGoal,
    setWirdDailyGoal,
    resetQuranSettings
  } = useSettings();
  const { showToast } = useToast();
  const [showAbout, setShowAbout] = reactExports.useState(false);
  const [showSources, setShowSources] = reactExports.useState(false);
  const [showPrivacy, setShowPrivacy] = reactExports.useState(false);
  const [showContact, setShowContact] = reactExports.useState(false);
  const [showWirdPlan, setShowWirdPlan] = reactExports.useState(false);
  const [showResetWirdConfirm, setShowResetWirdConfirm] = reactExports.useState(false);
  const [showAlarmHealth, setShowAlarmHealth] = reactExports.useState(false);
  const [alarmHealth, setAlarmHealth] = reactExports.useState(
    () => getAndroidAlarmHealth()
  );
  const [storageSummary, setStorageSummary] = reactExports.useState({ totalSurahs: 0, firstReciterId: null, estimatedUsageMb: null });
  const [wirdTick, setWirdTick] = reactExports.useState(0);
  const [message, setMessage] = reactExports.useState("");
  const [pendingRestore, setPendingRestore] = reactExports.useState(null);
  const fileInputRef = reactExports.useRef(null);
  const runningInAndroid = isAndroidNative();
  const appVersion = runningInAndroid ? "3.0.0-alpha1" : "2.1.1";
  reactExports.useEffect(() => {
    return wirdService.subscribe(() => setWirdTick((t) => t + 1));
  }, []);
  reactExports.useEffect(() => {
    let active = true;
    const refreshStorage = () => {
      downloadService.getOfflineStorageSummary().then((summary) => {
        if (active) setStorageSummary(summary);
      });
    };
    refreshStorage();
    return () => {
      active = false;
    };
  }, []);
  reactExports.useEffect(() => {
    if (!runningInAndroid) return;
    const refreshHealth = () => setAlarmHealth(getAndroidAlarmHealth());
    window.addEventListener("awrad:permissions-changed", refreshHealth);
    window.addEventListener("focus", refreshHealth);
    return () => {
      window.removeEventListener("awrad:permissions-changed", refreshHealth);
      window.removeEventListener("focus", refreshHealth);
    };
  }, [runningInAndroid]);
  reactExports.useEffect(() => {
    const onBackupResult = (ev) => {
      const detail = ev.detail;
      if (!detail || detail.cancelled) return;
      if (detail.saved) {
        showToast("تم حفظ النسخة الاحتياطية على جهازك");
      } else {
        showToast("تعذر حفظ النسخة الاحتياطية", true);
      }
    };
    window.addEventListener("awrad:backup-save-result", onBackupResult);
    return () => window.removeEventListener("awrad:backup-save-result", onBackupResult);
  }, [showToast]);
  const wirdConfig = reactExports.useMemo(
    () => wirdService.getConfig(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [wirdTick, wirdDailyGoal]
  );
  const wirdRange = reactExports.useMemo(
    () => wirdService.getTodayRange(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [wirdTick, wirdDailyGoal]
  );
  const backupStats = reactExports.useMemo(
    () => backupService.getCurrentStats(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [wirdTick]
  );
  const handleExportBackup = () => {
    try {
      const result = backupService.exportToFile();
      if (result.viaNativePicker) {
        showToast("اختر مكان حفظ ملف النسخة الاحتياطية");
      } else {
        showToast(`تم حفظ النسخة الاحتياطية (${result.filename})`);
      }
    } catch {
      showToast("تعذر تصدير النسخة الاحتياطية", true);
    }
  };
  const handleImportFileChange = (e) => {
    var _a;
    const file = (_a = e.target.files) == null ? void 0 : _a[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast("حجم الملف أكبر من الحد المسموح (٢ ميجابايت)", true);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === "string" ? reader.result : "";
      const result = backupService.parseFileText(text);
      if (!result.ok) {
        showToast(result.error, true);
        return;
      }
      setPendingRestore({ payload: result.payload, stats: result.stats });
    };
    reader.onerror = () => {
      showToast("تعذر قراءة الملف المختار", true);
    };
    reader.readAsText(file, "utf-8");
  };
  const handleConfirmRestore = () => {
    if (!pendingRestore) return;
    try {
      backupService.applyBackup(pendingRestore.payload);
      setPendingRestore(null);
      setWirdTick((t) => t + 1);
      showToast("تمت استعادة النسخة الاحتياطية بنجاح");
    } catch {
      showToast("تعذر تطبيق النسخة الاحتياطية", true);
    }
  };
  const handleShare = async () => {
    const text = "تطبيق أوراد — رفيقك اليومي للقرآن الكريم، الحديث الشريف، الأذكار، ومواقيت الصلاة.";
    if (navigator.share) {
      try {
        await navigator.share({ title: "أوراد", text });
        return;
      } catch {
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      showToast("تم نسخ رسالة المشاركة");
    } catch {
      showToast("تعذر مشاركة التطبيق", true);
    }
  };
  const handleSendContact = () => {
    const trimmed = message.trim();
    if (!trimmed) return;
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
      "رسالة تواصل من تطبيق أوراد"
    )}&body=${encodeURIComponent(trimmed)}`;
    setMessage("");
    setShowContact(false);
  };
  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      showToast("تم نسخ البريد الإلكتروني");
    } catch {
      showToast("تعذر نسخ البريد الإلكتروني", true);
    }
  };
  const handleOpenDownloads = () => {
    const targetReciter = storageSummary.firstReciterId ? getReciterById(storageSummary.firstReciterId) : audioService.currentReciter;
    onNavigate == null ? void 0 : onNavigate({ name: "downloaded-surahs", reciter: targetReciter });
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-h-screen bg-[var(--canvas)] text-[var(--ink)] pb-24 lg:pb-14", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "lg:hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsx(AppBar, { title: "الإعدادات", onBack }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("main", { className: "max-w-3xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 space-y-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "hidden lg:block", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-amiri font-bold text-4xl", children: "الإعدادات" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-[var(--ink-muted)] mt-1", children: "خصص المظهر، تجربة قراءة المصحف، هدف الورد اليومي، والتنبيهات." })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "space-y-2.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-xs font-bold text-[var(--primary)] pr-1", children: "المظهر العام" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-3 gap-2", children: [
          { id: "light", label: "نهاري", icon: Sun },
          { id: "dark", label: "ليلي", icon: Moon },
          { id: "system", label: "النظام", icon: Monitor }
        ].map((item) => {
          const Icon = item.icon;
          const active = themeMode === item.id;
          return /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => setThemeMode(item.id),
              className: `h-11 rounded-xl border text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${active ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)] font-bold" : "border-[var(--line)] text-[var(--ink-muted)] hover:bg-[var(--surface-muted)]"}`,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { className: "w-4 h-4" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: item.label })
              ]
            },
            item.id
          );
        }) }) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "space-y-2.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between px-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-xs font-bold text-[var(--primary)]", children: "إعدادات المصحف" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => {
                resetQuranSettings();
                showToast("تمت استعادة إعدادات المصحف الافتراضية");
              },
              className: "text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] inline-flex items-center gap-1 cursor-pointer",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(RefreshCw, { className: "w-3.5 h-3.5" }),
                "الافتراضي"
              ]
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border border-[var(--line)] bg-[var(--surface)] divide-y divide-[var(--line)]", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 sm:p-5 space-y-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm font-bold", children: "لون ورق المصحف" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-4 gap-1.5 sm:gap-2.5", children: PAPER_MODES.map((mode) => {
              const t = QURAN_PAPER_THEMES[mode];
              const active = quranPaperMode === mode;
              return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => setQuranPaperMode(mode),
                  className: `flex flex-col items-center gap-1.5 sm:gap-2 px-1 py-2.5 sm:p-2.5 rounded-xl border transition-all cursor-pointer ${active ? "border-[var(--primary)] ring-1 ring-[var(--primary)]" : "border-[var(--line)] hover:bg-[var(--surface-muted)]"}`,
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "span",
                      {
                        className: "w-8 h-8 sm:w-9 sm:h-9 rounded-full border flex items-center justify-center shrink-0",
                        style: { backgroundColor: t.bg, borderColor: t.border },
                        children: active && /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: `w-4 h-4 ${t.isDark ? "text-white" : "text-[#0B4F43]"}` })
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] sm:text-xs font-medium text-center leading-tight", children: t.name })
                  ]
                },
                mode
              );
            }) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 sm:p-5 space-y-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Palette, { className: "w-4 h-4 text-[var(--brass)] shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm font-bold", children: "نوع المصحف الافتراضي" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => setTajweedEnabled(false),
                  className: `h-11 rounded-xl border text-xs sm:text-sm font-medium cursor-pointer ${!tajweedEnabled ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)] font-bold" : "border-[var(--line)] text-[var(--ink-muted)]"}`,
                  children: "المصحف العادي (افتراضي)"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => setTajweedEnabled(true),
                  className: `h-11 rounded-xl border text-xs sm:text-sm font-medium cursor-pointer ${tajweedEnabled ? "border-[#0E723B] bg-[#0E723B]/12 text-[#0E723B] dark:border-[#4ADE80]/60 dark:text-[#7CEAA4] font-bold" : "border-[var(--line)] text-[var(--ink-muted)]"}`,
                  children: "مصحف التجويد الملوّن"
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 sm:p-5 flex items-center justify-between gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Sun, { className: "w-4 h-4 text-[var(--primary)] shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm font-bold", children: "إبقاء الشاشة مضاءة أثناء القراءة" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs text-[var(--ink-muted)] mt-0.5", children: "يمنع إطفاء الشاشة تلقائياً عند فتح المصحف" })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                role: "switch",
                "aria-checked": keepScreenAwake,
                "aria-label": "إبقاء الشاشة مضاءة أثناء القراءة",
                onClick: () => setKeepScreenAwake(!keepScreenAwake),
                className: `relative w-12 h-7 rounded-full transition-colors shrink-0 cursor-pointer ${keepScreenAwake ? "bg-[var(--primary)]" : "bg-[var(--line)]"}`,
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "span",
                  {
                    className: `absolute top-1 w-5 h-5 rounded-full bg-white shadow transition-all ${keepScreenAwake ? "left-1" : "right-1"}`
                  }
                )
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 sm:p-5 flex items-center justify-between gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Volume2, { className: "w-4 h-4 text-[var(--primary)] shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm font-bold", children: "المتابعة التلقائية مع التلاوة" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs text-[var(--ink-muted)] mt-0.5", children: "الانتقال للآية التالية بعد ٣ ثوانٍ وتقليب الصفحة تلقائياً (باستثناء وضع الحفظ)" })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                role: "switch",
                "aria-checked": autoFollowAudio,
                "aria-label": "المتابعة التلقائية مع التلاوة",
                onClick: () => setAutoFollowAudio(!autoFollowAudio),
                className: `relative w-12 h-7 rounded-full transition-colors shrink-0 cursor-pointer ${autoFollowAudio ? "bg-[var(--primary)]" : "bg-[var(--line)]"}`,
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "span",
                  {
                    className: `absolute top-1 w-5 h-5 rounded-full bg-white shadow transition-all ${autoFollowAudio ? "left-1" : "right-1"}`
                  }
                )
              }
            )
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "space-y-2.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-xs font-bold text-[var(--primary)] pr-1", children: "الورد اليومي والختمة" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border border-[var(--line)] bg-[var(--surface)] divide-y divide-[var(--line)]", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 sm:p-5 space-y-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm font-bold", children: toArabicDigits(
                  formatWirdPlanSummary(wirdConfig.mode, wirdConfig.value, wirdConfig.dailyGoalPages)
                ) }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs text-[var(--ink-muted)] mt-1 tabular-nums", children: [
                  "ورد اليوم: ص ",
                  toArabicDigits(wirdRange.startPage),
                  " - ",
                  toArabicDigits(wirdRange.endPage),
                  " · ختمة كل",
                  " ",
                  toArabicDigits(
                    Math.ceil(
                      Math.max(1, wirdConfig.endPage - wirdConfig.startPage + 1) / Math.max(1, wirdConfig.dailyGoalPages)
                    )
                  ),
                  " ",
                  "يوم"
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => setShowWirdPlan(true),
                  className: "h-9 px-3.5 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] text-xs font-bold inline-flex items-center gap-1.5 hover:opacity-90 cursor-pointer whitespace-nowrap shrink-0",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(SlidersHorizontal, { className: "w-3.5 h-3.5" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تخصيص الخطة" })
                  ]
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "range",
                  min: 1,
                  max: 120,
                  value: Math.max(1, Math.min(120, wirdDailyGoal)),
                  "aria-label": "هدف صفحات الورد اليومي",
                  onChange: (e) => setWirdDailyGoal(Number(e.target.value)),
                  className: "w-full accent-[var(--primary)] cursor-pointer"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between text-[11px] text-[var(--ink-muted)] tabular-nums", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                  toArabicDigits(1),
                  " صفحة"
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                  toArabicDigits(60),
                  " صفحة"
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                  toArabicDigits(120),
                  " صفحة"
                ] })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 sm:p-5 flex items-center justify-between gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm font-bold", children: "التسجيل التلقائي في الورد" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs text-[var(--ink-muted)] mt-0.5", children: "يُسجّل الصفحة التي عليها الدور فقط بعد ٤٠ ثانية من القراءة" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                role: "switch",
                "aria-checked": wirdConfig.autoTrack,
                "aria-label": "التسجيل التلقائي في الورد",
                onClick: () => {
                  wirdService.saveConfig({ autoTrack: !wirdConfig.autoTrack });
                  showToast(
                    !wirdConfig.autoTrack ? "تم تفعيل التسجيل التلقائي للورد" : "تم إيقاف التسجيل التلقائي"
                  );
                },
                className: `relative w-12 h-7 rounded-full transition-colors shrink-0 cursor-pointer ${wirdConfig.autoTrack ? "bg-[var(--primary)]" : "bg-[var(--line)]"}`,
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "span",
                  {
                    className: `absolute top-1 w-5 h-5 rounded-full bg-white shadow transition-all ${wirdConfig.autoTrack ? "left-1" : "right-1"}`
                  }
                )
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "px-4 sm:px-5 py-3 flex items-center justify-end", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: () => setShowResetWirdConfirm(true),
              className: "text-xs text-[var(--ink-muted)] hover:text-red-500 cursor-pointer",
              children: "تصفير عداد اليوم"
            }
          ) })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "space-y-2.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-xs font-bold text-[var(--primary)] pr-1", children: "التنبيهات والإشعارات" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border border-[var(--line)] bg-[var(--surface)] overflow-hidden divide-y divide-[var(--line)]", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 sm:p-5 flex items-center justify-between gap-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3.5 min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: notificationsEnabled ? "text-[var(--primary)]" : "text-[var(--ink-muted)]", children: notificationsEnabled ? /* @__PURE__ */ jsxRuntimeExports.jsx(Bell, { className: "w-5 h-5" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(BellOff, { className: "w-5 h-5" }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-bold text-sm", children: "تفعيل التنبيهات والأذان" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs text-[var(--ink-muted)] mt-0.5", children: "إيقاف الإشعارات مؤقتاً مع الاحتفاظ بمواعيدك المحفوظة" })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                role: "switch",
                "aria-checked": notificationsEnabled,
                "aria-label": "تفعيل التنبيهات والأذان",
                onClick: () => toggleNotifications(!notificationsEnabled),
                className: `relative w-12 h-7 rounded-full transition-colors shrink-0 cursor-pointer ${notificationsEnabled ? "bg-[var(--primary)]" : "bg-[var(--line)]"}`,
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "span",
                  {
                    className: `absolute top-1 w-5 h-5 rounded-full bg-white shadow transition-all ${notificationsEnabled ? "left-1" : "right-1"}`
                  }
                )
              }
            )
          ] }),
          onNavigate && /* @__PURE__ */ jsxRuntimeExports.jsx(
            SettingsRow,
            {
              icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "w-4 h-4" }),
              title: "إدارة المواقيت وصوت الأذان والتنبيهات",
              subtitle: "اختيار المؤذن، طريقة الحساب، والتذكيرات المخصصة",
              onClick: () => onNavigate({ name: "alerts" })
            }
          ),
          runningInAndroid && alarmHealth && /* @__PURE__ */ jsxRuntimeExports.jsx(
            SettingsRow,
            {
              icon: /* @__PURE__ */ jsxRuntimeExports.jsx(
                ShieldCheck,
                {
                  className: `w-4 h-4 ${alarmHealth.allHealthy ? "text-[var(--primary)]" : "text-amber-600 dark:text-amber-400"}`
                }
              ),
              title: "فحص أذونات الأذان والبطارية",
              subtitle: alarmHealth.allHealthy ? "جميع الأذونات مفعّلة لضمان وصول الأذان في وقته" : `يوجد ${toArabicDigits(alarmHealth.issueCount)} إعدادات يُنصح بتفعيلها لعمل الأذان في الخلفية`,
              onClick: () => {
                setAlarmHealth(getAndroidAlarmHealth());
                setShowAlarmHealth(true);
              }
            }
          )
        ] })
      ] }),
      onNavigate && /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "space-y-2.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-xs font-bold text-[var(--primary)] pr-1", children: "التخزين والتلاوات المحمّلة" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "rounded-2xl border border-[var(--line)] bg-[var(--surface)] overflow-hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          SettingsRow,
          {
            icon: /* @__PURE__ */ jsxRuntimeExports.jsx(HardDrive, { className: "w-4 h-4" }),
            title: "إدارة التلاوات المحمّلة",
            subtitle: storageSummary.totalSurahs > 0 ? `${toArabicDigits(storageSummary.totalSurahs)} سورة محفوظة بدون إنترنت${storageSummary.estimatedUsageMb !== null ? ` · المساحة المستخدمة ~${toArabicDigits(storageSummary.estimatedUsageMb.toFixed(1).replace(".", "٫"))} ميجابايت` : ""}` : `لا توجد سور محمّلة حالياً${storageSummary.estimatedUsageMb !== null ? ` · بيانات التطبيق ~${toArabicDigits(storageSummary.estimatedUsageMb.toFixed(1).replace(".", "٫"))} ميجابايت` : ""}`,
            onClick: handleOpenDownloads
          }
        ) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "space-y-2.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-xs font-bold text-[var(--primary)] pr-1", children: "النسخ الاحتياطي والاستعادة" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-5 space-y-3.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm font-bold", children: "بياناتك محفوظة محلياً على جهازك" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-[var(--ink-muted)] leading-relaxed", children: "احفظ نسخة احتياطية من العلامات المرجعية، التظليلات والملاحظات، سجل الورد اليومي، الأحاديث المفضلة، الأذكار المخصصة، المسبحة، وتفضيلات القراءة بصيغة JSON لاستعادتها في أي وقت." })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-4 gap-1.5 sm:gap-2 rounded-xl border border-[var(--line)] bg-[var(--canvas)] p-2.5 text-center", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-bold text-sm tabular-nums text-[var(--primary)]", children: toArabicDigits(backupStats.bookmarksCount) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[11px] text-[var(--ink-muted)]", children: "علامات" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "border-r border-[var(--line)]", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-bold text-sm tabular-nums text-[var(--primary)]", children: toArabicDigits(backupStats.notesCount) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[11px] text-[var(--ink-muted)]", children: "ملاحظات" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "border-r border-[var(--line)]", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-bold text-sm tabular-nums text-[var(--primary)]", children: toArabicDigits(backupStats.historyDaysCount) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[11px] text-[var(--ink-muted)]", children: "أيام ورد" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "border-r border-[var(--line)]", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-bold text-sm tabular-nums text-[var(--primary)]", children: toArabicDigits(backupStats.customAzkarCount) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[11px] text-[var(--ink-muted)]", children: "أذكار" })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: handleExportBackup,
                "data-testid": "backup-export-btn",
                className: "h-10 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 hover:opacity-90 cursor-pointer",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { className: "w-4 h-4 shrink-0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "حفظ نسخة احتياطية" })
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: () => {
                  var _a;
                  return (_a = fileInputRef.current) == null ? void 0 : _a.click();
                },
                "data-testid": "backup-import-btn",
                className: "h-10 rounded-xl border border-[var(--line)] bg-[var(--canvas)] text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[var(--surface-muted)] cursor-pointer",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Upload, { className: "w-4 h-4 shrink-0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "استعادة نسخة" })
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                ref: fileInputRef,
                type: "file",
                accept: ".json,application/json",
                onChange: handleImportFileChange,
                className: "hidden"
              }
            )
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "space-y-2.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-xs font-bold text-[var(--primary)] pr-1", children: "الدعم والمصادر" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border border-[var(--line)] bg-[var(--surface)] overflow-hidden divide-y divide-[var(--line)]", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(PWAInstallButton, { variant: "card" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            SettingsRow,
            {
              icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Library, { className: "w-4 h-4" }),
              title: "مصادر المحتوى المعتمدة",
              subtitle: "القرآن، التفسير الميسر، الحديث، الأذكار، والصوتيات",
              onClick: () => setShowSources(true)
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            SettingsRow,
            {
              icon: /* @__PURE__ */ jsxRuntimeExports.jsx(ShieldCheck, { className: "w-4 h-4" }),
              title: "سياسة الخصوصية والبيانات",
              subtitle: "بياناتك محفوظة على جهازك دون إعلانات أو تتبّع",
              onClick: () => setShowPrivacy(true)
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            SettingsRow,
            {
              icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Share2, { className: "w-4 h-4" }),
              title: "مشاركة التطبيق",
              subtitle: "شارك الأجر مع من تحب",
              onClick: handleShare
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            SettingsRow,
            {
              icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Mail, { className: "w-4 h-4" }),
              title: "تواصل معنا",
              subtitle: "للاقتراحات والملاحظات",
              onClick: () => setShowContact(true)
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            SettingsRow,
            {
              icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Compass, { className: "w-4 h-4" }),
              title: "إعادة الجولة التعريفية",
              subtitle: "عرض مزايا التطبيق وإعادة ضبط الموقع",
              onClick: () => window.dispatchEvent(new CustomEvent("awrad:start-onboarding"))
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            SettingsRow,
            {
              icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Info, { className: "w-4 h-4" }),
              title: "عن تطبيق أوراد",
              subtitle: `الإصدار ${appVersion} · خالٍ من الإعلانات`,
              onClick: () => setShowAbout(true)
            }
          )
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Modal, { open: showAbout, onClose: () => setShowAbout(false), maxWidthClass: "max-w-sm", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-6 text-center space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-amiri font-bold text-4xl text-[var(--primary)]", children: "أوراد" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs font-medium text-[var(--ink-muted)] tabular-nums", dir: "ltr", children: [
          "v",
          appVersion
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-[var(--ink-muted)] leading-7", children: "رفيقك اليومي للقرآن الكريم، التفسير الميسر، الحديث الشريف، الأذكار، ومواقيت الصلاة. مصمم بهدوء ودون إعلانات." }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: () => setShowAbout(false),
          className: "w-full h-10 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] font-bold text-sm cursor-pointer",
          children: "إغلاق"
        }
      )
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Modal, { open: showPrivacy, onClose: () => setShowPrivacy(false), maxWidthClass: "max-w-md", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-6 space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(ShieldCheck, { className: "w-5 h-5 text-[var(--primary)]" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-bold text-lg", children: "سياسة الخصوصية والبيانات" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3 text-sm text-[var(--ink-muted)] leading-relaxed", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: "يُخزّن تطبيق أوراد جميع بياناتك (العلامات المرجعية، الملاحظات، سجل الورد، الأذكار المخصصة، وتفضيلات القراءة) محلياً على جهازك فقط، ولا يرسلها إلى أي خادم خارجي." }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: "لا يحتوي التطبيق على أي إعلانات أو أدوات تتبّع أو تحليلات للمستخدمين." }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: "يُستخدم إذن الموقع الجغرافي فقط عند طلبك لحساب مواقيت الصلاة واتجاه القبلة محلياً، كما يُستخدم الإنترنت فقط عند الاستماع للتلاوات أو تحميلها أو البحث في الحديث." })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: () => setShowPrivacy(false),
          className: "w-full h-10 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] font-bold text-sm cursor-pointer",
          children: "فهمت"
        }
      )
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Modal, { open: showSources, onClose: () => setShowSources(false), maxWidthClass: "max-w-md", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-6 space-y-5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Library, { className: "w-5 h-5 text-[var(--primary)]" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-bold text-lg", children: "مصادر المحتوى المعتمدة" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4 text-sm", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          SourceRow,
          {
            icon: /* @__PURE__ */ jsxRuntimeExports.jsx(BookOpen, { className: "w-4 h-4" }),
            title: "القرآن الكريم",
            subtitle: "نص المصحف العثماني برواية حفص عن عاصم عبر مشروع Tanzil.net (رخصة CC BY 3.0)."
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          SourceRow,
          {
            icon: /* @__PURE__ */ jsxRuntimeExports.jsx(BookOpen, { className: "w-4 h-4" }),
            title: "التفسير الميسر",
            subtitle: "إصدار مجمع الملك فهد لطباعة المصحف الشريف."
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          SourceRow,
          {
            icon: /* @__PURE__ */ jsxRuntimeExports.jsx(HandHeart, { className: "w-4 h-4" }),
            title: "الأذكار",
            subtitle: "حصن المسلم للشيخ سعيد بن علي بن وهف القحطاني."
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          SourceRow,
          {
            icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Quote, { className: "w-4 h-4" }),
            title: "الحديث الشريف",
            subtitle: "أرشيف AhmedBaset/hadith-json وموسوعة Sunnah.com (الكتب المحلية)، وموسوعة الأحاديث النبوية HadeethEnc.com (البحث ودرجات الصحة والشروح)."
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          SourceRow,
          {
            icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Info, { className: "w-4 h-4" }),
            title: "المصحف والتجويد والصوتيات والمواقيت",
            subtitle: "المصحف العادي QCF V2 ومصحف التجويد QCF V4 مدمجان محلياً (مجمع الملك فهد / مؤسسة القرآن) · تلاوات mp3quran.net و everyayah.com · توقيت الآيات من Quran.com v4 API · حساب المواقيت عبر batoulapps/adhan."
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: () => setShowSources(false),
          className: "w-full h-10 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] font-bold text-sm cursor-pointer",
          children: "إغلاق"
        }
      )
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Modal, { open: showContact, onClose: () => setShowContact(false), maxWidthClass: "max-w-md", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-6 space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-bold text-lg", children: "تواصل معنا" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--canvas)]", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-medium text-[var(--ink-muted)] truncate", dir: "ltr", children: CONTACT_EMAIL }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: handleCopyEmail,
            className: "h-7 px-2.5 rounded-lg text-xs font-bold text-[var(--primary)] hover:bg-[var(--primary-soft)] inline-flex items-center gap-1 cursor-pointer shrink-0",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Copy, { className: "w-3.5 h-3.5" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "نسخ" })
            ]
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "textarea",
        {
          value: message,
          onChange: (e) => setMessage(e.target.value),
          rows: 4,
          placeholder: "اكتب اقتراحك أو ملاحظتك هنا...",
          className: "w-full p-3.5 rounded-xl border border-[var(--line)] bg-[var(--canvas)] text-sm focus:outline-none focus:border-[var(--primary)] resize-none"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-end gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => setShowContact(false),
            className: "h-9 px-4 rounded-lg text-sm text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer",
            children: "إلغاء"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: handleSendContact,
            disabled: !message.trim(),
            className: "h-9 px-5 rounded-lg bg-[var(--primary)] text-white dark:text-[#0B1210] text-sm font-bold disabled:opacity-40 cursor-pointer",
            children: "إرسال"
          }
        )
      ] })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      Modal,
      {
        open: showResetWirdConfirm,
        onClose: () => setShowResetWirdConfirm(false),
        maxWidthClass: "max-w-sm",
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-6 space-y-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-bold text-lg", children: "تصفير عداد اليوم؟" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-[var(--ink-muted)] leading-relaxed", children: "سيتم مسح عدد الصفحات المسجلة لليوم فقط دون التأثير على سجل الأيام السابقة أو إعدادات الورد." }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 pt-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => {
                  wirdService.resetTodayWird();
                  setShowResetWirdConfirm(false);
                  showToast("تم تصفير عداد صفحات اليوم");
                },
                className: "flex-1 h-10 rounded-xl bg-red-600 text-white text-sm font-bold cursor-pointer hover:bg-red-700",
                children: "تصفير العداد"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => setShowResetWirdConfirm(false),
                className: "h-10 px-4 rounded-xl border border-[var(--line)] text-sm font-medium text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer",
                children: "إلغاء"
              }
            )
          ] })
        ] })
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      AndroidAlarmHealthModal,
      {
        open: showAlarmHealth,
        onClose: () => setShowAlarmHealth(false),
        health: alarmHealth,
        onRefresh: () => setAlarmHealth(getAndroidAlarmHealth()),
        onToast: showToast
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      WirdPlanModal,
      {
        open: showWirdPlan,
        onClose: () => setShowWirdPlan(false),
        onStartReading: (page) => onNavigate == null ? void 0 : onNavigate({ name: "quran-read", initialPage: page, isWirdMode: true })
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      Modal,
      {
        open: Boolean(pendingRestore),
        onClose: () => setPendingRestore(null),
        maxWidthClass: "max-w-sm",
        children: pendingRestore && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-6 space-y-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-bold text-lg", children: "تأكيد استعادة النسخة" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-[var(--ink-muted)] leading-relaxed", children: "سيتم استبدال بيانات القراءة الحالية بالمحتويات التالية:" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-2 rounded-xl border border-[var(--line)] bg-[var(--canvas)] p-3 text-xs", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between px-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[var(--ink-muted)]", children: "العلامات" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold tabular-nums", children: toArabicDigits(pendingRestore.stats.bookmarksCount) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between px-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[var(--ink-muted)]", children: "التظليلات" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold tabular-nums", children: toArabicDigits(pendingRestore.stats.highlightsCount) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between px-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[var(--ink-muted)]", children: "الملاحظات" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold tabular-nums", children: toArabicDigits(pendingRestore.stats.notesCount) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between px-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[var(--ink-muted)]", children: "أيام الورد" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold tabular-nums", children: toArabicDigits(pendingRestore.stats.historyDaysCount) })
            ] }),
            pendingRestore.stats.customAzkarCount > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "col-span-2 flex items-center justify-between px-1 pt-1.5 border-t border-[var(--line)]", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[var(--ink-muted)]", children: "مجموعات الأذكار المخصصة" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold tabular-nums", children: toArabicDigits(pendingRestore.stats.customAzkarCount) })
            ] }),
            pendingRestore.stats.favoriteHadithsCount > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "col-span-2 flex items-center justify-between px-1 pt-1.5 border-t border-[var(--line)]", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[var(--ink-muted)]", children: "الأحاديث المفضلة" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold tabular-nums", children: toArabicDigits(pendingRestore.stats.favoriteHadithsCount) })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 pt-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: handleConfirmRestore,
                className: "flex-1 h-10 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] text-sm font-bold cursor-pointer hover:opacity-90",
                children: "تأكيد الاستعادة"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => setPendingRestore(null),
                className: "h-10 px-4 rounded-xl border border-[var(--line)] text-sm font-medium text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer",
                children: "إلغاء"
              }
            )
          ] })
        ] })
      }
    )
  ] });
};
const SettingsRow = ({ icon, title, subtitle, onClick }) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
  "button",
  {
    type: "button",
    onClick,
    className: "w-full px-5 py-3.5 flex items-center justify-between gap-3 text-right hover:bg-[var(--surface-muted)]/60 transition-colors cursor-pointer",
    children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3.5 min-w-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[var(--primary)] shrink-0", children: icon }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-medium text-sm", children: title }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs text-[var(--ink-muted)] leading-snug mt-0.5", children: subtitle })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { className: "w-4 h-4 text-[var(--ink-muted)] shrink-0" })
    ]
  }
);
const SourceRow = ({ icon, title, subtitle }) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-3", children: [
  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[var(--primary)] mt-0.5 shrink-0", children: icon }),
  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-bold", children: title }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs text-[var(--ink-muted)] leading-6 mt-0.5", children: subtitle })
  ] })
] });
export {
  SettingsScreen
};
