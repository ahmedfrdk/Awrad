import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  BookmarkCheck,
  CheckCircle2,
  ChevronLeft,
  Copy,
  Download,
  Globe,
  Heart,
  Library,
  Loader2,
  Search,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import { AppBar } from '../components/AppBar';
import { Modal } from '../components/Modal';
import { HadithOnlinePanel } from '../components/hadith/HadithOnlinePanel';
import {
  HadithShareCardModal,
  HadithSharePayload,
} from '../components/hadith/HadithShareCardModal';
import {
  getBookMetaById,
  hadithDownloadManager,
  HadithLastRead,
  HadithOfDayItem,
  hadithPrefsStorage,
  HadithSearchHit,
} from '../services/hadithService';
import { AppRoute, BookMeta } from '../types/models';
import { useToast } from '../context/ToastContext';
import { toArabicDigits } from '../utils/arabic';
import {
  formatHadithCountLabel,
  formatHadithForShare,
  splitByHighlightQuery,
  splitHadithIsnad,
} from '../utils/hadithUtils';

interface HadithLibraryScreenProps {
  initialTab?: 'library' | 'online';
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

export const HadithLibraryScreen: React.FC<HadithLibraryScreenProps> = ({
  initialTab = 'library',
  onBack,
  onNavigate,
}) => {
  const { showToast, showNoInternetToast } = useToast();
  const [activeTab, setActiveTab] = useState<'library' | 'online'>(initialTab);

  const [books, setBooks] = useState<BookMeta[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isOpening, setIsOpening] = useState(false);

  const [hadithOfDay, setHadithOfDay] = useState<HadithOfDayItem | null>(null);
  const [lastRead, setLastRead] = useState<HadithLastRead | null>(() =>
    hadithPrefsStorage.getLastRead()
  );

  const [showDownloadSheet, setShowDownloadSheet] = useState(false);
  const [availableIds, setAvailableIds] = useState<Set<string>>(new Set());
  const [downloadProgress, setDownloadProgress] = useState<Record<string, number>>({});
  const [fileSizes, setFileSizes] = useState<Record<string, string>>({});

  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchBookFilter, setSearchBookFilter] = useState<string>('all');
  const [searchResults, setSearchResults] = useState<HadithSearchHit[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<BookMeta | null>(null);
  const [shareCard, setShareCard] = useState<HadithSharePayload | null>(null);

  const refreshBooks = async () => {
    setIsLoading(true);
    const active = await hadithDownloadManager.getActiveBooks();
    setBooks(active);
    setAvailableIds(new Set(active.map((b) => b.id)));
    setLastRead(hadithPrefsStorage.getLastRead());
    setIsLoading(false);
  };

  useEffect(() => {
    void refreshBooks();
    void hadithDownloadManager.getHadithOfDay().then((item) => {
      if (item) setHadithOfDay(item);
    });
  }, []);

  useEffect(() => {
    if (!showDownloadSheet) return;
    hadithDownloadManager.books.forEach((book) => {
      if (book.isAsset) return;
      if (!fileSizes[book.id] && book.downloadUrl) {
        void hadithDownloadManager.getFileSize(book.downloadUrl).then((size) => {
          if (size) {
            setFileSizes((prev) => ({ ...prev, [book.id]: size }));
          }
        });
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showDownloadSheet]);

  useEffect(() => {
    if (!showSearch || searchQuery.trim().length < 2) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setIsSearching(true);
      const res = await hadithDownloadManager.searchDownloadedBooks(
        searchQuery,
        searchBookFilter
      );
      if (!cancelled) {
        setSearchResults(res);
        setIsSearching(false);
      }
    }, 300);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [searchQuery, searchBookFilter, showSearch]);

  const hadithOfDaySplit = useMemo(
    () => (hadithOfDay ? splitHadithIsnad(hadithOfDay.hadith.text) : null),
    [hadithOfDay]
  );

  const canResumeLastRead = useMemo(
    () => Boolean(lastRead && availableIds.has(lastRead.bookId)),
    [lastRead, availableIds]
  );

  const handleOpenBook = async (meta: BookMeta) => {
    setIsOpening(true);
    try {
      const hadithBook = await hadithDownloadManager.loadParsedBook(meta);
      onNavigate({ name: 'hadith-chapters', book: hadithBook, bookId: meta.id });
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'خطأ في فتح الكتاب', true);
    } finally {
      setIsOpening(false);
    }
  };

  const handleResumeLastRead = async () => {
    if (!lastRead) return;
    const meta = getBookMetaById(lastRead.bookId);
    if (!meta) return;
    setIsOpening(true);
    try {
      const hadithBook = await hadithDownloadManager.loadParsedBook(meta);
      const chapter =
        hadithBook.chapters.find((c) => c.id === lastRead.chapterId) || hadithBook.chapters[0];
      if (!chapter) {
        onNavigate({ name: 'hadith-chapters', book: hadithBook, bookId: meta.id });
        return;
      }
      onNavigate({
        name: 'hadith-list',
        chapter,
        bookTitle: hadithBook.title || meta.title,
        bookId: meta.id,
        focusHadithNumber: lastRead.hadithNumber,
      });
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'تعذر متابعة القراءة', true);
    } finally {
      setIsOpening(false);
    }
  };

  const handleDownloadBook = async (book: BookMeta) => {
    setDownloadProgress((p) => ({ ...p, [book.id]: 0.01 }));
    try {
      await hadithDownloadManager.downloadBookWithProgress(book, (prog) => {
        setDownloadProgress((p) => ({ ...p, [book.id]: prog }));
      });
      showToast(`تم تحميل ${book.title} بنجاح`);
      await refreshBooks();
    } catch (e) {
      const msg = e instanceof Error ? e.message : '';
      if (msg.includes('Failed to fetch') || msg.includes('NetworkError')) {
        showNoInternetToast();
      } else {
        showToast(msg || 'فشل التحميل', true);
      }
    } finally {
      setDownloadProgress((p) => {
        const next = { ...p };
        delete next[book.id];
        return next;
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleteTarget.isAsset) return;
    await hadithDownloadManager.deleteBook(deleteTarget.id);
    setDeleteTarget(null);
    showToast('تم حذف الكتاب');
    await refreshBooks();
  };

  const handleCopyDaily = async () => {
    if (!hadithOfDay || !hadithOfDaySplit) return;
    const text = formatHadithForShare({
      text: hadithOfDaySplit.matn,
      narrator: hadithOfDaySplit.narrator,
      number: hadithOfDay.hadith.number,
      source: hadithOfDay.bookTitle,
    });
    try {
      await navigator.clipboard.writeText(text);
      showToast('تم نسخ حديث اليوم مع مصدره');
    } catch {
      showToast('تعذر النسخ', true);
    }
  };

  const openSearchHit = (hit: HadithSearchHit) => {
    const q = searchQuery.trim();
    setShowSearch(false);
    onNavigate({
      name: 'hadith-list',
      chapter: hit.chapter,
      bookTitle: hit.bookTitle,
      bookId: hit.bookId,
      focusHadithNumber: hit.hadith.number,
      highlightQuery: q,
    });
  };

  return (
    <div className="min-h-screen bg-[var(--canvas)] text-[var(--ink)] pb-28 lg:pb-16">
      <div className="lg:hidden">
        <AppBar title="الحديث الشريف" onBack={onBack} />
      </div>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 space-y-5">
        {/* Header + actions */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="hidden lg:block font-amiri font-bold text-4xl leading-[1.6] pb-1">
              الحديث الشريف
            </h1>
            <p className="text-sm text-[var(--ink-muted)] mt-1">
              {activeTab === 'library'
                ? 'دواوين السنة النبوية للتحميل والقراءة والبحث بدون إنترنت.'
                : 'بحث مباشر في موسوعة الأحاديث النبوية لمعرفة درجة الصحة والشرح والفوائد.'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate({ name: 'hadith-favorites' })}
              className="h-10 px-3 sm:px-4 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[var(--surface-muted)] cursor-pointer whitespace-nowrap flex-1 sm:flex-initial"
            >
              <Heart className="w-4 h-4 text-[var(--brass)] shrink-0" />
              <span>المفضلة</span>
            </button>
            {activeTab === 'library' && (
              <>
                <button
                  type="button"
                  onClick={() => setShowSearch(true)}
                  className="h-10 px-3 sm:px-4 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[var(--surface-muted)] cursor-pointer whitespace-nowrap flex-1 sm:flex-initial"
                >
                  <Search className="w-4 h-4 shrink-0" />
                  <span>بحث محلي</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowDownloadSheet(true)}
                  className="h-10 px-3 sm:px-4 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 hover:opacity-90 cursor-pointer whitespace-nowrap flex-1 sm:flex-initial"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>تحميل كتب</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Two-mode Tab Switcher: Offline Library vs Online Research */}
        <div
          role="tablist"
          aria-label="أقسام الحديث الشريف"
          className="grid grid-cols-2 p-1 rounded-2xl bg-[var(--surface)] border border-[var(--line)] max-w-md"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'library'}
            onClick={() => setActiveTab('library')}
            className={`h-10 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              activeTab === 'library'
                ? 'bg-[var(--primary)] text-white dark:text-[#0B1210] shadow-xs'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            <Library className="w-4 h-4" />
            <span>المكتبة المحلية</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'online'}
            onClick={() => setActiveTab('online')}
            className={`h-10 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              activeTab === 'online'
                ? 'bg-[var(--primary)] text-white dark:text-[#0B1210] shadow-xs'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            <Globe className="w-4 h-4" />
            <span>البحث والشرح</span>
          </button>
        </div>

        {activeTab === 'online' ? (
          <HadithOnlinePanel onShareCard={(payload) => setShareCard(payload)} />
        ) : (
          <div className="space-y-5">
            {/* Resume last reading shortcut */}
            {canResumeLastRead && lastRead && (
              <button
                type="button"
                onClick={() => void handleResumeLastRead()}
                className="w-full text-right rounded-2xl border border-[var(--primary)]/30 bg-[var(--primary-soft)]/60 hover:bg-[var(--primary-soft)] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] flex items-center justify-center shrink-0">
                    <BookmarkCheck className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[var(--primary)]">أكمل القراءة</div>
                    <div className="text-sm font-medium text-[var(--ink)] truncate mt-0.5">
                      {lastRead.chapterTitle && lastRead.chapterTitle !== lastRead.bookTitle
                        ? `${lastRead.bookTitle} · ${lastRead.chapterTitle}`
                        : lastRead.bookTitle}{' '}
                      — حديث رقم {toArabicDigits(lastRead.hadithNumber)}
                    </div>
                  </div>
                </div>
                <ChevronLeft className="w-4 h-4 text-[var(--primary)] shrink-0" />
              </button>
            )}

            {/* Hadith of the Day featured card */}
            {hadithOfDay && hadithOfDaySplit && (
              <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6 space-y-3.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-bold text-[var(--brass)]">حديث اليوم</span>
                    <span className="text-[var(--ink-muted)] truncate">
                      · {hadithOfDay.bookTitle} (رقم {toArabicDigits(hadithOfDay.hadith.number)})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate({
                        name: 'hadith-list',
                        chapter: hadithOfDay.chapter,
                        bookTitle: hadithOfDay.bookTitle,
                        bookId: hadithOfDay.bookId,
                        focusHadithNumber: hadithOfDay.hadith.number,
                      })
                    }
                    className="text-[var(--primary)] font-bold hover:underline shrink-0 cursor-pointer"
                  >
                    اقرأ في الكتاب
                  </button>
                </div>

                {hadithOfDaySplit.narrator && (
                  <p className="text-xs font-medium text-[var(--ink-muted)]">
                    عن {hadithOfDaySplit.narrator}
                  </p>
                )}

                <p className="font-amiri text-[20px] sm:text-[22px] leading-[1.95] text-[var(--ink)] line-clamp-4">
                  {hadithOfDaySplit.matn}
                </p>

                <div className="flex items-center justify-end gap-1 pt-2 border-t border-[var(--line)]">
                  <button
                    type="button"
                    onClick={() => void handleCopyDaily()}
                    aria-label="نسخ حديث اليوم"
                    className="h-9 px-3 rounded-lg text-xs font-medium text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>نسخ</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setShareCard({
                        text: hadithOfDaySplit.matn,
                        narrator: hadithOfDaySplit.narrator,
                        number: hadithOfDay.hadith.number,
                        source: hadithOfDay.bookTitle,
                      })
                    }
                    aria-label="مشاركة حديث اليوم كصورة"
                    className="h-9 px-3 rounded-lg text-xs font-medium text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>بطاقة مشاركة</span>
                  </button>
                </div>
              </section>
            )}

            {/* Downloaded / bundled books grid */}
            <div className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-sm font-bold text-[var(--ink)]">
                  كتبك المتاحة بدون إنترنت ({toArabicDigits(books.length)} من{' '}
                  {toArabicDigits(hadithDownloadManager.books.length)})
                </h2>
                <button
                  type="button"
                  onClick={() => setShowDownloadSheet(true)}
                  className="text-xs font-bold text-[var(--primary)] hover:underline cursor-pointer"
                >
                  استعراض جميع الكتب
                </button>
              </div>

              {isLoading ? (
                <div className="flex justify-center py-20">
                  <Loader2 className="w-7 h-7 animate-spin text-[var(--primary)]" />
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {books.map((book) => (
                    <div
                      key={book.id}
                      className="relative group rounded-2xl border border-[var(--line)] bg-[var(--surface)] hover:border-[var(--primary)]/50 transition-colors flex flex-col"
                    >
                      <button
                        type="button"
                        onClick={() => void handleOpenBook(book)}
                        className="w-full h-full text-right p-5 sm:p-6 flex flex-col justify-between gap-5 cursor-pointer rounded-2xl"
                      >
                        <div className="flex items-start justify-between gap-3 w-full">
                          <div className="w-11 h-11 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center shrink-0">
                            <BookOpen className="w-5 h-5" />
                          </div>
                          {book.isAsset && (
                            <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[var(--primary-soft)] text-[var(--primary)]">
                              مدمج محلياً
                            </span>
                          )}
                        </div>
                        <div className="space-y-1">
                          <h3 className="font-amiri font-bold text-2xl text-[var(--ink)] leading-snug">
                            {book.title}
                          </h3>
                          {book.author && (
                            <p className="text-xs text-[var(--ink-muted)] truncate">{book.author}</p>
                          )}
                          {book.approxCount && (
                            <p className="text-xs font-medium text-[var(--brass)] pt-0.5 tabular-nums">
                              نحو {formatHadithCountLabel(book.approxCount)}
                            </p>
                          )}
                        </div>
                      </button>

                      {!book.isAsset && (
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(book)}
                          aria-label={`حذف ${book.title}`}
                          className="absolute top-4 left-4 w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:text-red-500 hover:bg-[var(--surface-muted)] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {isOpening && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center">
          <div className="bg-[var(--surface)] border border-[var(--line)] rounded-2xl px-6 py-5 flex items-center gap-3 shadow-xl">
            <Loader2 className="w-5 h-5 animate-spin text-[var(--primary)]" />
            <span className="font-bold text-sm">جاري فتح الكتاب...</span>
          </div>
        </div>
      )}

      {/* Download Sheet (12 books incl. Riyad Al-Salihin & Qudsi 40) */}
      <Modal
        open={showDownloadSheet}
        onClose={() => setShowDownloadSheet(false)}
        alignBottom
        maxWidthClass="max-w-lg"
      >
        <div className="flex flex-col max-h-[82vh]">
          <div className="px-5 py-4 border-b border-[var(--line)] flex items-center justify-between">
            <div>
              <h3 className="font-bold text-base">تحميل كتب الحديث</h3>
              <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                {toArabicDigits(hadithDownloadManager.books.length)} كتاباً معتمداً للقراءة بدون إنترنت
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowDownloadSheet(false)}
              aria-label="إغلاق"
              className="p-1.5 rounded-full text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="overflow-y-auto divide-y divide-[var(--line)]">
            {hadithDownloadManager.books.map((book) => {
              const isAvailable = availableIds.has(book.id);
              const progress = downloadProgress[book.id];
              const isDownloading = progress !== undefined;
              const sizeLabel = fileSizes[book.id];
              return (
                <div key={book.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-[var(--ink)]">{book.title}</div>
                    {book.author && (
                      <div className="text-[11px] text-[var(--ink-muted)] truncate mt-0.5">
                        {book.author}
                      </div>
                    )}
                    <div className="text-xs text-[var(--ink-muted)] mt-0.5 tabular-nums flex items-center gap-1.5 flex-wrap">
                      {book.approxCount && (
                        <span>{formatHadithCountLabel(book.approxCount)}</span>
                      )}
                      {book.isAsset ? (
                        <span className="text-[var(--primary)] font-medium">· مدمج مع التطبيق</span>
                      ) : isAvailable ? (
                        <span className="text-[var(--primary)] font-medium">· محمّل محلياً</span>
                      ) : sizeLabel ? (
                        <span>· الحجم: {sizeLabel}</span>
                      ) : null}
                    </div>
                  </div>
                  {isAvailable ? (
                    <CheckCircle2 className="w-5 h-5 text-[var(--primary)] shrink-0" />
                  ) : isDownloading ? (
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--primary)] tabular-nums shrink-0">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{toArabicDigits(Math.round(progress * 100))}%</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void handleDownloadBook(book)}
                      aria-label={`تحميل ${book.title}`}
                      className="w-9 h-9 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center hover:opacity-90 cursor-pointer shrink-0"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </Modal>

      {/* Delete Confirm */}
      <Modal
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        maxWidthClass="max-w-sm"
      >
        <div className="p-6 space-y-4">
          <h3 className="font-bold text-lg">حذف الكتاب</h3>
          <p className="text-sm text-[var(--ink-muted)]">
            هل أنت متأكد من حذف {deleteTarget?.title} من جهازك؟ يمكنك إعادة تحميله لاحقاً.
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDeleteTarget(null)}
              className="h-9 px-4 rounded-lg text-sm text-[var(--ink-muted)] cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="button"
              onClick={() => void handleConfirmDelete()}
              className="h-9 px-4 rounded-lg text-sm font-bold text-red-600 hover:bg-red-500/10 cursor-pointer"
            >
              حذف
            </button>
          </div>
        </div>
      </Modal>

      {/* Global Offline Search */}
      <Modal
        open={showSearch}
        onClose={() => {
          setShowSearch(false);
          setSearchQuery('');
        }}
        maxWidthClass="max-w-lg"
      >
        <div className="p-5 flex flex-col max-h-[84vh] space-y-3.5">
          <div className="flex items-center gap-2 border border-[var(--line)] rounded-xl px-3.5 h-11 bg-[var(--canvas)]">
            <Search className="w-4 h-4 text-[var(--ink-muted)] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث في الكتب المتاحة محلياً..."
              autoFocus
              className="flex-1 bg-transparent text-sm focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="مسح البحث"
                className="cursor-pointer"
              >
                <X className="w-4 h-4 text-[var(--ink-muted)]" />
              </button>
            )}
          </div>

          {books.length > 1 && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setSearchBookFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 cursor-pointer transition-colors ${
                  searchBookFilter === 'all'
                    ? 'bg-[var(--primary)] text-white dark:text-[#0B1210]'
                    : 'bg-[var(--canvas)] border border-[var(--line)] text-[var(--ink-muted)]'
                }`}
              >
                جميع الكتب
              </button>
              {books.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setSearchBookFilter(b.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium shrink-0 cursor-pointer transition-colors ${
                    searchBookFilter === b.id
                      ? 'bg-[var(--primary)] text-white dark:text-[#0B1210] font-bold'
                      : 'bg-[var(--canvas)] border border-[var(--line)] text-[var(--ink-muted)]'
                  }`}
                >
                  {b.title}
                </button>
              ))}
            </div>
          )}

          <div className="overflow-y-auto space-y-2.5">
            {isSearching ? (
              <div className="flex justify-center py-10">
                <Loader2 className="w-5 h-5 animate-spin text-[var(--primary)]" />
              </div>
            ) : searchQuery.trim().length < 2 ? (
              <p className="text-center text-xs text-[var(--ink-muted)] py-8">
                اكتب كلمتين أو حرفين على الأقل للبحث الفوري في كتبك المحلية
              </p>
            ) : searchResults.length === 0 ? (
              <p className="text-center text-sm text-[var(--ink-muted)] py-8">
                لا توجد نتائج مطابقة في الكتب المحلية
              </p>
            ) : (
              searchResults.map((res, idx) => (
                <button
                  key={`${res.bookId}_${res.hadith.id}_${idx}`}
                  type="button"
                  onClick={() => openSearchHit(res)}
                  className="w-full text-right rounded-xl border border-[var(--line)] bg-[var(--canvas)] hover:border-[var(--primary)]/40 p-4 transition-colors cursor-pointer space-y-2"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[var(--primary)] truncate">
                      {res.chapterTitle && res.chapterTitle !== res.bookTitle
                        ? `${res.bookTitle} · ${res.chapterTitle}`
                        : res.bookTitle}
                    </span>
                    <span className="tabular-nums text-[var(--brass)] font-bold shrink-0">
                      رقم {toArabicDigits(res.hadith.number)}
                    </span>
                  </div>
                  <p className="font-amiri text-lg leading-[1.9] line-clamp-4">
                    <HighlightedText text={res.hadith.text} query={searchQuery} />
                  </p>
                </button>
              ))
            )}
          </div>
        </div>
      </Modal>

      <HadithShareCardModal hadith={shareCard} onClose={() => setShareCard(null)} />
    </div>
  );
};
