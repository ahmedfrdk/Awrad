import { c as createLucideIcon, r as reactExports, j as jsxRuntimeExports, t as toArabicDigits, a4 as Bell, P as Plus, v as Sun, a5 as Moon, B as BookOpen, a6 as MapPin, a7 as SlidersHorizontal, a8 as isSunriseKey, a9 as useSettings, u as useToast, y as storageService, aa as getLocalDateKey, ab as getAndroidAlarmHealth, ac as getAndroidLocationStatus, ad as ALL_DAYS, ae as prayerService, af as reconcileAlerts, ag as isAndroidNative, ah as findNearestCity, ai as CALCULATION_METHOD_OPTIONS, aj as computeNextPrayerCountdown, ak as PRAYER_KEYS, al as PRAYER_LABELS_AR, am as isValidPrayerKey, an as WIRD_REMINDER_ALERT_ID, ao as Settings, ap as Compass, aq as buildStatusWarningFeedback, ar as parseLocationResultDetail, as as buildLocationErrorFeedback, at as normalizeAlertDays, au as clampPreAdhanOffset, av as buildPrayerAlertItem, aw as generateAlertId, ax as scheduleAndroidTestReminder, ay as wirdService, az as hasAndroidNativeLocation, aA as requestAndroidCurrentLocation, aB as openAndroidAppSettings, aC as openAndroidLocationSettings, aD as formatTime12Ar, aE as formatAlertDaysSummary, aF as requestAndroidNotificationPermission, aG as mapBrowserGeolocationError, aH as clampHijriOffset } from "./index-B2Vfc3ls.js";
import { A as AppBar } from "./AppBar-CLwPiaYf.js";
import { T as Trash2 } from "./trash-2-BytvMS3q.js";
import { B as BellOff, a as BellRing, A as AndroidAlarmHealthModal } from "./AndroidAlarmHealthModal-yhjOX3MH.js";
import { S as SettingsHubModal, L as LocationSheet, C as CitySearchSheet, a as CalculationSettingsModal, H as HijriAdjustmentModal, b as SoundSelectionModal, A as AlertEditorModal, D as DeleteAlertModal, c as ALERT_CONTENTS } from "./PrayerSettingsModals-DgMeVcDM.js";
import { T as TriangleAlert } from "./triangle-alert-CKSlsXwI.js";
import "./Modal-CIGuCI9K.js";
import "./minus-BasZDjNN.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$3 = [
  ["circle", { cx: "12", cy: "13", r: "8", key: "3y4lt7" }],
  ["path", { d: "M12 9v4l2 2", key: "1c63tq" }],
  ["path", { d: "M5 3 2 6", key: "18tl5t" }],
  ["path", { d: "m22 6-3-3", key: "1opdir" }],
  ["path", { d: "M6.38 18.7 4 21", key: "17xu3x" }],
  ["path", { d: "M17.64 18.67 20 21", key: "kv2oe2" }]
];
const AlarmClock = createLucideIcon("alarm-clock", __iconNode$3);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$2 = [
  ["path", { d: "M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z", key: "p7xjir" }]
];
const Cloud = createLucideIcon("cloud", __iconNode$2);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [
  ["path", { d: "M12 2v8", key: "1q4o3n" }],
  ["path", { d: "m4.93 10.93 1.41 1.41", key: "2a7f42" }],
  ["path", { d: "M2 18h2", key: "j10viu" }],
  ["path", { d: "M20 18h2", key: "wocana" }],
  ["path", { d: "m19.07 10.93-1.41 1.41", key: "15zs5n" }],
  ["path", { d: "M22 22H2", key: "19qnx5" }],
  ["path", { d: "m8 6 4-4 4 4", key: "ybng9g" }],
  ["path", { d: "M16 18a4 4 0 0 0-8 0", key: "1lzouq" }]
];
const Sunrise = createLucideIcon("sunrise", __iconNode$1);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["path", { d: "M12 10V2", key: "16sf7g" }],
  ["path", { d: "m4.93 10.93 1.41 1.41", key: "2a7f42" }],
  ["path", { d: "M2 18h2", key: "j10viu" }],
  ["path", { d: "M20 18h2", key: "wocana" }],
  ["path", { d: "m19.07 10.93-1.41 1.41", key: "15zs5n" }],
  ["path", { d: "M22 22H2", key: "19qnx5" }],
  ["path", { d: "m16 6-4 4-4-4", key: "6wukr" }],
  ["path", { d: "M16 18a4 4 0 0 0-8 0", key: "1lzouq" }]
];
const Sunset = createLucideIcon("sunset", __iconNode);
function getAlertIcon(alert) {
  if (alert.isPrayerBased && alert.isAlarm) return /* @__PURE__ */ jsxRuntimeExports.jsx(AlarmClock, { className: "w-[18px] h-[18px]" });
  if (!alert.isPrayerBased && alert.silent) return /* @__PURE__ */ jsxRuntimeExports.jsx(BellOff, { className: "w-[18px] h-[18px]" });
  if (alert.title.includes("الصباح") || alert.title.includes("الشروق") || alert.payload === "أذكار الصباح") {
    return /* @__PURE__ */ jsxRuntimeExports.jsx(Sun, { className: "w-[18px] h-[18px]" });
  }
  if (alert.title.includes("المساء") || alert.payload === "أذكار المساء") {
    return /* @__PURE__ */ jsxRuntimeExports.jsx(Moon, { className: "w-[18px] h-[18px]" });
  }
  if (alert.title.includes("القرآن") || alert.title.includes("سورة") || alert.title.includes("ورد") || alert.payload === "القرآن" || alert.payload === "ورد القرآن") {
    return /* @__PURE__ */ jsxRuntimeExports.jsx(BookOpen, { className: "w-[18px] h-[18px]" });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx(BellRing, { className: "w-[18px] h-[18px]" });
}
const AlertsListCard = ({
  alerts,
  onAddAlert,
  onEditAlert,
  onToggleAlert,
  onRequestDeleteAlert,
  onTestReminder
}) => {
  const [filter, setFilter] = reactExports.useState("all");
  const counts = reactExports.useMemo(() => {
    const prayerCount = alerts.filter((a) => a.isPrayerBased).length;
    const customCount = alerts.length - prayerCount;
    return { all: alerts.length, custom: customCount, prayer: prayerCount };
  }, [alerts]);
  const filtered = reactExports.useMemo(() => {
    if (filter === "prayer") return alerts.filter((a) => a.isPrayerBased);
    if (filter === "custom") return alerts.filter((a) => !a.isPrayerBased);
    return alerts;
  }, [alerts, filter]);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "section",
    {
      "aria-label": "تنبيهاتي",
      className: "rounded-2xl border border-[var(--line)] bg-[var(--surface)] overflow-hidden flex flex-col",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-5 py-4 border-b border-[var(--line)] space-y-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-amiri font-bold text-xl text-[var(--ink)] leading-snug", children: "التنبيهات والتذكيرات" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-[var(--ink-muted)] tabular-nums mt-0.5", children: [
                toArabicDigits(alerts.length),
                " ",
                alerts.length === 1 ? "تنبيه محفوظ" : alerts.length === 2 ? "تنبيهان محفوظان" : "تنبيهات محفوظة"
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 shrink-0", children: [
              onTestReminder && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: onTestReminder,
                  className: "h-9 px-2.5 rounded-xl border border-[var(--line)] bg-[var(--canvas)] hover:bg-[var(--surface-muted)] text-[var(--ink-muted)] hover:text-[var(--ink)] text-xs font-bold inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Bell, { className: "w-3.5 h-3.5" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تجربة" })
                  ]
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: onAddAlert,
                  className: "h-9 px-3 rounded-xl border border-[var(--line)] bg-[var(--canvas)] hover:bg-[var(--surface-muted)] text-[var(--primary)] text-xs font-bold inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "w-3.5 h-3.5" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "جديد" })
                  ]
                }
              )
            ] })
          ] }),
          alerts.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(
            "div",
            {
              role: "tablist",
              "aria-label": "تصفية التنبيهات",
              className: "grid grid-cols-3 gap-1 p-1 rounded-xl bg-[var(--surface-muted)]",
              children: [
                { id: "all", label: `الكل (${toArabicDigits(counts.all)})` },
                { id: "prayer", label: `الصلوات (${toArabicDigits(counts.prayer)})` },
                { id: "custom", label: `مخصصة (${toArabicDigits(counts.custom)})` }
              ].map((tab) => {
                const active = filter === tab.id;
                return /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    role: "tab",
                    "aria-selected": active,
                    onClick: () => setFilter(tab.id),
                    className: `py-1.5 px-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${active ? "bg-[var(--surface)] text-[var(--ink)] shadow-sm" : "text-[var(--ink-muted)] hover:text-[var(--ink)]"}`,
                    children: tab.label
                  },
                  tab.id
                );
              })
            }
          )
        ] }),
        filtered.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-6 py-12 text-center text-[var(--ink-muted)] flex-1 flex flex-col items-center justify-center", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-12 h-12 rounded-2xl bg-[var(--surface-muted)] flex items-center justify-center mb-3 text-[var(--ink-muted)]/70", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Bell, { className: "w-6 h-6" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-bold text-[var(--ink)]", children: alerts.length === 0 ? "لا توجد تنبيهات محفوظة حالياً" : "لا توجد تنبيهات في هذا التصنيف" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-[var(--ink-muted)] mt-1 max-w-[240px] leading-relaxed", children: alerts.length === 0 ? "فعّل منبه أي صلاة من جدول المواقيت أو أضف تذكيراً يومياً مخصصاً." : "يمكنك التبديل إلى «الكل» أو إضافة تنبيه جديد." })
        ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "divide-y divide-[var(--line)]", children: filtered.map((alert) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: "px-4 sm:px-5 py-3.5 flex items-center gap-3 hover:bg-[var(--surface-muted)]/45 transition-colors",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => onEditAlert(alert),
                  className: "flex-1 min-w-0 flex items-center gap-3 text-right cursor-pointer",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "div",
                      {
                        className: `w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${alert.isActive ? "bg-[var(--primary-soft)] text-[var(--primary)]" : "bg-[var(--surface-muted)] text-[var(--ink-muted)]"}`,
                        children: getAlertIcon(alert)
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 min-w-0", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "div",
                        {
                          className: `font-bold text-sm truncate ${alert.isActive ? "text-[var(--ink)]" : "text-[var(--ink-muted)]"}`,
                          children: alert.title
                        }
                      ),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs text-[var(--ink-muted)] truncate mt-0.5 tabular-nums", children: [
                        toArabicDigits(alert.timeDisplay),
                        !alert.isPrayerBased && alert.silent ? " • هادئ" : ""
                      ] })
                    ] })
                  ]
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  role: "switch",
                  "aria-checked": alert.isActive,
                  "aria-label": `تبديل ${alert.title}`,
                  onClick: () => onToggleAlert(alert, !alert.isActive),
                  className: `relative w-11 h-6 rounded-full transition-colors shrink-0 cursor-pointer ${alert.isActive ? "bg-[var(--primary)]" : "bg-[var(--line)]"}`,
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "span",
                    {
                      className: `absolute top-0.5 w-5 h-5 rounded-full bg-[var(--surface)] shadow-sm transition-all ${alert.isActive ? "left-0.5" : "right-0.5"}`
                    }
                  )
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => onRequestDeleteAlert(alert),
                  "aria-label": `حذف ${alert.title}`,
                  className: "mr-1 w-9 h-9 rounded-lg flex items-center justify-center text-[var(--ink-muted)] hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 transition-colors shrink-0 cursor-pointer",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "w-4 h-4" })
                }
              )
            ]
          },
          alert.id
        )) })
      ]
    }
  );
};
const PrayerHeroCard = ({
  hijriDate,
  gregorianDate,
  cityLabel,
  nextPrayerName,
  nextPrayerTime,
  nextPrayerCountdown,
  isTomorrow,
  progressPercent,
  methodSummary,
  onChangeLocation,
  onOpenCalcSettings
}) => {
  const clampedProgress = Math.max(0, Math.min(100, Math.round(progressPercent)));
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "section",
    {
      "aria-label": "ملخص الصلاة القادمة",
      className: "relative overflow-hidden rounded-2xl border border-[#195347]/60 dark:border-[var(--line)] bg-gradient-to-bl from-[#0D463B] via-[#0A362E] to-[#07251F] text-[#FAF8F2]",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "svg",
          {
            "aria-hidden": "true",
            className: "pointer-events-none absolute -left-10 -top-10 w-56 h-56 text-[#D9B96D]/[0.07]",
            viewBox: "0 0 200 200",
            fill: "none",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "42", y: "42", width: "116", height: "116", rx: "4", stroke: "currentColor", strokeWidth: "1.5" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "rect",
                {
                  x: "42",
                  y: "42",
                  width: "116",
                  height: "116",
                  rx: "4",
                  transform: "rotate(45 100 100)",
                  stroke: "currentColor",
                  strokeWidth: "1.5"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "100", cy: "100", r: "36", stroke: "currentColor", strokeWidth: "1.2" })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative z-10 p-5 sm:p-6 flex flex-col gap-4 sm:gap-5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs sm:text-sm text-[#E5E0D4]/90 leading-relaxed", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-[#FAF8F2]", children: toArabicDigits(hijriDate) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mx-2 opacity-50", "aria-hidden": "true", children: "·" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: toArabicDigits(gregorianDate) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: onChangeLocation,
                className: "self-start sm:self-auto inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#E5ECE8] hover:text-[#D9B96D] transition-colors cursor-pointer",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { className: "w-4 h-4 text-[#D9B96D] shrink-0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "underline underline-offset-4 decoration-white/25 hover:decoration-[#D9B96D]", children: cityLabel })
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row sm:items-end justify-between gap-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs text-[#D9B96D] font-bold tracking-wide", children: isTomorrow ? "الصلاة القادمة (غداً)" : "الصلاة القادمة" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-1 flex items-baseline gap-3.5 flex-wrap", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-amiri font-bold text-4xl sm:text-5xl text-white leading-none", children: nextPrayerName }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xl sm:text-2xl font-bold text-[#FAF6EE]/90 tabular-nums", children: nextPrayerTime })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm sm:text-base font-bold text-[#F0DFB3] tabular-nums", children: toArabicDigits(nextPrayerCountdown) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "div",
              {
                className: "h-1 w-full rounded-full bg-white/12 overflow-hidden",
                role: "progressbar",
                "aria-label": "الوقت المنقضي نحو الصلاة القادمة",
                "aria-valuemin": 0,
                "aria-valuemax": 100,
                "aria-valuenow": clampedProgress,
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "div",
                  {
                    className: "h-full rounded-full bg-[#D9B96D] transition-[width] duration-700",
                    style: { width: `${clampedProgress}%` }
                  }
                )
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap items-center justify-between gap-3 text-xs text-[#D4E0DC]/85", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: onOpenCalcSettings,
                className: "inline-flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(SlidersHorizontal, { className: "w-3.5 h-3.5 text-[#D9B96D]" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: methodSummary })
                ]
              }
            ) })
          ] })
        ] })
      ]
    }
  );
};
const PrayerScheduleCard = ({
  rows,
  onTogglePrayerAlert,
  onEditPrayerAlert
}) => {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "section",
    {
      "aria-label": "جدول مواقيت اليوم",
      className: "rounded-2xl border border-[var(--line)] bg-[var(--surface)] overflow-hidden",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-5 py-3.5 border-b border-[var(--line)] flex items-center justify-between gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-amiri font-bold text-xl text-[var(--ink)]", children: "مواقيت اليوم" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "hidden sm:inline text-xs text-[var(--ink-muted)]", children: "اضغط على الجرس لتفعيل أو إيقاف المنبه" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "divide-y divide-[var(--line)]", children: rows.map((row) => {
          var _a, _b;
          const isSunrise = isSunriseKey(row.key);
          const isAlertActive = Boolean((_a = row.alert) == null ? void 0 : _a.isActive);
          const offsetMin = ((_b = row.alert) == null ? void 0 : _b.offsetMinutes) ?? 0;
          let sublabel = null;
          if (row.isNext) {
            sublabel = isSunrise ? "الوقت القادم" : "الصلاة القادمة";
          } else if (isAlertActive) {
            sublabel = isSunrise ? offsetMin > 0 ? `قبل الشروق بـ ${toArabicDigits(offsetMin)} د` : "تنبيه صامت" : offsetMin > 0 ? `قبل الأذان بـ ${toArabicDigits(offsetMin)} د` : "منبه أذان يومي";
          } else if (isSunrise) {
            sublabel = "بدون أذان";
          }
          return /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "div",
            {
              className: `px-4 sm:px-5 py-3 min-h-[58px] flex items-center gap-3 sm:gap-4 transition-colors ${row.isNext ? "bg-[var(--primary-soft)]" : "hover:bg-[var(--surface-muted)]/60"}`,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "div",
                  {
                    className: `w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${row.isNext ? "bg-[var(--primary)] text-white dark:text-[#0B1210]" : row.isPassed ? "bg-[var(--surface-muted)] text-[var(--ink-muted)]/70" : "bg-[var(--surface-muted)] text-[var(--primary)]"}`,
                    children: row.icon
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 min-w-0", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-baseline gap-2", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "span",
                    {
                      className: `font-bold text-base truncate ${row.isNext ? "text-[var(--primary)]" : row.isPassed ? "text-[var(--ink-muted)]" : "text-[var(--ink)]"}`,
                      children: row.name
                    }
                  ) }),
                  sublabel && /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "div",
                    {
                      className: `text-xs mt-0.5 truncate ${row.isNext ? "text-[var(--brass)] font-bold" : "text-[var(--ink-muted)]"}`,
                      children: sublabel
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "div",
                  {
                    className: `text-base sm:text-lg font-bold tabular-nums shrink-0 ${row.isNext ? "text-[var(--primary)]" : row.isPassed ? "text-[var(--ink-muted)]" : "text-[var(--ink)]"}`,
                    children: row.timeFormatted
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-end gap-1 shrink-0 w-[80px]", children: [
                  row.alert && /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => onEditPrayerAlert(row.key),
                      "aria-label": `تخصيص تنبيه ${row.name}`,
                      className: "w-9 h-9 rounded-lg flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)] transition-colors cursor-pointer",
                      children: /* @__PURE__ */ jsxRuntimeExports.jsx(SlidersHorizontal, { className: "w-4 h-4" })
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => onTogglePrayerAlert(row.key),
                      "aria-pressed": isAlertActive,
                      "aria-label": isAlertActive ? isSunrise ? "إيقاف تنبيه وقت الشروق" : `إيقاف تنبيه ${row.name}` : isSunrise ? "تفعيل تنبيه وقت الشروق" : `تفعيل تنبيه ${row.name}`,
                      className: `w-10 h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${isAlertActive ? "bg-[var(--brass-soft)] text-[var(--brass)] hover:opacity-90" : "text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)]"}`,
                      children: isAlertActive ? /* @__PURE__ */ jsxRuntimeExports.jsx(BellRing, { className: "w-5 h-5" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Bell, { className: "w-5 h-5" })
                    }
                  )
                ] })
              ]
            },
            row.key
          );
        }) })
      ]
    }
  );
};
const DEFAULT_MAKKAH_LOCATION = {
  lat: 21.4225,
  long: 39.8262,
  city: "مكة المكرمة، السعودية",
  country: "Saudi Arabia",
  isoCode: "SA"
};
function getPrayerIcon(key) {
  switch (key) {
    case "Fajr":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(Moon, { className: "w-5 h-5" });
    case "Sunrise":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(Sunrise, { className: "w-5 h-5" });
    case "Dhuhr":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(Sun, { className: "w-5 h-5" });
    case "Asr":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(Cloud, { className: "w-5 h-5" });
    case "Maghrib":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(Sunset, { className: "w-5 h-5" });
    case "Isha":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(Moon, { className: "w-5 h-5 fill-current" });
  }
}
async function requestBrowserNotificationPermission() {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }
  if (Notification.permission === "granted") return "granted";
  if (Notification.permission === "denied") return "denied";
  try {
    const result = await Notification.requestPermission();
    return result === "granted" ? "granted" : "denied";
  } catch {
    return "unsupported";
  }
}
function getCurrentTimeInputValue() {
  const now = /* @__PURE__ */ new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
}
const NotificationsScreen = ({ onBack, onNavigate }) => {
  const { notificationsEnabled } = useSettings();
  const { showToast } = useToast();
  const [city, setCity] = reactExports.useState(null);
  const [currentLocation, setCurrentLocation] = reactExports.useState(DEFAULT_MAKKAH_LOCATION);
  const [prayerSettings, setPrayerSettings] = reactExports.useState(
    () => storageService.getPrayerSettings()
  );
  const [prayerTimes, setPrayerTimes] = reactExports.useState(
    null
  );
  const [tomorrowFajr, setTomorrowFajr] = reactExports.useState(void 0);
  const [isLoading, setIsLoading] = reactExports.useState(true);
  const [alerts, setAlerts] = reactExports.useState([]);
  const [hijriOffset, setHijriOffset] = reactExports.useState(0);
  const [, setTick] = reactExports.useState(0);
  const dateKeyRef = reactExports.useRef(getLocalDateKey(/* @__PURE__ */ new Date()));
  const [showLocationSheet, setShowLocationSheet] = reactExports.useState(false);
  const [showCitySearch, setShowCitySearch] = reactExports.useState(false);
  const [cityQuery, setCityQuery] = reactExports.useState("");
  const [showSettingsDialog, setShowSettingsDialog] = reactExports.useState(false);
  const [showCalcDialog, setShowCalcDialog] = reactExports.useState(false);
  const [draftCalcSettings, setDraftCalcSettings] = reactExports.useState(
    () => storageService.getPrayerSettings()
  );
  const [showHijriDialog, setShowHijriDialog] = reactExports.useState(false);
  const [showSoundDialog, setShowSoundDialog] = reactExports.useState(false);
  const [showAddAlertDialog, setShowAddAlertDialog] = reactExports.useState(false);
  const [editingAlert, setEditingAlert] = reactExports.useState(null);
  const [alertToDelete, setAlertToDelete] = reactExports.useState(null);
  const [showAlarmHealthDialog, setShowAlarmHealthDialog] = reactExports.useState(false);
  const [alarmHealth, setAlarmHealth] = reactExports.useState(
    () => getAndroidAlarmHealth()
  );
  const [locationStatus, setLocationStatus] = reactExports.useState(
    () => getAndroidLocationStatus()
  );
  const [isDetectingLocation, setIsDetectingLocation] = reactExports.useState(false);
  const [locationFeedback, setLocationFeedback] = reactExports.useState(null);
  const waitingNativeLocationRef = reactExports.useRef(false);
  const nativeLocationGuardRef = reactExports.useRef(null);
  const [selectedSound, setSelectedSound] = reactExports.useState(
    () => storageService.getSelectedAdhanSound()
  );
  const [playingSound, setPlayingSound] = reactExports.useState(null);
  const previewAudioRef = reactExports.useRef(null);
  const [alertContentIdx, setAlertContentIdx] = reactExports.useState(0);
  const [alertCustomTitle, setAlertCustomTitle] = reactExports.useState("");
  const [alertSilent, setAlertSilent] = reactExports.useState(false);
  const [alertTimeValue, setAlertTimeValue] = reactExports.useState(getCurrentTimeInputValue);
  const [alertRepeat, setAlertRepeat] = reactExports.useState(true);
  const [alertDays, setAlertDays] = reactExports.useState([...ALL_DAYS]);
  const [alertOffsetMinutes, setAlertOffsetMinutes] = reactExports.useState(0);
  const stopPreviewAudio = reactExports.useCallback(() => {
    if (previewAudioRef.current) {
      previewAudioRef.current.pause();
      previewAudioRef.current.currentTime = 0;
      previewAudioRef.current = null;
    }
    setPlayingSound(null);
  }, []);
  reactExports.useEffect(() => {
    return () => stopPreviewAudio();
  }, [stopPreviewAudio]);
  const persistAlerts = reactExports.useCallback((next) => {
    setAlerts(next);
    storageService.saveAlerts(next);
  }, []);
  const syncScheduleAndAlerts = reactExports.useCallback(
    (loc, settings, now2 = /* @__PURE__ */ new Date(), sourceAlerts) => {
      dateKeyRef.current = getLocalDateKey(now2);
      const times = prayerService.getTimes(loc.lat, loc.long, loc.isoCode, now2, settings);
      const nextFajr = prayerService.getTomorrowFajr(
        loc.lat,
        loc.long,
        loc.isoCode,
        now2,
        settings
      );
      setCurrentLocation(loc);
      setCity(loc.city);
      setPrayerTimes(times);
      setTomorrowFajr(nextFajr);
      const base = sourceAlerts ?? storageService.loadAlerts();
      const { alerts: reconciled, changed } = reconcileAlerts(
        base,
        (prayerKey, offsetMinutes, refNow) => prayerService.getNextOccurrenceForPrayer(
          loc.lat,
          loc.long,
          loc.isoCode,
          prayerKey,
          offsetMinutes,
          refNow,
          settings
        ),
        now2
      );
      if (changed) {
        storageService.saveAlerts(reconciled);
      }
      setAlerts(reconciled);
    },
    []
  );
  reactExports.useEffect(() => {
    const savedOffset = storageService.getHijriOffset();
    const savedSettings = storageService.getPrayerSettings();
    const savedLoc = storageService.getLocation() ?? DEFAULT_MAKKAH_LOCATION;
    setHijriOffset(savedOffset);
    setPrayerSettings(savedSettings);
    syncScheduleAndAlerts(savedLoc, savedSettings, /* @__PURE__ */ new Date(), storageService.loadAlerts());
    setIsLoading(false);
  }, [syncScheduleAndAlerts]);
  reactExports.useEffect(() => {
    const id = window.setInterval(() => {
      const now2 = /* @__PURE__ */ new Date();
      if (getLocalDateKey(now2) !== dateKeyRef.current) {
        syncScheduleAndAlerts(currentLocation, prayerSettings, now2);
      }
      setTick((t) => t + 1);
    }, 15e3);
    return () => window.clearInterval(id);
  }, [currentLocation, prayerSettings, syncScheduleAndAlerts]);
  reactExports.useEffect(() => {
    const onAlertsChanged = () => {
      setAlerts(storageService.loadAlerts());
    };
    window.addEventListener("awrad:alerts-changed", onAlertsChanged);
    return () => window.removeEventListener("awrad:alerts-changed", onAlertsChanged);
  }, []);
  const refreshAlarmHealth = reactExports.useCallback(() => {
    setAlarmHealth(getAndroidAlarmHealth());
  }, []);
  const refreshLocationStatus = reactExports.useCallback(() => {
    const status = getAndroidLocationStatus();
    setLocationStatus(status);
    if (!status) return;
    setLocationFeedback((prev) => {
      if (!prev) return null;
      if (prev.code === "GPS_DISABLED" && status.gpsEnabled) return null;
      if ((prev.code === "PERMISSION_DENIED" || prev.code === "PERMISSION_DENIED_PERMANENT") && status.permissionGranted) {
        return null;
      }
      return prev;
    });
  }, []);
  reactExports.useEffect(() => {
    if (!isAndroidNative()) return;
    refreshAlarmHealth();
    refreshLocationStatus();
    window.addEventListener("awrad:permissions-changed", refreshAlarmHealth);
    window.addEventListener("awrad:alarm-sync-result", refreshAlarmHealth);
    window.addEventListener("awrad:location-status-changed", refreshLocationStatus);
    return () => {
      window.removeEventListener("awrad:permissions-changed", refreshAlarmHealth);
      window.removeEventListener("awrad:alarm-sync-result", refreshAlarmHealth);
      window.removeEventListener("awrad:location-status-changed", refreshLocationStatus);
    };
  }, [refreshAlarmHealth, refreshLocationStatus]);
  const clearNativeLocationGuard = reactExports.useCallback(() => {
    if (nativeLocationGuardRef.current !== null) {
      window.clearTimeout(nativeLocationGuardRef.current);
      nativeLocationGuardRef.current = null;
    }
  }, []);
  const applyDetectedCoordinates = reactExports.useCallback(
    async (lat, long) => {
      let displayName = "موقعي الحالي";
      let country = "";
      let isoCode = "";
      try {
        if (!navigator.onLine) {
          throw new Error("NO_INTERNET");
        }
        const controller = new AbortController();
        const timeoutId = window.setTimeout(() => controller.abort(), 8e3);
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${long}&accept-language=ar`,
          { signal: controller.signal }
        );
        window.clearTimeout(timeoutId);
        if (res.ok) {
          const data = await res.json();
          const addr = data.address;
          if (addr) {
            const cityPart = addr.city || addr.town || addr.village || addr.state || "";
            country = addr.country || "";
            isoCode = (addr.country_code || "").toUpperCase();
            displayName = [cityPart, country].filter(Boolean).join("، ") || "موقع غير معروف";
          }
        } else {
          throw new Error("GEOCODE_FAILED");
        }
      } catch {
        const nearest = findNearestCity(lat, long, prayerService.getAllCities(), 500);
        if (nearest) {
          displayName = `${nearest.city}، ${nearest.country}`;
          country = nearest.countryEn;
          isoCode = nearest.isoCode;
        }
      }
      const nextLoc = { lat, long, city: displayName, country, isoCode };
      storageService.saveLocation(nextLoc);
      syncScheduleAndAlerts(nextLoc, prayerSettings, /* @__PURE__ */ new Date());
      setIsDetectingLocation(false);
      setIsLoading(false);
      setLocationFeedback(null);
      setShowLocationSheet(false);
      showToast(`تم تحديد موقعك: ${displayName}`);
    },
    [prayerSettings, showToast, syncScheduleAndAlerts]
  );
  reactExports.useEffect(() => {
    const onNativeLocationResult = (evt) => {
      if (!waitingNativeLocationRef.current) return;
      waitingNativeLocationRef.current = false;
      clearNativeLocationGuard();
      const parsed = parseLocationResultDetail(evt.detail);
      if ((parsed == null ? void 0 : parsed.ok) && typeof parsed.lat === "number" && typeof parsed.long === "number") {
        void applyDetectedCoordinates(parsed.lat, parsed.long);
      } else {
        setIsDetectingLocation(false);
        setIsLoading(false);
        const feedback = buildLocationErrorFeedback((parsed == null ? void 0 : parsed.errorCode) ?? "UNAVAILABLE", {
          isAndroid: true
        });
        setLocationFeedback(feedback);
        setShowLocationSheet(true);
      }
    };
    window.addEventListener("awrad:location-result", onNativeLocationResult);
    return () => {
      clearNativeLocationGuard();
      window.removeEventListener("awrad:location-result", onNativeLocationResult);
    };
  }, [applyDetectedCoordinates, clearNativeLocationGuard]);
  const checkMasterSwitch = () => {
    if (!notificationsEnabled) {
      showToast("تم إيقاف التنبيهات من داخل إعدادات التطبيق. يرجى تفعيلها أولاً.", true);
      return false;
    }
    return true;
  };
  const handleUseCurrentLocation = async () => {
    setLocationFeedback(null);
    setIsDetectingLocation(true);
    if (hasAndroidNativeLocation()) {
      waitingNativeLocationRef.current = true;
      clearNativeLocationGuard();
      nativeLocationGuardRef.current = window.setTimeout(() => {
        if (!waitingNativeLocationRef.current) return;
        waitingNativeLocationRef.current = false;
        setIsDetectingLocation(false);
        setIsLoading(false);
        const feedback = buildLocationErrorFeedback("TIMEOUT", { isAndroid: true });
        setLocationFeedback(feedback);
        setShowLocationSheet(true);
      }, 6e4);
      const started = requestAndroidCurrentLocation();
      if (started) return;
      waitingNativeLocationRef.current = false;
      clearNativeLocationGuard();
    }
    if (!navigator.geolocation) {
      setIsDetectingLocation(false);
      const feedback = buildLocationErrorFeedback("UNSUPPORTED", { isAndroid: isAndroidNative() });
      setLocationFeedback(feedback);
      setShowLocationSheet(true);
      return;
    }
    const requestBrowserPosition = (highAccuracy) => navigator.geolocation.getCurrentPosition(
      (pos) => {
        void applyDetectedCoordinates(pos.coords.latitude, pos.coords.longitude);
      },
      (err) => {
        if (!highAccuracy && err.code !== err.PERMISSION_DENIED) {
          requestBrowserPosition(true);
          return;
        }
        setIsDetectingLocation(false);
        setIsLoading(false);
        const feedback = buildLocationErrorFeedback(mapBrowserGeolocationError(err.code), {
          isAndroid: isAndroidNative()
        });
        setLocationFeedback(feedback);
        setShowLocationSheet(true);
      },
      highAccuracy ? { enableHighAccuracy: true, timeout: 15e3, maximumAge: 0 } : { enableHighAccuracy: false, timeout: 12e3, maximumAge: 6e4 }
    );
    requestBrowserPosition(false);
  };
  const handleLocationFeedbackAction = (feedback) => {
    switch (feedback.action) {
      case "open_gps_settings":
        openAndroidLocationSettings();
        break;
      case "open_app_settings":
        openAndroidAppSettings();
        break;
      case "manual_search":
        setLocationFeedback(null);
        setShowLocationSheet(false);
        setShowCitySearch(true);
        break;
      case "retry":
      default:
        void handleUseCurrentLocation();
        break;
    }
  };
  const handleSelectCity = (selected) => {
    setShowCitySearch(false);
    setCityQuery("");
    const displayName = `${selected.city}، ${selected.country}`;
    const nextLoc = {
      lat: selected.lat,
      long: selected.long,
      city: displayName,
      country: selected.countryEn,
      isoCode: selected.isoCode
    };
    storageService.saveLocation(nextLoc);
    syncScheduleAndAlerts(nextLoc, prayerSettings, /* @__PURE__ */ new Date());
    showToast(`تم اختيار: ${selected.city}`);
  };
  const handleUpdateHijriOffset = (delta) => {
    setHijriOffset((prev) => {
      const next = clampHijriOffset(prev + delta);
      storageService.saveHijriOffset(next);
      return next;
    });
  };
  const openCalcModal = () => {
    setDraftCalcSettings({
      ...prayerSettings,
      offsets: { ...prayerSettings.offsets }
    });
    setShowCalcDialog(true);
  };
  const handleSaveCalcSettings = () => {
    const saved = storageService.savePrayerSettings(draftCalcSettings);
    setPrayerSettings(saved);
    syncScheduleAndAlerts(currentLocation, saved, /* @__PURE__ */ new Date());
    setShowCalcDialog(false);
    showToast("تم تحديث إعدادات الحساب والمواقيت");
  };
  const ensureNotificationPermission = async () => {
    if (isAndroidNative()) {
      const health = getAndroidAlarmHealth();
      setAlarmHealth(health);
      if (health && !health.notificationsGranted) {
        requestAndroidNotificationPermission();
        showToast("يرجى السماح بإذن الإشعارات ليصل الأذان والتذكيرات في وقتها.", true);
        setShowAlarmHealthDialog(true);
        return false;
      }
      if (health && (!health.exactAlarmsGranted || !health.fullScreenIntentGranted || !health.batteryOptimizationIgnored)) {
        showToast("لضمان عمل الأذان في وقته بدقة، يرجى إكمال أذونات التنبيهات.", true);
        setShowAlarmHealthDialog(true);
      }
      return true;
    }
    const status = await requestBrowserNotificationPermission();
    if (status === "denied") {
      showToast("إذن إشعارات المتصفح مرفوض — سيعمل التنبيه داخل التطبيق أثناء فتحه.", true);
      return true;
    }
    if (status === "unsupported") {
      showToast("إشعارات الخلفية غير مدعومة هنا — سيعمل التنبيه أثناء فتح التطبيق");
    }
    return true;
  };
  const handleTogglePrayerAlert = async (prayerKey) => {
    if (!checkMasterSwitch()) return;
    const prayerLabel = isSunriseKey(prayerKey) ? "الشروق" : PRAYER_LABELS_AR[prayerKey];
    const existing = alerts.find((a) => a.relativePrayer === prayerKey);
    if (existing && existing.isActive) {
      const next = alerts.map((a) => a.id === existing.id ? { ...a, isActive: false } : a);
      persistAlerts(next);
      showToast(
        isSunriseKey(prayerKey) ? "تم إيقاف تنبيه وقت الشروق" : `تم إيقاف منبه ${prayerLabel}`
      );
      return;
    }
    const ok = await ensureNotificationPermission();
    if (!ok) return;
    const now2 = /* @__PURE__ */ new Date();
    if (existing) {
      const offset = clampPreAdhanOffset(existing.offsetMinutes ?? 0);
      const nextPrayerDate2 = prayerService.getNextOccurrenceForPrayer(
        currentLocation.lat,
        currentLocation.long,
        currentLocation.isoCode,
        prayerKey,
        offset,
        now2,
        prayerSettings
      );
      const updated = buildPrayerAlertItem({
        id: existing.id,
        prayerKey,
        nextPrayerDate: nextPrayerDate2,
        offsetMinutes: offset,
        days: existing.days.length > 0 ? existing.days : [...ALL_DAYS],
        isActive: true
      });
      persistAlerts(alerts.map((a) => a.id === existing.id ? updated : a));
      showToast(
        isSunriseKey(prayerKey) ? "تم تفعيل تنبيه وقت الشروق" : `تم تفعيل منبه ${prayerLabel}`
      );
      return;
    }
    const nextPrayerDate = prayerService.getNextOccurrenceForPrayer(
      currentLocation.lat,
      currentLocation.long,
      currentLocation.isoCode,
      prayerKey,
      0,
      now2,
      prayerSettings
    );
    const newAlert = buildPrayerAlertItem({
      id: generateAlertId(alerts.map((a) => a.id)),
      prayerKey,
      nextPrayerDate,
      offsetMinutes: 0,
      days: [...ALL_DAYS],
      isActive: true
    });
    persistAlerts([...alerts, newAlert]);
    showToast(
      isSunriseKey(prayerKey) ? "تم تفعيل تنبيه وقت الشروق" : `تم تفعيل منبه ${prayerLabel}`
    );
  };
  const openAddAlertModal = (existing) => {
    if (!checkMasterSwitch()) return;
    if (existing) {
      setEditingAlert(existing);
      const payloadIdx = ALERT_CONTENTS.indexOf(
        existing.payload
      );
      const titleIdx = ALERT_CONTENTS.indexOf(
        existing.title
      );
      const resolvedIdx = payloadIdx >= 0 ? payloadIdx : titleIdx >= 0 ? titleIdx : 0;
      setAlertContentIdx(resolvedIdx);
      const matchedLabel = ALERT_CONTENTS[resolvedIdx];
      setAlertCustomTitle(
        existing.id !== WIRD_REMINDER_ALERT_ID && !existing.isPrayerBased && existing.title && existing.title !== matchedLabel ? existing.title : ""
      );
      setAlertSilent(Boolean(existing.silent));
      setAlertTimeValue(
        `${String(existing.hour).padStart(2, "0")}:${String(existing.minute).padStart(2, "0")}`
      );
      const normalized = normalizeAlertDays(existing.days);
      setAlertRepeat(existing.isPrayerBased ? true : normalized.length > 0);
      setAlertDays(normalized.length > 0 ? normalized : [...ALL_DAYS]);
      setAlertOffsetMinutes(clampPreAdhanOffset(existing.offsetMinutes ?? 0));
    } else {
      setEditingAlert(null);
      setAlertContentIdx(0);
      setAlertCustomTitle("");
      setAlertSilent(false);
      setAlertTimeValue(getCurrentTimeInputValue());
      setAlertRepeat(true);
      setAlertDays([...ALL_DAYS]);
      setAlertOffsetMinutes(0);
    }
    setShowAddAlertDialog(true);
  };
  const handleEditPrayerAlert = (prayerKey) => {
    const existing = alerts.find((a) => a.relativePrayer === prayerKey);
    if (existing) {
      openAddAlertModal(existing);
    }
  };
  const handleToggleAlertDay = (day) => {
    setAlertDays((prev) => {
      if (prev.includes(day)) {
        return prev.filter((d) => d !== day);
      }
      return [...prev, day].sort((a, b) => a - b);
    });
  };
  const handleSaveAlert = async () => {
    const ok = await ensureNotificationPermission();
    if (!ok) return;
    const now2 = /* @__PURE__ */ new Date();
    if (editingAlert && editingAlert.isPrayerBased && isValidPrayerKey(editingAlert.relativePrayer)) {
      const prayerKey = editingAlert.relativePrayer;
      const offset = clampPreAdhanOffset(alertOffsetMinutes);
      const chosenDays2 = alertDays.length > 0 ? normalizeAlertDays(alertDays) : [...ALL_DAYS];
      const nextPrayerDate = prayerService.getNextOccurrenceForPrayer(
        currentLocation.lat,
        currentLocation.long,
        currentLocation.isoCode,
        prayerKey,
        offset,
        now2,
        prayerSettings
      );
      const updated = buildPrayerAlertItem({
        id: editingAlert.id,
        prayerKey,
        nextPrayerDate,
        offsetMinutes: offset,
        days: chosenDays2,
        isActive: true
      });
      persistAlerts(alerts.map((a) => a.id === editingAlert.id ? updated : a));
      setShowAddAlertDialog(false);
      setEditingAlert(null);
      showToast("تم حفظ التنبيه");
      return;
    }
    const [hourStr, minuteStr] = alertTimeValue.split(":");
    const hour = Math.min(23, Math.max(0, parseInt(hourStr || "0", 10) || 0));
    const minute = Math.min(59, Math.max(0, parseInt(minuteStr || "0", 10) || 0));
    const formattedTime = formatTime12Ar(hour, minute);
    const isWirdReminder = (editingAlert == null ? void 0 : editingAlert.id) === WIRD_REMINDER_ALERT_ID;
    const selectedContent = ALERT_CONTENTS[alertContentIdx] ?? "القرآن";
    const trimmedCustom = alertCustomTitle.trim();
    const title = isWirdReminder ? editingAlert.title : trimmedCustom || selectedContent;
    const payload = isWirdReminder ? "ورد القرآن" : selectedContent;
    const id = editingAlert ? editingAlert.id : generateAlertId(alerts.map((a) => a.id));
    const chosenDays = alertRepeat ? alertDays.length > 0 ? normalizeAlertDays(alertDays) : [...ALL_DAYS] : [];
    let newAlert;
    if (chosenDays.length > 0) {
      const daySummary = formatAlertDaysSummary(chosenDays);
      newAlert = {
        id,
        title,
        timeDisplay: chosenDays.length === 7 ? formattedTime : `${formattedTime} • ${daySummary}`,
        hour,
        minute,
        days: chosenDays,
        isActive: true,
        isPrayerBased: false,
        isAlarm: false,
        triggerDateTime: null,
        relativePrayer: null,
        offsetMinutes: 0,
        payload,
        silent: alertSilent
      };
    } else {
      const triggerDt = new Date(now2.getFullYear(), now2.getMonth(), now2.getDate(), hour, minute);
      if (triggerDt.getTime() <= now2.getTime()) {
        triggerDt.setDate(triggerDt.getDate() + 1);
      }
      newAlert = {
        id,
        title,
        timeDisplay: `${formattedTime} (مرة واحدة)`,
        hour,
        minute,
        days: [],
        isActive: true,
        isPrayerBased: false,
        isAlarm: false,
        triggerDateTime: triggerDt.toISOString(),
        relativePrayer: null,
        offsetMinutes: 0,
        payload,
        silent: alertSilent
      };
    }
    if (isWirdReminder) {
      wirdService.setReminderFromAlerts(true, hour, minute, chosenDays, alertSilent);
    }
    const next = editingAlert ? alerts.map((a) => a.id === editingAlert.id ? newAlert : a) : [...alerts, newAlert];
    persistAlerts(next);
    setShowAddAlertDialog(false);
    setEditingAlert(null);
    showToast("تم حفظ التنبيه");
  };
  const handleTestReminder = async () => {
    const ok = await ensureNotificationPermission();
    if (!ok) return;
    if (scheduleAndroidTestReminder(5)) {
      showToast("سيصلك تنبيه تجريبي بعد ٥ ثوانٍ (مع زر التأجيل)");
      return;
    }
    showToast("تم إرسال تنبيه تجريبي");
    if (typeof Notification !== "undefined" && Notification.permission === "granted") {
      try {
        const n = new Notification("تنبيه تجريبي — أوراد", {
          body: "التنبيهات المخصصة تعمل بنجاح. اضغط لفتح أذكار الصباح.",
          icon: "/icon.png"
        });
        n.onclick = () => {
          window.focus();
          onNavigate == null ? void 0 : onNavigate({ name: "azkar", initialCategory: "sabah" });
        };
      } catch {
      }
    }
  };
  const handleDeleteAlert = (id) => {
    if (id === WIRD_REMINDER_ALERT_ID) {
      wirdService.setReminderFromAlerts(false);
    }
    persistAlerts(alerts.filter((a) => a.id !== id));
    showToast("تم حذف التنبيه");
  };
  const handleToggleAlert = async (alert, isActive) => {
    if (isActive && !checkMasterSwitch()) return;
    if (isActive) {
      const ok = await ensureNotificationPermission();
      if (!ok) return;
    }
    if (alert.id === WIRD_REMINDER_ALERT_ID) {
      wirdService.setReminderFromAlerts(isActive, alert.hour, alert.minute, alert.days, alert.silent);
    }
    const next = alerts.map((a) => {
      if (a.id !== alert.id) return a;
      if (isActive && a.isPrayerBased && isValidPrayerKey(a.relativePrayer)) {
        const nextPrayerDate = prayerService.getNextOccurrenceForPrayer(
          currentLocation.lat,
          currentLocation.long,
          currentLocation.isoCode,
          a.relativePrayer,
          a.offsetMinutes ?? 0,
          /* @__PURE__ */ new Date(),
          prayerSettings
        );
        return buildPrayerAlertItem({
          id: a.id,
          prayerKey: a.relativePrayer,
          nextPrayerDate,
          offsetMinutes: a.offsetMinutes ?? 0,
          days: a.days,
          isActive: true
        });
      }
      if (isActive && !a.isPrayerBased && normalizeAlertDays(a.days).length === 0) {
        const now2 = /* @__PURE__ */ new Date();
        const triggerDt = new Date(
          now2.getFullYear(),
          now2.getMonth(),
          now2.getDate(),
          a.hour,
          a.minute
        );
        if (triggerDt.getTime() <= now2.getTime()) {
          triggerDt.setDate(triggerDt.getDate() + 1);
        }
        return { ...a, isActive: true, days: [], triggerDateTime: triggerDt.toISOString() };
      }
      return { ...a, isActive };
    });
    persistAlerts(next);
  };
  const handlePreviewSound = (soundId) => {
    if (playingSound === soundId) {
      stopPreviewAudio();
      return;
    }
    stopPreviewAudio();
    const audio = new Audio(`/alert_sounds/${soundId}.mp3`);
    audio.onended = () => {
      setPlayingSound(null);
      previewAudioRef.current = null;
    };
    previewAudioRef.current = audio;
    setPlayingSound(soundId);
    audio.play().catch(() => {
      setPlayingSound(null);
      showToast("تعذر تشغيل ملف الصوت", true);
    });
  };
  const handleSaveSound = () => {
    storageService.saveSelectedAdhanSound(selectedSound);
    stopPreviewAudio();
    setShowSoundDialog(false);
    showToast("تم حفظ صوت الأذان");
  };
  const filteredCities = reactExports.useMemo(() => prayerService.searchCities(cityQuery), [cityQuery]);
  const methodSummary = reactExports.useMemo(() => {
    var _a;
    const methodLabel = ((_a = CALCULATION_METHOD_OPTIONS.find((m) => m.id === prayerSettings.method)) == null ? void 0 : _a.label) ?? "تلقائي حسب الدولة";
    const madhabLabel = prayerSettings.madhab === "Hanafi" ? "الحنفي" : prayerSettings.madhab === "Shafi" ? "الجمهور" : "مذهب تلقائي";
    return `${methodLabel} · ${madhabLabel}`;
  }, [prayerSettings]);
  const now = /* @__PURE__ */ new Date();
  const cityLabel = city ?? "تحديد الموقع";
  const heroData = (() => {
    if (!prayerTimes) return null;
    const map = prayerService.getPrayerTimesMap(prayerTimes);
    const fallbackTomorrowFajr = tomorrowFajr ?? new Date(prayerTimes.fajr.getTime() + 864e5);
    const nextInfo = computeNextPrayerCountdown(map, fallbackTomorrowFajr, now);
    let prevTime;
    if (nextInfo.isTomorrow) {
      prevTime = map.Isha;
    } else {
      const idx = PRAYER_KEYS.indexOf(nextInfo.prayerKey);
      prevTime = idx <= 0 ? new Date(map.Isha.getTime() - 864e5) : map[PRAYER_KEYS[idx - 1]];
    }
    const totalMs = nextInfo.time.getTime() - prevTime.getTime();
    const elapsedMs = now.getTime() - prevTime.getTime();
    const progressPercent = totalMs > 0 ? Math.max(0, Math.min(100, elapsedMs / totalMs * 100)) : 0;
    return {
      nextInfo,
      progressPercent,
      nextPrayerName: PRAYER_LABELS_AR[nextInfo.prayerKey],
      nextPrayerTime: toArabicDigits(prayerService.formatPrayerTime(nextInfo.time)),
      nextPrayerCountdown: nextInfo.label
    };
  })();
  const scheduleRows = prayerTimes ? (() => {
    const map = prayerService.getPrayerTimesMap(prayerTimes);
    const nextKey = heroData && !heroData.nextInfo.isTomorrow ? heroData.nextInfo.prayerKey : null;
    return PRAYER_KEYS.map((key) => {
      const dt = map[key];
      const alert = alerts.find((a) => a.relativePrayer === key) ?? null;
      return {
        key,
        name: PRAYER_LABELS_AR[key],
        timeFormatted: toArabicDigits(prayerService.formatPrayerTime(dt)),
        isNext: nextKey === key,
        isPassed: dt.getTime() <= now.getTime(),
        icon: getPrayerIcon(key),
        alert
      };
    });
  })() : [];
  const isEditingPrayerAlert = editingAlert !== null && editingAlert.isPrayerBased && isValidPrayerKey(editingAlert.relativePrayer);
  const isEditingWirdReminder = (editingAlert == null ? void 0 : editingAlert.id) === WIRD_REMINDER_ALERT_ID;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-h-screen bg-[var(--canvas)] text-[var(--ink)] flex flex-col pb-24 lg:pb-14", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "lg:hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
      AppBar,
      {
        title: "المواقيت",
        onBack,
        actions: /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => setShowSettingsDialog(true),
            "aria-label": "إعدادات المواقيت",
            className: "w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer",
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(Settings, { className: "w-5 h-5" })
          }
        )
      }
    ) }),
    isLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex-1 flex items-center justify-center py-24", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-9 h-9 border-2 border-[var(--line)] border-t-[var(--primary)] rounded-full animate-spin" }) }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 flex flex-col max-w-6xl w-full mx-auto px-4 sm:px-6 pt-4 sm:pt-6 space-y-5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "hidden lg:flex items-end justify-between gap-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-amiri font-bold text-4xl text-[var(--ink)]", children: "المواقيت" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-[var(--ink-muted)] mt-1", children: "جدول صلوات اليوم، منبه الأذان، والتذكيرات اليومية في مكان واحد." })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5", children: [
          onNavigate && /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => onNavigate({ name: "qibla" }),
              className: "h-10 px-4 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-sm font-bold text-[var(--ink)] inline-flex items-center gap-1.5 hover:bg-[var(--surface-muted)] transition-colors cursor-pointer whitespace-nowrap",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Compass, { className: "w-4 h-4 text-[var(--brass)]" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "اتجاه القبلة" })
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => setShowSettingsDialog(true),
              className: "h-10 px-4 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-sm font-bold text-[var(--ink)] inline-flex items-center gap-1.5 hover:bg-[var(--surface-muted)] transition-colors cursor-pointer whitespace-nowrap",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Settings, { className: "w-4 h-4 text-[var(--ink-muted)]" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "الإعدادات" })
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => openAddAlertModal(),
              className: "h-10 px-4 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] text-sm font-bold inline-flex items-center gap-1.5 hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "w-4 h-4" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تنبيه جديد" })
              ]
            }
          )
        ] })
      ] }),
      alarmHealth && !alarmHealth.allHealthy && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border border-[var(--brass)]/35 bg-[var(--brass-soft)] px-4 py-3.5 flex items-center justify-between gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-2.5 min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-5 h-5 text-[var(--brass)] shrink-0 mt-0.5" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-sm font-bold text-[var(--ink)]", children: [
              "تحتاج ",
              toArabicDigits(alarmHealth.issueCount),
              " ",
              alarmHealth.issueCount === 1 ? "صلاحية" : "صلاحيات",
              " إلى تفعيل"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs text-[var(--ink-muted)] mt-0.5", children: "لضمان عمل الأذان في وقته دون تأخير حتى أثناء إغلاق الشاشة." })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => setShowAlarmHealthDialog(true),
            className: "h-9 px-3.5 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] text-xs font-bold shrink-0 hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap",
            children: "فحص الآن"
          }
        )
      ] }),
      heroData ? /* @__PURE__ */ jsxRuntimeExports.jsx(
        PrayerHeroCard,
        {
          hijriDate: prayerService.getHijriDate(hijriOffset, now),
          gregorianDate: prayerService.getGregorianDate(now),
          cityLabel,
          nextPrayerName: heroData.nextPrayerName,
          nextPrayerTime: heroData.nextPrayerTime,
          nextPrayerCountdown: heroData.nextPrayerCountdown,
          isTomorrow: heroData.nextInfo.isTomorrow,
          progressPercent: heroData.progressPercent,
          methodSummary,
          onChangeLocation: () => setShowLocationSheet(true),
          onOpenCalcSettings: openCalcModal
        }
      ) : /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-8 text-center", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-14 h-14 rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center mx-auto mb-4", children: /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { className: "w-7 h-7" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-bold text-base text-[var(--ink)] mb-1", children: "الرجاء تحديد الموقع لعرض مواقيت الصلاة" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-[var(--ink-muted)] mb-5", children: "يمكنك اختيار موقعك تلقائياً أو البحث عن مدينتك يدوياً." }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => setShowLocationSheet(true),
            className: "inline-flex items-center gap-2 px-5 h-11 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] font-bold text-sm hover:opacity-90 transition-opacity cursor-pointer",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { className: "w-4 h-4" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تحديد الموقع" })
            ]
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex lg:hidden items-center gap-2.5", children: [
        onNavigate && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => onNavigate({ name: "qibla" }),
            className: "flex-1 h-11 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-sm font-bold text-[var(--ink)] inline-flex items-center justify-center gap-1.5 hover:bg-[var(--surface-muted)] transition-colors cursor-pointer",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Compass, { className: "w-4 h-4 text-[var(--brass)]" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "اتجاه القبلة" })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => openAddAlertModal(),
            className: "flex-1 h-11 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] text-sm font-bold inline-flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity cursor-pointer",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "w-4 h-4" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تنبيه جديد" })
            ]
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-12 gap-6 items-start", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "lg:col-span-7", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          PrayerScheduleCard,
          {
            rows: scheduleRows,
            onTogglePrayerAlert: handleTogglePrayerAlert,
            onEditPrayerAlert: handleEditPrayerAlert
          }
        ) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "lg:col-span-5", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          AlertsListCard,
          {
            alerts,
            onAddAlert: () => openAddAlertModal(),
            onEditAlert: (alert) => openAddAlertModal(alert),
            onToggleAlert: handleToggleAlert,
            onRequestDeleteAlert: setAlertToDelete,
            onTestReminder: handleTestReminder
          }
        ) })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      SettingsHubModal,
      {
        open: showSettingsDialog,
        onClose: () => setShowSettingsDialog(false),
        cityLabel,
        methodSummary,
        hijriOffset,
        selectedSoundId: selectedSound,
        alarmHealthSubtitle: alarmHealth ? alarmHealth.allHealthy ? "جميع الصلاحيات مفعّلة" : `تحتاج ${toArabicDigits(alarmHealth.issueCount)} ${alarmHealth.issueCount === 1 ? "صلاحية" : "صلاحيات"} إلى تفعيل` : null,
        onOpenLocation: () => {
          setShowSettingsDialog(false);
          setShowLocationSheet(true);
        },
        onOpenCalc: () => {
          setShowSettingsDialog(false);
          openCalcModal();
        },
        onOpenHijri: () => {
          setShowSettingsDialog(false);
          setShowHijriDialog(true);
        },
        onOpenSound: () => {
          setShowSettingsDialog(false);
          setSelectedSound(storageService.getSelectedAdhanSound());
          setShowSoundDialog(true);
        },
        onOpenAlarmHealth: alarmHealth ? () => {
          setShowSettingsDialog(false);
          refreshAlarmHealth();
          setShowAlarmHealthDialog(true);
        } : void 0
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      AndroidAlarmHealthModal,
      {
        open: showAlarmHealthDialog,
        onClose: () => setShowAlarmHealthDialog(false),
        health: alarmHealth,
        onRefresh: refreshAlarmHealth,
        onToast: showToast
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      LocationSheet,
      {
        open: showLocationSheet,
        onClose: () => {
          if (city && !isDetectingLocation) {
            setShowLocationSheet(false);
            setLocationFeedback(null);
          }
        },
        disableBackdropClose: !city,
        isDetecting: isDetectingLocation,
        feedback: locationFeedback ?? buildStatusWarningFeedback(locationStatus),
        onFeedbackAction: handleLocationFeedbackAction,
        onUseCurrentLocation: handleUseCurrentLocation,
        onOpenCitySearch: () => {
          setLocationFeedback(null);
          setShowLocationSheet(false);
          setShowCitySearch(true);
        }
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      CitySearchSheet,
      {
        open: showCitySearch,
        onClose: () => {
          setShowCitySearch(false);
          setCityQuery("");
        },
        query: cityQuery,
        onQueryChange: setCityQuery,
        cities: filteredCities,
        currentCityLabel: cityLabel,
        onSelectCity: handleSelectCity
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      CalculationSettingsModal,
      {
        open: showCalcDialog,
        onClose: () => setShowCalcDialog(false),
        draft: draftCalcSettings,
        onChange: setDraftCalcSettings,
        onSave: handleSaveCalcSettings
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      HijriAdjustmentModal,
      {
        open: showHijriDialog,
        onClose: () => setShowHijriDialog(false),
        offset: hijriOffset,
        onDelta: handleUpdateHijriOffset
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      SoundSelectionModal,
      {
        open: showSoundDialog,
        onClose: () => {
          stopPreviewAudio();
          setShowSoundDialog(false);
        },
        selectedSound,
        playingSound,
        onSelectSound: setSelectedSound,
        onPreviewSound: handlePreviewSound,
        onSave: handleSaveSound
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      AlertEditorModal,
      {
        open: showAddAlertDialog,
        onClose: () => {
          setShowAddAlertDialog(false);
          setEditingAlert(null);
        },
        editingAlert,
        isEditingPrayerAlert,
        isEditingWirdReminder,
        alertContentIdx,
        onContentIdxChange: setAlertContentIdx,
        alertCustomTitle,
        onCustomTitleChange: setAlertCustomTitle,
        alertSilent,
        onToggleSilent: () => setAlertSilent((s) => !s),
        alertTimeValue,
        onTimeValueChange: setAlertTimeValue,
        alertRepeat,
        onToggleRepeat: () => setAlertRepeat((r) => !r),
        alertDays,
        onToggleDay: handleToggleAlertDay,
        onSelectAllDays: () => setAlertDays([...ALL_DAYS]),
        alertOffsetMinutes,
        onOffsetMinutesChange: setAlertOffsetMinutes,
        onSave: handleSaveAlert
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      DeleteAlertModal,
      {
        alert: alertToDelete,
        onCancel: () => setAlertToDelete(null),
        onConfirm: () => {
          if (alertToDelete) {
            handleDeleteAlert(alertToDelete.id);
          }
          setAlertToDelete(null);
        }
      }
    )
  ] });
};
export {
  NotificationsScreen
};
