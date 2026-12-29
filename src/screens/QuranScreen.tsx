import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookOpenText,
  CheckCircle2,
  Download,
  HardDrive,
  Headphones,
  Highlighter,
  Loader2,
  Palette,
  Pause,
  Play,
  Search,
  SlidersHorizontal,
  Sparkles,
  StickyNote,
  Trash2,
  X,
} from 'lucide-react';
import { AppBar } from '../components/AppBar';
import { ReciterPickerModal } from '../components/quran/ReciterPickerModal';
import { WirdPlanModal } from '../components/quran/WirdPlanModal';
import { AppRoute, HighlightModel, QuranBookmark, Reciter, Surah } from '../types/models';
import { getPrimarySurahForPage, getSurahNameArabic, SURAHS_DATA } from '../data/surahsData';
import { madinahPageService } from '../services/madinahPageService';
import { quranService } from '../services/quranService';
import {
  audioService,
  AudioStateSnapshot,
  downloadService,
  UNIFIED_RECITERS,
} from '../services/audioService';
import { wirdService } from '../services/wirdService';
import { JuzStartEntry, TOTAL_QURAN_PAGES } from '../utils/quranLogic';
import { computeKhatmRangeProgress } from '../utils/wirdPlan';
import {
  formatDownloadedRecitersSummary,
  formatDownloadedSurahsCount,
  isAbortError,
} from '../utils/audioTiming';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import { colorIntToHex, getUthmaniHighlightRanges, toArabicDigits } from '../utils/arabic';

function renderHighlightedAyah(
  text: string,
  cleanText: string | undefined,
  query: string
): React.ReactNode {
  const ranges = getUthmaniHighlightRanges(text, cleanText, query);
  if (ranges.length === 0) return text;

  const nodes: React.ReactNode[] = [];
  let cursor = 0;

  ranges.forEach(([start, end], idx) => {
    if (start > cursor) {
      nodes.push(text.slice(cursor, start));
    }
    nodes.push(
      <mark
        key={`${start}-${end}-${idx}`}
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

interface QuranScreenProps {
  onBack: () => void;
  onNavigate: (route: AppRoute) => void;
  initialTab?: QuranHubTab;
}

type QuranHubTab = 'surahs' | 'juz' | 'saved' | 'audio';

interface VerseHit {
  surah: number;
  ayah: number;
  text: string;
  cleanText?: string;
  page: number;
  surahName: string;
  juz: number;
}

export const QuranScreen: React.FC<QuranScreenProps> = ({ onBack, onNavigate, initialTab }) => {
  const { wirdDailyGoal, setQuranReadingMode, tajweedEnabled, setTajweedEnabled } = useSettings();
  const { showToast } = useToast();

  const [tab, setTab] = useState<QuranHubTab>(initialTab ?? 'surahs');

  useEffect(() => {
    if (initialTab) {
      setTab(initialTab);
    }
  }, [initialTab]);
  const [searchQuery, setSearchQuery] = useState('');
  const [revelationFilter, setRevelationFilter] = useState<'all' | 'مكية' | 'مدنية'>('all');
  const [reciterFilter, setReciterFilter] = useState<'all' | 'downloaded' | 'مرتل' | 'مجود' | 'timed'>('all');
  const [verseHits, setVerseHits] = useState<VerseHit[]>([]);
  const [isSearchingVerses, setIsSearchingVerses] = useState(false);

  const [juzList, setJuzList] = useState<JuzStartEntry[]>([]);
  const [sajdas, setSajdas] = useState<
    Array<{ surah: number; ayah: number; page: number; surahName: string }>
  >([]);
  const [bookmarks, setBookmarks] = useState<QuranBookmark[]>(() => wirdService.getBookmarks());
  const [highlights, setHighlights] = useState<HighlightModel[]>(() => wirdService.getAllHighlights());
  const [audioSnap, setAudioSnap] = useState<AudioStateSnapshot>(() => audioService.getSnapshot());
  const [downloadedCounts, setDownloadedCounts] = useState<Record<string, number>>({});
  const [downloadedSurahIds, setDownloadedSurahIds] = useState<Set<number>>(() => new Set());
  const [downloadingSurahId, setDownloadingSurahId] = useState<number | null>(null);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const downloadAbortRef = useRef<AbortController | null>(null);
  const [pickerState, setPickerState] = useState<{ mode: 'play' | 'download'; surah: Surah } | null>(
    null
  );
  const [pickerDownloadedIds, setPickerDownloadedIds] = useState<Set<string>>(() => new Set());
  const [wirdPlanOpen, setWirdPlanOpen] = useState(false);
  const [wirdTick, setWirdTick] = useState(0);

  useEffect(() => {
    return wirdService.subscribe(() => setWirdTick((t) => t + 1));
  }, []);

  const wirdState = useMemo(() => {
    const config = wirdService.getConfig();
    const wirdPage = wirdService.getWirdPage();
    const pagesToday = wirdService.getPagesReadToday();
    const range = wirdService.getTodayRange();
    const isKhatmComplete = wirdService.isKhatmComplete();
    return { config, wirdPage, pagesToday, range, isKhatmComplete };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wirdTick, wirdDailyGoal]);

  const lastPage = wirdState.wirdPage;
  const lastSurah = getPrimarySurahForPage(lastPage);
  const khatm = computeKhatmRangeProgress(
    lastPage,
    wirdState.config.startPage,
    wirdState.config.endPage,
    wirdState.config.dailyGoalPages,
    wirdState.isKhatmComplete
  );
  const dailyGoalPct = Math.min(
    100,
    Math.round((wirdState.pagesToday / Math.max(1, wirdState.range.effectiveGoal)) * 100)
  );

  const refreshDownloadedCounts = useCallback(() => {
    Promise.all(
      UNIFIED_RECITERS.map(async (r) => ({
        id: r.id,
        count: await downloadService.getDownloadedSurahCount(r.id),
      }))
    )
      .then((rows) => {
        const map: Record<string, number> = {};
        for (const row of rows) map[row.id] = row.count;
        setDownloadedCounts(map);
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    const unsubAudio = audioService.subscribe(() => setAudioSnap(audioService.getSnapshot()));
    const unsubDl = downloadService.subscribe(() => {
      downloadService
        .getDownloadedSurahsForReciter(audioService.currentReciter.id)
        .then((ids) => setDownloadedSurahIds(new Set(ids)))
        .catch(() => undefined);
      refreshDownloadedCounts();
    });
    quranService.getJuzIndex().then(setJuzList).catch(() => undefined);
    quranService.getSajdaAyahs().then(setSajdas).catch(() => undefined);
    refreshDownloadedCounts();
    madinahPageService.preloadAll(lastPage, tajweedEnabled ? 'v4' : 'v2');
    return () => {
      unsubAudio();
      unsubDl();
    };
  }, [refreshDownloadedCounts, lastPage, tajweedEnabled]);

  useEffect(() => {
    return () => {
      downloadAbortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    downloadService
      .getDownloadedSurahsForReciter(audioSnap.currentReciter.id)
      .then((ids) => setDownloadedSurahIds(new Set(ids)))
      .catch(() => undefined);
  }, [audioSnap.currentReciter.id]);

  useEffect(() => {
    if (tab === 'audio') {
      refreshDownloadedCounts();
    }
  }, [tab, refreshDownloadedCounts]);

  useEffect(() => {
    if (!pickerState) {
      setPickerDownloadedIds(new Set());
      return;
    }
    let cancelled = false;
    Promise.all(
      UNIFIED_RECITERS.map(async (r) => ({
        id: r.id,
        ok: await downloadService.isSurahDownloaded(r.id, pickerState.surah.id),
      }))
    )
      .then((rows) => {
        if (cancelled) return;
        const set = new Set<string>();
        for (const row of rows) {
          if (row.ok) set.add(row.id);
        }
        setPickerDownloadedIds(set);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [pickerState]);

  // Instant offline full-Quran verse search
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) {
      setVerseHits([]);
      setIsSearchingVerses(false);
      return;
    }
    let cancelled = false;
    setIsSearchingVerses(true);
    const id = window.setTimeout(() => {
      quranService
        .searchVerses(trimmed)
        .then((hits) => {
          if (!cancelled) {
            setVerseHits(hits);
            setIsSearchingVerses(false);
          }
        })
        .catch(() => {
          if (!cancelled) setIsSearchingVerses(false);
        });
    }, 120);
    return () => {
      cancelled = true;
      window.clearTimeout(id);
    };
  }, [searchQuery]);

  const trimmedQuery = searchQuery.trim();
  const isSearchActive = trimmedQuery.length > 0;
  const showVerseResults = trimmedQuery.length >= 2;

  const filteredSurahs = useMemo<Surah[]>(() => {
    if (revelationFilter === 'all') return SURAHS_DATA;
    return SURAHS_DATA.filter((s) => s.type === revelationFilter);
  }, [revelationFilter]);

  const downloadedStats = useMemo(() => {
    let recitersWithDownloads = 0;
    let totalSurahs = 0;
    for (const r of UNIFIED_RECITERS) {
      const c = downloadedCounts[r.id] ?? 0;
      if (c > 0) {
        recitersWithDownloads += 1;
        totalSurahs += c;
      }
    }
    return { recitersWithDownloads, totalSurahs };
  }, [downloadedCounts]);

  const filteredReciters = useMemo<Reciter[]>(() => {
    if (reciterFilter === 'all') return UNIFIED_RECITERS;
    if (reciterFilter === 'downloaded') {
      return UNIFIED_RECITERS.filter((r) => (downloadedCounts[r.id] ?? 0) > 0);
    }
    if (reciterFilter === 'timed') return UNIFIED_RECITERS.filter((r) => Boolean(r.qdcId));
    return UNIFIED_RECITERS.filter((r) => r.style === reciterFilter);
  }, [reciterFilter, downloadedCounts]);

  const handlePlaySurah = async (surah: Surah, explicitReciter?: Reciter) => {
    try {
      const isCurrentSurah =
        audioSnap.currentSurah === surah.id &&
        !audioSnap.isAyahPlayback &&
        (!explicitReciter || explicitReciter.id === audioSnap.currentReciter.id);
      if (isCurrentSurah && !explicitReciter) {
        if (audioSnap.isLoading) return;
        if (audioSnap.isPlaying) {
          audioService.pause();
        } else {
          await audioService.resume();
        }
        return;
      }
      if (explicitReciter && explicitReciter.id !== audioService.currentReciter.id) {
        audioService.changeReciter(explicitReciter, true);
      }
      await audioService.playSurah(surah.id);
    } catch {
      showToast('تعذر تشغيل السورة حالياً. تحقق من الاتصال.', true);
    }
  };

  const handleOpenPlayPicker = (surah: Surah) => {
    const isCurrentSurah = audioSnap.currentSurah === surah.id && !audioSnap.isAyahPlayback;
    if (isCurrentSurah) {
      void handlePlaySurah(surah);
      return;
    }
    setPickerState({ mode: 'play', surah });
  };

  const handleOpenDownloadPicker = (surah: Surah) => {
    if (downloadingSurahId !== null) return;
    setPickerState({ mode: 'download', surah });
  };

  const handleCancelDownload = () => {
    downloadAbortRef.current?.abort();
    downloadAbortRef.current = null;
    setDownloadingSurahId(null);
    setDownloadProgress(0);
    showToast('تم إلغاء التحميل');
  };

  const handleDownloadSurah = async (surah: Surah, explicitReciter?: Reciter) => {
    if (downloadingSurahId !== null) return;
    const reciter = explicitReciter ?? audioSnap.currentReciter;
    if (explicitReciter && explicitReciter.id !== audioService.currentReciter.id) {
      audioService.changeReciter(explicitReciter);
    }
    const controller = new AbortController();
    downloadAbortRef.current = controller;
    setDownloadingSurahId(surah.id);
    setDownloadProgress(0);
    let fullSurahSaved = false;
    try {
      if (reciter.qdcId) {
        const res = await downloadService.downloadSurah(
          reciter,
          surah.id,
          (p) => setDownloadProgress(p),
          controller.signal
        );
        fullSurahSaved = true;
        showToast(
          res.hasExactTimings
            ? `تم تحميل سورة ${surah.arabicName} مع توقيت الآيات للاستماع دون إنترنت`
            : `تم تحميل سورة ${surah.arabicName} للاستماع دون إنترنت`
        );
      } else {
        await downloadService.downloadSurah(
          reciter,
          surah.id,
          (p) => setDownloadProgress(p * 0.45),
          controller.signal
        );
        fullSurahSaved = true;
        await downloadService.downloadSurahAyahsOffline(
          reciter,
          surah.id,
          surah.verseCount,
          (p) => setDownloadProgress(0.45 + p * 0.55),
          controller.signal
        );
        showToast(`تم تحميل سورة ${surah.arabicName} ومقاطع آياتها دون إنترنت`);
      }
    } catch (err) {
      if (isAbortError(err) || controller.signal.aborted) {
        return;
      }
      if (fullSurahSaved) {
        showToast(
          `تم تحميل سورة ${surah.arabicName} كاملة، لكن تعذر تحميل بعض مقاطع الآيات.`,
          true
        );
      } else {
        showToast('تعذر تحميل السورة. تحقق من الاتصال بالإنترنت.', true);
      }
    } finally {
      if (downloadAbortRef.current === controller) {
        downloadAbortRef.current = null;
        setDownloadingSurahId(null);
        setDownloadProgress(0);
      }
    }
  };

  const handleRemoveBookmark = (page: number) => {
    wirdService.removeBookmark(page);
    setBookmarks(wirdService.getBookmarks());
    showToast('تمت إزالة العلامة');
  };

  const handleRemoveHighlight = (id: string) => {
    wirdService.removeHighlight(id);
    setHighlights(wirdService.getAllHighlights());
    showToast('تم حذف التظليل');
  };

  return (
    <div
      className={`min-h-screen bg-[var(--canvas)] text-[var(--ink)] ${
        audioSnap.showPlayer ? 'pb-56 sm:pb-40 lg:pb-28' : 'pb-28 lg:pb-16'
      }`}
    >
      <div className="lg:hidden">
        <AppBar title="القرآن الكريم" onBack={onBack} />
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 space-y-6">
        {/* Desktop title + Search + Resume Banner */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div
            className={`${
              isSearchActive ? 'lg:col-span-12' : 'lg:col-span-7'
            } flex flex-col justify-between gap-4`}
          >
            <div>
              <h1 className="hidden lg:block font-amiri font-bold text-4xl leading-[1.35] text-[var(--ink)]">
                القرآن الكريم
              </h1>
              <p className="text-sm text-[var(--ink-muted)] mt-2">
                مصحف المدينة العادي (افتراضي) ومصحف التجويد الملوّن · 114 سورة · {UNIFIED_RECITERS.length} قارئاً موحداً.
              </p>
            </div>

            {/* Ayah-Only Instant Offline Search */}
            <div className="space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[var(--ink-muted)] absolute right-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث في آيات القرآن الكريم..."
                  aria-label="البحث في آيات القرآن الكريم"
                  className="w-full h-12 pr-11 pl-10 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--primary)]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="مسح البحث"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {isSearchActive && !showVerseResults && (
                <div className="px-4 py-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-xs text-[var(--ink-muted)]">
                  اكتب حرفين على الأقل للبحث في الآيات الكريمة.
                </div>
              )}

              {showVerseResults && (
                <div
                  data-testid="ayah-search-results"
                  className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] overflow-hidden shadow-sm"
                >
                  <div className="px-4 sm:px-5 py-3 border-b border-[var(--line)] flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[var(--ink)]">
                      {isSearchingVerses
                        ? 'جاري البحث في الآيات...'
                        : `نتائج البحث في الآيات (${toArabicDigits(verseHits.length)})`}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="text-[var(--primary)] font-medium hover:underline cursor-pointer"
                    >
                      إغلاق البحث
                    </button>
                  </div>
                  {isSearchingVerses ? (
                    <div className="px-5 py-7 flex items-center justify-center gap-2 text-xs text-[var(--ink-muted)]">
                      <Loader2 className="w-4 h-4 animate-spin text-[var(--primary)]" />
                      <span>جاري البحث دون إنترنت...</span>
                    </div>
                  ) : verseHits.length === 0 ? (
                    <div className="px-5 py-7 text-sm text-[var(--ink-muted)] text-center">
                      لا توجد آيات مطابقة لعبارة «{trimmedQuery}».
                    </div>
                  ) : (
                    <div className="divide-y divide-[var(--line)] max-h-[60vh] overflow-y-auto">
                      {verseHits.map((hit) => (
                        <button
                          key={`${hit.surah}-${hit.ayah}`}
                          type="button"
                          onClick={() =>
                            onNavigate({
                              name: 'quran-read',
                              initialPage: hit.page,
                              isWirdMode: false,
                              focusAyah: { surah: hit.surah, ayah: hit.ayah },
                            })
                          }
                          className="w-full px-4 sm:px-5 py-4 text-right hover:bg-[var(--surface-muted)]/60 transition-colors cursor-pointer space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="font-bold text-[var(--primary)] truncate">
                                سورة {hit.surahName}
                              </span>
                              <span className="text-[var(--ink-muted)]">
                                · آية {toArabicDigits(hit.ayah)} · الجزء {toArabicDigits(hit.juz)}
                              </span>
                            </div>
                            <span className="shrink-0 text-[var(--brass)] font-bold inline-flex items-center gap-1">
                              <span>ص {toArabicDigits(hit.page)}</span>
                              <ArrowLeft className="w-3.5 h-3.5" />
                            </span>
                          </div>
                          <p className="font-uthmanic text-[21px] sm:text-[22px] leading-[2.05] text-[var(--ink)]">
                            {renderHighlightedAyah(hit.text, hit.cleanText, trimmedQuery)}
                          </p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Resume Reading / Daily Wird Progress Card (hidden while searching ayahs) */}
          {!isSearchActive && (
            <div
              data-testid="wird-progress-card"
              className="lg:col-span-5 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex flex-col sm:flex-row lg:flex-col justify-between gap-3.5">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-medium text-[var(--brass)]">وردك اليومي المستقل</div>
                    <button
                      type="button"
                      onClick={() => setWirdPlanOpen(true)}
                      className="text-[11px] font-bold text-[var(--primary)] hover:underline inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <SlidersHorizontal className="w-3 h-3" />
                      <span>تخصيص الخطة</span>
                    </button>
                  </div>
                  <div className="font-tajawal font-bold text-xl mt-1 leading-snug">
                    سورة {lastSurah.arabicName}
                  </div>
                  <div className="text-xs text-[var(--ink-muted)] mt-1 tabular-nums leading-relaxed">
                    {khatm.isCustomRange
                      ? `نطاق ص ${toArabicDigits(khatm.startPage)} – ${toArabicDigits(khatm.endPage)} · وردك ص ${toArabicDigits(lastPage)} · ${toArabicDigits(khatm.percent)}%`
                      : `صفحة ${toArabicDigits(lastPage)} من ${toArabicDigits(TOTAL_QURAN_PAGES)} · ${toArabicDigits(khatm.percent)}% من الختمة`}
                  </div>
                  <div className="text-[11px] font-medium mt-1 tabular-nums text-[var(--ink)]">
                    {wirdState.range.isGoalMet ? (
                      <span className="text-[#0E723B] dark:text-[#7CEAA4]">
                        ✓ أتممت ورد اليوم ({toArabicDigits(wirdState.pagesToday)}/{toArabicDigits(wirdState.range.effectiveGoal)})
                      </span>
                    ) : (
                      <span>
                        ورد اليوم: ص {toArabicDigits(wirdState.range.startPage)} - {toArabicDigits(wirdState.range.endPage)} · {toArabicDigits(wirdState.pagesToday)}/{toArabicDigits(wirdState.range.effectiveGoal)}
                      </span>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:flex lg:grid gap-2 w-full sm:w-auto lg:w-full shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      const target = wirdState.range.isGoalMet ? lastPage : wirdState.range.nextPage;
                      setTajweedEnabled(false);
                      setQuranReadingMode('book');
                      onNavigate({ name: 'quran-read', initialPage: target, isWirdMode: true });
                    }}
                    className="h-10 px-3 sm:px-4 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 hover:opacity-90 cursor-pointer whitespace-nowrap"
                  >
                    <BookOpenText className="w-4 h-4 shrink-0" />
                    <span>المصحف العادي</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const target = wirdState.range.isGoalMet ? lastPage : wirdState.range.nextPage;
                      setTajweedEnabled(true);
                      setQuranReadingMode('book');
                      onNavigate({ name: 'quran-read', initialPage: target, isWirdMode: true });
                    }}
                    className="h-10 px-3 sm:px-4 rounded-xl border border-[#0E723B]/45 bg-[#0E723B]/10 text-[#0E723B] dark:border-[#4ADE80]/40 dark:bg-[#0E723B]/25 dark:text-[#7CEAA4] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 hover:opacity-90 cursor-pointer whitespace-nowrap"
                  >
                    <Palette className="w-4 h-4 shrink-0" />
                    <span>مصحف التجويد</span>
                  </button>
                </div>
              </div>
              <div className="h-1.5 rounded-full bg-[var(--surface-muted)] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    wirdState.range.isGoalMet ? 'bg-[#0E723B] dark:bg-[#4ADE80]' : 'bg-[var(--brass)]'
                  }`}
                  style={{ width: `${dailyGoalPct}%` }}
                />
              </div>
            </div>
          )}
        </section>

        {/* Segmented Navigation Tabs */}
        <div className="border-b border-[var(--line)]">
          <div className="flex items-center justify-between gap-2">
            <div className="grid grid-cols-4 sm:flex items-center sm:gap-1 w-full sm:w-auto">
              {(
                [
                  { id: 'surahs', label: 'السور', mobileLabel: 'السور', count: 114 },
                  { id: 'juz', label: 'الأجزاء', mobileLabel: 'الأجزاء', count: 30 },
                  {
                    id: 'saved',
                    label: 'العلامات والملاحظات',
                    mobileLabel: 'المحفوظات',
                    count: bookmarks.length + highlights.length,
                  },
                  {
                    id: 'audio',
                    label: 'القراء والتحميل',
                    mobileLabel: 'القراء',
                    count: UNIFIED_RECITERS.length,
                  },
                ] as Array<{ id: QuranHubTab; label: string; mobileLabel: string; count: number }>
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`relative px-1.5 sm:px-4 py-3 text-xs sm:text-sm text-center whitespace-nowrap transition-colors cursor-pointer ${
                    tab === t.id
                      ? 'text-[var(--primary)] font-bold'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  <span className="sm:hidden tabular-nums">
                    {t.mobileLabel} ({t.count})
                  </span>
                  <span className="hidden sm:inline tabular-nums">
                    {t.label} ({t.count})
                  </span>
                  {tab === t.id && (
                    <span className="absolute bottom-0 right-1.5 left-1.5 sm:right-2 sm:left-2 h-[2px] bg-[var(--primary)] rounded-t-full" />
                  )}
                </button>
              ))}
            </div>

            {tab === 'surahs' && (
              <div className="hidden sm:flex items-center gap-1 text-xs pb-1.5 shrink-0">
                {(['all', 'مكية', 'مدنية'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setRevelationFilter(f)}
                    className={`px-3 py-1 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                      revelationFilter === f
                        ? 'bg-[var(--primary-soft)] text-[var(--primary)] font-bold'
                        : 'text-[var(--ink-muted)] hover:bg-[var(--surface-muted)]'
                    }`}
                  >
                    {f === 'all' ? 'الكل' : f}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* TAB 1: Surahs */}
        {tab === 'surahs' && (
          <section className="space-y-3">
            <div className="text-xs text-[var(--ink-muted)] flex items-center justify-between flex-wrap gap-2">
              <span>
                القارئ النشط للتشغيل والتحميل:{' '}
                <strong className="text-[var(--ink)]">{audioSnap.currentReciter.name}</strong>
              </span>
              <div className="flex items-center gap-3">
                {downloadedSurahIds.size > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate({
                        name: 'downloaded-surahs',
                        reciter: audioSnap.currentReciter,
                      })
                    }
                    className="font-medium text-[var(--ink-muted)] hover:text-[var(--primary)] hover:underline cursor-pointer tabular-nums"
                  >
                    إدارة التنزيلات ({downloadedSurahIds.size})
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setTab('audio')}
                  className="font-bold text-[var(--primary)] hover:underline cursor-pointer"
                >
                  تغيير القارئ ({UNIFIED_RECITERS.length} قارئاً) ←
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {filteredSurahs.map((surah) => {
                const isCurrentThis =
                  audioSnap.currentSurah === surah.id && !audioSnap.isAyahPlayback;
                const isPlayingThis = isCurrentThis && audioSnap.isPlaying;
                const isLoadingThis = isCurrentThis && audioSnap.isLoading;
                const isDownloaded = downloadedSurahIds.has(surah.id);
                const isDownloadingThis = downloadingSurahId === surah.id;

                return (
                  <div
                    key={surah.id}
                    className="group rounded-xl border border-[var(--line)] bg-[var(--surface)] hover:border-[var(--primary)]/45 transition-colors flex items-center justify-between gap-2 p-4"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate({
                          name: 'quran-read',
                          initialPage: surah.startPage,
                          isWirdMode: false,
                        })
                      }
                      className="flex-1 flex items-center gap-3.5 text-right min-w-0 cursor-pointer"
                    >
                      <div className="w-10 h-10 rounded-lg border border-[var(--line)] bg-[var(--canvas)] flex items-center justify-center shrink-0 font-tajawal font-bold text-sm tabular-nums text-[var(--brass)] group-hover:border-[var(--brass)]/60 transition-colors">
                        {surah.id}
                      </div>
                      <div className="min-w-0">
                        <div className="font-amiri font-bold text-xl leading-tight text-[var(--ink)] truncate">
                          {surah.arabicName}
                        </div>
                        <div className="text-xs text-[var(--ink-muted)] mt-0.5 tabular-nums truncate">
                          {surah.type} · {surah.verseCount} آية · ص {surah.startPage}
                        </div>
                      </div>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          if (isDownloaded) {
                            onNavigate({
                              name: 'downloaded-surahs',
                              reciter: audioSnap.currentReciter,
                            });
                          } else if (isDownloadingThis) {
                            handleCancelDownload();
                          } else {
                            handleOpenDownloadPicker(surah);
                          }
                        }}
                        disabled={downloadingSurahId !== null && !isDownloadingThis && !isDownloaded}
                        title={
                          isDownloaded
                            ? 'محملة محلياً — اضغط لإدارة التنزيلات أو الحذف'
                            : isDownloadingThis
                            ? 'إلغاء التحميل'
                            : 'تحميل السورة للاستماع دون إنترنت'
                        }
                        aria-label={
                          isDownloaded
                            ? `إدارة تحميل سورة ${surah.arabicName}`
                            : isDownloadingThis
                            ? `إلغاء تحميل سورة ${surah.arabicName}`
                            : `تحميل سورة ${surah.arabicName}`
                        }
                        className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 ${
                          isDownloaded
                            ? 'text-[var(--primary)] bg-[var(--primary-soft)] hover:opacity-85'
                            : isDownloadingThis
                            ? 'text-[var(--brass)] bg-[var(--brass-soft)]'
                            : 'text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--primary)]'
                        }`}
                      >
                        {isDownloadingThis ? (
                          <span className="flex items-center text-[10px] font-bold tabular-nums">
                            {Math.round(downloadProgress * 100)}%
                          </span>
                        ) : isDownloaded ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : (
                          <Download className="w-4 h-4" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleOpenPlayPicker(surah)}
                        aria-label={
                          isPlayingThis
                            ? `إيقاف سورة ${surah.arabicName}`
                            : `استماع إلى سورة ${surah.arabicName}`
                        }
                        className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                          isCurrentThis
                            ? 'bg-[var(--primary)] text-white dark:text-[#0B1210]'
                            : 'text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--primary)]'
                        }`}
                      >
                        {isLoadingThis ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : isPlayingThis ? (
                          <Pause className="w-4 h-4 fill-current" />
                        ) : (
                          <Play className="w-4 h-4 fill-current translate-x-[1px]" />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* TAB 2: 30 Juz + Sajda Verses */}
        {tab === 'juz' && (
          <div className="space-y-8">
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {juzList.map((j) => (
                <button
                  key={j.juz}
                  type="button"
                  onClick={() =>
                    onNavigate({
                      name: 'quran-read',
                      initialPage: j.startPage,
                      isWirdMode: false,
                      focusAyah: { surah: j.startSurah, ayah: j.startAyah },
                    })
                  }
                  className="rounded-xl border border-[var(--line)] bg-[var(--surface)] hover:border-[var(--primary)]/45 p-4 flex items-center justify-between text-right transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-lg border border-[var(--line)] bg-[var(--canvas)] flex items-center justify-center font-bold text-sm tabular-nums text-[var(--primary)]">
                      {j.juz}
                    </div>
                    <div>
                      <div className="font-bold text-sm">الجزء {toArabicDigits(j.juz)}</div>
                      <div className="text-xs text-[var(--ink-muted)] mt-0.5">
                        سورة {getSurahNameArabic(j.startSurah)} · آية {toArabicDigits(j.startAyah)}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs tabular-nums text-[var(--ink-muted)]">
                    ص {j.startPage}
                  </span>
                </button>
              ))}
            </section>

            {sajdas.length > 0 && (
              <section className="space-y-3">
                <h2 className="font-tajawal font-bold text-base">
                  مواضع سجدات التلاوة ({sajdas.length})
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                  {sajdas.map((sj) => (
                    <button
                      key={`${sj.surah}-${sj.ayah}`}
                      type="button"
                      onClick={() =>
                        onNavigate({
                          name: 'quran-read',
                          initialPage: sj.page,
                          isWirdMode: false,
                          focusAyah: { surah: sj.surah, ayah: sj.ayah },
                        })
                      }
                      className="rounded-xl border border-[var(--line)] bg-[var(--surface)] hover:border-[var(--brass)]/60 px-3.5 py-3 text-right transition-colors cursor-pointer"
                    >
                      <div className="text-sm font-bold flex items-center justify-between">
                        <span>{sj.surahName}</span>
                        <span className="text-[var(--brass)]">۩</span>
                      </div>
                      <div className="text-xs text-[var(--ink-muted)] mt-1 tabular-nums">
                        آية {toArabicDigits(sj.ayah)} · ص {sj.page}
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* TAB 3: Bookmarks & Highlights */}
        {tab === 'saved' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] overflow-hidden">
              <div className="px-5 py-4 border-b border-[var(--line)] flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-[var(--brass)]" />
                <h2 className="font-bold text-sm">العلامات المرجعية ({bookmarks.length})</h2>
              </div>
              {bookmarks.length === 0 ? (
                <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
                  لا توجد علامات محفوظة. اضغط على أيقونة العلامة داخل صفحة القراءة لحفظ موضعك.
                </div>
              ) : (
                <div className="divide-y divide-[var(--line)]">
                  {bookmarks.map((bm) => (
                    <div
                      key={bm.page}
                      className="px-5 py-3.5 flex items-center justify-between gap-3"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate({ name: 'quran-read', initialPage: bm.page, isWirdMode: false })
                        }
                        className="flex-1 text-right cursor-pointer"
                      >
                        <div className="font-bold text-sm">سورة {bm.surahName}</div>
                        <div className="text-xs text-[var(--ink-muted)] tabular-nums">
                          صفحة {bm.page} · الجزء {toArabicDigits(bm.juz)}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveBookmark(bm.page)}
                        aria-label="حذف العلامة"
                        className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:text-red-500 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] overflow-hidden">
              <div className="px-5 py-4 border-b border-[var(--line)] flex items-center gap-2">
                <Highlighter className="w-4 h-4 text-[var(--primary)]" />
                <h2 className="font-bold text-sm">
                  الآيات المميزة والملاحظات ({highlights.length})
                </h2>
              </div>
              {highlights.length === 0 ? (
                <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
                  اضغط على أي آية أثناء القراءة لتظليلها أو إضافة خاطرة وملاحظة.
                </div>
              ) : (
                <div className="divide-y divide-[var(--line)]">
                  {highlights.map((hl) => {
                    const surah = getSurahNameArabic(hl.surahId);
                    const targetPage =
                      hl.page ?? SURAHS_DATA.find((s) => s.id === hl.surahId)?.startPage ?? 1;
                    const hasNote = Boolean(hl.note && hl.note.trim().length > 0);
                    const isNoteOnly = hasNote && hl.color === 0;
                    return (
                      <div
                        key={hl.id}
                        className="px-5 py-3.5 flex items-start justify-between gap-3"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            onNavigate({
                              name: 'quran-read',
                              initialPage: targetPage,
                              isWirdMode: false,
                              focusAyah: { surah: hl.surahId, ayah: hl.ayahId },
                            })
                          }
                          className="flex-1 text-right cursor-pointer space-y-1.5"
                        >
                          <div className="flex items-center gap-2 text-xs text-[var(--ink-muted)] flex-wrap">
                            {isNoteOnly ? (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[var(--primary-soft)] text-[var(--primary)] font-bold text-[10px]">
                                <StickyNote className="w-3 h-3" />
                                <span>ملاحظة</span>
                              </span>
                            ) : (
                              <span
                                className="w-2.5 h-2.5 rounded-full shrink-0"
                                style={{ backgroundColor: colorIntToHex(hl.color) }}
                              />
                            )}
                            <span className="font-bold text-[var(--ink)]">
                              سورة {surah} · آية {toArabicDigits(hl.ayahId)}
                            </span>
                            {hasNote && !isNoteOnly && (
                              <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[var(--primary)]">
                                <StickyNote className="w-3 h-3" />
                                <span>ملاحظة</span>
                              </span>
                            )}
                          </div>
                          <p className="font-uthmanic text-base line-clamp-2 text-[var(--ink)]">
                            {hl.selectedText}
                          </p>
                          {hasNote && (
                            <div className="text-xs text-[var(--ink)] bg-[var(--primary-soft)]/45 border-r-2 border-[var(--primary)] px-2.5 py-1.5 rounded-lg leading-relaxed">
                              {hl.note}
                            </div>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveHighlight(hl.id)}
                          aria-label={isNoteOnly ? 'حذف الملاحظة' : 'حذف التظليل'}
                          className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:text-red-500 cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}

        {/* TAB 4: Unified 29 Reciters & Downloads */}
        {tab === 'audio' && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                جميع القراء الـ {UNIFIED_RECITERS.length} يعملون موحدين لتلاوة{' '}
                <strong className="text-[var(--ink)]">السور الكاملة والآيات الفردية</strong> معاً.
                القراء ذوو العلامة <strong className="text-[var(--brass)]">★</strong> يدعمون تشغيل أي آية مباشرة من ملف السورة المحمّل دون إنترنت بتوقيت دقيق.
              </p>

              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                {(
                  [
                    { id: 'all', label: `الكل (${toArabicDigits(UNIFIED_RECITERS.length)})` },
                    {
                      id: 'downloaded',
                      label:
                        downloadedStats.recitersWithDownloads > 0
                          ? `المحملة (${toArabicDigits(downloadedStats.recitersWithDownloads)})`
                          : 'المحملة',
                    },
                    { id: 'timed', label: 'توقيت دقيق ★' },
                    { id: 'مرتل', label: 'مرتل' },
                    { id: 'مجود', label: 'مجود' },
                  ] as const
                ).map((f) => {
                  const isSelected = reciterFilter === f.id;
                  const isDlHighlight =
                    f.id === 'downloaded' && downloadedStats.recitersWithDownloads > 0;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setReciterFilter(f.id)}
                      className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap tabular-nums inline-flex items-center gap-1 ${
                        isSelected
                          ? 'bg-[var(--primary)] text-white dark:text-[#0B1210] font-bold'
                          : isDlHighlight
                          ? 'bg-[var(--primary-soft)] text-[var(--primary)] border border-[var(--primary)]/35 font-bold hover:opacity-90'
                          : 'text-[var(--ink-muted)] hover:bg-[var(--surface-muted)]'
                      }`}
                    >
                      {f.id === 'downloaded' && <HardDrive className="w-3.5 h-3.5" />}
                      <span>{f.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {downloadedStats.totalSurahs > 0 && (
              <div
                data-testid="reciters-download-summary"
                className="rounded-xl border border-[var(--primary)]/30 bg-[var(--primary-soft)]/55 px-4 py-2.5 flex items-center justify-between gap-3 flex-wrap"
              >
                <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[var(--primary)] tabular-nums">
                  <HardDrive className="w-4 h-4 shrink-0" />
                  <span>
                    {formatDownloadedRecitersSummary(
                      downloadedStats.totalSurahs,
                      downloadedStats.recitersWithDownloads
                    )}
                  </span>
                </div>
                {reciterFilter !== 'downloaded' && (
                  <button
                    type="button"
                    onClick={() => setReciterFilter('downloaded')}
                    className="text-xs font-bold text-[var(--primary)] hover:underline cursor-pointer whitespace-nowrap"
                  >
                    عرض القراء ذوي التنزيلات ←
                  </button>
                )}
              </div>
            )}

            {filteredReciters.length === 0 ? (
              <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-6 py-12 text-center space-y-3">
                <HardDrive className="w-8 h-8 mx-auto text-[var(--ink-muted)] opacity-50" />
                <p className="text-sm text-[var(--ink-muted)]">
                  لا توجد سور محمّلة بعد. يمكنك تحميل أي سورة للاستماع دون إنترنت من قائمة السور.
                </p>
                <button
                  type="button"
                  onClick={() => setTab('surahs')}
                  className="h-9 px-4 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] text-xs font-bold cursor-pointer hover:opacity-90"
                >
                  الانتقال إلى السور
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {filteredReciters.map((reciter: Reciter) => {
                  const isActive = audioSnap.currentReciter.id === reciter.id;
                  const dlCount = downloadedCounts[reciter.id] ?? 0;
                  const hasDownloads = dlCount > 0;
                  return (
                    <div
                      key={reciter.id}
                      data-testid={`reciter-card-${reciter.id}`}
                      data-downloaded-count={dlCount}
                      className={`rounded-xl border p-4 flex flex-col justify-between gap-3.5 transition-colors ${
                        isActive
                          ? 'border-[var(--primary)] bg-[var(--primary-soft)]/50'
                          : hasDownloads
                          ? 'border-[var(--primary)]/45 bg-[var(--surface)]'
                          : 'border-[var(--line)] bg-[var(--surface)]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-10 h-10 rounded-full border flex items-center justify-center shrink-0 ${
                              hasDownloads
                                ? 'bg-[var(--primary-soft)] border-[var(--primary)]/35 text-[var(--primary)]'
                                : 'bg-[var(--canvas)] border-[var(--line)] text-[var(--primary)]'
                            }`}
                          >
                            <Headphones className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-sm leading-snug flex items-center gap-1.5 flex-wrap">
                              <span>{reciter.name}</span>
                              {reciter.qdcId && (
                                <span
                                  className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[var(--brass)] bg-[var(--brass-soft)] px-1.5 py-0.5 rounded shrink-0"
                                  title="يدعم تشغيل الآيات من ملف السورة المحمّل دون إنترنت"
                                >
                                  <Sparkles className="w-3 h-3" />
                                  <span>توقيت دقيق</span>
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-[var(--ink-muted)] mt-0.5 flex items-center gap-1.5 flex-wrap">
                              {reciter.style && <span>{reciter.style}</span>}
                              {reciter.style && <span>·</span>}
                              <span>
                                {reciter.qdcId ? 'توقيت آيات دون إنترنت' : 'سور + مقاطع آيات'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {hasDownloads && (
                        <button
                          type="button"
                          onClick={() => onNavigate({ name: 'downloaded-surahs', reciter })}
                          className="w-full rounded-lg border border-[var(--primary)]/35 bg-[var(--primary-soft)]/80 hover:bg-[var(--primary-soft)] px-3 py-2 flex items-center justify-between gap-2 text-xs font-bold text-[var(--primary)] transition-colors cursor-pointer tabular-nums"
                        >
                          <span className="inline-flex items-center gap-1.5">
                            <HardDrive className="w-3.5 h-3.5 shrink-0" />
                            <span>{formatDownloadedSurahsCount(dlCount)}</span>
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] opacity-90">
                            <span>استماع وإدارة</span>
                            <ArrowLeft className="w-3.5 h-3.5" />
                          </span>
                        </button>
                      )}

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            audioService.changeReciter(reciter);
                            showToast(`تم اختيار القارئ ${reciter.name}`);
                          }}
                          className={`flex-1 h-9 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                            isActive
                              ? 'bg-[var(--primary)] text-white dark:text-[#0B1210]'
                              : 'border border-[var(--line)] hover:bg-[var(--surface-muted)]'
                          }`}
                        >
                          {isActive ? 'القارئ النشط' : 'اختيار للاستماع'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onNavigate({ name: 'downloaded-surahs', reciter })}
                          className={`h-9 px-3 rounded-lg border text-xs inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                            hasDownloads
                              ? 'border-[var(--primary)]/45 bg-[var(--primary-soft)]/60 text-[var(--primary)] font-bold hover:bg-[var(--primary-soft)]'
                              : 'border-[var(--line)] hover:bg-[var(--surface-muted)] font-medium'
                          }`}
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>التنزيلات</span>
                          {hasDownloads && (
                            <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[var(--primary)] text-white dark:text-[#0B1210] text-[11px] font-bold tabular-nums leading-none">
                              {toArabicDigits(dlCount)}
                            </span>
                          )}
                          {!hasDownloads && <ArrowLeft className="w-3 h-3" />}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* Floating download progress indicator with cancel action (clears player bar) */}
        {downloadingSurahId !== null && (
          <div
            className={`fixed left-1/2 -translate-x-1/2 z-[56] rounded-full border border-[var(--line)] bg-[var(--surface)]/95 backdrop-blur-md shadow-xl px-4 py-2 text-xs font-bold flex items-center gap-2.5 whitespace-nowrap transition-all ${
              audioSnap.showPlayer
                ? 'bottom-[214px] sm:bottom-[142px] lg:bottom-[82px]'
                : 'bottom-20 lg:bottom-6'
            }`}
          >
            <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--primary)] shrink-0" />
            <span className="tabular-nums">
              جاري تحميل سورة {getSurahNameArabic(downloadingSurahId)} (
              {Math.round(downloadProgress * 100)}%)
            </span>
            <button
              type="button"
              onClick={handleCancelDownload}
              className="px-2 py-0.5 rounded-full border border-[var(--line)] text-[11px] font-bold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
            >
              إلغاء
            </button>
          </div>
        )}
        {/* Reciter Picker on Play / Download */}
        <ReciterPickerModal
          open={pickerState !== null}
          mode={pickerState?.mode ?? 'play'}
          surah={pickerState?.surah ?? null}
          activeReciterId={audioSnap.currentReciter.id}
          downloadedReciterIds={pickerDownloadedIds}
          onClose={() => setPickerState(null)}
          onSelect={(reciter) => {
            const target = pickerState;
            setPickerState(null);
            if (!target) return;
            if (target.mode === 'play') {
              showToast(`تشغيل سورة ${target.surah.arabicName} بصوت ${reciter.name}`);
              void handlePlaySurah(target.surah, reciter);
            } else {
              void handleDownloadSurah(target.surah, reciter);
            }
          }}
        />

        <WirdPlanModal
          open={wirdPlanOpen}
          onClose={() => setWirdPlanOpen(false)}
          onStartReading={(page) =>
            onNavigate({ name: 'quran-read', initialPage: page, isWirdMode: true })
          }
        />
      </main>
    </div>
  );
};
