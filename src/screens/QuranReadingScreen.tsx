import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { HighlightModel, PageSegment, QuranAyah, QuranBookmark } from '../types/models';
import { getQuranFontMeta, QURAN_PAPER_THEMES, useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import { quranService } from '../services/quranService';
import { tafsirService } from '../services/tafsirService';
import { tajweedService } from '../services/tajweedService';
import { madinahPageService } from '../services/madinahPageService';
import { audioService, AudioStateSnapshot, getReciterById } from '../services/audioService';
import { wirdService } from '../services/wirdService';
import { getPrimarySurahForPage } from '../data/surahsData';
import { HizbStartEntry, JuzStartEntry, TOTAL_QURAN_PAGES } from '../utils/quranLogic';
import { toArabicDigits } from '../utils/arabic';
import { TajweedSegment } from '../utils/tajweed';
import { MadinahPageLayout } from '../utils/madinahLayout';
import { QuranBookView } from '../components/quran/QuranBookView';
import { AyahActionMenu, AyahMenuView } from '../components/quran/AyahActionMenu';
import { NotePreviewSheet } from '../components/quran/NotePreviewSheet';
import { classifyAyahAnnotations } from '../utils/quranAnnotations';
import { QuranJumpDrawer } from '../components/quran/QuranJumpDrawer';
import { QuranDisplayPopover } from '../components/quran/QuranDisplayPopover';
import { TajweedLegendModal } from '../components/quran/TajweedLegendModal';
import { HifzModal } from '../components/quran/HifzModal';
import { AyahShareCardModal } from '../components/quran/AyahShareCardModal';
import { useWakeLock } from '../hooks/useWakeLock';
import { shouldHideAyahInHifz } from '../utils/hifz';
import { Modal } from '../components/Modal';
import { useBackButton } from '../utils/backNavigation';

interface QuranReadingScreenProps {
  initialPage: number;
  isWirdMode?: boolean;
  focusAyah?: { surah: number; ayah: number };
  onBack: () => void;
  onFocusModeChange?: (active: boolean) => void;
  onReaderChromeChange?: (visible: boolean) => void;
  onHifzModeChange?: (active: boolean) => void;
}

const EMPTY_HIGHLIGHTS: HighlightModel[] = [];

export const QuranReadingScreen: React.FC<QuranReadingScreenProps> = ({
  initialPage,
  isWirdMode = false,
  focusAyah,
  onBack,
  onFocusModeChange,
  onReaderChromeChange,
  onHifzModeChange,
}) => {
  const {
    quranPaperMode,
    quranFontId,
    tajweedEnabled,
    setTajweedEnabled,
    twoPageSpread,
    setTwoPageSpread,
    wirdDailyGoal,
    keepScreenAwake,
    autoFollowAudio,
    resolvedDark,
  } = useSettings();
  const { showToast } = useToast();
  const paper = QURAN_PAPER_THEMES[quranPaperMode];
  const fontMeta = getQuranFontMeta(quranFontId);

  // Keep phone screen awake while reading the Mushaf when enabled
  useWakeLock(keepScreenAwake);

  const clampedInitialPage = Math.max(1, Math.min(TOTAL_QURAN_PAGES, initialPage));
  const [pageNum, setPageNum] = useState<number>(clampedInitialPage);
  const [segments, setSegments] = useState<PageSegment[]>([]);
  const [facingSegments, setFacingSegments] = useState<PageSegment[] | null>(null);
  const [madinahLayouts, setMadinahLayouts] = useState<Map<number, MadinahPageLayout>>(() => {
    const map = new Map<number, MadinahPageLayout>();
    for (const p of [clampedInitialPage, clampedInitialPage + 1, clampedInitialPage - 1]) {
      const hit = madinahPageService.getCached(p);
      if (hit) map.set(p, hit);
    }
    return map;
  });
  const [tajweedLayouts, setTajweedLayouts] = useState<Map<number, MadinahPageLayout>>(() => {
    const map = new Map<number, MadinahPageLayout>();
    for (const p of [clampedInitialPage, clampedInitialPage + 1, clampedInitialPage - 1]) {
      const hit = madinahPageService.getCachedTajweed(p);
      if (hit) map.set(p, hit);
    }
    return map;
  });
  const madinahLayoutsRef = useRef(madinahLayouts);
  const tajweedLayoutsRef = useRef(tajweedLayouts);
  madinahLayoutsRef.current = madinahLayouts;
  tajweedLayoutsRef.current = tajweedLayouts;
  const [tafsirReady, setTafsirReady] = useState(false);

  // Tajweed page markup cache (offline fallback when QCF V4 isn't cached yet)
  const [tajweedPages, setTajweedPages] = useState<Map<number, Map<string, TajweedSegment[]>>>(
    () => new Map()
  );
  const [tajweedLoading, setTajweedLoading] = useState(false);
  const [tajweedLegendOpen, setTajweedLegendOpen] = useState(false);

  // Track pages where local QCF V4 failed so external fallback only runs if genuinely needed
  const [failedV4Pages, setFailedV4Pages] = useState<Set<number>>(() => new Set());
  const failedTajweedPagesRef = useRef<Set<number>>(new Set());
  // Track consumed focusAyah so changing settings/spread never re-opens the modal
  const consumedFocusRef = useRef<string | null>(null);
  const focusPageRef = useRef<number | null>(null);
  const focusTimerRef = useRef<number | null>(null);
  const showToastRef = useRef(showToast);
  showToastRef.current = showToast;

  const [focusedAyahKey, setFocusedAyahKey] = useState<string | null>(null);
  const [selectedAyah, setSelectedAyah] = useState<QuranAyah | null>(null);
  const [selectedMenuInitialView, setSelectedMenuInitialView] = useState<AyahMenuView>('menu');
  const [notePreviewAyah, setNotePreviewAyah] = useState<QuranAyah | null>(null);
  useBackButton(Boolean(selectedAyah), () => setSelectedAyah(null));
  useBackButton(Boolean(selectedAyah), () => setSelectedAyah(null));
  const [jumpOpen, setJumpOpen] = useState(false);
  const [displayOpen, setDisplayOpen] = useState(false);
  const [khatmModalOpen, setKhatmModalOpen] = useState(false);
  const [hifzOpen, setHifzOpen] = useState(false);
  const [hifzHideEnabled, setHifzHideEnabled] = useState(false);
  const [hifzRevealedKeys, setHifzRevealedKeys] = useState<Set<string>>(() => new Set());
  const [shareCardAyah, setShareCardAyah] = useState<QuranAyah | null>(null);
  const lastAutoFollowKeyRef = useRef<string | null>(null);
  const [wirdTick, setWirdTick] = useState(0);
  const [repeatCount, setRepeatCount] = useState(1);

  // Clear revealed Hifz ayahs when turning pages or disabling hide mode
  useEffect(() => {
    setHifzRevealedKeys((prev) => (prev.size > 0 ? new Set() : prev));
  }, [pageNum, hifzHideEnabled]);

  useEffect(() => {
    return wirdService.subscribe(() => setWirdTick((t) => t + 1));
  }, []);

  const [isDesktopWide, setIsDesktopWide] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : false
  );
  const isSpreadActive = twoPageSpread && isDesktopWide;
  const rightPageNum = isSpreadActive ? (pageNum % 2 === 1 ? pageNum : Math.max(1, pageNum - 1)) : pageNum;
  const leftPageNum = isSpreadActive && rightPageNum < TOTAL_QURAN_PAGES ? rightPageNum + 1 : null;

  const wirdConfig = useMemo(
    () => wirdService.getConfig(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [wirdTick, wirdDailyGoal]
  );
  const wirdStatus = useMemo(() => {
    const todayPages = wirdService.getTodayPages();
    const range = wirdService.getTodayRange();
    const goal = Math.max(1, range.effectiveGoal);
    const nextExpectedPage = wirdService.getNextExpectedPage();
    const isKhatmComplete = wirdService.isKhatmComplete();
    const rangeCount = todayPages.filter(
      (p) => p >= wirdConfig.startPage && p <= wirdConfig.endPage
    ).length;
    const isSpreadTurnVisible =
      !isKhatmComplete &&
      (nextExpectedPage === pageNum ||
        (isSpreadActive && (nextExpectedPage === rightPageNum || nextExpectedPage === leftPageNum)));
    const targetLogPage = isSpreadTurnVisible ? nextExpectedPage : pageNum;
    const isCurrentPageRead = todayPages.includes(pageNum);
    const canLogCurrentPage = wirdService.canLogPage(targetLogPage);
    return {
      pagesToday: rangeCount,
      goal,
      nextExpectedPage,
      targetLogPage,
      startPage: wirdConfig.startPage,
      endPage: wirdConfig.endPage,
      isCurrentTurn: isSpreadTurnVisible,
      canLogCurrentPage,
      isCurrentPageRead,
      isGoalMet: rangeCount >= goal,
      isKhatmComplete,
      isWirdMode,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wirdTick, pageNum, rightPageNum, leftPageNum, isSpreadActive, wirdConfig.dailyGoalPages, wirdConfig.startPage, wirdConfig.endPage, isWirdMode]);

  const [juzList, setJuzList] = useState<JuzStartEntry[]>([]);
  const [hizbList, setHizbList] = useState<HizbStartEntry[]>([]);
  const [bookmarks, setBookmarks] = useState<QuranBookmark[]>(() => wirdService.getBookmarks());
  const [highlights, setHighlights] = useState<HighlightModel[]>(() => wirdService.getAllHighlights());
  const [audioSnap, setAudioSnap] = useState<AudioStateSnapshot>(() => audioService.getSnapshot());

  useEffect(() => {
    const onResize = () => setIsDesktopWide(window.innerWidth >= 1024);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const unsub = audioService.subscribe(() => setAudioSnap(audioService.getSnapshot()));
    quranService.getJuzIndex().then(setJuzList).catch(() => undefined);
    quranService.getHizbIndex().then(setHizbList).catch(() => undefined);
    tafsirService
      .loadTafsir()
      .then(() => setTafsirReady(true))
      .catch(() => undefined);
    return unsub;
  }, []);

  useEffect(() => {
    onFocusModeChange?.(true);
    return () => {
      onFocusModeChange?.(false);
      onReaderChromeChange?.(true);
      onHifzModeChange?.(false);
    };
  }, [onFocusModeChange, onReaderChromeChange, onHifzModeChange]);

  useEffect(() => {
    onHifzModeChange?.(hifzHideEnabled);
    audioService.setHifzModeSuppressed(hifzHideEnabled);
    return () => {
      audioService.setHifzModeSuppressed(false);
    };
  }, [hifzHideEnabled, onHifzModeChange]);

  // Match Android WebView native status/gesture bar backdrop seamlessly to the active Mushaf paper
  useEffect(() => {
    const win = window as Window & {
      AwradNative?: {
        setDarkMode?: (isDark: boolean) => void;
        setChromeColor?: (bgHex: string, isDark: boolean) => void;
      };
    };
    win.AwradNative?.setChromeColor?.(paper.bg, paper.isDark);
    return () => {
      win.AwradNative?.setDarkMode?.(resolvedDark);
    };
  }, [paper.bg, paper.isDark, resolvedDark]);

  // Load main page (+ facing page in spread) from bundled offline Quran data
  useEffect(() => {
    let active = true;

    const loadMain = quranService.getPageSegments(rightPageNum);
    const loadFacing = leftPageNum ? quranService.getPageSegments(leftPageNum) : Promise.resolve(null);

    Promise.all([loadMain, loadFacing])
      .then(([mainSegs, faceSegs]) => {
        if (!active) return;
        setSegments(mainSegs);
        setFacingSegments(faceSegs);
        // Never overwrite the strict sequential Wird turn pointer just by flipping/browsing pages
        wirdService.saveBrowsePage(pageNum);

        if (focusAyah) {
          const focusKey = `${focusAyah.surah}:${focusAyah.ayah}`;
          if (consumedFocusRef.current !== focusKey) {
            const all = [...mainSegs, ...(faceSegs ?? [])];
            for (const seg of all) {
              const match = seg.ayahs.find(
                (a) => a.surahNumber === focusAyah.surah && a.numberInSurah === focusAyah.ayah
              );
              if (match) {
                consumedFocusRef.current = focusKey;
                focusPageRef.current = match.page;
                setFocusedAyahKey(`${match.surahNumber}_${match.numberInSurah}`);
                showToastRef.current(
                  `سورة ${match.surahName} · آية ${toArabicDigits(match.numberInSurah)}`
                );
                if (focusTimerRef.current !== null) {
                  window.clearTimeout(focusTimerRef.current);
                }
                focusTimerRef.current = window.setTimeout(() => {
                  setFocusedAyahKey(null);
                  focusTimerRef.current = null;
                }, 8000);
                break;
              }
            }
          }
        }
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, [pageNum, rightPageNum, leftPageNum, focusAyah, isWirdMode]);

  // Clear temporary search/jump highlight when flipping away from the target page or unmounting
  useEffect(() => {
    if (
      focusPageRef.current !== null &&
      focusPageRef.current !== rightPageNum &&
      focusPageRef.current !== leftPageNum
    ) {
      focusPageRef.current = null;
      if (focusTimerRef.current !== null) {
        window.clearTimeout(focusTimerRef.current);
        focusTimerRef.current = null;
      }
      setFocusedAyahKey(null);
    }
  }, [rightPageNum, leftPageNum]);

  useEffect(() => {
    return () => {
      if (focusTimerRef.current !== null) {
        window.clearTimeout(focusTimerRef.current);
        focusTimerRef.current = null;
      }
    };
  }, []);

  // Smart sequential auto-tracking: only for the exact page whose turn it is,
  // while the page stays visible for the configured delay (default 40s).
  useEffect(() => {
    if (!wirdConfig.autoTrack || !wirdStatus.canLogCurrentPage) return;

    const targetPage = wirdStatus.targetLogPage;
    const delayMs = Math.max(20, wirdConfig.autoTrackDelaySec || 40) * 1000;
    let timerId: number | null = null;
    const clear = () => {
      if (timerId !== null) {
        window.clearTimeout(timerId);
        timerId = null;
      }
    };
    const schedule = () => {
      clear();
      if (document.visibilityState !== 'visible') return;
      timerId = window.setTimeout(() => {
        if (document.visibilityState !== 'visible') return;
        const res = wirdService.markPageRead(targetPage, true);
        if (!res.added) return;
        if (res.justCompletedKhatm) {
          setKhatmModalOpen(true);
        } else if (res.justCompletedGoal) {
          showToast(
            `تقبّل الله! أتممت ورد اليوم (${toArabicDigits(res.count)} / ${toArabicDigits(res.goal)})`
          );
        } else {
          showToast(
            `تم تسجيل صفحة ${toArabicDigits(targetPage)} في ورد اليوم (${toArabicDigits(res.count)} / ${toArabicDigits(res.goal)})`
          );
        }
      }, delayMs);
    };

    schedule();
    document.addEventListener('visibilitychange', schedule);
    return () => {
      clear();
      document.removeEventListener('visibilitychange', schedule);
    };
  }, [wirdConfig.autoTrack, wirdConfig.autoTrackDelaySec, wirdStatus.canLogCurrentPage, wirdStatus.targetLogPage, showToast]);

  // Load official KFGQPC 15-line Madinah Mushaf page layouts & verified fonts.
  // - Classic mode: QCF v2 (mushaf=1, code_v2 — refined 1421H/1423H edition)
  // - Tajweed mode: QCF v4 COLRv1 (mushaf=19, code_v2 — scholarly-verified baked Tajweed colors)
  useEffect(() => {
    let active = true;
    const targets = [rightPageNum];
    if (leftPageNum) targets.push(leftPageNum);
    const neighbors = [
      rightPageNum + 1,
      rightPageNum - 1,
      rightPageNum + 2,
    ].filter((n) => n >= 1 && n <= TOTAL_QURAN_PAGES && !targets.includes(n));

    if (!tajweedEnabled) {
      // Load BOTH QCF V2 (15% thicker authentic Madinah ink, zero □ boxes) and QCF V4
      // (spotless burnished-gold rosettes + 4 QCF2 spike fixes) in parallel.
      targets.forEach((p) => {
        const cachedV2 = madinahPageService.getCached(p);
        if (cachedV2) {
          if (!madinahLayoutsRef.current.has(p)) {
            setMadinahLayouts((prev) => {
              if (prev.has(p)) return prev;
              const next = new Map(prev);
              next.set(p, cachedV2);
              return next;
            });
          }
        } else {
          madinahPageService
            .loadPage(p)
            .then((v2Layout) => {
              if (!active || !v2Layout) return;
              setMadinahLayouts((prev) => {
                if (prev.has(p)) return prev;
                const next = new Map(prev);
                next.set(p, v2Layout);
                return next;
              });
            })
            .catch(() => undefined);
        }

        const cachedV4 = madinahPageService.getCachedTajweed(p);
        if (cachedV4) {
          if (!tajweedLayoutsRef.current.has(p)) {
            setTajweedLayouts((prev) => {
              if (prev.has(p)) return prev;
              const next = new Map(prev);
              next.set(p, cachedV4);
              return next;
            });
          }
          return;
        }
        madinahPageService
          .loadTajweedPage(p)
          .then((layout) => {
            if (!active) return;
            if (layout) {
              setTajweedLayouts((prev) => {
                if (prev.has(p)) return prev;
                const next = new Map(prev);
                next.set(p, layout);
                return next;
              });
              setFailedV4Pages((prev) => {
                if (!prev.has(p)) return prev;
                const next = new Set(prev);
                next.delete(p);
                return next;
              });
            } else {
              setFailedV4Pages((prev) => {
                if (prev.has(p)) return prev;
                const next = new Set(prev);
                next.add(p);
                return next;
              });
            }
          })
          .catch(() => undefined);
      });

      madinahPageService.prefetch(neighbors);
      madinahPageService.prefetchTajweed(neighbors);
    } else {
      const immediateHits: Array<{ page: number; layout: MadinahPageLayout }> = [];
      const missingV4: number[] = [];
      for (const p of targets) {
        const cachedV4 = madinahPageService.getCachedTajweed(p);
        if (cachedV4) {
          if (!tajweedLayoutsRef.current.has(p)) {
            immediateHits.push({ page: p, layout: cachedV4 });
          }
        } else {
          missingV4.push(p);
        }
      }
      if (immediateHits.length > 0) {
        setTajweedLayouts((prev) => {
          const next = new Map(prev);
          for (const h of immediateHits) next.set(h.page, h.layout);
          return next;
        });
      }
      if (missingV4.length > 0) {
        setTajweedLoading(true);
        Promise.all(
          missingV4.map(async (p) => ({
            page: p,
            layout: await madinahPageService.loadTajweedPage(p),
          }))
        )
          .then((results) => {
            if (!active) return;
            setTajweedLayouts((prev) => {
              const next = new Map(prev);
              for (const r of results) {
                if (r.layout) next.set(r.page, r.layout);
              }
              return next;
            });
            setFailedV4Pages((prev) => {
              const next = new Set(prev);
              let changed = false;
              for (const r of results) {
                if (!r.layout && !next.has(r.page)) {
                  next.add(r.page);
                  changed = true;
                } else if (r.layout && next.has(r.page)) {
                  next.delete(r.page);
                  changed = true;
                }
              }
              return changed ? next : prev;
            });
          })
          .finally(() => {
            if (active) setTajweedLoading(false);
          });
      }

      // Keep lightweight v2 layout only as offline fallback if v4 fails
      targets.forEach((p) => {
        if (madinahLayoutsRef.current.has(p)) return;
        madinahPageService
          .loadLayoutOnly(p)
          .then((layout) => {
            if (!active || !layout) return;
            setMadinahLayouts((prev) => {
              if (prev.has(p)) return prev;
              const next = new Map(prev);
              next.set(p, layout);
              return next;
            });
          })
          .catch(() => undefined);
      });

      madinahPageService.prefetchTajweed(neighbors);
    }

    return () => {
      active = false;
    };
  }, [tajweedEnabled, rightPageNum, leftPageNum]);

  // Only fetch Al-Quran Cloud Tajweed markup if the locally bundled QCF V4 font genuinely failed
  useEffect(() => {
    if (!tajweedEnabled) return;

    let active = true;
    const pagesToLoad = [rightPageNum];
    if (leftPageNum) pagesToLoad.push(leftPageNum);
    const missing = pagesToLoad.filter(
      (p) =>
        failedV4Pages.has(p) &&
        !tajweedLayouts.has(p) &&
        !tajweedPages.has(p) &&
        !failedTajweedPagesRef.current.has(p)
    );
    if (missing.length === 0) return;

    setTajweedLoading(true);
    Promise.all(
      missing.map(async (p) => ({ page: p, map: await tajweedService.loadPageTajweed(p) }))
    )
      .then((results) => {
        if (!active) return;
        setTajweedPages((prev) => {
          const next = new Map(prev);
          for (const r of results) {
            next.set(r.page, r.map);
            failedTajweedPagesRef.current.delete(r.page);
          }
          return next;
        });
      })
      .catch(() => {
        if (active) {
          for (const p of missing) {
            failedTajweedPagesRef.current.add(p);
          }
          showToast('تعذر تحميل ألوان التجويد لهذه الصفحة.');
        }
      })
      .finally(() => {
        if (active) setTajweedLoading(false);
      });

    return () => {
      active = false;
    };
  }, [tajweedEnabled, rightPageNum, leftPageNum, failedV4Pages, tajweedPages, tajweedLayouts, showToast]);

  const goPrevPage = useCallback(() => {
    const step = isSpreadActive ? 2 : 1;
    setPageNum((p) => {
      if (isSpreadActive) {
        const pairStart = p % 2 === 1 ? p : p - 1;
        return Math.max(1, pairStart - step);
      }
      return Math.max(1, p - 1);
    });
  }, [isSpreadActive]);

  const goNextPage = useCallback(() => {
    const step = isSpreadActive ? 2 : 1;
    setPageNum((p) => {
      if (isSpreadActive) {
        const pairStart = p % 2 === 1 ? p : p - 1;
        return Math.min(TOTAL_QURAN_PAGES, pairStart + step);
      }
      return Math.min(TOTAL_QURAN_PAGES, p + 1);
    });
  }, [isSpreadActive]);

  // Keyboard navigation (RTL: ArrowLeft advances forward in Arabic Mushaf)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')
      ) {
        return;
      }
      if (e.key === 'ArrowLeft') goNextPage();
      else if (e.key === 'ArrowRight') goPrevPage();
      else if (e.key === 'Escape') {
        if (selectedAyah) setSelectedAyah(null);
        else if (jumpOpen) setJumpOpen(false);
        else if (displayOpen) setDisplayOpen(false);
        else if (tajweedLegendOpen) setTajweedLegendOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goNextPage, goPrevPage, selectedAyah, jumpOpen, displayOpen, tajweedLegendOpen]);

  const highlightsByAyah = useMemo(() => {
    const map = new Map<string, HighlightModel[]>();
    for (const h of highlights) {
      const k = `${h.surahId}_${h.ayahId}`;
      const arr = map.get(k);
      if (arr) arr.push(h);
      else map.set(k, [h]);
    }
    return map;
  }, [highlights]);

  const currentJuz = segments[0]?.ayahs[0]?.juz ?? 1;
  const isPageBookmarked = bookmarks.some((b) => b.page === pageNum);
  const selectedKey = selectedAyah ? `${selectedAyah.surahNumber}_${selectedAyah.numberInSurah}` : null;
  const activeSurah = audioSnap.currentSurah;
  const activeAyahNum = audioSnap.activeAyah ?? (audioSnap.isAyahPlayback ? audioSnap.currentAyah : null);
  const playingKey =
    activeSurah !== null && activeAyahNum !== null ? `${activeSurah}_${activeAyahNum}` : null;

  // Auto-follow playing ayah across Mushaf pages (fires once per ayah transition)
  useEffect(() => {
    if (!autoFollowAudio || !audioSnap.isPlaying || activeSurah === null || activeAyahNum === null) {
      return;
    }
    const transitionKey = `${activeSurah}_${activeAyahNum}`;
    if (lastAutoFollowKeyRef.current === transitionKey) return;
    lastAutoFollowKeyRef.current = transitionKey;

    let cancelled = false;
    quranService
      .getPageForAyah(activeSurah, activeAyahNum)
      .then((targetPage) => {
        if (cancelled || !targetPage) return;
        const alreadyVisible =
          targetPage === pageNum || targetPage === rightPageNum || targetPage === leftPageNum;
        if (!alreadyVisible) {
          setPageNum(targetPage);
        }
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [autoFollowAudio, audioSnap.isPlaying, activeSurah, activeAyahNum, pageNum, rightPageNum, leftPageNum]);

  // Compute primary surah + default ayah range on the current page for HifzModal
  const hifzDefaults = useMemo(() => {
    const primary = getPrimarySurahForPage(rightPageNum);
    const matchingAyahs: number[] = [];
    for (const seg of segments) {
      for (const a of seg.ayahs) {
        if (a.surahNumber === primary.id) matchingAyahs.push(a.numberInSurah);
      }
    }
    return {
      surahNumber: primary.id,
      startAyah: matchingAyahs.length > 0 ? Math.min(...matchingAyahs) : 1,
      endAyah: matchingAyahs.length > 0 ? Math.max(...matchingAyahs) : Math.min(5, primary.verseCount),
    };
  }, [rightPageNum, segments]);

  const handleRevealAyah = useCallback((key: string) => {
    setHifzRevealedKeys((prev) => {
      if (prev.has(key)) return prev;
      const next = new Set(prev);
      next.add(key);
      return next;
    });
  }, []);

  const handleRevealAllPageAyat = useCallback(() => {
    const next = new Set<string>();
    for (const seg of [...segments, ...(facingSegments ?? [])]) {
      for (const a of seg.ayahs) next.add(`${a.surahNumber}_${a.numberInSurah}`);
    }
    setHifzRevealedKeys(next);
  }, [segments, facingSegments]);

  const handleToggleBookmark = () => {
    const targetPage = isSpreadActive ? rightPageNum : pageNum;
    const surah = getPrimarySurahForPage(targetPage);
    const added = wirdService.toggleBookmark({
      page: targetPage,
      surahNumber: surah.id,
      surahName: surah.arabicName,
      juz: currentJuz,
    });
    setBookmarks(wirdService.getBookmarks());
    showToast(
      added
        ? `تم حفظ العلامة المرجعية لصفحة ${toArabicDigits(targetPage)}`
        : `تمت إزالة العلامة المرجعية من صفحة ${toArabicDigits(targetPage)}`
    );
  };

  const handleLogWirdPage = () => {
    if (wirdStatus.isKhatmComplete) {
      setKhatmModalOpen(true);
      return;
    }
    if (!wirdStatus.canLogCurrentPage) {
      showToast(
        `الصفحة التي عليها الدور هي ص ${toArabicDigits(wirdStatus.nextExpectedPage)}`
      );
      return;
    }
    const targetPage = wirdStatus.targetLogPage;
    const res = wirdService.markPageRead(targetPage, true);
    if (!res.added) {
      if (res.reason === 'out-of-order') {
        showToast(`صفحة وردك الحالية هي ص ${toArabicDigits(res.expectedPage)}`);
      } else if (res.reason === 'already-read') {
        showToast('هذه الصفحة مسجلة بالفعل في ورد اليوم');
      }
      return;
    }
    if (res.justCompletedKhatm) {
      setKhatmModalOpen(true);
      return;
    }
    if (res.justCompletedGoal) {
      showToast(
        `تقبّل الله! أتممت ورد اليوم (${toArabicDigits(res.count)} / ${toArabicDigits(res.goal)})`
      );
      return;
    }
    showToast(
      `تم تسجيل الصفحة في ورد اليوم (${toArabicDigits(res.count)} / ${toArabicDigits(res.goal)})`
    );
  };

  const handlePlayAyah = async (ayah: QuranAyah) => {
    const key = `${ayah.surahNumber}_${ayah.numberInSurah}`;
    if (playingKey === key) {
      if (audioSnap.isPlaying) {
        audioService.pause();
        return;
      }
      if (audioSnap.position > 0 && !audioSnap.error && repeatCount === audioSnap.repeatTarget) {
        void audioService.resume();
        return;
      }
    }
    try {
      await audioService.playAyah(ayah.surahNumber, ayah.numberInSurah, repeatCount);
    } catch {
      showToast('تعذر تشغيل الآية. إذا كنت غير متصل بالإنترنت فحمّل السورة أولاً.');
    }
  };

  const handleCopyAyah = async (ayah: QuranAyah) => {
    const text = `﴿${ayah.rawText ?? ayah.text}﴾ [سورة ${ayah.surahName}: ${ayah.numberInSurah}]`;
    try {
      await navigator.clipboard.writeText(text);
      showToast('تم نسخ الآية');
    } catch {
      showToast('تعذر النسخ');
    }
  };

  const handleShareAyah = (ayah: QuranAyah) => {
    setSelectedAyah(null);
    setShareCardAyah(ayah);
  };

  const handleSaveHighlight = (color: number, note: string) => {
    if (!selectedAyah) return;
    const id = `${selectedAyah.surahNumber}_${selectedAyah.numberInSurah}`;
    const trimmedNote = note.trim();
    if (color === 0 && trimmedNote.length === 0) {
      wirdService.removeHighlight(id);
      setHighlights(wirdService.getAllHighlights());
      showToast('تمت إزالة التظليل والملاحظة');
      return;
    }
    wirdService.saveHighlight({
      id,
      surahId: selectedAyah.surahNumber,
      ayahId: selectedAyah.numberInSurah,
      page: selectedAyah.page,
      wordIndices: [],
      selectedText: selectedAyah.rawText ?? selectedAyah.text,
      note: trimmedNote,
      color,
      createdAt: new Date().toISOString(),
    });
    setHighlights(wirdService.getAllHighlights());
    if (color === 0) {
      showToast('تم حفظ الملاحظة');
    } else if (trimmedNote.length > 0) {
      showToast('تم حفظ التظليل والملاحظة');
    } else {
      showToast('تم حفظ التظليل');
    }
  };

  const handleDeleteHighlight = (id: string) => {
    const existing = highlights.find((h) => h.id === id);
    wirdService.removeHighlight(id);
    setHighlights(wirdService.getAllHighlights());
    showToast(existing && existing.color === 0 ? 'تم حذف الملاحظة' : 'تم حذف التظليل');
  };

  const handleDeleteNoteFromPreview = (ayah: QuranAyah) => {
    const key = `${ayah.surahNumber}_${ayah.numberInSurah}`;
    const ann = classifyAyahAnnotations(highlightsByAyah.get(key) ?? []);
    if (ann.hasColorHighlight && ann.primary) {
      wirdService.saveHighlight({
        ...ann.primary,
        note: '',
        color: ann.highlightColor,
      });
    } else if (ann.primary) {
      wirdService.removeHighlight(ann.primary.id);
    }
    setHighlights(wirdService.getAllHighlights());
    setNotePreviewAyah(null);
    showToast('تم حذف الملاحظة');
  };

  const handleToggleTajweed = () => {
    const next = !tajweedEnabled;
    if (next) {
      failedTajweedPagesRef.current.clear();
      showToast('تم تفعيل مصحف التجويد الملوّن');
    }
    setTajweedEnabled(next);
  };

  return (
    <div className="min-h-screen pb-0 transition-colors" style={{ backgroundColor: paper.bg }}>
      <QuranBookView
        pageNum={pageNum}
        rightPageNum={rightPageNum}
        leftPageNum={leftPageNum}
        rightSegments={segments}
        leftSegments={facingSegments}
        rightMadinahLayout={madinahLayouts.get(rightPageNum) ?? null}
        leftMadinahLayout={leftPageNum ? madinahLayouts.get(leftPageNum) ?? null : null}
        rightTajweedLayout={tajweedLayouts.get(rightPageNum) ?? null}
        leftTajweedLayout={leftPageNum ? tajweedLayouts.get(leftPageNum) ?? null : null}
        isSpreadActive={isSpreadActive}
        twoPageSpreadPref={twoPageSpread}
        onToggleTwoPageSpread={() => setTwoPageSpread(!twoPageSpread)}
        fontClassName={fontMeta.className}
        baseLineHeight={fontMeta.defaultLineHeight}
        paper={paper}
        selectedAyahKey={selectedKey}
        focusedAyahKey={focusedAyahKey}
        playingAyahKey={playingKey}
        highlightsByAyah={highlightsByAyah}
        tajweedEnabled={tajweedEnabled}
        tajweedLoading={tajweedLoading}
        rightTajweedMap={tajweedPages.get(rightPageNum)}
        leftTajweedMap={leftPageNum ? tajweedPages.get(leftPageNum) : undefined}
        onToggleTajweed={handleToggleTajweed}
        onOpenTajweedLegend={() => setTajweedLegendOpen(true)}
        onOpenJump={() => setJumpOpen(true)}
        onOpenDisplay={() => setDisplayOpen(true)}
        onLogWirdPage={handleLogWirdPage}
        onJumpToWirdTurn={() => setPageNum(wirdStatus.nextExpectedPage)}
        wirdStatus={wirdStatus}
        onSelectAyah={(ayah) => {
          const key = `${ayah.surahNumber}_${ayah.numberInSurah}`;
          if (shouldHideAyahInHifz(hifzHideEnabled, hifzRevealedKeys, key)) {
            handleRevealAyah(key);
            return;
          }
          if (focusTimerRef.current !== null) {
            window.clearTimeout(focusTimerRef.current);
            focusTimerRef.current = null;
          }
          setFocusedAyahKey(null);
          setSelectedMenuInitialView('menu');
          setSelectedAyah(ayah);
        }}
        onOpenNotePreview={(ayah) => setNotePreviewAyah(ayah)}
        onPrevPage={goPrevPage}
        onNextPage={goNextPage}
        onExitBookMode={onBack}
        isBookmarked={(p) => bookmarks.some((b) => b.page === p)}
        onToggleBookmark={handleToggleBookmark}
        rightLayoutFailed={failedV4Pages.has(rightPageNum)}
        leftLayoutFailed={leftPageNum ? failedV4Pages.has(leftPageNum) : false}
        hifzHideEnabled={hifzHideEnabled}
        hifzRevealedKeys={hifzRevealedKeys}
        onRevealAyah={handleRevealAyah}
        onOpenHifz={() => setHifzOpen(true)}
        onChromeVisibleChange={onReaderChromeChange}
      />

      {/* Note Preview Sheet (opens directly on tapping a note badge inside the Mushaf) */}
      {notePreviewAyah && (() => {
        const previewKey = `${notePreviewAyah.surahNumber}_${notePreviewAyah.numberInSurah}`;
        const ann = classifyAyahAnnotations(highlightsByAyah.get(previewKey) ?? []);
        return (
          <NotePreviewSheet
            ayah={notePreviewAyah}
            note={ann.noteText}
            highlightColor={ann.highlightColor}
            onEditNote={() => {
              const target = notePreviewAyah;
              setNotePreviewAyah(null);
              setSelectedMenuInitialView('note');
              setSelectedAyah(target);
            }}
            onOpenAyahMenu={() => {
              const target = notePreviewAyah;
              setNotePreviewAyah(null);
              setSelectedMenuInitialView('menu');
              setSelectedAyah(target);
            }}
            onDeleteNote={() => handleDeleteNoteFromPreview(notePreviewAyah)}
            onClose={() => setNotePreviewAyah(null)}
          />
        );
      })()}

      {/* Organized Ayah Action Menu (centered dialog on desktop / bottom sheet on mobile) */}
      {selectedAyah && (
        <div
          className="fixed inset-0 z-[60] flex items-end lg:items-center justify-center bg-black/50 backdrop-blur-[2px] p-0 lg:p-6"
          onClick={() => setSelectedAyah(null)}
        >
          <div
            className="w-full lg:max-w-md max-h-[85vh] rounded-t-2xl lg:rounded-2xl overflow-hidden shadow-2xl border border-[var(--line)] flex flex-col bg-[var(--surface)]"
            onClick={(e) => e.stopPropagation()}
          >
            <AyahActionMenu
              ayah={selectedAyah}
              tafsirText={
                tafsirReady
                  ? tafsirService.getTafsir(selectedAyah.surahNumber, selectedAyah.numberInSurah)
                  : ''
              }
              tafsirLoading={!tafsirReady}
              isPlayingThis={playingKey === selectedKey && audioSnap.isPlaying}
              isOfflinePlayback={audioSnap.isOfflineSource}
              currentReciterId={audioSnap.currentReciter.id}
              existingHighlights={selectedKey ? highlightsByAyah.get(selectedKey) ?? EMPTY_HIGHLIGHTS : EMPTY_HIGHLIGHTS}
              repeatCount={repeatCount}
              isPageBookmarked={isPageBookmarked}
              initialView={selectedMenuInitialView}
              onRepeatCountChange={setRepeatCount}
              onReciterChange={(id) => audioService.changeReciter(getReciterById(id))}
              onTogglePlay={() => handlePlayAyah(selectedAyah)}
              onToggleBookmark={handleToggleBookmark}
              onSaveHighlight={handleSaveHighlight}
              onDeleteHighlight={handleDeleteHighlight}
              onCopy={() => handleCopyAyah(selectedAyah)}
              onShare={() => handleShareAyah(selectedAyah)}
              onClose={() => setSelectedAyah(null)}
            />
          </div>
        </div>
      )}

      <QuranJumpDrawer
        open={jumpOpen}
        currentPage={pageNum}
        juzList={juzList}
        hizbList={hizbList}
        bookmarks={bookmarks}
        onJump={setPageNum}
        onClose={() => setJumpOpen(false)}
      />

      <QuranDisplayPopover
        open={displayOpen}
        onOpenTajweedLegend={() => setTajweedLegendOpen(true)}
        onClose={() => setDisplayOpen(false)}
      />

      <TajweedLegendModal
        open={tajweedLegendOpen}
        onClose={() => setTajweedLegendOpen(false)}
        paperIsDark={paper.isDark}
      />

      <HifzModal
        open={hifzOpen}
        surahNumber={hifzDefaults.surahNumber}
        defaultStartAyah={hifzDefaults.startAyah}
        defaultEndAyah={hifzDefaults.endAyah}
        hideAyatEnabled={hifzHideEnabled}
        revealedCount={hifzRevealedKeys.size}
        activeRange={audioSnap.hifzRange}
        onToggleHideAyat={(enabled) => {
          setHifzHideEnabled(enabled);
          showToast(
            enabled
              ? 'تم تفعيل إخفاء الآيات — اضغط على أي آية لكشفها'
              : 'تم إيقاف وضع إخفاء الآيات'
          );
        }}
        onRevealAll={handleRevealAllPageAyat}
        onHideAllAgain={() => setHifzRevealedKeys(new Set())}
        onStartRangeLoop={(surah, startAyah, endAyah, repeatsPerAyah, rangeLoops) => {
          void audioService
            .startHifzRange(surah, startAyah, endAyah, repeatsPerAyah, rangeLoops)
            .catch(() => {
              showToast('تعذر بدء التكرار الصوتي. تأكد من الاتصال بالإنترنت أو حمل السورة أولاً.');
            });
        }}
        onStopRangeLoop={() => audioService.stopHifzRange()}
        onClose={() => setHifzOpen(false)}
      />

      <AyahShareCardModal ayah={shareCardAyah} onClose={() => setShareCardAyah(null)} />

      {/* Khatm Completion Dialog */}
      <Modal open={khatmModalOpen} onClose={() => setKhatmModalOpen(false)} maxWidthClass="max-w-sm">
        <div className="p-6 text-center space-y-4">
          <div className="text-xs font-bold text-[var(--brass)]">تهنئة مباركة</div>
          <h3 className="font-amiri font-bold text-3xl text-[var(--primary)]">
            مبارك إتمام الختمة
          </h3>
          <p className="text-sm text-[var(--ink-muted)] leading-7">
            {wirdConfig.startPage !== 1 || wirdConfig.endPage !== TOTAL_QURAN_PAGES
              ? `تقبّل الله منك تلاوتك وإتمام نطاق ص ${toArabicDigits(wirdConfig.startPage)} – ${toArabicDigits(wirdConfig.endPage)}. هل ترغب في بدء دورة جديدة من صفحة ${toArabicDigits(wirdConfig.startPage)}؟`
              : 'تقبّل الله منك تلاوتك وجعل القرآن ربيع قلبك ونور صدرك. هل ترغب في بدء ختمة جديدة من سورة الفاتحة؟'}
          </p>
          <div className="flex flex-col gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                const total = wirdService.startNewKhatm(true);
                setKhatmModalOpen(false);
                setPageNum(wirdConfig.startPage);
                showToast(`بارك الله فيك! بدأت الدورة رقم ${toArabicDigits(total + 1)}`);
              }}
              className="w-full h-11 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] font-bold text-sm cursor-pointer hover:opacity-90"
            >
              بدء ختمة جديدة
            </button>
            <button
              type="button"
              onClick={() => setKhatmModalOpen(false)}
              className="w-full h-10 rounded-xl border border-[var(--line)] text-sm font-medium text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer"
            >
              البقاء في هذه الصفحة
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
