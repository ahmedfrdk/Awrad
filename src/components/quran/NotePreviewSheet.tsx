import React, { useEffect } from 'react';
import { MoreHorizontal, PencilLine, StickyNote, Trash2, X } from 'lucide-react';
import { QuranAyah } from '../../types/models';
import { colorIntToHex, toArabicDigits } from '../../utils/arabic';
import { AyahMarker } from './AyahMarker';
import { useBackButton } from '../../utils/backNavigation';

interface NotePreviewSheetProps {
  ayah: QuranAyah | null;
  note: string;
  highlightColor: number;
  onEditNote: () => void;
  onOpenAyahMenu: () => void;
  onDeleteNote: () => void;
  onClose: () => void;
}

/**
 * Sleek Note Preview Sheet shown when the user taps the note badge overlaid on
 * an ayah rosette inside the Mushaf. Displays the verse and full note clearly
 * with direct actions to edit, delete, or open all ayah options.
 */
export const NotePreviewSheet: React.FC<NotePreviewSheetProps> = ({
  ayah,
  note,
  highlightColor,
  onEditNote,
  onOpenAyahMenu,
  onDeleteNote,
  onClose,
}) => {
  useBackButton(Boolean(ayah), onClose);

  useEffect(() => {
    if (!ayah) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ayah, onClose]);

  if (!ayah) return null;

  const hasColor = highlightColor > 0;

  return (
    <div
      className="fixed inset-0 z-[65] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] p-0 sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`ملاحظة على سورة ${ayah.surahName} آية ${ayah.numberInSurah}`}
    >
      <div
        className="w-full sm:max-w-md max-h-[82vh] rounded-t-3xl sm:rounded-2xl bg-[var(--surface)] text-[var(--ink)] border border-[var(--line)] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0">
          <span className="w-10 h-1 rounded-full bg-[var(--line)]" />
        </div>

        {/* Header */}
        <div className="px-5 py-3.5 border-b border-[var(--line)] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center shrink-0">
              <StickyNote className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <h2 className="font-tajawal font-bold text-sm leading-snug flex items-center gap-2">
                <span>ملاحظة على الآية</span>
                {hasColor && (
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: colorIntToHex(highlightColor) }}
                    title="الآية مظللة أيضاً"
                  />
                )}
              </h2>
              <p className="text-[11px] text-[var(--ink-muted)] mt-0.5 tabular-nums">
                سورة {ayah.surahName} · آية {toArabicDigits(ayah.numberInSurah)} · ص{' '}
                {toArabicDigits(ayah.page)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق الملاحظة"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          <div
            className="px-4 py-3 rounded-xl border border-[var(--line)] bg-[var(--canvas)]"
            style={
              hasColor ? { backgroundColor: `${colorIntToHex(highlightColor)}1E` } : undefined
            }
          >
            <p className="font-uthmanic text-lg leading-[2] text-right text-[var(--ink)] line-clamp-3">
              {ayah.text}
              <AyahMarker number={ayah.numberInSurah} color="var(--brass)" />
            </p>
          </div>

          <div className="rounded-xl border-r-4 border-[var(--primary)] bg-[var(--primary-soft)]/45 px-4 py-3.5 space-y-1.5">
            <div className="text-[11px] font-bold text-[var(--primary)]">نص الملاحظة</div>
            <p className="text-sm leading-[1.9] text-[var(--ink)] whitespace-pre-wrap break-words">
              {note}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="px-5 py-3.5 border-t border-[var(--line)] flex items-center gap-2 shrink-0 bg-[var(--surface)]">
          <button
            type="button"
            onClick={onEditNote}
            className="flex-1 h-10 px-3 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:opacity-90 cursor-pointer whitespace-nowrap"
          >
            <PencilLine className="w-3.5 h-3.5" />
            <span>تعديل الملاحظة</span>
          </button>

          <button
            type="button"
            onClick={onOpenAyahMenu}
            className="h-10 px-3 rounded-xl border border-[var(--line)] hover:bg-[var(--surface-muted)] text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <MoreHorizontal className="w-3.5 h-3.5" />
            <span>خيارات الآية</span>
          </button>

          <button
            type="button"
            onClick={onDeleteNote}
            aria-label="حذف الملاحظة"
            title="حذف الملاحظة"
            className="w-10 h-10 rounded-xl border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center justify-center cursor-pointer shrink-0"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
