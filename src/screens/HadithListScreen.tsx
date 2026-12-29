import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  ChevronDown,
  Copy,
  Eye,
  EyeOff,
  Heart,
  Image as ImageIcon,
  Minus,
  Plus,
  Share2,
} from 'lucide-react';
import { AppBar } from '../components/AppBar';
import {
  HadithShareCardModal,
  HadithSharePayload,
} from '../components/hadith/HadithShareCardModal';
import {
  favoriteHadithStorage,
  hadithPrefsStorage,
} from '../services/hadithService';
import { Hadith, HadithChapter } from '../types/models';
import { useToast } from '../context/ToastContext';
import { toArabicDigits } from '../utils/arabic';
import {
  formatHadithCountLabel,
  formatHadithForShare,
  splitByHighlightQuery,
  splitHadithIsnad,
} from '../utils/hadithUtils';

interface HadithListScreenProps {
  chapter: HadithChapter;
  bookTitle?: string;
  bookId?: string;
  focusHadithNumber?: number;
  highlightQuery?: string;
  onBack: () => void;
}

const PAGE_SIZE = 30;

const HighlightedText: React.FC<{ text: string; query?: string }> = ({ text, query }) => {
  if (!query || query.trim().length < 2) return <>{text}</>;
  const segments = splitByHighlightQuery(text, query);
  return (
    <>
      {segments.map((seg, i) =>
        seg.highlighted ? (
          <mark
            key={i}
            className="bg-[#D9B96D]/35 text-[var(--ink)] rounded px-0.5 font-semibold"
          >
            {seg.text}
          </mark>
        ) : (
          <React.Fragment key={i}>{seg.text}</React.Fragment>
        )
      )}
    </>
  );
};

export const HadithListScreen: React.FC<HadithListScreenProps> = ({
  chapter,
  bookTitle,
  bookId,
  focusHadithNumber,
  highlightQuery,
  onBack,
}) => {
  const { showToast } = useToast();
  const [fontSize, setFontSize] = useState<number>(() => hadithPrefsStorage.getFontSize());
  const [showIsnadDefault, setShowIsnadDefault] = useState<boolean>(() =>
    hadithPrefsStorage.getShowIsnadDefault()
  );
  const [savedMarkerNumber, setSavedMarkerNumber] = useState<number | null>(() => {
    const lr = hadithPrefsStorage.getLastRead();
    if (lr && bookId && lr.bookId === bookId && lr.chapterId === chapter.id) {
      return lr.hadithNumber;
    }
    return focusHadithNumber ?? chapter.hadiths[0]?.number ?? null;
  });
  const [shareCard, setShareCard] = useState<HadithSharePayload | null>(null);

  const initialVisible = useMemo(() => {
    if (!focusHadithNumber) return PAGE_SIZE;
    const idx = chapter.hadiths.findIndex((h) => h.number === focusHadithNumber);
    if (idx < 0) return PAGE_SIZE;
    return Math.max(PAGE_SIZE, Math.ceil((idx + 1) / PAGE_SIZE) * PAGE_SIZE);
  }, [chapter.hadiths, focusHadithNumber]);

  const [visibleCount, setVisibleCount] = useState<number>(initialVisible);
  const focusedElRef = useRef<HTMLElement | null>(null);

  // Persist initial last-read entry on open without overwriting a saved marker in the same chapter
  useEffect(() => {
    if (!bookId || chapter.hadiths.length === 0) return;
    if (!focusHadithNumber) {
      const existing = hadithPrefsStorage.getLastRead();
      if (existing && existing.bookId === bookId && existing.chapterId === chapter.id) {
        return;
      }
    }
    const targetNum = focusHadithNumber ?? chapter.hadiths[0].number;
    hadithPrefsStorage.saveLastRead({
      bookId,
      bookTitle: bookTitle || 'الحديث الشريف',
      chapterId: chapter.id,
      chapterTitle: chapter.title,
      hadithNumber: targetNum,
    });
  }, [bookId, bookTitle, chapter.id, chapter.title, chapter.hadiths, focusHadithNumber]);

  // Jump directly to the focused hadith when opened from search / jump / resume
  useEffect(() => {
    if (!focusHadithNumber) return;
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        focusedElRef.current?.scrollIntoView({ behavior: 'auto', block: 'center' });
      });
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
    };
  }, [focusHadithNumber]);

  const updateFontSize = (delta: number) => {
    const next = Math.min(30, Math.max(16, fontSize + delta));
    setFontSize(next);
    hadithPrefsStorage.saveFontSize(next);
  };

  const toggleShowIsnadDefault = () => {
    const next = !showIsnadDefault;
    setShowIsnadDefault(next);
    hadithPrefsStorage.saveShowIsnadDefault(next);
    showToast(next ? 'سيتم إظهار السند افتراضياً' : 'سيتم عرض متن الحديث أولاً مع طيّ السند');
  };

  const handleBookmarkPosition = (num: number) => {
    if (!bookId) return;
    hadithPrefsStorage.saveLastRead({
      bookId,
      bookTitle: bookTitle || 'الحديث الشريف',
      chapterId: chapter.id,
      chapterTitle: chapter.title,
      hadithNumber: num,
    });
    setSavedMarkerNumber(num);
    showToast(`تم حفظ موضع القراءة عند حديث رقم ${toArabicDigits(num)}`);
  };

  const visibleHadiths = chapter.hadiths.slice(0, visibleCount);
  const remaining = Math.max(0, chapter.hadiths.length - visibleCount);

  return (
    <div className="min-h-screen bg-[var(--canvas)] text-[var(--ink)] pb-24 lg:pb-14">
      <AppBar
        title={chapter.title}
        subtitle={
          bookTitle && bookTitle !== chapter.title
            ? `${bookTitle} · ${formatHadithCountLabel(chapter.hadiths.length)}`
            : formatHadithCountLabel(chapter.hadiths.length)
        }
        onBack={onBack}
      />

      {/* Sticky compact reading toolbar */}
      <div className="sticky top-14 lg:top-16 z-10 border-b border-[var(--line)] bg-[var(--canvas)]/95 backdrop-blur-md">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-12 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => updateFontSize(-2)}
              disabled={fontSize <= 16}
              aria-label="تصغير الخط"
              className="w-8 h-8 rounded-lg border border-[var(--line)] bg-[var(--surface)] flex items-center justify-center hover:bg-[var(--surface-muted)] disabled:opacity-40 cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs font-bold tabular-nums w-8 text-center text-[var(--ink-muted)]">
              {toArabicDigits(fontSize)}
            </span>
            <button
              type="button"
              onClick={() => updateFontSize(2)}
              disabled={fontSize >= 30}
              aria-label="تكبير الخط"
              className="w-8 h-8 rounded-lg border border-[var(--line)] bg-[var(--surface)] flex items-center justify-center hover:bg-[var(--surface-muted)] disabled:opacity-40 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={toggleShowIsnadDefault}
            className={`h-8 px-3 rounded-lg border text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              showIsnadDefault
                ? 'border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]'
                : 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            {showIsnadDefault ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>{showIsnadDefault ? 'إظهار السند دائماً' : 'عرض المتن أولاً'}</span>
          </button>
        </div>
      </div>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-5 space-y-4">
        {visibleHadiths.map((hadith) => {
          const isFocused = focusHadithNumber === hadith.number;
          return (
            <HadithCard
              key={`${hadith.id}_${hadith.number}`}
              hadith={hadith}
              chapterTitle={chapter.title}
              bookTitle={bookTitle}
              fontSize={fontSize}
              showIsnadDefault={showIsnadDefault}
              highlightQuery={highlightQuery}
              isFocused={isFocused}
              isSavedMarker={Boolean(bookId && savedMarkerNumber === hadith.number)}
              canSaveMarker={Boolean(bookId)}
              onSaveMarker={() => handleBookmarkPosition(hadith.number)}
              onOpenShareCard={(payload) => setShareCard(payload)}
              cardRef={isFocused ? focusedElRef : undefined}
            />
          );
        })}

        {remaining > 0 && (
          <div className="pt-2 text-center">
            <button
              type="button"
              onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
              className="h-11 px-6 rounded-xl border border-[var(--line)] bg-[var(--surface)] hover:border-[var(--primary)]/50 text-sm font-bold text-[var(--primary)] cursor-pointer"
            >
              عرض المزيد ({formatHadithCountLabel(remaining)} متبقية)
            </button>
          </div>
        )}
      </main>

      <HadithShareCardModal hadith={shareCard} onClose={() => setShareCard(null)} />
    </div>
  );
};

const HadithCard: React.FC<{
  hadith: Hadith;
  chapterTitle: string;
  bookTitle?: string;
  fontSize: number;
  showIsnadDefault: boolean;
  highlightQuery?: string;
  isFocused: boolean;
  isSavedMarker: boolean;
  canSaveMarker: boolean;
  onSaveMarker: () => void;
  onOpenShareCard: (payload: HadithSharePayload) => void;
  cardRef?: React.RefObject<HTMLElement | null>;
}> = ({
  hadith,
  chapterTitle,
  bookTitle,
  fontSize,
  showIsnadDefault,
  highlightQuery,
  isFocused,
  isSavedMarker,
  canSaveMarker,
  onSaveMarker,
  onOpenShareCard,
  cardRef,
}) => {
  const { showToast } = useToast();
  const [isFavorite, setIsFavorite] = useState(() =>
    favoriteHadithStorage.isFavorite(hadith.text)
  );
  const [localIsnadOpen, setLocalIsnadOpen] = useState<boolean | null>(null);

  const parsed = useMemo(() => splitHadithIsnad(hadith.text), [hadith.text]);
  const hasIsnad = Boolean(parsed.isnad);
  const isIsnadExpanded = localIsnadOpen ?? showIsnadDefault;

  const source =
    bookTitle && bookTitle !== chapterTitle ? `${bookTitle} · ${chapterTitle}` : chapterTitle;
  const narratorLabel = hadith.narrator || parsed.narrator;

  const shareText = formatHadithForShare({
    text: parsed.matn,
    narrator: narratorLabel,
    number: hadith.number,
    source,
  });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      showToast('تم نسخ الحديث مع مصدره');
    } catch {
      showToast('تعذر النسخ', true);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ text: shareText });
        return;
      } catch {
        // fallback copy
      }
    }
    try {
      await navigator.clipboard.writeText(shareText);
      showToast('تم نسخ الحديث للمشاركة');
    } catch {
      showToast('تعذر المشاركة', true);
    }
  };

  const handleToggleFavorite = () => {
    const added = favoriteHadithStorage.toggleFavorite({
      text: hadith.text,
      narrator: narratorLabel,
      number: hadith.number,
      source,
    });
    setIsFavorite(added);
    showToast(added ? 'تمت الإضافة للمفضلة' : 'تم الحذف من المفضلة');
  };

  return (
    <article
      ref={cardRef as React.RefObject<HTMLElement>}
      className={`rounded-2xl border p-5 sm:p-6 space-y-4 transition-colors scroll-mt-32 ${
        isFocused
          ? 'border-[var(--primary)] bg-[var(--primary-soft)]/30 ring-1 ring-[var(--primary)]/30'
          : 'border-[var(--line)] bg-[var(--surface)]'
      }`}
    >
      <div className="flex items-center justify-between gap-3 border-b border-[var(--line)] pb-3 text-xs">
        <span className="font-bold text-[var(--primary)] truncate">
          {narratorLabel ? `عن ${narratorLabel}` : source}
        </span>
        <span className="font-bold text-[var(--brass)] tabular-nums shrink-0">
          رقم {toArabicDigits(hadith.number)}
        </span>
      </div>

      {/* Collapsible Isnad chain (Matn shown directly by default) */}
      {hasIsnad && (
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => setLocalIsnadOpen(!isIsnadExpanded)}
            aria-expanded={isIsnadExpanded}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--ink-muted)] hover:text-[var(--primary)] transition-colors cursor-pointer"
          >
            <ChevronDown
              className={`w-4 h-4 transition-transform duration-200 ${
                isIsnadExpanded ? 'rotate-180' : ''
              }`}
            />
            <span>{isIsnadExpanded ? 'إخفاء السند' : 'عرض السند'}</span>
          </button>

          {isIsnadExpanded && (
            <p className="text-[13px] sm:text-sm leading-[1.85] text-[var(--ink-muted)] bg-[var(--canvas)] border border-[var(--line)] rounded-xl px-3.5 py-2.5 select-text">
              <HighlightedText text={parsed.isnad!} query={highlightQuery} />
            </p>
          )}
        </div>
      )}

      {/* Primary Hadith Matn (or full verbatim text when split is unsafe) */}
      <p
        className="font-amiri leading-[2] text-right sm:text-justify select-text text-[var(--ink)]"
        style={{ fontSize: `${fontSize}px` }}
      >
        <HighlightedText text={parsed.matn} query={highlightQuery} />
      </p>

      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--line)]">
        <div>
          {canSaveMarker && (
            <button
              type="button"
              onClick={onSaveMarker}
              aria-label="حفظ موضع القراءة"
              className={`h-8 px-2.5 rounded-lg inline-flex items-center gap-1 text-[11px] font-medium hover:bg-[var(--surface-muted)] cursor-pointer ${
                isSavedMarker ? 'text-[var(--primary)] font-bold' : 'text-[var(--ink-muted)]'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isSavedMarker ? 'fill-current' : ''}`} />
              <span>{isSavedMarker ? 'موضعك الحالي' : 'حفظ الموضع'}</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() =>
              onOpenShareCard({
                text: parsed.matn,
                narrator: narratorLabel,
                number: hadith.number,
                source: bookTitle || chapterTitle,
              })
            }
            aria-label="بطاقة صورة للمشاركة"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)] cursor-pointer"
          >
            <ImageIcon className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => void handleCopy()}
            aria-label="نسخ"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)] cursor-pointer"
          >
            <Copy className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => void handleShare()}
            aria-label="مشاركة"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)] cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleToggleFavorite}
            aria-label={isFavorite ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
            className={`w-9 h-9 rounded-full flex items-center justify-center hover:bg-[var(--surface-muted)] cursor-pointer ${
              isFavorite ? 'text-[var(--brass)]' : 'text-[var(--ink-muted)]'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>
    </article>
  );
};
