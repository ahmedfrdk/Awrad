import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronLeft,
  Copy,
  Globe,
  Loader2,
  Search,
  Share2,
  Sparkles,
  WifiOff,
  X,
} from 'lucide-react';
import {
  hadithOnlineService,
  OnlineCategory,
  OnlineHadithDetail,
  OnlineSearchResult,
} from '../../services/hadithOnlineService';
import { useToast } from '../../context/ToastContext';
import { toArabicDigits } from '../../utils/arabic';
import { useBackButton } from '../../utils/backNavigation';
import {
  buildHadithSnippet,
  formatHadithForShare,
  rankOnlineHadithResults,
  splitHadithTextForHighlight,
} from '../../utils/hadithUtils';
import { HadithSharePayload } from './HadithShareCardModal';

interface HadithOnlinePanelProps {
  onShareCard: (payload: HadithSharePayload) => void;
}

const SUGGESTED_QUERIES = ['النية', 'بر الوالدين', 'الصدق', 'الصدقة', 'التوكل', 'حسن الخلق'];

function gradeBadgeTone(grade: string): string {
  const g = grade.trim();
  if (g.includes('صحيح') || g.includes('متفق عليه')) {
    return 'bg-[#1D6A4E]/10 text-[#1D6A4E] border-[#1D6A4E]/25 dark:bg-[#66B08E]/15 dark:text-[#66B08E] dark:border-[#66B08E]/30';
  }
  if (g.includes('حسن')) {
    return 'bg-[#B88D3B]/10 text-[#8B661F] border-[#B88D3B]/25 dark:text-[#E5C178] dark:border-[#E5C178]/30';
  }
  if (g.includes('ضعيف') || g.includes('موضوع')) {
    return 'bg-[#B44141]/10 text-[#B44141] border-[#B44141]/25 dark:text-[#E58A8A] dark:border-[#E58A8A]/30';
  }
  return 'bg-[var(--surface-muted)] text-[var(--ink-muted)] border-[var(--line)]';
}

const HighlightedText: React.FC<{ text: string; query: string }> = ({ text, query }) => {
  const segments = splitHadithTextForHighlight(text, query);
  return (
    <>
      {segments.map((seg, i) =>
        seg.highlighted ? (
          <mark
            key={i}
            className="bg-[#D9B96D]/45 text-[var(--ink)] rounded px-0.5 font-semibold"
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

export const HadithOnlinePanel: React.FC<HadithOnlinePanelProps> = ({ onShareCard }) => {
  const [query, setQuery] = useState('');
  const [activeQuery, setActiveQuery] = useState('');
  const [categories, setCategories] = useState<OnlineCategory[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<OnlineCategory | null>(null);

  const [results, setResults] = useState<OnlineSearchResult[]>([]);
  const [loadingResults, setLoadingResults] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [detail, setDetail] = useState<OnlineHadithDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const resultsReqIdRef = useRef(0);
  const detailReqIdRef = useRef(0);
  const searchAbortRef = useRef<AbortController | null>(null);
  const skipNextDebounceRef = useRef(false);

  const { showToast } = useToast();

  useEffect(() => {
    let mounted = true;
    const loadCats = async () => {
      setLoadingCategories(true);
      try {
        const list = await hadithOnlineService.getRootCategories();
        if (mounted) {
          setCategories(list);
          setError(null);
        }
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : 'تعذر تحميل التصنيفات');
        }
      } finally {
        if (mounted) setLoadingCategories(false);
      }
    };
    void loadCats();
    return () => {
      mounted = false;
      searchAbortRef.current?.abort();
    };
  }, []);

  useBackButton(Boolean(detail || loadingDetail || detailError), () => {
    setDetail(null);
    setDetailError(null);
  });

  useBackButton(Boolean(detail || loadingDetail || detailError), () => {
    setDetail(null);
    setDetailError(null);
  });

  useEffect(() => {
    if (!detail && !loadingDetail && !detailError) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDetail(null);
        setDetailError(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [detail, loadingDetail, detailError]);

  const runSearch = async (phrase: string, options?: { syncInput?: boolean }) => {
    const clean = phrase.trim();
    if (!clean) {
      resultsReqIdRef.current += 1;
      searchAbortRef.current?.abort();
      setActiveQuery('');
      setSelectedCategory(null);
      setResults([]);
      setLoadingResults(false);
      setError(null);
      return;
    }

    if (options?.syncInput) {
      skipNextDebounceRef.current = true;
      setQuery(clean);
    }

    if (clean.length < 3) {
      return;
    }

    searchAbortRef.current?.abort();
    const controller = new AbortController();
    searchAbortRef.current = controller;

    const reqId = ++resultsReqIdRef.current;
    setActiveQuery(clean);
    setSelectedCategory(null);
    setLoadingResults(true);
    setError(null);
    try {
      const list = await hadithOnlineService.searchHadiths(clean, controller.signal);
      if (reqId === resultsReqIdRef.current) {
        setResults(rankOnlineHadithResults(list, clean));
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      if (reqId === resultsReqIdRef.current) {
        setResults([]);
        setError(err instanceof Error ? err.message : 'تعذر البحث حالياً');
      }
    } finally {
      if (reqId === resultsReqIdRef.current) {
        setLoadingResults(false);
      }
    }
  };

  useEffect(() => {
    if (skipNextDebounceRef.current) {
      skipNextDebounceRef.current = false;
      return;
    }

    const clean = query.trim();
    if (!clean) {
      if (activeQuery) {
        resultsReqIdRef.current += 1;
        searchAbortRef.current?.abort();
        setActiveQuery('');
        setResults([]);
        setLoadingResults(false);
        setError(null);
      }
      return;
    }

    if (clean.length < 3) {
      searchAbortRef.current?.abort();
      if (activeQuery) {
        resultsReqIdRef.current += 1;
        setActiveQuery('');
        setResults([]);
        setLoadingResults(false);
        setError(null);
      }
      return;
    }

    if (clean === activeQuery && !selectedCategory) {
      return;
    }

    const timer = window.setTimeout(() => {
      void runSearch(clean, { syncInput: false });
    }, 350);

    return () => {
      window.clearTimeout(timer);
    };
  }, [query]); // eslint-disable-line react-hooks/exhaustive-deps

  const openCategory = async (cat: OnlineCategory) => {
    searchAbortRef.current?.abort();
    const reqId = ++resultsReqIdRef.current;
    setSelectedCategory(cat);
    setActiveQuery('');
    setLoadingResults(true);
    setError(null);
    try {
      const list = await hadithOnlineService.getHadithsByCategory(cat.id, 30);
      if (reqId === resultsReqIdRef.current) {
        setResults(list);
      }
    } catch (err) {
      if (reqId === resultsReqIdRef.current) {
        setResults([]);
        setError(err instanceof Error ? err.message : 'تعذر تحميل أحاديث هذا الباب');
      }
    } finally {
      if (reqId === resultsReqIdRef.current) {
        setLoadingResults(false);
      }
    }
  };

  const openDetail = async (id: string) => {
    const reqId = ++detailReqIdRef.current;
    setDetail(null);
    setDetailError(null);
    setLoadingDetail(true);
    try {
      const data = await hadithOnlineService.getHadithDetail(id);
      if (reqId === detailReqIdRef.current) {
        setDetail(data);
      }
    } catch (err) {
      if (reqId === detailReqIdRef.current) {
        setDetailError(err instanceof Error ? err.message : 'تعذر تحميل شرح الحديث');
      }
    } finally {
      if (reqId === detailReqIdRef.current) {
        setLoadingDetail(false);
      }
    }
  };

  const closeDetail = () => {
    detailReqIdRef.current += 1;
    setDetail(null);
    setDetailError(null);
    setLoadingDetail(false);
  };

  const handleCopyDetail = async (d: OnlineHadithDetail) => {
    const sourceParts = [d.attribution || 'موسوعة الأحاديث النبوية (HadeethEnc.com)'];
    if (d.grade) sourceParts.push(d.grade);
    const full = [
      formatHadithForShare({
        text: d.hadeeth,
        source: sourceParts.join(' · '),
      }),
      d.explanation ? `\nالشرح:\n${d.explanation}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    try {
      await navigator.clipboard.writeText(full);
      setCopiedId(d.id);
      showToast('تم نسخ الحديث مع درجته وشرحه');
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      showToast('تعذر النسخ', true);
    }
  };

  const clearView = () => {
    resultsReqIdRef.current += 1;
    searchAbortRef.current?.abort();
    setQuery('');
    setActiveQuery('');
    setSelectedCategory(null);
    setResults([]);
    setLoadingResults(false);
    setError(null);
  };

  const trimmedQuery = query.trim();
  const isQueryTooShort = trimmedQuery.length > 0 && trimmedQuery.length < 3;
  const highlightQuery = !selectedCategory ? trimmedQuery || activeQuery : '';
  const showHomeState = !loadingResults && !activeQuery && !selectedCategory;

  return (
    <div className="space-y-4">
      {/* Search box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void runSearch(query, { syncInput: true });
        }}
        className="rounded-2xl bg-[var(--surface)] border border-[var(--line)] p-3.5 sm:p-4 space-y-3"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-[var(--primary)]">
              <Globe className="w-4 h-4 shrink-0" />
              <span className="text-xs font-bold">بحث مباشر عبر الإنترنت</span>
            </div>
            <p className="text-xs text-[var(--ink-muted)] mt-1 leading-relaxed">
              ابدأ بكتابة نص الحديث أو كلمة مفتاحية لتظهر النتائج تلقائياً مع تظليل الجزء المطابق ودرجة الصحة والشرح.
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[var(--ink-muted)] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="اكتب جزءاً من الحديث... مثال: إنما الأعمال"
                className="w-full h-11 pr-9 pl-9 rounded-xl bg-[var(--canvas)] border border-[var(--line)] text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--primary)] [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden"
              />
              {query && (
                <button
                  type="button"
                  onClick={clearView}
                  aria-label="مسح البحث"
                  className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] absolute left-2 top-1/2 -translate-y-1/2 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <button
              type="submit"
              disabled={trimmedQuery.length < 3 || loadingResults}
              className="h-11 px-4 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] text-sm font-bold hover:opacity-90 disabled:opacity-50 cursor-pointer shrink-0"
            >
              بحث
            </button>
          </div>
          {isQueryTooShort && (
            <p className="text-[11px] text-[var(--ink-muted)] pr-1">
              اكتب ٣ أحرف على الأقل للبحث المباشر.
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {SUGGESTED_QUERIES.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => void runSearch(term, { syncInput: true })}
              className="px-2.5 py-1 rounded-lg text-xs border border-[var(--line)] bg-[var(--canvas)] text-[var(--ink-muted)] hover:text-[var(--primary)] hover:border-[var(--primary)]/40 transition-colors cursor-pointer"
            >
              {term}
            </button>
          ))}
        </div>
      </form>

      {/* Error banner */}
      {error && (
        <div className="rounded-2xl border border-[#B44141]/30 bg-[#B44141]/5 p-4 flex items-start gap-3">
          <WifiOff className="w-5 h-5 text-[#B44141] shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-[var(--ink)]">{error}</p>
            <p className="text-xs text-[var(--ink-muted)] mt-1">
              إذا انقطع الاتصال يمكنك قراءة «الأربعين النووية» والكتب المحمّلة من تبويب «المكتبة المحلية».
            </p>
          </div>
        </div>
      )}

      {/* Root categories browser when idle */}
      {showHomeState && (
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-bold text-[var(--ink)]">تصفّح حسب الموضوع</h2>
            <span className="text-xs text-[var(--ink-muted)]">موسوعة الأحاديث النبوية</span>
          </div>

          {loadingCategories ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="h-16 rounded-2xl bg-[var(--surface)] border border-[var(--line)] animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => void openCategory(cat)}
                  className="w-full text-right rounded-2xl bg-[var(--surface)] border border-[var(--line)] hover:border-[var(--primary)]/40 p-4 flex items-center justify-between gap-3 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center shrink-0">
                      <BookOpen className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-[var(--ink)] truncate">{cat.title}</h3>
                      <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                        {toArabicDigits(cat.hadeethsCount)} حديث
                      </p>
                    </div>
                  </div>
                  <ChevronLeft className="w-4 h-4 text-[var(--ink-muted)] shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Results list */}
      {(loadingResults || activeQuery || selectedCategory) && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-[var(--ink)] truncate">
                {selectedCategory
                  ? selectedCategory.title
                  : `نتائج البحث عن «${activeQuery}»`}
              </h2>
              {!loadingResults && (
                <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                  {results.length === 0
                    ? 'لم يُعثر على نتائج مطابقة'
                    : results.length === 1
                      ? 'نتيجة واحدة — اضغط لعرض الدرجة والشرح'
                      : results.length === 2
                        ? 'نتيجتان — اضغط لعرض الدرجة والشرح'
                        : results.length <= 10
                          ? `${toArabicDigits(results.length)} نتائج — اضغط لعرض الدرجة والشرح`
                          : `${toArabicDigits(results.length)} نتيجة — اضغط لعرض الدرجة والشرح`}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={clearView}
              className="text-xs font-bold text-[var(--primary)] hover:underline shrink-0 cursor-pointer"
            >
              عودة للتصنيفات
            </button>
          </div>

          {loadingResults ? (
            <div className="flex flex-col items-center justify-center py-12 text-[var(--ink-muted)] gap-2">
              <Loader2 className="w-6 h-6 animate-spin text-[var(--primary)]" />
              <span className="text-xs">جاري البحث في موسوعة الأحاديث النبوية...</span>
            </div>
          ) : results.length === 0 ? (
            <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line)] p-8 text-center">
              <p className="text-sm font-medium text-[var(--ink)]">لا توجد نتائج مطابقة لبحثك</p>
              <p className="text-xs text-[var(--ink-muted)] mt-1">جرّب كلمة أقصر أو لفظاً أساسياً من الحديث</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {results.map((item) => {
                const snippet = item.hadithText
                  ? buildHadithSnippet(item.hadithText, highlightQuery, 240)
                  : '';
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => void openDetail(item.id)}
                    className="w-full text-right rounded-2xl bg-[var(--surface)] border border-[var(--line)] hover:border-[var(--primary)]/40 p-4 transition-colors cursor-pointer space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold text-[var(--primary)] leading-relaxed">
                        {highlightQuery ? (
                          <HighlightedText text={item.title} query={highlightQuery} />
                        ) : (
                          item.title
                        )}
                      </h3>
                      <ChevronLeft className="w-4 h-4 text-[var(--ink-muted)] shrink-0 mt-1" />
                    </div>
                    {snippet && (
                      <p className="font-amiri text-[17px] leading-[1.95] text-[var(--ink)]">
                        {highlightQuery ? (
                          <HighlightedText text={snippet} query={highlightQuery} />
                        ) : (
                          snippet
                        )}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Attribution footer (required by HadeethEnc free API terms) */}
      <div className="rounded-xl border border-[var(--line)] bg-[var(--surface-muted)]/50 px-3.5 py-2.5 text-center text-[11px] text-[var(--ink-muted)] leading-relaxed">
        تُعرض درجات الصحة والشروح ومعاني المفردات مباشرةً من{' '}
        <strong className="text-[var(--ink)] font-semibold">موسوعة الأحاديث النبوية (HadeethEnc.com)</strong>{' '}
        دون أي تعديل على النصوص.
      </div>

      {/* Full Hadith Detail Drawer/Modal */}
      {(loadingDetail || detail || detailError) && (
        <div
          className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-[2px] p-0 sm:p-5"
          onClick={closeDetail}
          role="dialog"
          aria-modal="true"
          aria-label="درجة الحديث وشرحه"
        >
          <div
            className="w-full sm:max-w-2xl max-h-[90vh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[var(--surface)] text-[var(--ink)] border border-[var(--line)] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-4 sm:px-5 py-3.5 border-b border-[var(--line)] flex items-center justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <h2 className="font-tajawal font-bold text-sm sm:text-base truncate">
                  {detail?.title || 'تفاصيل الحديث وشرحه'}
                </h2>
                {detail?.attribution && (
                  <p className="text-xs text-[var(--ink-muted)] truncate mt-0.5">{detail.attribution}</p>
                )}
              </div>
              <button
                type="button"
                onClick={closeDetail}
                aria-label="إغلاق"
                className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
              {loadingDetail && (
                <div className="py-14 flex flex-col items-center justify-center gap-2 text-[var(--ink-muted)]">
                  <Loader2 className="w-6 h-6 animate-spin text-[var(--primary)]" />
                  <span className="text-xs">جاري تحميل درجة الحديث وشرحه...</span>
                </div>
              )}

              {detailError && !loadingDetail && (
                <div className="rounded-xl border border-[#B44141]/30 bg-[#B44141]/5 p-4 text-sm text-[var(--ink)]">
                  {detailError}
                </div>
              )}

              {detail && !loadingDetail && (
                <>
                  {/* Authenticity Grade & Attribution */}
                  <div className="flex flex-wrap items-center gap-2">
                    {detail.grade && (
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs font-bold ${gradeBadgeTone(detail.grade)}`}
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>الحكم: {detail.grade}</span>
                      </span>
                    )}
                    {detail.attribution && (
                      <span className="inline-flex items-center px-3 py-1 rounded-lg border border-[var(--line)] bg-[var(--canvas)] text-xs text-[var(--ink-muted)]">
                        {detail.attribution}
                      </span>
                    )}
                  </div>

                  {/* Hadith text */}
                  <div className="rounded-2xl bg-[var(--canvas)] border border-[var(--line)] p-4 sm:p-5">
                    <p className="font-amiri text-[21px] sm:text-[23px] leading-[2] text-[var(--ink)] text-right">
                      {highlightQuery ? (
                        <HighlightedText text={detail.hadeeth} query={highlightQuery} />
                      ) : (
                        detail.hadeeth
                      )}
                    </p>
                  </div>

                  {/* Explanation */}
                  {detail.explanation && (
                    <section className="space-y-2">
                      <h3 className="text-sm font-bold text-[var(--primary)]">الشرح</h3>
                      <p className="text-[15px] leading-[1.95] text-[var(--ink)] whitespace-pre-line">
                        {detail.explanation}
                      </p>
                    </section>
                  )}

                  {/* Word meanings */}
                  {detail.wordsMeanings.length > 0 && (
                    <section className="space-y-2">
                      <h3 className="text-sm font-bold text-[var(--primary)]">معاني المفردات</h3>
                      <div className="rounded-2xl border border-[var(--line)] divide-y divide-[var(--line)] overflow-hidden">
                        {detail.wordsMeanings.map((wm, idx) => (
                          <div key={idx} className="p-3 bg-[var(--canvas)] text-sm leading-relaxed">
                            <span className="font-bold text-[var(--ink)]">{wm.word}: </span>
                            <span className="text-[var(--ink-muted)]">{wm.meaning}</span>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  {/* Hints / Benefits */}
                  {detail.hints.length > 0 && (
                    <section className="space-y-2">
                      <h3 className="text-sm font-bold text-[var(--primary)]">من فوائد الحديث</h3>
                      <ul className="space-y-2">
                        {detail.hints.map((hint, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--ink)]"
                          >
                            <span className="w-6 h-6 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                              {toArabicDigits(idx + 1)}
                            </span>
                            <span>{hint}</span>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}

                  {/* Reference */}
                  {detail.reference && (
                    <section className="rounded-xl bg-[var(--surface-muted)]/60 border border-[var(--line)] p-3.5 text-xs text-[var(--ink-muted)] leading-relaxed">
                      <strong className="text-[var(--ink)]">المراجع: </strong>
                      {detail.reference}
                    </section>
                  )}

                  <p className="text-[11px] text-center text-[var(--ink-muted)]">
                    المصدر: موسوعة الأحاديث النبوية (HadeethEnc.com)
                  </p>
                </>
              )}
            </div>

            {/* Footer actions */}
            {detail && !loadingDetail && (
              <div className="px-4 sm:px-5 py-3 border-t border-[var(--line)] bg-[var(--surface)] flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    onShareCard({
                      text: detail.hadeeth,
                      source: detail.attribution || 'موسوعة الأحاديث النبوية',
                      grade: detail.grade || null,
                    })
                  }
                  className="flex-1 h-10 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 hover:opacity-90 cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                  <span>بطاقة مشاركة</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopyDetail(detail)}
                  className="h-10 px-4 rounded-xl border border-[var(--line)] bg-[var(--canvas)] text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[var(--surface-muted)] cursor-pointer"
                >
                  {copiedId === detail.id ? (
                    <Check className="w-4 h-4 text-[var(--primary)]" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                  <span>نسخ</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
