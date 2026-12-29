import React, { useEffect, useRef, useState } from 'react';
import { Check, Pencil, RotateCcw, Smartphone, Vibrate } from 'lucide-react';
import { AppBar } from '../components/AppBar';
import { Modal } from '../components/Modal';
import { storageService } from '../services/storageService';
import { useToast } from '../context/ToastContext';
import { toArabicDigits } from '../utils/arabic';
import {
  TASBEEH_PRESETS,
  TASBEEH_TARGETS,
  TasbeehState,
  getTodayDateKey,
  normalizeTasbeehState,
  recordTasbeehTap,
  resetCurrentTasbeeh,
} from '../utils/azkarUtils';

interface TasbeehScreenProps {
  onBack: () => void;
}

function loadInitialTasbeehState(): TasbeehState {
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

export const TasbeehScreen: React.FC<TasbeehScreenProps> = ({ onBack }) => {
  const { showToast } = useToast();
  const [state, setState] = useState<TasbeehState>(loadInitialTasbeehState);
  const [isVibrationEnabled, setIsVibrationEnabled] = useState(() =>
    storageService.getTasbeehVib()
  );
  const [cycleNotice, setCycleNotice] = useState<string | null>(null);
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customDraft, setCustomDraft] = useState('');
  const cycleTimerRef = useRef<number | null>(null);

  const clearCycleNotice = () => {
    if (cycleTimerRef.current !== null) {
      window.clearTimeout(cycleTimerRef.current);
      cycleTimerRef.current = null;
    }
    setCycleNotice(null);
  };

  useEffect(() => {
    return () => {
      if (cycleTimerRef.current !== null) {
        window.clearTimeout(cycleTimerRef.current);
        cycleTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(storageService.keys.TASBEEH_STATE, JSON.stringify(state));
      const activeCount = state.countsByPreset[state.selectedId] ?? 0;
      storageService.saveTasbeehCount(activeCount);
    } catch {
      // ignore storage quota failure
    }
  }, [state]);

  const vibrate = (ms: number) => {
    if (isVibrationEnabled && typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(ms);
    }
  };

  const activePreset = TASBEEH_PRESETS.find((p) => p.id === state.selectedId);
  const activePhrase =
    state.selectedId === 'custom'
      ? state.customPhrase.trim() || 'اذكر الله'
      : activePreset?.phrase ?? TASBEEH_PRESETS[0].phrase;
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
    showToast('تم تصفير عداد هذا الذكر');
  };

  const handleSelectPreset = (id: string) => {
    if (id === 'custom' && !state.customPhrase.trim()) {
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
      selectedId: 'custom',
      customPhrase: trimmed,
    }));
    setShowCustomModal(false);
    clearCycleNotice();
  };

  const handleSelectTarget = (targetValue: number) => {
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
  const pct =
    target > 0 ? (cycleCount === 0 && counter > 0 ? 100 : (cycleCount / target) * 100) : 0;
  const radius = 104;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (pct / 100) * circumference;

  return (
    <div className="min-h-screen bg-[var(--canvas)] text-[var(--ink)] pb-24 lg:pb-12 flex flex-col">
      <AppBar
        title="المسبحة الرقمية"
        onBack={onBack}
        actions={
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleToggleVib}
              aria-label="تشغيل أو إيقاف الاهتزاز"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer"
            >
              {isVibrationEnabled ? (
                <Vibrate className="w-4 h-4" />
              ) : (
                <Smartphone className="w-4 h-4" />
              )}
            </button>
            <button
              type="button"
              onClick={handleReset}
              aria-label="تصفير العداد"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        }
      />

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 sm:px-6 py-5 flex flex-col items-center justify-between gap-6">
        {/* Dhikr Selector */}
        <div className="w-full space-y-3">
          <div className="flex items-center justify-center flex-wrap gap-2">
            {TASBEEH_PRESETS.map((preset) => {
              const active = state.selectedId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset.id)}
                  className={`h-9 px-3.5 rounded-xl border text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? 'border-[var(--primary)] bg-[var(--primary)] text-white dark:text-[#0B1210]'
                      : 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setCustomDraft(state.customPhrase);
                setShowCustomModal(true);
              }}
              className={`h-9 px-3.5 rounded-xl border text-xs font-bold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                state.selectedId === 'custom'
                  ? 'border-[var(--brass)] bg-[var(--brass-soft)] text-[var(--brass)]'
                  : 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              <Pencil className="w-3 h-3" />
              <span>{state.customPhrase.trim() ? 'ذكر مخصص' : 'إضافة ذكر'}</span>
            </button>
          </div>

          {/* Target selector */}
          <div className="flex items-center justify-center gap-2">
            {TASBEEH_TARGETS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => handleSelectTarget(p)}
                className={`h-9 px-4 rounded-xl border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                  target === p
                    ? 'border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]'
                    : 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink-muted)]'
                }`}
              >
                {p === 0 ? 'مفتوح' : toArabicDigits(p)}
              </button>
            ))}
          </div>
        </div>

        {/* Eyes-free interactive tap area */}
        <div
          onClick={handleIncrement}
          className="w-full flex-1 min-h-[280px] flex flex-col items-center justify-center gap-5 rounded-3xl border border-transparent hover:border-[var(--line)]/60 transition-colors cursor-pointer select-none"
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleIncrement();
            }}
            aria-label="اضغط للتسبيح"
            className="relative w-64 h-64 rounded-full bg-[var(--surface)] border border-[var(--line)] shadow-sm flex flex-col items-center justify-center active:scale-[0.97] transition-transform cursor-pointer select-none"
          >
            <svg
              viewBox="0 0 240 240"
              className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
            >
              <circle
                cx="120"
                cy="120"
                r={radius}
                fill="none"
                stroke="var(--line)"
                strokeWidth="4"
              />
              {target > 0 && (
                <circle
                  cx="120"
                  cy="120"
                  r={radius}
                  fill="none"
                  stroke="var(--primary)"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="transition-all duration-200"
                />
              )}
            </svg>

            <span className="font-amiri font-bold text-7xl leading-none tabular-nums text-[var(--primary)]">
              {toArabicDigits(counter)}
            </span>
            <span className="text-xs text-[var(--ink-muted)] mt-2">
              {target > 0 && cycleCount === 0 && counter > 0
                ? 'اكتملت الدورة'
                : 'اضغط للتسبيح'}
            </span>
          </button>

          {cycleNotice && (
            <div
              role="status"
              aria-live="polite"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--primary)] bg-[var(--primary-soft)] px-4 py-2 rounded-xl"
            >
              <Check className="w-4 h-4 shrink-0" />
              <span>{cycleNotice}</span>
            </div>
          )}
        </div>

        {/* Active phrase & daily/lifetime stats */}
        <div className="w-full text-center space-y-3">
          <div className="font-amiri text-xl sm:text-2xl leading-[1.9] text-[var(--ink)] px-2">
            {activePhrase}
          </div>
          <div className="flex items-center justify-center gap-3 text-xs text-[var(--ink-muted)] tabular-nums flex-wrap">
            {target > 0 && (
              <span>
                الدورة: <strong className="text-[var(--ink)]">{toArabicDigits(cycleCount)}</strong> /{' '}
                {toArabicDigits(target)}
              </span>
            )}
            {target > 0 && <span aria-hidden="true">·</span>}
            <span>
              اليوم: <strong className="text-[var(--primary)]">{toArabicDigits(state.dailyTotal)}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              الإجمالي الكلي:{' '}
              <strong className="text-[var(--ink)]">{toArabicDigits(state.lifetimeTotal)}</strong>
            </span>
          </div>
        </div>
      </main>

      {/* Custom Dhikr Modal */}
      <Modal
        open={showCustomModal}
        onClose={() => setShowCustomModal(false)}
        maxWidthClass="max-w-sm"
      >
        <div className="p-6 space-y-4">
          <h3 className="font-bold text-base">ذكر مخصص للمسبحة</h3>
          <textarea
            value={customDraft}
            onChange={(e) => setCustomDraft(e.target.value)}
            rows={3}
            maxLength={180}
            placeholder="مثال: رَبِّ اغْفِرْ لِي وَتُبْ عَلَيَّ"
            aria-label="نص الذكر المخصص"
            className="w-full p-3.5 rounded-xl border border-[var(--line)] bg-[var(--canvas)] text-sm focus:outline-none focus:border-[var(--primary)] resize-none"
          />
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!customDraft.trim()}
              onClick={handleSaveCustom}
              className="flex-1 h-10 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] text-sm font-bold disabled:opacity-40 cursor-pointer"
            >
              حفظ واستخدام
            </button>
            <button
              type="button"
              onClick={() => setShowCustomModal(false)}
              className="h-10 px-4 rounded-xl border border-[var(--line)] text-sm text-[var(--ink-muted)] cursor-pointer"
            >
              إلغاء
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
