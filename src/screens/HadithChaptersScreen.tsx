import React, { useMemo, useState } from 'react';
import { BookmarkCheck, ChevronLeft, Hash, Search, Trash2, X } from 'lucide-react';
import { AppBar } from '../components/AppBar';
import { Modal } from '../components/Modal';
import {
  getBookMetaById,
  hadithDownloadManager,
  hadithPrefsStorage,
} from '../services/hadithService';
import { normalizeArabic, toArabicDigits } from '../utils/arabic';
import { formatHadithCountLabel, splitByHighlightQuery } from '../utils/hadithUtils';
import { AppRoute, HadithBook, HadithChapter } from '../types/models';
import { useToast } from '../context/ToastContext';

interface HadithChaptersScreenProps {
  book: HadithBook;
  bookId: string;
  onBack: () => void;
  onNavigate: (route: AppRoute) => void;
}

const HighlightedText: React.FC<{ text: string; query: string }> = ({ text, query }) => {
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

export const HadithChaptersScreen: React.FC<HadithChaptersScreenProps> = ({
  book,
  bookId,
  onBack,
  onNavigate,
}) => {
  const { showToast } = useToast();
  const [chapterQuery, setChapterQuery] = useState('');
  const [jumpNumber, setJumpNumber] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [query, setQuery] = useState('');
  const [showDelete, setShowDelete] = useState(false);

  const meta = getBookMetaById(bookId);
  const isBundled = Boolean(meta?.isAsset);
  const lastRead = useMemo(() => hadithPrefsStorage.getLastRead(), []);
  const lastReadChapterId = lastRead?.bookId === bookId ? lastRead.chapterId : null;

  const filteredChapters = useMemo(() => {
    const q = normalizeArabic(chapterQuery).replace(/\s+/g, ' ');
    if (!q) return book.chapters;
    return book.chapters.filter((ch) =>
      normalizeArabic(ch.title).replace(/\s+/g, ' ').includes(q)
    );
  }, [book.chapters, chapterQuery]);

  const searchResults = useMemo(() => {
    const q = normalizeArabic(query).replace(/\s+/g, ' ');
    if (!q || q.length < 2) return [];
    const matches: Array<{ chapter: HadithChapter; text: string; number: number }> = [];
    for (const ch of book.chapters) {
      for (const h of ch.hadiths) {
        if (normalizeArabic(h.text).replace(/\s+/g, ' ').includes(q)) {
          matches.push({ chapter: ch, text: h.text, number: h.number });
          if (matches.length >= 60) return matches;
        }
      }
    }
    return matches;
  }, [book, query]);

  const totalHadiths = useMemo(
    () => book.chapters.reduce((sum, ch) => sum + ch.hadiths.length, 0),
    [book.chapters]
  );

  const handleJumpToNumber = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = jumpNumber
      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
      .trim();
    const num = parseInt(cleaned, 10);
    if (!Number.isFinite(num) || num <= 0) {
      showToast('أدخل رقم حديث صحيح', true);
      return;
    }
    for (const ch of book.chapters) {
      const found = ch.hadiths.find((h) => h.number === num);
      if (found) {
        setJumpNumber('');
        onNavigate({
          name: 'hadith-list',
          chapter: ch,
          bookTitle: book.title,
          bookId,
          focusHadithNumber: found.number,
        });
        return;
      }
    }
    showToast(`لم يُعثر على حديث رقم ${toArabicDigits(num)}`, true);
  };

  const handleDelete = async () => {
    if (isBundled) return;
    await hadithDownloadManager.deleteBook(bookId);
    showToast('تم حذف الكتاب');
    setShowDelete(false);
    onBack();
  };

  return (
    <div className="min-h-screen bg-[var(--canvas)] text-[var(--ink)] pb-24 lg:pb-14">
      <AppBar
        title={book.title}
        subtitle={formatHadithCountLabel(totalHadiths)}
        onBack={onBack}
        actions={
          <>
            <button
              type="button"
              onClick={() => setShowSearch(true)}
              aria-label="بحث في الكتاب"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>
            {!isBundled && (
              <button
                type="button"
                onClick={() => setShowDelete(true)}
                aria-label="حذف الكتاب"
                className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:text-red-500 hover:bg-[var(--surface-muted)] cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </>
        }
      />

      <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-5 space-y-4">
        {/* Inline chapter filter & jump-to-hadith bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          {book.chapters.length > 3 && (
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[var(--ink-muted)] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={chapterQuery}
                onChange={(e) => setChapterQuery(e.target.value)}
                placeholder="تصفية الأبواب..."
                className="w-full h-10 pr-9 pl-8 rounded-xl bg-[var(--surface)] border border-[var(--line)] text-sm focus:outline-none focus:border-[var(--primary)]"
              />
              {chapterQuery && (
                <button
                  type="button"
                  onClick={() => setChapterQuery('')}
                  aria-label="مسح التصفية"
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          <form onSubmit={handleJumpToNumber} className="flex items-center gap-1.5 sm:w-52">
            <div className="relative flex-1">
              <Hash className="w-3.5 h-3.5 text-[var(--ink-muted)] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                inputMode="numeric"
                value={jumpNumber}
                onChange={(e) => setJumpNumber(e.target.value)}
                placeholder="انتقال لرقم..."
                className="w-full h-10 pr-8 pl-2.5 rounded-xl bg-[var(--surface)] border border-[var(--line)] text-xs focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
            <button
              type="submit"
              className="h-10 px-3 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] text-xs font-bold hover:opacity-90 cursor-pointer shrink-0"
            >
              انتقال
            </button>
          </form>
        </div>

        {/* Chapters list */}
        <div className="space-y-2.5">
          {filteredChapters.length === 0 ? (
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] py-12 text-center text-sm text-[var(--ink-muted)]">
              لا توجد أبواب مطابقة للتصفية
            </div>
          ) : (
            filteredChapters.map((chapter, index) => {
              const isLastRead = lastReadChapterId === chapter.id;
              return (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() =>
                    onNavigate({
                      name: 'hadith-list',
                      chapter,
                      bookTitle: book.title,
                      bookId,
                    })
                  }
                  className={`w-full rounded-xl border p-4 flex items-center gap-4 text-right transition-colors cursor-pointer ${
                    isLastRead
                      ? 'border-[var(--primary)]/50 bg-[var(--primary-soft)]/40'
                      : 'border-[var(--line)] bg-[var(--surface)] hover:border-[var(--primary)]/45'
                  }`}
                >
                  <span className="w-9 h-9 rounded-lg bg-[var(--canvas)] border border-[var(--line)] text-[var(--brass)] font-bold text-sm flex items-center justify-center shrink-0 tabular-nums">
                    {toArabicDigits(index + 1)}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <div className="font-amiri font-bold text-xl leading-snug truncate">
                        {chapter.title}
                      </div>
                      {isLastRead && (
                        <BookmarkCheck className="w-4 h-4 text-[var(--primary)] shrink-0" />
                      )}
                    </div>
                    <div className="text-xs text-[var(--ink-muted)] mt-0.5 tabular-nums">
                      {formatHadithCountLabel(chapter.hadiths.length)}
                      {isLastRead && lastRead ? ` · آخر قراءة: رقم ${toArabicDigits(lastRead.hadithNumber)}` : ''}
                    </div>
                  </div>
                  <ChevronLeft className="w-4 h-4 text-[var(--ink-muted)] shrink-0" />
                </button>
              );
            })
          )}
        </div>
      </main>

      <Modal
        open={showSearch}
        onClose={() => {
          setShowSearch(false);
          setQuery('');
        }}
        maxWidthClass="max-w-lg"
      >
        <div className="p-5 flex flex-col max-h-[82vh] space-y-4">
          <div className="flex items-center gap-2 border border-[var(--line)] rounded-xl px-3.5 h-11 bg-[var(--canvas)]">
            <Search className="w-4 h-4 text-[var(--ink-muted)] shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`ابحث في ${book.title}...`}
              autoFocus
              className="flex-1 bg-transparent text-sm focus:outline-none"
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} className="cursor-pointer">
                <X className="w-4 h-4 text-[var(--ink-muted)]" />
              </button>
            )}
          </div>
          <div className="overflow-y-auto space-y-2.5">
            {query.trim().length >= 2 && searchResults.length === 0 ? (
              <p className="text-center text-sm text-[var(--ink-muted)] py-8">
                لا توجد نتائج مطابقة
              </p>
            ) : (
              searchResults.map((res, idx) => (
                <button
                  key={`${res.chapter.id}_${res.number}_${idx}`}
                  type="button"
                  onClick={() => {
                    const q = query.trim();
                    setShowSearch(false);
                    onNavigate({
                      name: 'hadith-list',
                      chapter: res.chapter,
                      bookTitle: book.title,
                      bookId,
                      focusHadithNumber: res.number,
                      highlightQuery: q,
                    });
                  }}
                  className="w-full text-right rounded-xl border border-[var(--line)] bg-[var(--canvas)] hover:border-[var(--primary)]/40 p-4 transition-colors cursor-pointer space-y-2"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[var(--primary)] truncate">
                      {res.chapter.title}
                    </span>
                    <span className="font-bold text-[var(--brass)] tabular-nums shrink-0">
                      رقم {toArabicDigits(res.number)}
                    </span>
                  </div>
                  <p className="font-amiri text-lg leading-[1.9] line-clamp-4">
                    <HighlightedText text={res.text} query={query} />
                  </p>
                </button>
              ))
            )}
          </div>
        </div>
      </Modal>

      <Modal open={showDelete} onClose={() => setShowDelete(false)} maxWidthClass="max-w-sm">
        <div className="p-6 space-y-4">
          <h3 className="font-bold text-lg">حذف الكتاب</h3>
          <p className="text-sm text-[var(--ink-muted)]">هل أنت متأكد من حذف {book.title}؟</p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowDelete(false)}
              className="h-9 px-4 rounded-lg text-sm text-[var(--ink-muted)] cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="button"
              onClick={() => void handleDelete()}
              className="h-9 px-4 rounded-lg text-sm font-bold text-red-600 hover:bg-red-500/10 cursor-pointer"
            >
              حذف
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
