import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Bell,
  BookOpen,
  CalendarClock,
  Check,
  RotateCcw,
  Sparkles,
  Undo2,
  X,
} from 'lucide-react';
import { wirdService } from '../../services/wirdService';
import { useToast } from '../../context/ToastContext';
import { useBackButton } from '../../utils/backNavigation';
import {
  clampPage,
  computeTodayWirdRange,
  DEFAULT_AUTO_TRACK_DELAY_SEC,
  formatWirdPlanSummary,
  isCustomKhatmRange,
  normalizeKhatmRange,
  resolveDailyGoalPages,
  WirdPlanMode,
} from '../../utils/wirdPlan';
import { TOTAL_QURAN_PAGES } from '../../utils/quranLogic';
import { toArabicDigits } from '../../utils/arabic';
import { getPrimarySurahForPage, getSurahsOnPageRange, SURAHS_DATA } from '../../data/surahsData';
import { WeeklyWirdStrip } from './WeeklyWirdStrip';

interface WirdPlanModalProps {
  open: boolean;
  onClose: () => void;
  onStartReading?: (page: number) => void;
}

type RangeInputUnit = 'surah' | 'page';

const MODE_TABS: Array<{ id: WirdPlanMode; label: string }> = [
  { id: 'pages', label: 'بالصفحات' },
  { id: 'juz', label: 'بالأجزاء' },
  { id: 'hizb', label: 'بالأحزاب' },
  { id: 'days', label: 'مدة الختمة' },
];

const JUZ_PRESETS = [
  { label: 'ربع جزء', value: 0.25 },
  { label: 'نصف جزء', value: 0.5 },
  { label: 'جزء', value: 1 },
  { label: 'جزءان', value: 2 },
  { label: '٣ أجزاء', value: 3 },
];

const HIZB_PRESETS = [
  { label: 'نصف حزب', value: 0.5 },
  { label: 'حزب', value: 1 },
  { label: 'حزبان', value: 2 },
  { label: '٤ أحزاب', value: 4 },
];

const DAYS_PRESETS = [
  { label: '15 يوم', value: 15 },
  { label: '30 يوم', value: 30 },
  { label: '60 يوم', value: 60 },
  { label: '90 يوم', value: 90 },
  { label: '120 يوم', value: 120 },
];

const PAGES_PRESETS = [2, 4, 6, 10, 20];

export const WirdPlanModal: React.FC<WirdPlanModalProps> = ({
  open,
  onClose,
  onStartReading,
}) => {
  const { showToast } = useToast();
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useBackButton(open, onClose);

  useBackButton(open, onClose);

  const [mode, setMode] = useState<WirdPlanMode>('pages');
  const [value, setValue] = useState<number>(4);
  const [isCustomRange, setIsCustomRange] = useState<boolean>(false);
  const [rangeUnit, setRangeUnit] = useState<RangeInputUnit>('surah');
  const [startPage, setStartPage] = useState<number>(1);
  const [endPage, setEndPage] = useState<number>(TOTAL_QURAN_PAGES);
  const [startSurahId, setStartSurahId] = useState<number>(1);
  const [endSurahId, setEndSurahId] = useState<number>(114);
  const [autoTrack, setAutoTrack] = useState<boolean>(true);
  const [reminderEnabled, setReminderEnabled] = useState<boolean>(false);
  const [reminderTime, setReminderTime] = useState<string>('20:00');
  const [confirmNewKhatm, setConfirmNewKhatm] = useState<boolean>(false);
  const [, setTick] = useState(0);

  useEffect(() => {
    if (!open) return;
    const cfg = wirdService.getConfig();
    const custom = isCustomKhatmRange(cfg.startPage, cfg.endPage);
    setMode(cfg.mode);
    setValue(cfg.value);
    setIsCustomRange(custom);
    setStartPage(cfg.startPage);
    setEndPage(cfg.endPage);
    setStartSurahId(getPrimarySurahForPage(cfg.startPage).id);
    setEndSurahId(getPrimarySurahForPage(cfg.endPage).id);
    setRangeUnit('surah');
    setAutoTrack(cfg.autoTrack);
    setReminderEnabled(cfg.reminderEnabled);
    setReminderTime(
      `${String(cfg.reminderHour).padStart(2, '0')}:${String(cfg.reminderMinute).padStart(2, '0')}`
    );
    setConfirmNewKhatm(false);
    const unsub = wirdService.subscribe(() => setTick((t) => t + 1));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      unsub();
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const effectiveRange = useMemo(
    () =>
      isCustomRange
        ? normalizeKhatmRange(startPage, endPage)
        : { startPage: 1, endPage: TOTAL_QURAN_PAGES },
    [isCustomRange, startPage, endPage]
  );

  if (!open) return null;

  const rangeTotalPages = Math.max(1, effectiveRange.endPage - effectiveRange.startPage + 1);
  const dailyGoalPages = resolveDailyGoalPages(mode, value, rangeTotalPages);
  const estimatedDaysTotal = Math.ceil(rangeTotalPages / Math.max(1, dailyGoalPages));
  const wirdPage = wirdService.getWirdPage();
  const savedCfg = wirdService.getConfig();
  const rangeWillChange =
    effectiveRange.startPage !== savedCfg.startPage || effectiveRange.endPage !== savedCfg.endPage;
  const todayPages = rangeWillChange ? [] : wirdService.getTodayPages();
  const weekly = wirdService.getWeeklySummary();
  const completedKhatms = wirdService.getCompletedKhatms();
  const previewAnchor = rangeWillChange
    ? effectiveRange.startPage
    : Math.max(effectiveRange.startPage, Math.min(effectiveRange.endPage, wirdService.getTodayRange().startPage));
  const previewRange = computeTodayWirdRange(
    previewAnchor,
    dailyGoalPages,
    todayPages,
    effectiveRange.endPage,
    effectiveRange.startPage
  );
  const startSurahName = getPrimarySurahForPage(effectiveRange.startPage).arabicName;
  const endSurahName = getPrimarySurahForPage(effectiveRange.endPage).arabicName;

  const handleModeSwitch = (nextMode: WirdPlanMode) => {
    setMode(nextMode);
    if (nextMode === 'pages') setValue(4);
    else if (nextMode === 'juz') setValue(1);
    else if (nextMode === 'hizb') setValue(1);
    else setValue(isCustomRange ? Math.min(90, Math.max(7, Math.ceil(rangeTotalPages / 10))) : 30);
  };

  const handleSelectFullQuran = () => {
    setIsCustomRange(false);
    setStartPage(1);
    setEndPage(TOTAL_QURAN_PAGES);
    setStartSurahId(1);
    setEndSurahId(114);
  };

  const handleSelectStartSurah = (id: number) => {
    setStartSurahId(id);
    const { startPage: sp } = getSurahsOnPageRange(id);
    setStartPage(sp);
    if (sp > endPage) {
      const { endPage: ep } = getSurahsOnPageRange(id);
      setEndSurahId(id);
      setEndPage(ep);
    }
  };

  const handleSelectEndSurah = (id: number) => {
    setEndSurahId(id);
    const { endPage: ep } = getSurahsOnPageRange(id);
    setEndPage(ep);
    if (ep < startPage) {
      const { startPage: sp } = getSurahsOnPageRange(id);
      setStartSurahId(id);
      setStartPage(sp);
    }
  };

  const handleChangeStartPage = (raw: string) => {
    const parsed = parseInt(raw, 10);
    if (!Number.isFinite(parsed)) return;
    const sp = clampPage(parsed);
    setStartPage(sp);
    setStartSurahId(getPrimarySurahForPage(sp).id);
  };

  const handleChangeEndPage = (raw: string) => {
    const parsed = parseInt(raw, 10);
    if (!Number.isFinite(parsed)) return;
    const ep = clampPage(parsed);
    setEndPage(ep);
    setEndSurahId(getPrimarySurahForPage(ep).id);
  };

  const handleSave = () => {
    const [hh, mm] = reminderTime.split(':').map((n) => parseInt(n, 10));
    const saved = wirdService.saveConfig({
      mode,
      value,
      startPage: effectiveRange.startPage,
      endPage: effectiveRange.endPage,
      autoTrack,
      autoTrackDelaySec: DEFAULT_AUTO_TRACK_DELAY_SEC,
      reminderEnabled,
      reminderHour: Number.isFinite(hh) ? Math.max(0, Math.min(23, hh)) : 20,
      reminderMinute: Number.isFinite(mm) ? Math.max(0, Math.min(59, mm)) : 0,
    });
    const rangeNotice = isCustomKhatmRange(saved.startPage, saved.endPage)
      ? ` (ص ${toArabicDigits(saved.startPage)} – ${toArabicDigits(saved.endPage)})`
      : '';
    showToast(
      `تم حفظ خطة الورد${rangeNotice}: ${formatWirdPlanSummary(saved.mode, saved.value, saved.dailyGoalPages)}`
    );
    onClose();
  };

  const handleUndo = () => {
    const res = wirdService.undoLastPageRead();
    if (res.removedPage !== null) {
      showToast(`تم التراجع عن تسجيل صفحة ${toArabicDigits(res.removedPage)}`);
    }
  };

  const handleResetToday = () => {
    wirdService.resetTodayWird();
    showToast('تم تصفير صفحات اليوم فقط');
  };

  const handleNewKhatm = () => {
    if (!confirmNewKhatm) {
      setConfirmNewKhatm(true);
      return;
    }
    const isAtEnd = wirdPage >= savedCfg.endPage || wirdService.isKhatmComplete();
    const total = wirdService.startNewKhatm(isAtEnd);
    setConfirmNewKhatm(false);
    showToast(
      isAtEnd
        ? `مبارك! بدأت دورة جديدة (إجمالي الختمات: ${toArabicDigits(total)})`
        : `تم بدء الختمة من صفحة ${toArabicDigits(savedCfg.startPage)}`
    );
    onStartReading?.(savedCfg.startPage);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-[2px] p-0 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="تخصيص خطة الورد اليومي"
    >
      <div
        className="w-full sm:max-w-lg max-h-[90vh] rounded-t-3xl sm:rounded-2xl bg-[var(--surface)] text-[var(--ink)] border border-[var(--line)] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0">
          <span className="w-10 h-1 rounded-full bg-[var(--line)]" />
        </div>

        {/* Header */}
        <div className="px-5 py-3.5 border-b border-[var(--line)] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center shrink-0">
              <CalendarClock className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2 className="font-tajawal font-bold text-base leading-snug">خطة الورد اليومي والختمة</h2>
              <p className="text-xs text-[var(--ink-muted)] mt-0.5 tabular-nums">
                الصفحة التي عليها الدور: {toArabicDigits(wirdPage)} من نطاق {toArabicDigits(savedCfg.startPage)} – {toArabicDigits(savedCfg.endPage)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق خطة الورد"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {/* Live Range Summary */}
          <div className="rounded-2xl border border-[var(--primary)]/25 bg-[var(--primary-soft)]/50 p-4 space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[var(--primary)] inline-flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                <span>{rangeWillChange ? 'بداية الورد بعد الحفظ' : 'وردك اليوم'}</span>
              </span>
              {completedKhatms > 0 && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--brass)] bg-[var(--brass-soft)] px-2 py-0.5 rounded-full">
                  <Award className="w-3 h-3" />
                  <span>{toArabicDigits(completedKhatms)} ختمة مكتملة</span>
                </span>
              )}
            </div>
            <div className="font-tajawal font-bold text-lg tabular-nums">
              من ص {toArabicDigits(previewRange.startPage)} إلى ص {toArabicDigits(previewRange.endPage)}
            </div>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--ink-muted)] tabular-nums">
              <span>{toArabicDigits(formatWirdPlanSummary(mode, value, dailyGoalPages))}</span>
              <span>·</span>
              <span>
                {isCustomRange
                  ? `نطاق ${toArabicDigits(rangeTotalPages)} صفحة (${startSurahName} ← ${endSurahName})`
                  : 'المصحف كاملاً (٦٠٤ صفحة)'}
              </span>
              <span>·</span>
              <span>الإتمام خلال {toArabicDigits(estimatedDaysTotal)} يوم</span>
            </div>
          </div>

          {/* Khatm Range Picker (Full Quran vs Custom Start/End) */}
          <div className="space-y-3 rounded-2xl border border-[var(--line)] bg-[var(--canvas)]/50 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[var(--ink)]">نطاق الختمة</span>
              {isCustomRange && (
                <button
                  type="button"
                  onClick={handleSelectFullQuran}
                  className="text-[11px] font-bold text-[var(--primary)] hover:underline cursor-pointer"
                >
                  إرجاع للمصحف كاملاً
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[var(--surface)] border border-[var(--line)]">
              <button
                type="button"
                data-testid="wird-range-full"
                onClick={handleSelectFullQuran}
                className={`h-9 rounded-lg text-xs transition-colors cursor-pointer whitespace-nowrap ${
                  !isCustomRange
                    ? 'bg-[var(--primary)] text-white dark:text-[#0B1210] font-bold'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)] font-medium'
                }`}
              >
                المصحف كاملاً (١ – ٦٠٤)
              </button>
              <button
                type="button"
                data-testid="wird-range-custom"
                onClick={() => setIsCustomRange(true)}
                className={`h-9 rounded-lg text-xs transition-colors cursor-pointer whitespace-nowrap ${
                  isCustomRange
                    ? 'bg-[var(--primary)] text-white dark:text-[#0B1210] font-bold'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)] font-medium'
                }`}
              >
                تحديد بداية ونهاية
              </button>
            </div>

            {isCustomRange && (
              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-[var(--ink-muted)]">الاختيار بواسطة:</span>
                  <div className="inline-flex rounded-lg border border-[var(--line)] bg-[var(--surface)] p-0.5">
                    <button
                      type="button"
                      onClick={() => setRangeUnit('surah')}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${
                        rangeUnit === 'surah'
                          ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                          : 'text-[var(--ink-muted)]'
                      }`}
                    >
                      السور
                    </button>
                    <button
                      type="button"
                      data-testid="wird-range-by-page"
                      onClick={() => setRangeUnit('page')}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${
                        rangeUnit === 'page'
                          ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                          : 'text-[var(--ink-muted)]'
                      }`}
                    >
                      الصفحات
                    </button>
                  </div>
                </div>

                {rangeUnit === 'surah' ? (
                  <div className="grid grid-cols-2 gap-2.5">
                    <label className="space-y-1 text-xs block">
                      <span className="text-[var(--ink-muted)] font-medium">من سورة</span>
                      <select
                        value={startSurahId}
                        onChange={(e) => handleSelectStartSurah(Number(e.target.value))}
                        aria-label="بداية الختمة من سورة"
                        className="w-full h-10 px-2.5 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-xs font-bold text-[var(--ink)] focus:outline-none focus:border-[var(--primary)]"
                      >
                        {SURAHS_DATA.map((s) => (
                          <option key={s.id} value={s.id}>
                            {toArabicDigits(s.id)}. {s.arabicName} (ص {toArabicDigits(s.startPage)})
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="space-y-1 text-xs block">
                      <span className="text-[var(--ink-muted)] font-medium">إلى سورة</span>
                      <select
                        value={endSurahId}
                        onChange={(e) => handleSelectEndSurah(Number(e.target.value))}
                        aria-label="نهاية الختمة إلى سورة"
                        className="w-full h-10 px-2.5 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-xs font-bold text-[var(--ink)] focus:outline-none focus:border-[var(--primary)]"
                      >
                        {SURAHS_DATA.map((s) => (
                          <option key={s.id} value={s.id}>
                            {toArabicDigits(s.id)}. {s.arabicName} (ص {toArabicDigits(getSurahsOnPageRange(s.id).endPage)})
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5">
                    <label className="space-y-1 text-xs block">
                      <span className="text-[var(--ink-muted)] font-medium">من صفحة</span>
                      <input
                        type="number"
                        min={1}
                        max={TOTAL_QURAN_PAGES}
                        value={startPage}
                        data-testid="wird-start-page-input"
                        onChange={(e) => handleChangeStartPage(e.target.value)}
                        aria-label="بداية الختمة من صفحة"
                        className="w-full h-10 px-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-sm font-bold tabular-nums text-[var(--ink)] focus:outline-none focus:border-[var(--primary)]"
                      />
                    </label>
                    <label className="space-y-1 text-xs block">
                      <span className="text-[var(--ink-muted)] font-medium">إلى صفحة</span>
                      <input
                        type="number"
                        min={1}
                        max={TOTAL_QURAN_PAGES}
                        value={endPage}
                        data-testid="wird-end-page-input"
                        onChange={(e) => handleChangeEndPage(e.target.value)}
                        aria-label="نهاية الختمة إلى صفحة"
                        className="w-full h-10 px-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-sm font-bold tabular-nums text-[var(--ink)] focus:outline-none focus:border-[var(--primary)]"
                      />
                    </label>
                  </div>
                )}

                {rangeWillChange && (
                  <p className="text-[11px] text-[var(--brass)] font-medium leading-relaxed">
                    عند حفظ نطاق جديد سيبدأ دور الورد من صفحة {toArabicDigits(effectiveRange.startPage)} حتى صفحة {toArabicDigits(effectiveRange.endPage)}.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Mode Tabs */}
          <div className="space-y-3">
            <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-[var(--canvas)] border border-[var(--line)]">
              {MODE_TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleModeSwitch(t.id)}
                  className={`h-9 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    mode === t.id
                      ? 'bg-[var(--primary)] text-white dark:text-[#0B1210] font-bold'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {mode === 'pages' && (
              <div className="space-y-2.5">
                <div className="grid grid-cols-5 gap-1.5">
                  {PAGES_PRESETS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setValue(p)}
                      className={`h-9 rounded-lg border text-xs font-bold tabular-nums cursor-pointer whitespace-nowrap ${
                        value === p
                          ? 'border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]'
                          : 'border-[var(--line)] bg-[var(--canvas)] text-[var(--ink-muted)]'
                      }`}
                    >
                      {toArabicDigits(p)} ص
                    </button>
                  ))}
                </div>
                <input
                  type="range"
                  min={1}
                  max={40}
                  value={Math.min(40, Math.max(1, value))}
                  onChange={(e) => setValue(Number(e.target.value))}
                  aria-label="عدد الصفحات اليومية"
                  className="w-full accent-[var(--primary)] cursor-pointer"
                />
              </div>
            )}

            {mode === 'juz' && (
              <div className="flex flex-wrap gap-2">
                {JUZ_PRESETS.map((p) => (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => setValue(p.value)}
                    className={`h-9 px-3.5 rounded-xl border text-xs font-bold cursor-pointer ${
                      value === p.value
                        ? 'border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]'
                        : 'border-[var(--line)] bg-[var(--canvas)] text-[var(--ink-muted)]'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            )}

            {mode === 'hizb' && (
              <div className="flex flex-wrap gap-2">
                {HIZB_PRESETS.map((p) => (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => setValue(p.value)}
                    className={`h-9 px-3.5 rounded-xl border text-xs font-bold cursor-pointer ${
                      value === p.value
                        ? 'border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]'
                        : 'border-[var(--line)] bg-[var(--canvas)] text-[var(--ink-muted)]'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            )}

            {mode === 'days' && (
              <div className="space-y-2.5">
                <div className="flex flex-wrap gap-2">
                  {DAYS_PRESETS.map((p) => (
                    <button
                      key={p.value}
                      type="button"
                      onClick={() => setValue(p.value)}
                      className={`h-8 px-3 rounded-lg border text-xs font-bold tabular-nums cursor-pointer ${
                        value === p.value
                          ? 'border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]'
                          : 'border-[var(--line)] bg-[var(--canvas)] text-[var(--ink-muted)]'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
                <input
                  type="range"
                  min={3}
                  max={180}
                  value={Math.min(180, Math.max(3, value))}
                  onChange={(e) => setValue(Number(e.target.value))}
                  aria-label="عدد أيام الختمة"
                  className="w-full accent-[var(--primary)] cursor-pointer"
                />
              </div>
            )}
          </div>

          {/* Weekly Strip & Quick Actions */}
          <div className="rounded-xl border border-[var(--line)] bg-[var(--canvas)]/60 p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold">التزام آخر ٧ أيام</span>
              <span className="text-[var(--ink-muted)] tabular-nums">
                اليوم: {toArabicDigits(wirdService.getPagesReadToday())} / {toArabicDigits(savedCfg.dailyGoalPages)}
              </span>
            </div>
            <WeeklyWirdStrip days={weekly} />
            <div className="flex items-center justify-between gap-2 pt-1 border-t border-[var(--line)]">
              <button
                type="button"
                onClick={handleUndo}
                disabled={wirdService.getTodayPages().length === 0}
                className="text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--primary)] disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span>تراجع عن آخر صفحة</span>
              </button>
              <button
                type="button"
                onClick={handleResetToday}
                disabled={wirdService.getTodayPages().length === 0}
                className="text-xs font-medium text-[var(--ink-muted)] hover:text-red-500 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>تصفير اليوم</span>
              </button>
            </div>
          </div>

          {/* Auto-Track & Smart Daily Reminder */}
          <div className="rounded-xl border border-[var(--line)] divide-y divide-[var(--line)]">
            <div className="p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <Sparkles className="w-4 h-4 text-[var(--brass)] shrink-0" />
                <div>
                  <div className="text-xs font-bold">التسجيل التلقائي بالترتيب</div>
                  <div className="text-[11px] text-[var(--ink-muted)] mt-0.5 leading-relaxed">
                    يُحتسب فقط للصفحة التي عليها الدور: يدوياً بالزر أو تلقائياً بعد {toArabicDigits(DEFAULT_AUTO_TRACK_DELAY_SEC)} ثانية من القراءة
                  </div>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={autoTrack}
                aria-label="تفعيل التسجيل التلقائي"
                onClick={() => setAutoTrack(!autoTrack)}
                className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${
                  autoTrack ? 'bg-[var(--primary)]' : 'bg-[var(--line)]'
                }`}
              >
                <span
                  className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${
                    autoTrack ? 'left-0.5' : 'right-0.5'
                  }`}
                />
              </button>
            </div>

            <div className="p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Bell className="w-4 h-4 text-[var(--primary)] shrink-0" />
                  <div>
                    <div className="text-xs font-bold">تذكير يومي ذكي بالورد</div>
                    <div className="text-[11px] text-[var(--ink-muted)] mt-0.5">
                      لا يرسل تنبيهاً إذا كنت أتممت وردك اليوم بالفعل
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={reminderEnabled}
                  aria-label="تفعيل التذكير اليومي بالورد"
                  onClick={() => setReminderEnabled(!reminderEnabled)}
                  className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${
                    reminderEnabled ? 'bg-[var(--primary)]' : 'bg-[var(--line)]'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${
                      reminderEnabled ? 'left-0.5' : 'right-0.5'
                    }`}
                  />
                </button>
              </div>
              {reminderEnabled && (
                <div className="flex items-center justify-between pt-1">
                  <label htmlFor="wird-reminder-time" className="text-xs text-[var(--ink-muted)]">
                    وقت التذكير اليومي
                  </label>
                  <input
                    id="wird-reminder-time"
                    type="time"
                    value={reminderTime}
                    onChange={(e) => setReminderTime(e.target.value)}
                    className="h-9 px-3 rounded-lg border border-[var(--line)] bg-[var(--canvas)] text-xs font-bold tabular-nums focus:outline-none focus:border-[var(--primary)]"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Start New Khatm */}
          <button
            type="button"
            onClick={handleNewKhatm}
            className={`w-full h-10 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
              confirmNewKhatm
                ? 'border-red-500 bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400'
                : 'border-[var(--line)] text-[var(--ink-muted)] hover:border-[var(--brass)] hover:text-[var(--brass)]'
            }`}
          >
            {confirmNewKhatm
              ? `اضغط مرة أخرى لتأكيد إعادة الدورة من ص ${toArabicDigits(savedCfg.startPage)}`
              : isCustomKhatmRange(savedCfg.startPage, savedCfg.endPage)
              ? `إعادة الدورة من صفحة ${toArabicDigits(savedCfg.startPage)}`
              : 'بدء ختمة جديدة من سورة الفاتحة'}
          </button>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-[var(--line)] flex items-center gap-2 shrink-0 bg-[var(--surface)]">
          <button
            type="button"
            data-testid="wird-save-plan"
            onClick={handleSave}
            className="flex-1 h-11 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] text-sm font-bold inline-flex items-center justify-center gap-1.5 hover:opacity-90 cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>حفظ خطة الورد</span>
          </button>
        </div>
      </div>
    </div>
  );
};
