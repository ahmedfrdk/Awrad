import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Columns2, HardDriveDownload, Headphones, Palette, RotateCcw, Sun } from 'lucide-react';
import { QURAN_PAPER_THEMES, useSettings } from '../../context/SettingsContext';
import { useToast } from '../../context/ToastContext';
import { madinahPageService } from '../../services/madinahPageService';
import { QuranPaperMode } from '../../types/models';
import { toArabicDigits } from '../../utils/arabic';
import { useBackButton } from '../../utils/backNavigation';

interface QuranDisplayPopoverProps {
  open: boolean;
  onOpenTajweedLegend?: () => void;
  onClose: () => void;
}

const PAPER_ORDER: QuranPaperMode[] = ['parchment', 'crisp', 'sepia', 'night'];

type OfflineEditionState = {
  cached: number;
  total: number;
  downloading: boolean;
  progress: number;
};

export const QuranDisplayPopover: React.FC<QuranDisplayPopoverProps> = ({
  open,
  onOpenTajweedLegend,
  onClose,
}) => {
  const {
    quranPaperMode,
    setQuranPaperMode,
    tajweedEnabled,
    setTajweedEnabled,
    twoPageSpread,
    setTwoPageSpread,
    keepScreenAwake,
    setKeepScreenAwake,
    autoFollowAudio,
    setAutoFollowAudio,
    resetQuranSettings,
  } = useSettings();
  const { showToast } = useToast();

  useBackButton(open, onClose);

  const [v2State, setV2State] = useState<OfflineEditionState>({
    cached: 0,
    total: 604,
    downloading: false,
    progress: 0,
  });
  const [v4State, setV4State] = useState<OfflineEditionState>({
    cached: 0,
    total: 604,
    downloading: false,
    progress: 0,
  });
  const abortRef = useRef<{ v2?: AbortController; v4?: AbortController }>({});

  useEffect(() => {
    if (!open) return;
    let active = true;
    Promise.all([
      madinahPageService.getOfflineCacheStatus('v2'),
      madinahPageService.getOfflineCacheStatus('v4'),
    ])
      .then(([s2, s4]) => {
        if (!active) return;
        setV2State((prev) => ({ ...prev, cached: s2.cached, total: s2.total }));
        setV4State((prev) => ({ ...prev, cached: s4.cached, total: s4.total }));
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [open]);

  if (!open) return null;

  const startCache = async (edition: 'v2' | 'v4') => {
    const setState = edition === 'v2' ? setV2State : setV4State;
    const label = edition === 'v2' ? 'المصحف العادي' : 'مصحف التجويد';
    const controller = new AbortController();
    abortRef.current[edition] = controller;
    setState((prev) => ({ ...prev, downloading: true, progress: prev.cached }));

    try {
      await madinahPageService.cacheEditionOffline(
        edition,
        (done, total) => {
          setState((prev) => ({ ...prev, progress: done, total }));
        },
        controller.signal
      );
      const status = await madinahPageService.getOfflineCacheStatus(edition);
      setState({ cached: status.cached, total: status.total, downloading: false, progress: status.cached });
      if (!controller.signal.aborted && status.cached >= status.total) {
        showToast(`تم حفظ ${label} بالكامل في المتصفح للعمل بدون إنترنت`);
      }
    } catch {
      setState((prev) => ({ ...prev, downloading: false }));
      showToast(`تعذر إكمال حفظ ${label}`);
    } finally {
      delete abortRef.current[edition];
    }
  };

  const cancelCache = (edition: 'v2' | 'v4') => {
    abortRef.current[edition]?.abort();
    const setState = edition === 'v2' ? setV2State : setV4State;
    setState((prev) => ({ ...prev, downloading: false }));
  };

  const renderCacheRow = (edition: 'v2' | 'v4', title: string, sizeLabel: string, st: OfflineEditionState) => {
    const isComplete = st.cached >= st.total;
    const pct = st.total > 0 ? Math.round(((st.downloading ? st.progress : st.cached) / st.total) * 100) : 0;

    return (
      <div className="rounded-xl border border-[var(--line)] bg-[var(--canvas)] px-3 py-2.5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-xs font-bold text-[var(--ink)] flex items-center gap-1.5">
              {isComplete && <CheckCircle2 className="w-3.5 h-3.5 text-[#0E7C3A] dark:text-[#4ADE80] shrink-0" />}
              <span className="truncate">{title}</span>
            </div>
            <div className="text-[10px] text-[var(--ink-muted)] mt-0.5">
              {isComplete
                ? `محفوظ بالكامل (${toArabicDigits(st.total)} صفحة)`
                : st.downloading
                ? `جاري الحفظ ${toArabicDigits(st.progress)} / ${toArabicDigits(st.total)} صفحة`
                : `محفوظ ${toArabicDigits(st.cached)} / ${toArabicDigits(st.total)} صفحة · ${sizeLabel}`}
            </div>
          </div>

          {!isComplete && (
            st.downloading ? (
              <button
                type="button"
                onClick={() => cancelCache(edition)}
                className="h-7 px-2.5 rounded-lg border border-[var(--line)] text-[11px] font-bold text-[var(--ink-muted)] cursor-pointer shrink-0"
              >
                إيقاف
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void startCache(edition)}
                className="h-7 px-2.5 rounded-lg bg-[var(--primary)] text-white dark:text-[#0B1210] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
              >
                <HardDriveDownload className="w-3.5 h-3.5" />
                <span>حفظ</span>
              </button>
            )
          )}
        </div>

        {(st.downloading || (st.cached > 0 && !isComplete)) && (
          <div className="h-1.5 w-full rounded-full bg-[var(--line)] overflow-hidden">
            <div
              className="h-full bg-[var(--primary)] transition-all duration-200"
              style={{ width: `${pct}%` }}
            />
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-[65] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[88vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] shadow-2xl p-5 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-tajawal font-bold text-base">مظهر المصحف</h2>
          <button
            type="button"
            onClick={resetQuranSettings}
            className="text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            افتراضي
          </button>
        </div>

        {/* Two-Page Spread (desktop book mode) */}
        <div className="hidden lg:flex items-center justify-between rounded-xl border border-[var(--line)] bg-[var(--canvas)] px-3.5 py-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-[var(--ink)]">
            <Columns2 className="w-4 h-4 text-[var(--brass)]" />
            <span>عرض صفحتين متقابلتين</span>
          </div>
          <button
            type="button"
            onClick={() => setTwoPageSpread(!twoPageSpread)}
            className={`h-7 px-3 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
              twoPageSpread
                ? 'bg-[var(--primary)] text-white dark:text-[#0D1311]'
                : 'border border-[var(--line)] text-[var(--ink-muted)]'
            }`}
          >
            {twoPageSpread ? 'مفعّل' : 'متوقف'}
          </button>
        </div>

        {/* Reading Comfort Toggles: Wake Lock + Auto-follow Audio */}
        <div className="rounded-xl border border-[var(--line)] bg-[var(--canvas)] divide-y divide-[var(--line)]">
          <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
            <div className="flex items-center gap-2 text-xs font-bold text-[var(--ink)] min-w-0">
              <Sun className="w-4 h-4 text-[var(--brass)] shrink-0" />
              <span className="truncate">إبقاء الشاشة مضاءة</span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={keepScreenAwake}
              aria-label="إبقاء الشاشة مضاءة أثناء القراءة"
              onClick={() => setKeepScreenAwake(!keepScreenAwake)}
              className={`relative w-10 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${
                keepScreenAwake ? 'bg-[var(--primary)]' : 'bg-[var(--line)]'
              }`}
            >
              <span
                className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${
                  keepScreenAwake ? 'left-0.5' : 'right-0.5'
                }`}
              />
            </button>
          </div>
          <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
            <div className="flex items-center gap-2 text-xs font-bold text-[var(--ink)] min-w-0">
              <Headphones className="w-4 h-4 text-[var(--primary)] shrink-0" />
              <span className="truncate">متابعة الآية تلقائياً</span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={autoFollowAudio}
              aria-label="متابعة الآية تلقائياً مع التلاوة"
              onClick={() => setAutoFollowAudio(!autoFollowAudio)}
              className={`relative w-10 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${
                autoFollowAudio ? 'bg-[var(--primary)]' : 'bg-[var(--line)]'
              }`}
            >
              <span
                className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${
                  autoFollowAudio ? 'left-0.5' : 'right-0.5'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Two Mushaf Editions Picker */}
        <div className="space-y-2">
          <div className="text-xs font-medium text-[var(--ink-muted)]">نوع المصحف</div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setTajweedEnabled(false)}
              className={`h-14 rounded-xl border text-xs font-medium flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                !tajweedEnabled
                  ? 'border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)] font-bold'
                  : 'border-[var(--line)] text-[var(--ink-muted)] hover:bg-[var(--surface-muted)]'
              }`}
            >
              <span className="font-bold">المصحف العادي</span>
              <span className="text-[10px] opacity-80">محلي · غير مجوّد</span>
            </button>
            <button
              type="button"
              onClick={() => setTajweedEnabled(true)}
              className={`h-14 rounded-xl border text-xs font-medium flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                tajweedEnabled
                  ? 'border-[#0E723B] bg-[#0E723B]/12 text-[#0E723B] dark:border-[#4ADE80]/60 dark:text-[#7CEAA4] font-bold'
                  : 'border-[var(--line)] text-[var(--ink-muted)] hover:bg-[var(--surface-muted)]'
              }`}
            >
              <span className="font-bold inline-flex items-center gap-1">
                <Palette className="w-3.5 h-3.5" />
                <span>مصحف التجويد</span>
              </span>
              <span className="text-[10px] opacity-80">محلي · ملوّن بالأحكام</span>
            </button>
          </div>
          {onOpenTajweedLegend && tajweedEnabled && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenTajweedLegend();
              }}
              className="text-[11px] font-bold text-[var(--primary)] hover:underline cursor-pointer"
            >
              عرض دليل ألوان التجويد ←
            </button>
          )}
        </div>

        {/* Paper Themes */}
        <div className="space-y-2">
          <div className="text-xs font-medium text-[var(--ink-muted)]">لون ورق المصحف</div>
          <div className="grid grid-cols-4 gap-2">
            {PAPER_ORDER.map((mode) => {
              const t = QURAN_PAPER_THEMES[mode];
              const active = quranPaperMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setQuranPaperMode(mode)}
                  className={`flex flex-col items-center gap-1.5 px-1 py-2 rounded-xl border transition-all cursor-pointer ${
                    active ? 'border-[var(--primary)] ring-1 ring-[var(--primary)]' : 'border-[var(--line)]'
                  }`}
                >
                  <span
                    className="w-8 h-8 rounded-full border shrink-0"
                    style={{ backgroundColor: t.bg, borderColor: t.border }}
                  />
                  <span className="text-[10px] font-medium text-center leading-tight">{t.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Local Offline Storage (for Airplane Mode in installed PWA) */}
        <div className="space-y-2">
          <div className="text-xs font-medium text-[var(--ink-muted)]">
            التخزين المحلي في المتصفح (لوضع الطيران)
          </div>
          <div className="space-y-2">
            {renderCacheRow('v2', 'المصحف العادي (QCF V2)', '٩٣ م.ب', v2State)}
            {renderCacheRow('v4', 'مصحف التجويد (QCF V4)', '٤٩ م.ب', v4State)}
          </div>
        </div>

        <p className="text-[11px] text-[var(--ink-muted)] bg-[var(--canvas)] rounded-xl px-3.5 py-2.5 border border-[var(--line)] leading-relaxed">
          المصحفان مدمجان <strong>محلياً بالكامل</strong> داخل التطبيق (جميع الـ ٦٠٤ صفحات) ولا
          يحتاجان لأي خوادم خارجية لعرض <strong>المصحف العادي QCF V2</strong> أو{' '}
          <strong>مصحف التجويد QCF V4</strong>.
        </p>

        <button
          type="button"
          onClick={onClose}
          className="w-full h-10 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] font-bold text-sm cursor-pointer"
        >
          تم
        </button>
      </div>
    </div>
  );
};
