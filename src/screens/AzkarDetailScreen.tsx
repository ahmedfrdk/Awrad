import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AArrowDown,
  AArrowUp,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  List,
  RotateCcw,
  Share2,
  Square,
} from 'lucide-react';
import { AppBar } from '../components/AppBar';
import { AzkarShareCardModal } from '../components/azkar/AzkarShareCardModal';
import { azkarService } from '../services/azkarService';
import { AzkarItem } from '../types/models';
import { getArabicCount, getNormalizedMatchRanges, toArabicDigits } from '../utils/arabic';
import {
  buildInitialCounts,
  computeCategoryProgress,
  formatAzkarCountLabel,
  parseZikrSegments,
  stripAzkarBraces,
} from '../utils/azkarUtils';
import { useToast } from '../context/ToastContext';

interface AzkarDetailScreenProps {
  title: string;
  azkarList: AzkarItem[];
  focusIndex?: number;
  highlightQuery?: string;
  onBack: () => void;
}

function renderHighlightedText(text: string, query: string): React.ReactNode {
  const ranges = getNormalizedMatchRanges(text, query);
  if (ranges.length === 0) return text;

  const nodes: React.ReactNode[] = [];
  let cursor = 0;

  ranges.forEach(([start, end], i) => {
    if (start > cursor) {
      nodes.push(text.slice(cursor, start));
    }
    nodes.push(
      <mark
        key={`${start}-${end}-${i}`}
        className="bg-[#E8D08B]/75 dark:bg-[#D9B96D]/35 text-[var(--ink)] rounded-[4px] px-0.5"
      >
        {text.slice(start, end)}
      </mark>
    );
    cursor = end;
  });

  if (cursor < text.length) {
    nodes.push(text.slice(cursor));
  }

  return nodes;
}

export const AzkarDetailScreen: React.FC<AzkarDetailScreenProps> = ({
  title,
  azkarList,
  focusIndex,
  highlightQuery,
  onBack,
}) => {
  const { showToast } = useToast();
  const hasValidFocus =
    typeof focusIndex === 'number' && focusIndex >= 0 && focusIndex < azkarList.length;
  const trimmedHighlight = (highlightQuery || '').trim();

  const [counts, setCounts] = useState<Record<number, number>>(() =>
    azkarService.getCategoryCountsForToday(title, azkarList)
  );
  const [fontSize, setFontSize] = useState<number>(() => azkarService.getAzkarFontSize());
  const [autoAdvance, setAutoAdvance] = useState<boolean>(() => azkarService.getAutoScroll());
  const [focusView, setFocusView] = useState<boolean>(false);
  const [focusIdx, setFocusIdx] = useState<number>(() => {
    if (hasValidFocus) return focusIndex;
    const initial = azkarService.getCategoryCountsForToday(title, azkarList);
    const firstPending = azkarList.findIndex(
      (item, idx) => !item.hideCounter && (initial[idx] ?? item.count ?? 1) > 0
    );
    return firstPending >= 0 ? firstPending : 0;
  });
  const [focusedCardIdx, setFocusedCardIdx] = useState<number | null>(() =>
    hasValidFocus ? focusIndex : null
  );
  const [shareItem, setShareItem] = useState<AzkarItem | null>(null);
  const cardRefs = useRef<Record<number, HTMLElement | null>>({});

  // Sync fresh state if category or focus target changes
  useEffect(() => {
    const loaded = azkarService.getCategoryCountsForToday(title, azkarList);
    setCounts(loaded);
    if (typeof focusIndex === 'number' && focusIndex >= 0 && focusIndex < azkarList.length) {
      setFocusIdx(focusIndex);
      setFocusedCardIdx(focusIndex);
      return;
    }
    setFocusedCardIdx(null);
    const firstPending = azkarList.findIndex(
      (item, idx) => !item.hideCounter && (loaded[idx] ?? item.count ?? 1) > 0
    );
    setFocusIdx(firstPending >= 0 ? firstPending : 0);
  }, [title, azkarList, focusIndex]);

  // Jump directly to the searched dhikr and clear the outer focus ring after 8 seconds
  useEffect(() => {
    if (typeof focusIndex !== 'number' || focusIndex < 0 || focusIndex >= azkarList.length) return;
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        cardRefs.current[focusIndex]?.scrollIntoView({ behavior: 'auto', block: 'center' });
      });
    });
    const clearTimer = window.setTimeout(() => {
      setFocusedCardIdx((prev) => (prev === focusIndex ? null : prev));
    }, 8000);
    return () => {
      window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
      window.clearTimeout(clearTimer);
    };
  }, [title, azkarList.length, focusIndex]);

  const progress = useMemo(
    () => computeCategoryProgress(azkarList, counts),
    [azkarList, counts]
  );

  const persistCounts = (next: Record<number, number>) => {
    azkarService.saveCategoryCountsForToday(title, next);
  };

  const changeFontSize = (delta: number) => {
    const next = Math.min(38, Math.max(18, fontSize + delta));
    setFontSize(next);
    azkarService.saveAzkarFontSize(next);
  };

  const toggleAutoAdvance = () => {
    const next = !autoAdvance;
    setAutoAdvance(next);
    azkarService.saveAutoScroll(next);
    showToast(next ? 'تم تفعيل الانتقال التلقائي' : 'تم إيقاف الانتقال التلقائي');
  };

  const decrement = (idx: number) => {
    const item = azkarList[idx];
    const maxCount = Math.max(1, item?.count || 1);
    const current = counts[idx] ?? maxCount;
    if (current <= 0) return;

    const nextVal = current - 1;
    const nextMap = { ...counts, [idx]: nextVal };
    setCounts(nextMap);
    persistCounts(nextMap);

    if (nextVal === 0) {
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(35);
      }
      const nextPending = azkarList.findIndex(
        (candidate, i) => i > idx && !candidate.hideCounter && (nextMap[i] ?? candidate.count ?? 1) > 0
      );
      const fallbackPending =
        nextPending >= 0
          ? nextPending
          : azkarList.findIndex(
              (candidate, i) => !candidate.hideCounter && (nextMap[i] ?? candidate.count ?? 1) > 0
            );

      if (fallbackPending >= 0) {
        if (focusView && autoAdvance) {
          window.setTimeout(() => setFocusIdx(fallbackPending), 260);
        } else if (!focusView && autoAdvance) {
          window.setTimeout(() => {
            const target = cardRefs.current[fallbackPending];
            if (target) {
              target.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
          }, 220);
        }
      }
    }
  };

  const resetSingle = (e: React.MouseEvent, idx: number) => {
    e.stopPropagation();
    const original = Math.max(1, azkarList[idx]?.count || 1);
    const nextMap = { ...counts, [idx]: original };
    setCounts(nextMap);
    persistCounts(nextMap);
    showToast('تمت إعادة عداد هذا الذكر');
  };

  const resetAll = () => {
    const fresh = buildInitialCounts(azkarList);
    setCounts(fresh);
    azkarService.clearCategoryProgress(title);
    setFocusIdx(0);
    showToast('تمت إعادة ضبط العدادات');
  };

  const handleCopy = async (e: React.MouseEvent, text: string) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(stripAzkarBraces(text));
      showToast('تم نسخ الذكر');
    } catch {
      showToast('تعذر النسخ', true);
    }
  };

  const renderCard = (azkar: AzkarItem, idx: number, isFocusCard = false) => {
    const originalCount = Math.max(1, azkar.count || 1);
    const currentCount = counts[idx] ?? originalCount;
    const isCompleted = currentCount === 0;
    const isSearchFocused = focusedCardIdx === idx;
    const shouldHighlightMatch = hasValidFocus && idx === focusIndex && trimmedHighlight.length >= 2;
    const segments = parseZikrSegments(azkar.text || '');

    return (
      <article
        key={idx}
        ref={(el) => {
          cardRefs.current[idx] = el;
        }}
        data-search-focused={isSearchFocused ? 'true' : undefined}
        onClick={azkar.hideCounter ? undefined : () => decrement(idx)}
        className={`rounded-2xl border p-5 sm:p-6 transition-colors scroll-mt-24 ${
          isFocusCard ? 'min-h-[300px] flex flex-col justify-between' : ''
        } ${
          azkar.hideCounter ? '' : 'cursor-pointer select-none active:scale-[0.996]'
        } ${
          isSearchFocused
            ? isCompleted
              ? 'border-[var(--brass)] ring-2 ring-[var(--brass)]/40 bg-[var(--primary-soft)]/50'
              : 'border-[var(--brass)] ring-2 ring-[var(--brass)]/35 bg-[var(--brass-soft)]/30'
            : isCompleted
              ? 'border-[var(--primary)]/45 bg-[var(--primary-soft)]/50'
              : 'border-[var(--line)] bg-[var(--surface)] hover:border-[var(--primary)]/35'
        }`}
      >
        <div>
          <div className="flex items-center justify-between gap-2 mb-4 text-xs text-[var(--ink-muted)]">
            <span className="tabular-nums font-medium">
              ذكر {toArabicDigits(idx + 1)} من {toArabicDigits(azkarList.length)}
            </span>
            <div className="flex items-center gap-0.5">
              {!azkar.hideCounter && currentCount < originalCount && (
                <button
                  type="button"
                  onClick={(e) => resetSingle(e, idx)}
                  aria-label="إعادة عداد هذا الذكر"
                  className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[var(--surface-muted)] text-[var(--ink-muted)] hover:text-[var(--primary)] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShareItem(azkar);
                }}
                aria-label="مشاركة الذكر كبطاقة"
                className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[var(--surface-muted)] text-[var(--ink-muted)] hover:text-[var(--primary)] cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={(e) => void handleCopy(e, azkar.text)}
                aria-label="نسخ الذكر"
                className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[var(--surface-muted)] text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {segments.map((seg, sIdx) =>
              seg.type === 'header' ? (
                <div
                  key={sIdx}
                  className="font-tajawal font-bold text-sm sm:text-base text-[var(--brass)] text-center my-1"
                >
                  {shouldHighlightMatch ? renderHighlightedText(seg.text, trimmedHighlight) : seg.text}
                </div>
              ) : (
                <p
                  key={sIdx}
                  className="font-amiri text-center text-[var(--ink)] leading-[2.15]"
                  style={{ fontSize: `${fontSize}px` }}
                >
                  {shouldHighlightMatch ? renderHighlightedText(seg.text, trimmedHighlight) : seg.text}
                </p>
              )
            )}
          </div>

          {azkar.fadl && (
            <p className="text-xs sm:text-sm text-[var(--ink-muted)] text-center mt-4 leading-7">
              {shouldHighlightMatch ? renderHighlightedText(azkar.fadl, trimmedHighlight) : azkar.fadl}
            </p>
          )}
        </div>

        {!azkar.hideCounter && (
          <div className="mt-5 pt-4 border-t border-[var(--line)] flex items-center justify-between gap-3">
            <span className="text-xs text-[var(--ink-muted)]">
              {isCompleted ? 'اكتمل الذكر' : 'اضغط في أي مكان بالبطاقة للعد'}
            </span>
            <div
              className={`h-10 px-5 rounded-xl font-bold text-sm inline-flex items-center gap-1.5 tabular-nums transition-colors shrink-0 ${
                isCompleted
                  ? 'bg-[var(--primary)] text-white dark:text-[#0B1210]'
                  : 'bg-[var(--primary-soft)] text-[var(--primary)]'
              }`}
            >
              {isCompleted ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>تم بحمد الله</span>
                </>
              ) : currentCount === originalCount ? (
                getArabicCount(currentCount)
              ) : (
                `متبقي ${toArabicDigits(currentCount)}`
              )}
            </div>
          </div>
        )}
      </article>
    );
  };

  const progressPct =
    progress.countableTotal > 0
      ? Math.round((progress.completedCount / progress.countableTotal) * 100)
      : 0;

  return (
    <div className="min-h-screen bg-[var(--canvas)] text-[var(--ink)] pb-28 lg:pb-16">
      <AppBar
        title={title}
        subtitle={
          progress.countableTotal > 0
            ? `${toArabicDigits(progress.completedCount)} من ${toArabicDigits(progress.countableTotal)} مكتمل`
            : formatAzkarCountLabel(azkarList.length, title)
        }
        onBack={onBack}
        actions={
          progress.countableTotal > 0 ? (
            <button
              type="button"
              onClick={resetAll}
              aria-label="إعادة ضبط الكل"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          ) : null
        }
      />

      <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-4 space-y-4">
        {/* Compact Reader Controls */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl border border-[var(--line)] bg-[var(--surface)]">
            <button
              type="button"
              onClick={() => setFocusView(false)}
              className={`h-8 px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                !focusView
                  ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>قائمة</span>
            </button>
            <button
              type="button"
              onClick={() => setFocusView(true)}
              className={`h-8 px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                focusView
                  ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              <Square className="w-3.5 h-3.5" />
              <span>ذكر واحد</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {progress.countableTotal > 0 && (
              <button
                type="button"
                onClick={toggleAutoAdvance}
                className={`h-9 px-3 rounded-xl border text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  autoAdvance
                    ? 'border-[var(--primary)]/50 bg-[var(--primary-soft)] text-[var(--primary)]'
                    : 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink-muted)]'
                }`}
              >
                {autoAdvance ? 'انتقال تلقائي: مفعّل' : 'انتقال تلقائي'}
              </button>
            )}
            <div className="inline-flex items-center rounded-xl border border-[var(--line)] bg-[var(--surface)]">
              <button
                type="button"
                onClick={() => changeFontSize(-2)}
                aria-label="تصغير الخط"
                className="w-9 h-9 flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                <AArrowDown className="w-4 h-4" />
              </button>
              <span className="w-px h-4 bg-[var(--line)]" aria-hidden="true" />
              <button
                type="button"
                onClick={() => changeFontSize(2)}
                aria-label="تكبير الخط"
                className="w-9 h-9 flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                <AArrowUp className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Thin Daily Progress Bar */}
        {progress.countableTotal > 0 && (
          <div className="w-full h-1.5 rounded-full bg-[var(--line)] overflow-hidden">
            <div
              className="h-full bg-[var(--primary)] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        )}

        {/* Calm Completion Card */}
        {progress.isCompleted && (
          <section className="rounded-2xl border border-[var(--primary)]/45 bg-[var(--primary-soft)]/70 p-6 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-[var(--primary)] text-white dark:text-[#0B1210] mx-auto flex items-center justify-center">
              <Check className="w-6 h-6" />
            </div>
            <h2 className="font-amiri font-bold text-2xl text-[var(--ink)]">
              تقبّل الله منك وأتمّ عليك نعمته
            </h2>
            <p className="text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed">
              أتممت بحمد الله جميع أذكار «{title}» لليوم ({toArabicDigits(progress.countableTotal)} من{' '}
              {toArabicDigits(progress.countableTotal)}).
            </p>
            <div className="flex items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={onBack}
                className="h-10 px-5 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] text-sm font-bold cursor-pointer hover:opacity-90"
              >
                العودة للأذكار
              </button>
              <button
                type="button"
                onClick={resetAll}
                className="h-10 px-4 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-sm font-medium cursor-pointer hover:bg-[var(--surface-muted)]"
              >
                إعادة القراءة
              </button>
            </div>
          </section>
        )}

        {/* Focus View vs List View */}
        {focusView && azkarList.length > 0 ? (
          <div className="space-y-4">
            {renderCard(azkarList[Math.min(focusIdx, azkarList.length - 1)], Math.min(focusIdx, azkarList.length - 1), true)}
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={focusIdx <= 0}
                onClick={() => setFocusIdx((i) => Math.max(0, i - 1))}
                className="h-11 px-4 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-sm font-medium inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
                <span>السابق</span>
              </button>
              <span className="text-xs text-[var(--ink-muted)] tabular-nums">
                {toArabicDigits(Math.min(focusIdx, azkarList.length - 1) + 1)} /{' '}
                {toArabicDigits(azkarList.length)}
              </span>
              <button
                type="button"
                disabled={focusIdx >= azkarList.length - 1}
                onClick={() => setFocusIdx((i) => Math.min(azkarList.length - 1, i + 1))}
                className="h-11 px-4 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-sm font-medium inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
              >
                <span>التالي</span>
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">{azkarList.map((azkar, idx) => renderCard(azkar, idx, false))}</div>
        )}
      </main>

      <AzkarShareCardModal
        item={shareItem}
        categoryTitle={title}
        onClose={() => setShareItem(null)}
      />
    </div>
  );
};
