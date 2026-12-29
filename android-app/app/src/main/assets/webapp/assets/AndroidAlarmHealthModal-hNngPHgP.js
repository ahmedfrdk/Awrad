import { c as createLucideIcon, r as reactExports, bn as openAndroidExactAlarmSettings, bo as openAndroidFullScreenIntentSettings, bp as openAndroidBatterySettings, aA as requestAndroidNotificationPermission, j as jsxRuntimeExports, bl as Clock, bq as Maximize2, X, t as toArabicDigits, I as Play, br as cancelAndroidTestAdhan, bs as scheduleAndroidTestAdhan } from "./index-BJl7sYVU.js";
import { M as Modal } from "./Modal-XqpILMf4.js";
import { S as ShieldCheck, T as TriangleAlert } from "./triangle-alert-EOGgMI1Y.js";
import { C as CircleCheck } from "./circle-check-lg--masV.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$2 = [
  ["path", { d: "M15 7h1a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-2", key: "1sdynx" }],
  ["path", { d: "M6 7H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h1", key: "1gkd3k" }],
  ["path", { d: "m11 7-3 5h4l-3 5", key: "b4a64w" }],
  ["line", { x1: "22", x2: "22", y1: "11", y2: "13", key: "4dh1rd" }]
];
const BatteryCharging = createLucideIcon("battery-charging", __iconNode$2);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [
  ["path", { d: "M10.268 21a2 2 0 0 0 3.464 0", key: "vwvbt9" }],
  [
    "path",
    {
      d: "M17 17H4a1 1 0 0 1-.74-1.673C4.59 13.956 6 12.499 6 8a6 6 0 0 1 .258-1.742",
      key: "178tsu"
    }
  ],
  ["path", { d: "m2 2 20 20", key: "1ooewy" }],
  ["path", { d: "M8.668 3.01A6 6 0 0 1 18 8c0 2.687.77 4.653 1.707 6.05", key: "1hqiys" }]
];
const BellOff = createLucideIcon("bell-off", __iconNode$1);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["path", { d: "M10.268 21a2 2 0 0 0 3.464 0", key: "vwvbt9" }],
  ["path", { d: "M22 8c0-2.3-.8-4.3-2-6", key: "5bb3ad" }],
  [
    "path",
    {
      d: "M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326",
      key: "11g9vi"
    }
  ],
  ["path", { d: "M4 2C2.8 3.7 2 5.7 2 8", key: "tap9e0" }]
];
const BellRing = createLucideIcon("bell-ring", __iconNode);
const AndroidAlarmHealthModal = ({
  open,
  onClose,
  health,
  onRefresh,
  onToast
}) => {
  const [testScheduled, setTestScheduled] = reactExports.useState(false);
  if (!health) return null;
  const items = [
    {
      key: "notifications",
      title: "إذن الإشعارات",
      description: "مطلوب لإظهار الأذان وتذكيرات الأذكار والورد.",
      granted: health.notificationsGranted,
      icon: /* @__PURE__ */ jsxRuntimeExports.jsx(BellRing, { className: "w-5 h-5" }),
      actionLabel: "تفعيل",
      onAction: () => {
        requestAndroidNotificationPermission();
        window.setTimeout(onRefresh, 600);
      }
    },
    {
      key: "exact",
      title: "المنبهات الدقيقة",
      description: "يضمن انطلاق الأذان في الثانية المحددة حتى أثناء وضع السكون.",
      granted: health.exactAlarmsGranted,
      icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "w-5 h-5" }),
      actionLabel: "فتح الإعدادات",
      onAction: openAndroidExactAlarmSettings
    },
    {
      key: "fullscreen",
      title: "إشعار ملء الشاشة",
      description: "يسمح بظهور شاشة إيقاف الأذان فوق شاشة القفل.",
      granted: health.fullScreenIntentGranted,
      icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Maximize2, { className: "w-5 h-5" }),
      actionLabel: "فتح الإعدادات",
      onAction: openAndroidFullScreenIntentSettings
    },
    {
      key: "battery",
      title: "العمل بدون قيود البطارية",
      description: "يمنع النظام من إيقاف منبه الفجر والأذان في الخلفية.",
      granted: health.batteryOptimizationIgnored,
      icon: /* @__PURE__ */ jsxRuntimeExports.jsx(BatteryCharging, { className: "w-5 h-5" }),
      actionLabel: "استثناء",
      onAction: openAndroidBatterySettings
    }
  ];
  const handleScheduleTest = () => {
    if (testScheduled) {
      cancelAndroidTestAdhan();
      setTestScheduled(false);
      onToast("تم إلغاء اختبار الأذان");
      return;
    }
    const ok = scheduleAndroidTestAdhan(30);
    if (ok) {
      setTestScheduled(true);
      onToast("سيعمل اختبار الأذان بعد ٣٠ ثانية — يمكنك إغلاق الشاشة الآن");
      window.setTimeout(() => setTestScheduled(false), 31e3);
    } else {
      onToast("تعذر جدولة اختبار الأذان", true);
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Modal, { open, onClose, maxWidthClass: "max-w-lg", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-[var(--surface)] text-[var(--ink)] flex flex-col max-h-[86vh]", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-6 py-4 border-b border-[var(--line)] flex items-center justify-between shrink-0", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5", children: [
        health.allHealthy ? /* @__PURE__ */ jsxRuntimeExports.jsx(ShieldCheck, { className: "w-5 h-5 text-[var(--primary)]" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-5 h-5 text-[var(--brass)]" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-amiri font-bold text-2xl", children: "صحة المنبهات والصلاحيات" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: onClose,
          "aria-label": "إغلاق",
          className: "w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer",
          children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-5 h-5" })
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-5 sm:p-6 space-y-5 overflow-y-auto flex-1", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "div",
        {
          className: `rounded-xl border px-4 py-3 text-sm ${health.allHealthy ? "bg-[var(--primary-soft)] border-[var(--primary)]/20 text-[var(--primary)]" : "bg-[var(--brass-soft)] border-[var(--brass)]/25 text-[var(--ink)]"}`,
          children: health.allHealthy ? "جميع الصلاحيات مفعّلة — منبهات الأذان والتذكيرات جاهزة للعمل بدقة." : `تحتاج ${toArabicDigits(health.issueCount)} ${health.issueCount === 1 ? "صلاحية" : "صلاحيات"} إلى تفعيل لضمان عمل الأذان في وقته دون انقطاع.`
        }
      ),
      (health.scheduledAlarmCount !== void 0 || health.lastSyncError) && /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: `rounded-xl border px-4 py-3 text-xs space-y-1 ${health.lastSyncError ? "bg-red-500/10 border-red-500/30 text-red-700 dark:text-red-300" : (health.scheduledAlarmCount ?? 0) > 0 ? "bg-[var(--canvas)] border-[var(--line)] text-[var(--ink)]" : "bg-[var(--brass-soft)] border-[var(--brass)]/30 text-[var(--ink)]"}`,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "font-bold flex items-center justify-between gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "حالة جدولة المنبهات في النظام" }),
              health.scheduledAlarmCount !== void 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-bold text-[var(--primary)]", children: [
                toArabicDigits(health.scheduledAlarmCount),
                " منبه مجدول"
              ] })
            ] }),
            health.nextAlarmTriggerMillis && health.nextAlarmTriggerMillis > 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-[var(--ink-muted)]", children: [
              "المنبه القادم:",
              " ",
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-[var(--ink)]", children: health.nextAlarmTitle || "تنبيه" }),
              " ",
              "—",
              " ",
              new Date(health.nextAlarmTriggerMillis).toLocaleString("ar-EG", {
                weekday: "short",
                hour: "numeric",
                minute: "2-digit",
                hour12: true
              }),
              health.lastSyncExact === false ? " (توقيت تقريبي — فعّل المنبهات الدقيقة)" : ""
            ] }) : (health.scheduledAlarmCount ?? 0) === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[var(--ink-muted)]", children: "لا توجد منبهات مجدولة حالياً — تأكد من تفعيل مفتاح التنبيهات وصلاحية المنبهات الدقيقة." }) : null,
            health.lastSyncError && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "font-bold break-words", children: [
              "الخطأ: ",
              health.lastSyncError
            ] })
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "rounded-xl border border-[var(--line)] divide-y divide-[var(--line)] overflow-hidden", children: items.map((item) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "p-4 flex items-start gap-3 bg-[var(--canvas)]",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "div",
              {
                className: `w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${item.granted ? "bg-[var(--primary-soft)] text-[var(--primary)]" : "bg-[var(--brass-soft)] text-[var(--brass)]"}`,
                children: item.icon
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-sm text-[var(--ink)]", children: item.title }),
                item.granted && /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-4 h-4 text-[var(--primary)] shrink-0" })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-[var(--ink-muted)] mt-0.5 leading-relaxed", children: item.description })
            ] }),
            !item.granted && /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: item.onAction,
                className: "h-9 px-3 rounded-lg bg-[var(--primary)] text-white dark:text-[#0B1210] text-xs font-bold shrink-0 hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap",
                children: item.actionLabel
              }
            )
          ]
        },
        item.key
      )) }),
      health.oemSteps.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-xl border border-[var(--line)] bg-[var(--canvas)] p-4 space-y-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-bold text-sm text-[var(--ink)]", children: health.oemBrandTitle }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("ol", { className: "space-y-1.5 text-xs text-[var(--ink-muted)] leading-relaxed list-decimal pr-4", children: health.oemSteps.map((step, idx) => /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: toArabicDigits(step) }, idx)) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: handleScheduleTest,
          className: `w-full h-11 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${testScheduled ? "border border-red-500/40 text-red-600 dark:text-red-400 hover:bg-red-500/10" : "border border-[var(--line)] bg-[var(--surface-muted)] hover:bg-[var(--primary-soft)] hover:text-[var(--primary)] text-[var(--ink)]"}`,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Play, { className: "w-4 h-4" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: testScheduled ? "إلغاء اختبار الأذان المجدول" : "اختبار الأذان بعد ٣٠ ثانية" })
          ]
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "px-6 py-4 border-t border-[var(--line)] shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
      "button",
      {
        type: "button",
        onClick: onClose,
        className: "w-full h-11 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] font-bold text-sm hover:opacity-90 transition-opacity cursor-pointer",
        children: "تم"
      }
    ) })
  ] }) });
};
export {
  AndroidAlarmHealthModal as A,
  BellOff as B,
  BellRing as a
};
