import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Play, Repeat, Square, X } from 'lucide-react';
import { getSurahById } from '../../data/surahsData';
import { HifzRangeSnapshot, clampHifzRange } from '../../utils/hifz';
import { toArabicDigits } from '../../utils/arabic';
import { useBackButton } from '../../utils/backNavigation';

interface HifzModalProps {
  open: boolean;
  surahNumber: number;
  defaultStartAyah: number;
  defaultEndAyah: number;
  hideAyatEnabled: boolean;
  revealedCount: number;
  activeRange: HifzRangeSnapshot | null;
  onToggleHideAyat: (enabled: boolean) => void;
  onRevealAll: () => void;
  onHideAllAgain: () => void;
  onStartRangeLoop: (
    surah: number,
    startAyah: number,
    endAyah: number,
    repeatsPerAyah: number,
    rangeLoops: number
  ) => void;
  onStopRangeLoop: () => void;
  onClose: () => void;
}

const AYAH_REPEATS = [1, 2, 3, 5] as const;
const RANGE_LOOPS = [
  { value: 1, label: '١' },
  { value: 3, label: '٣' },
  { value: 5, label: '٥' },
  { value: 10, label: '١٠' },
  { value: 0, label: '∞' },
] as const;

export const HifzModal: React.FC<HifzModalProps> = ({
  open,
  surahNumber,
  defaultStartAyah,
  defaultEndAyah,
  hideAyatEnabled,
  revealedCount,
  activeRange,
  onToggleHideAyat,
  onRevealAll,
  onHideAllAgain,
  onStartRangeLoop,
  onStopRangeLoop,
  onClose,
}) => {
  const surahMeta = getSurahById(surahNumber);
  const [startDraft, setStartDraft] = useState(String(defaultStartAyah));
  const [endDraft, setEndDraft] = useState(String(defaultEndAyah));
  const [repeatsPerAyah, setRepeatsPerAyah] = useState(2);
  const [rangeLoops, setRangeLoops] = useState(3);

  useBackButton(open, onClose);

  useEffect(() => {
    if (!open) return;
    if (activeRange && activeRange.surah === surahNumber) {
      setStartDraft(String(activeRange.startAyah));
      setEndDraft(String(activeRange.endAyah));
      setRepeatsPerAyah(activeRange.repeatsPerAyah);
      setRangeLoops(activeRange.rangeLoops);
    } else {
      const clamped = clampHifzRange(defaultStartAyah, defaultEndAyah, surahMeta.verseCount);
      setStartDraft(String(clamped.startAyah));
      setEndDraft(String(clamped.endAyah));
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, surahNumber, defaultStartAyah, defaultEndAyah, surahMeta.verseCount, activeRange, onClose]);

  if (!open) return null;

  const parsedStart = parseInt(startDraft, 10);
  const parsedEnd = parseInt(endDraft, 10);
  const clamped = clampHifzRange(
    Number.isFinite(parsedStart) ? parsedStart : defaultStartAyah,
    Number.isFinite(parsedEnd) ? parsedEnd : defaultEndAyah,
    surahMeta.verseCount
  );

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-[2px] p-0 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="وضع الحفظ والمراجعة"
    >
      <div
        className="w-full sm:max-w-md max-h-[88vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-[var(--surface)] text-[var(--ink)] border border-[var(--line)] shadow-2xl p-5 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-tajawal font-bold text-base">وضع الحفظ والمراجعة</h2>
            <p className="text-xs text-[var(--ink-muted)] mt-0.5 tabular-nums">
              سورة {surahMeta.arabicName} · {toArabicDigits(surahMeta.verseCount)} آية
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Hide/Reveal Ayat for Self-Recitation */}
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--canvas)] p-4 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              {hideAyatEnabled ? (
                <EyeOff className="w-4 h-4 text-[var(--primary)] shrink-0" />
              ) : (
                <Eye className="w-4 h-4 text-[var(--brass)] shrink-0" />
              )}
              <div>
                <div className="text-sm font-bold">إخفاء الآيات للتسميع</div>
                <div className="text-[11px] text-[var(--ink-muted)] mt-0.5">
                  اضغط على أي آية مخفية لكشفها ومراجعة حفظك
                </div>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={hideAyatEnabled}
              aria-label="تفعيل إخفاء الآيات"
              onClick={() => onToggleHideAyat(!hideAyatEnabled)}
              className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${
                hideAyatEnabled ? 'bg-[var(--primary)]' : 'bg-[var(--line)]'
              }`}
            >
              <span
                className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${
                  hideAyatEnabled ? 'left-0.5' : 'right-0.5'
                }`}
              />
            </button>
          </div>

          {hideAyatEnabled && (
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={onRevealAll}
                className="flex-1 h-9 rounded-lg border border-[var(--line)] bg-[var(--surface)] text-xs font-bold text-[var(--primary)] hover:bg-[var(--primary-soft)]/50 cursor-pointer"
              >
                كشف آيات الصفحة
              </button>
              {revealedCount > 0 && (
                <button
                  type="button"
                  onClick={onHideAllAgain}
                  className="flex-1 h-9 rounded-lg border border-[var(--line)] bg-[var(--surface)] text-xs font-medium text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer"
                >
                  إخفاء الكل مجدداً
                </button>
              )}
            </div>
          )}
        </div>

        {/* Audio Range Repeat Loop */}
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--canvas)] p-4 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold">
              <Repeat className="w-4 h-4 text-[var(--primary)]" />
              <span>تكرار مقطع صوتي للحفظ</span>
            </div>
            {activeRange && (
              <span className="text-[11px] font-bold text-[var(--brass)] tabular-nums">
                نشط ({toArabicDigits(activeRange.startAyah)}–{toArabicDigits(activeRange.endAyah)})
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1 text-xs">
              <span className="text-[var(--ink-muted)] font-medium">من آية</span>
              <input
                type="number"
                inputMode="numeric"
                min={1}
                max={surahMeta.verseCount}
                value={startDraft}
                onChange={(e) => setStartDraft(e.target.value)}
                onBlur={() => setStartDraft(String(clamped.startAyah))}
                className="w-full h-10 px-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-sm font-bold tabular-nums focus:outline-none focus:border-[var(--primary)]"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="text-[var(--ink-muted)] font-medium">إلى آية</span>
              <input
                type="number"
                inputMode="numeric"
                min={1}
                max={surahMeta.verseCount}
                value={endDraft}
                onChange={(e) => setEndDraft(e.target.value)}
                onBlur={() => setEndDraft(String(clamped.endAyah))}
                className="w-full h-10 px-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-sm font-bold tabular-nums focus:outline-none focus:border-[var(--primary)]"
              />
            </label>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs text-[var(--ink-muted)] font-medium">تكرار كل آية</div>
            <div className="grid grid-cols-4 gap-1.5">
              {AYAH_REPEATS.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRepeatsPerAyah(r)}
                  className={`h-9 rounded-lg border text-xs font-bold tabular-nums cursor-pointer ${
                    repeatsPerAyah === r
                      ? 'border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]'
                      : 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink-muted)]'
                  }`}
                >
                  {toArabicDigits(r)}×
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs text-[var(--ink-muted)] font-medium">عدد دورات المقطع</div>
            <div className="grid grid-cols-5 gap-1.5">
              {RANGE_LOOPS.map((l) => (
                <button
                  key={l.value}
                  type="button"
                  onClick={() => setRangeLoops(l.value)}
                  className={`h-9 rounded-lg border text-xs font-bold tabular-nums cursor-pointer ${
                    rangeLoops === l.value
                      ? 'border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]'
                      : 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink-muted)]'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                onStartRangeLoop(
                  surahNumber,
                  clamped.startAyah,
                  clamped.endAyah,
                  repeatsPerAyah,
                  rangeLoops
                );
                onClose();
              }}
              className="flex-1 h-10 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] text-sm font-bold inline-flex items-center justify-center gap-2 hover:opacity-90 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>
                بدء التكرار ({toArabicDigits(clamped.startAyah)}–{toArabicDigits(clamped.endAyah)})
              </span>
            </button>
            {activeRange && (
              <button
                type="button"
                onClick={() => {
                  onStopRangeLoop();
                  onClose();
                }}
                aria-label="إيقاف التكرار"
                className="h-10 px-3.5 rounded-xl border border-red-300 dark:border-red-800/60 bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>إيقاف</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
