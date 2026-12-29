import { c as createLucideIcon, u as useToast, r as reactExports, x as storageService, bt as TASBEEH_PRESETS, j as jsxRuntimeExports, bu as Smartphone, R as RotateCcw, bv as TASBEEH_TARGETS, t as toArabicDigits, C as Check, k as getTodayDateKey, bw as normalizeTasbeehState, bx as resetCurrentTasbeeh, by as recordTasbeehTap } from "./index-BJl7sYVU.js";
import { A as AppBar } from "./AppBar-CXOwm9z9.js";
import { M as Modal } from "./Modal-XqpILMf4.js";
import { P as Pencil } from "./pencil-D5iPWPo3.js";
import "./arrow-right-v0B63ARF.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["path", { d: "m2 8 2 2-2 2 2 2-2 2", key: "sv1b1" }],
  ["path", { d: "m22 8-2 2 2 2-2 2 2 2", key: "101i4y" }],
  ["rect", { width: "8", height: "14", x: "8", y: "5", rx: "1", key: "1oyrl4" }]
];
const Vibrate = createLucideIcon("vibrate", __iconNode);
function loadInitialTasbeehState() {
  const todayKey = getTodayDateKey();
  const legacyCount = storageService.getTasbeehCount();
  try {
    const raw = localStorage.getItem(storageService.keys.TASBEEH_STATE);
    if (!raw) return normalizeTasbeehState(null, todayKey, legacyCount);
    return normalizeTasbeehState(JSON.parse(raw), todayKey, legacyCount);
  } catch {
    return normalizeTasbeehState(null, todayKey, legacyCount);
  }
}
const TasbeehScreen = ({ onBack }) => {
  const { showToast } = useToast();
  const [state, setState] = reactExports.useState(loadInitialTasbeehState);
  const [isVibrationEnabled, setIsVibrationEnabled] = reactExports.useState(
    () => storageService.getTasbeehVib()
  );
  const [cycleNotice, setCycleNotice] = reactExports.useState(null);
  const [showCustomModal, setShowCustomModal] = reactExports.useState(false);
  const [customDraft, setCustomDraft] = reactExports.useState("");
  const cycleTimerRef = reactExports.useRef(null);
  const clearCycleNotice = () => {
    if (cycleTimerRef.current !== null) {
      window.clearTimeout(cycleTimerRef.current);
      cycleTimerRef.current = null;
    }
    setCycleNotice(null);
  };
  reactExports.useEffect(() => {
    return () => {
      if (cycleTimerRef.current !== null) {
        window.clearTimeout(cycleTimerRef.current);
        cycleTimerRef.current = null;
      }
    };
  }, []);
  reactExports.useEffect(() => {
    try {
      localStorage.setItem(storageService.keys.TASBEEH_STATE, JSON.stringify(state));
      const activeCount = state.countsByPreset[state.selectedId] ?? 0;
      storageService.saveTasbeehCount(activeCount);
    } catch {
    }
  }, [state]);
  const vibrate = (ms) => {
    if (isVibrationEnabled && typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate(ms);
    }
  };
  const activePreset = TASBEEH_PRESETS.find((p) => p.id === state.selectedId);
  const activePhrase = state.selectedId === "custom" ? state.customPhrase.trim() || "اذكر الله" : (activePreset == null ? void 0 : activePreset.phrase) ?? TASBEEH_PRESETS[0].phrase;
  const counter = state.countsByPreset[state.selectedId] ?? 0;
  const handleIncrement = () => {
    const todayKey = getTodayDateKey();
    const { nextState, completedCycle, currentCount } = recordTasbeehTap(state, todayKey);
    setState(nextState);
    if (completedCycle) {
      vibrate(80);
      clearCycleNotice();
      setCycleNotice(
        `تمت دورة ${toArabicDigits(state.target)} تسبيحة · الإجمالي الحالي ${toArabicDigits(currentCount)}`
      );
      cycleTimerRef.current = window.setTimeout(() => {
        cycleTimerRef.current = null;
        setCycleNotice(null);
      }, 2600);
    } else {
      vibrate(20);
    }
  };
  const handleReset = () => {
    setState((prev) => resetCurrentTasbeeh(prev));
    clearCycleNotice();
    vibrate(45);
    showToast("تم تصفير عداد هذا الذكر");
  };
  const handleSelectPreset = (id) => {
    if (id === "custom" && !state.customPhrase.trim()) {
      setCustomDraft(state.customPhrase);
      setShowCustomModal(true);
      return;
    }
    setState((prev) => ({ ...prev, selectedId: id }));
    clearCycleNotice();
  };
  const handleSaveCustom = () => {
    const trimmed = customDraft.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      selectedId: "custom",
      customPhrase: trimmed
    }));
    setShowCustomModal(false);
    clearCycleNotice();
  };
  const handleSelectTarget = (targetValue) => {
    setState((prev) => ({ ...prev, target: targetValue }));
    clearCycleNotice();
  };
  const handleToggleVib = () => {
    const next = !isVibrationEnabled;
    setIsVibrationEnabled(next);
    storageService.saveTasbeehVib(next);
  };
  const target = state.target;
  const cycleCount = target > 0 ? counter % target : counter;
  const pct = target > 0 ? cycleCount === 0 && counter > 0 ? 100 : cycleCount / target * 100 : 0;
  const radius = 104;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - pct / 100 * circumference;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-h-screen bg-[var(--canvas)] text-[var(--ink)] pb-24 lg:pb-12 flex flex-col", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      AppBar,
      {
        title: "المسبحة الرقمية",
        onBack,
        actions: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: handleToggleVib,
              "aria-label": "تشغيل أو إيقاف الاهتزاز",
              className: "w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer",
              children: isVibrationEnabled ? /* @__PURE__ */ jsxRuntimeExports.jsx(Vibrate, { className: "w-4 h-4" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Smartphone, { className: "w-4 h-4" })
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: handleReset,
              "aria-label": "تصفير العداد",
              className: "w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer",
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCcw, { className: "w-4 h-4" })
            }
          )
        ] })
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("main", { className: "flex-1 max-w-2xl w-full mx-auto px-4 sm:px-6 py-5 flex flex-col items-center justify-between gap-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-full space-y-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-center flex-wrap gap-2", children: [
          TASBEEH_PRESETS.map((preset) => {
            const active = state.selectedId === preset.id;
            return /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => handleSelectPreset(preset.id),
                className: `h-9 px-3.5 rounded-xl border text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${active ? "border-[var(--primary)] bg-[var(--primary)] text-white dark:text-[#0B1210]" : "border-[var(--line)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]"}`,
                children: preset.label
              },
              preset.id
            );
          }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => {
                setCustomDraft(state.customPhrase);
                setShowCustomModal(true);
              },
              className: `h-9 px-3.5 rounded-xl border text-xs font-bold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer transition-colors ${state.selectedId === "custom" ? "border-[var(--brass)] bg-[var(--brass-soft)] text-[var(--brass)]" : "border-[var(--line)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]"}`,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Pencil, { className: "w-3 h-3" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: state.customPhrase.trim() ? "ذكر مخصص" : "إضافة ذكر" })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center justify-center gap-2", children: TASBEEH_TARGETS.map((p) => /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => handleSelectTarget(p),
            className: `h-9 px-4 rounded-xl border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${target === p ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]" : "border-[var(--line)] bg-[var(--surface)] text-[var(--ink-muted)]"}`,
            children: p === 0 ? "مفتوح" : toArabicDigits(p)
          },
          p
        )) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          onClick: handleIncrement,
          className: "w-full flex-1 min-h-[280px] flex flex-col items-center justify-center gap-5 rounded-3xl border border-transparent hover:border-[var(--line)]/60 transition-colors cursor-pointer select-none",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: (e) => {
                  e.stopPropagation();
                  handleIncrement();
                },
                "aria-label": "اضغط للتسبيح",
                className: "relative w-64 h-64 rounded-full bg-[var(--surface)] border border-[var(--line)] shadow-sm flex flex-col items-center justify-center active:scale-[0.97] transition-transform cursor-pointer select-none",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "svg",
                    {
                      viewBox: "0 0 240 240",
                      className: "absolute inset-0 w-full h-full -rotate-90 pointer-events-none",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(
                          "circle",
                          {
                            cx: "120",
                            cy: "120",
                            r: radius,
                            fill: "none",
                            stroke: "var(--line)",
                            strokeWidth: "4"
                          }
                        ),
                        target > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(
                          "circle",
                          {
                            cx: "120",
                            cy: "120",
                            r: radius,
                            fill: "none",
                            stroke: "var(--primary)",
                            strokeWidth: "5",
                            strokeLinecap: "round",
                            strokeDasharray: circumference,
                            strokeDashoffset: dashOffset,
                            className: "transition-all duration-200"
                          }
                        )
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-amiri font-bold text-7xl leading-none tabular-nums text-[var(--primary)]", children: toArabicDigits(counter) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-[var(--ink-muted)] mt-2", children: target > 0 && cycleCount === 0 && counter > 0 ? "اكتملت الدورة" : "اضغط للتسبيح" })
                ]
              }
            ),
            cycleNotice && /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                role: "status",
                "aria-live": "polite",
                className: "inline-flex items-center gap-1.5 text-xs font-bold text-[var(--primary)] bg-[var(--primary-soft)] px-4 py-2 rounded-xl",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-4 h-4 shrink-0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: cycleNotice })
                ]
              }
            )
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-full text-center space-y-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-amiri text-xl sm:text-2xl leading-[1.9] text-[var(--ink)] px-2", children: activePhrase }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-center gap-3 text-xs text-[var(--ink-muted)] tabular-nums flex-wrap", children: [
          target > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
            "الدورة: ",
            /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "text-[var(--ink)]", children: toArabicDigits(cycleCount) }),
            " /",
            " ",
            toArabicDigits(target)
          ] }),
          target > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { "aria-hidden": "true", children: "·" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
            "اليوم: ",
            /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "text-[var(--primary)]", children: toArabicDigits(state.dailyTotal) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { "aria-hidden": "true", children: "·" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
            "الإجمالي الكلي:",
            " ",
            /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "text-[var(--ink)]", children: toArabicDigits(state.lifetimeTotal) })
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      Modal,
      {
        open: showCustomModal,
        onClose: () => setShowCustomModal(false),
        maxWidthClass: "max-w-sm",
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-6 space-y-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-bold text-base", children: "ذكر مخصص للمسبحة" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "textarea",
            {
              value: customDraft,
              onChange: (e) => setCustomDraft(e.target.value),
              rows: 3,
              maxLength: 180,
              placeholder: "مثال: رَبِّ اغْفِرْ لِي وَتُبْ عَلَيَّ",
              "aria-label": "نص الذكر المخصص",
              className: "w-full p-3.5 rounded-xl border border-[var(--line)] bg-[var(--canvas)] text-sm focus:outline-none focus:border-[var(--primary)] resize-none"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                disabled: !customDraft.trim(),
                onClick: handleSaveCustom,
                className: "flex-1 h-10 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] text-sm font-bold disabled:opacity-40 cursor-pointer",
                children: "حفظ واستخدام"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => setShowCustomModal(false),
                className: "h-10 px-4 rounded-xl border border-[var(--line)] text-sm text-[var(--ink-muted)] cursor-pointer",
                children: "إلغاء"
              }
            )
          ] })
        ] })
      }
    )
  ] });
};
export {
  TasbeehScreen
};
