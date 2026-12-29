import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, CheckCircle2, Download, Headphones, Play, Search, Sparkles, X } from 'lucide-react';
import { Reciter, Surah } from '../../types/models';
import { UNIFIED_RECITERS } from '../../services/audioService';
import { normalizeArabic, toArabicDigits } from '../../utils/arabic';
import { useBackButton } from '../../utils/backNavigation';

interface ReciterPickerModalProps {
  open: boolean;
  mode: 'play' | 'download';
  surah: Surah | null;
  activeReciterId: string;
  downloadedReciterIds?: Set<string>;
  onSelect: (reciter: Reciter) => void;
  onClose: () => void;
}

type FilterId = 'all' | 'timed' | 'مرتل' | 'مجود';

/**
 * Organized Reciter Picker (bottom sheet on mobile / centered dialog on desktop).
 * Opens directly when tapping Play or Download on a surah so the user picks their
 * preferred reciter immediately without navigating to the Reciters tab first.
 */
export const ReciterPickerModal: React.FC<ReciterPickerModalProps> = ({
  open,
  mode,
  surah,
  activeReciterId,
  downloadedReciterIds,
  onSelect,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterId>('all');
  const listRef = useRef<HTMLDivElement>(null);

  useBackButton(open, onClose);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setFilter('all');

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const filteredReciters = useMemo(() => {
    const q = normalizeArabic(query.trim());
    return UNIFIED_RECITERS.filter((r) => {
      if (filter === 'timed' && !r.qdcId) return false;
      if ((filter === 'مرتل' || filter === 'مجود') && r.style !== filter) return false;
      if (!q) return true;
      return normalizeArabic(r.name).includes(q) || (r.style ? normalizeArabic(r.style).includes(q) : false);
    });
  }, [query, filter]);

  // Keep the currently active reciter gently scrolled into view when opening
  useEffect(() => {
    if (!open || query.trim() || filter !== 'all') return;
    const raf = requestAnimationFrame(() => {
      const container = listRef.current;
      if (!container) return;
      const activeEl = container.querySelector<HTMLElement>('[data-active-reciter="true"]');
      if (!activeEl) return;
      const cRect = container.getBoundingClientRect();
      const eRect = activeEl.getBoundingClientRect();
      const offsetTop = eRect.top - cRect.top + container.scrollTop;
      const target = offsetTop - container.clientHeight / 2 + eRect.height / 2;
      container.scrollTop = Math.max(0, target);
    });
    return () => cancelAnimationFrame(raf);
  }, [open, activeReciterId, query, filter]);

  if (!open || !surah) return null;

  const isPlay = mode === 'play';

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-[2px] p-0 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={isPlay ? `اختيار قارئ لتشغيل سورة ${surah.arabicName}` : `اختيار قارئ لتحميل سورة ${surah.arabicName}`}
    >
      <div
        className="w-full sm:max-w-lg max-h-[86vh] rounded-t-3xl sm:rounded-2xl bg-[var(--surface)] text-[var(--ink)] border border-[var(--line)] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0">
          <span className="w-10 h-1 rounded-full bg-[var(--line)]" />
        </div>

        {/* Header */}
        <div className="px-5 pt-3 pb-3.5 border-b border-[var(--line)] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center shrink-0">
              {isPlay ? <Play className="w-4 h-4 fill-current" /> : <Download className="w-4 h-4" />}
            </span>
            <div className="min-w-0">
              <h2 className="font-tajawal font-bold text-base leading-snug">
                {isPlay ? 'اختر القارئ للاستماع' : 'اختر القارئ للتحميل'}
              </h2>
              <p className="text-xs text-[var(--ink-muted)] truncate mt-0.5 tabular-nums">
                سورة {surah.arabicName} · {surah.type} · {toArabicDigits(surah.verseCount)} آية
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق قائمة القراء"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search + Style Filters */}
        <div className="px-5 py-3 border-b border-[var(--line)] space-y-2.5 bg-[var(--canvas)]/60 shrink-0">
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--ink-muted)] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث باسم الشيخ أو القارئ..."
              aria-label="ابحث باسم القارئ"
              className="w-full h-10 pr-9 pl-9 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--primary)]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="مسح البحث"
                className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] absolute left-1.5 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {(
              [
                { id: 'all', label: `الكل (${UNIFIED_RECITERS.length})` },
                { id: 'مرتل', label: 'مرتل' },
                { id: 'مجود', label: 'مجود' },
                { id: 'timed', label: 'توقيت دقيق ★' },
              ] as Array<{ id: FilterId; label: string }>
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                  filter === f.id
                    ? 'bg-[var(--primary)] text-white dark:text-[#0B1210] font-bold'
                    : 'bg-[var(--surface)] border border-[var(--line)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Reciters List */}
        <div ref={listRef} className="flex-1 overflow-y-auto px-3 py-2.5 space-y-1.5">
          {filteredReciters.length === 0 ? (
            <div className="py-12 text-center text-sm text-[var(--ink-muted)]">
              لا يوجد قارئ مطابق لبحثك.
            </div>
          ) : (
            filteredReciters.map((reciter) => {
              const isActive = reciter.id === activeReciterId;
              const isDownloaded = downloadedReciterIds?.has(reciter.id) ?? false;
              return (
                <button
                  key={reciter.id}
                  type="button"
                  data-active-reciter={isActive ? 'true' : undefined}
                  onClick={() => onSelect(reciter)}
                  className={`w-full rounded-xl border px-3.5 py-3 flex items-center justify-between gap-3 text-right transition-all cursor-pointer ${
                    isActive
                      ? 'border-[var(--primary)] bg-[var(--primary-soft)]/55 shadow-sm'
                      : 'border-[var(--line)] bg-[var(--surface)] hover:border-[var(--primary)]/45 hover:bg-[var(--surface-muted)]/60'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 border ${
                        isActive
                          ? 'bg-[var(--primary)] text-white dark:text-[#0B1210] border-transparent'
                          : 'bg-[var(--canvas)] text-[var(--primary)] border-[var(--line)]'
                      }`}
                    >
                      <Headphones className="w-4 h-4" />
                    </span>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-bold text-sm leading-snug text-[var(--ink)]">
                          {reciter.name}
                        </span>
                        {isActive && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[var(--primary)]/15 text-[var(--primary)]">
                            الحالي
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-[var(--ink-muted)] mt-0.5 flex-wrap">
                        {reciter.style && <span>{reciter.style}</span>}
                        {reciter.qdcId && (
                          <span className="inline-flex items-center gap-0.5 text-[var(--brass)] font-semibold">
                            <Sparkles className="w-3 h-3" />
                            <span>دقة آيات</span>
                          </span>
                        )}
                        {isDownloaded && (
                          <span className="inline-flex items-center gap-0.5 text-[var(--primary)] font-semibold">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>محمّلة</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                      isPlay
                        ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                        : isDownloaded
                        ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                        : 'bg-[var(--canvas)] border border-[var(--line)] text-[var(--ink-muted)]'
                    }`}
                  >
                    {isPlay ? (
                      <Play className="w-3.5 h-3.5 fill-current translate-x-[1px]" />
                    ) : isDownloaded ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Download className="w-3.5 h-3.5" />
                    )}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
