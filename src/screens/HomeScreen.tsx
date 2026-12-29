import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  BookOpen,
  Check,
  ChevronLeft,
  Compass,
  Copy,
  Headphones,
  Library,
  MapPin,
  Moon,
  Plus,
  Settings,
  SlidersHorizontal,
  Share2,
  Sun,
  Undo2,
} from 'lucide-react';
import { Prayer } from 'adhan';
import { AppRoute, SavedLocation } from '../types/models';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import { prayerService } from '../services/prayerService';
import { storageService } from '../services/storageService';
import { wirdService } from '../services/wirdService';
import { SacredMosquesHeroBg } from '../components/home/SacredMosquesHeroBg';
import { WeeklyWirdStrip } from '../components/quran/WeeklyWirdStrip';
import { WirdPlanModal } from '../components/quran/WirdPlanModal';
import { AzkarShareCardModal } from '../components/azkar/AzkarShareCardModal';
import {
  HERO_SLIDES,
  SACRED_MOSQUE_LABELS,
  getInitialHeroSlideIndex,
  pickSlideIndexForMosque,
} from '../data/heroSlides';
import { toArabicDigits } from '../utils/arabic';
import { getPrimarySurahForPage } from '../data/surahsData';
import { computeKhatmRangeProgress } from '../utils/wirdPlan';
import { buildDailyDhikrPool, DailyDhikrCandidate } from '../utils/azkarUtils';
import { copyCardText } from '../utils/cardExport';
import {
  detectAzkarPeriod,
  formatCountdownArabic,
  formatGregorianDateArabic,
  formatHijriDateArabic,
  TOTAL_QURAN_PAGES,
} from '../utils/quranLogic';

interface HomeScreenProps {
  onNavigate: (route: AppRoute) => void;
}

const DEFAULT_MAKKAH: SavedLocation = {
  city: 'مكة المكرمة',
  country: 'السعودية',
  isoCode: 'SA',
  lat: 21.4225,
  long: 39.8262,
};

type DailyDhikrItem = DailyDhikrCandidate;

export const HomeScreen: React.FC<HomeScreenProps> = ({ onNavigate }) => {
  const { resolvedDark, toggleDarkQuick, wirdDailyGoal } = useSettings();
  const { showToast } = useToast();

  const [now, setNow] = useState<Date>(() => new Date());
  const [wirdTick, setWirdTick] = useState(0);
  const [wirdPlanOpen, setWirdPlanOpen] = useState(false);
  const [dailyDhikr, setDailyDhikr] = useState<DailyDhikrItem | null>(null);
  const [copiedDhikr, setCopiedDhikr] = useState(false);
  const [dhikrShareOpen, setDhikrShareOpen] = useState(false);
  const [heroIndex, setHeroIndex] = useState<number>(() =>
    getInitialHeroSlideIndex(new Date().getHours())
  );
  const activeHeroSlide = HERO_SLIDES[heroIndex] ?? HERO_SLIDES[0];

  const [prayerSyncTick, setPrayerSyncTick] = useState(0);

  useEffect(() => {
    return wirdService.subscribe(() => setWirdTick((t) => t + 1));
  }, []);

  useEffect(() => {
    const bump = () => setPrayerSyncTick((t) => t + 1);
    window.addEventListener('awrad:prayer-settings-changed', bump);
    window.addEventListener('awrad:hijri-offset-changed', bump);
    return () => {
      window.removeEventListener('awrad:prayer-settings-changed', bump);
      window.removeEventListener('awrad:hijri-offset-changed', bump);
    };
  }, []);

  const wirdState = useMemo(() => {
    const config = wirdService.getConfig();
    const wirdPage = wirdService.getWirdPage();
    const todayPages = wirdService.getTodayPages();
    const range = wirdService.getTodayRange();
    const weekly = wirdService.getWeeklySummary();
    const streakDays = wirdService.getStreakDays();
    const completedKhatms = wirdService.getCompletedKhatms();
    const isKhatmComplete = wirdService.isKhatmComplete();
    return {
      config,
      wirdPage,
      pagesToday: wirdService.getPagesReadToday(),
      range,
      weekly,
      streakDays,
      completedKhatms,
      isKhatmComplete,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wirdTick, wirdDailyGoal]);

  const {
    config: wirdConfig,
    wirdPage,
    pagesToday,
    range: wirdRange,
    weekly: wirdWeekly,
    streakDays,
    completedKhatms,
    isKhatmComplete,
  } = wirdState;

  const savedUserLocation = useMemo(
    () => loadSavedLocation(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [prayerSyncTick]
  );
  const location = useMemo<SavedLocation>(
    () => (prayerService.getAllCities().length ? (savedUserLocation ?? DEFAULT_MAKKAH) : DEFAULT_MAKKAH),
    [savedUserLocation]
  );

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/data/azkar_hisn.json')
      .then((r) => (r.ok ? r.json() : null))
      .then(
        (
          json: {
            categories?: Array<{
              title: string;
              items: Array<{
                text: string;
                reference?: string;
                benefit?: string;
                targetCount?: number;
                hideCounter?: boolean;
              }>;
            }>;
          } | null
        ) => {
          if (!active || !json?.categories?.length) return;
          const pool = buildDailyDhikrPool(json.categories, 260);
          if (pool.length === 0) return;
          const dayIndex = Math.floor(Date.now() / 86400000) % pool.length;
          setDailyDhikr(pool[dayIndex]);
        }
      )
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const prayerTimes = useMemo(
    () => prayerService.getTimes(location.lat, location.long, location.isoCode, now),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [location.lat, location.long, location.isoCode, now, prayerSyncTick]
  );

  const nextPrayerInfo = useMemo(() => {
    const p = prayerTimes.nextPrayer(now);
    if (p !== Prayer.None) {
      const time = prayerTimes.timeForPrayer(p);
      if (time) {
        return {
          key: p,
          name: prayerService.getPrayerName(p),
          time,
          countdown: formatCountdownArabic(time, now),
        };
      }
    }
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowTimes = prayerService.getTimes(
      location.lat,
      location.long,
      location.isoCode,
      tomorrow
    );
    return {
      key: Prayer.Fajr,
      name: prayerService.getPrayerName(Prayer.Fajr),
      time: tomorrowTimes.fajr,
      countdown: formatCountdownArabic(tomorrowTimes.fajr, now),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prayerTimes, location, now, prayerSyncTick]);

  const fivePrayers = useMemo(
    () => [
      { key: Prayer.Fajr, label: 'الفجر', time: prayerTimes.fajr },
      { key: Prayer.Dhuhr, label: 'الظهر', time: prayerTimes.dhuhr },
      { key: Prayer.Asr, label: 'العصر', time: prayerTimes.asr },
      { key: Prayer.Maghrib, label: 'المغرب', time: prayerTimes.maghrib },
      { key: Prayer.Isha, label: 'العشاء', time: prayerTimes.isha },
    ],
    [prayerTimes]
  );

  const primarySurah = useMemo(() => getPrimarySurahForPage(wirdPage), [wirdPage]);
  const khatm = useMemo(
    () =>
      computeKhatmRangeProgress(
        wirdPage,
        wirdConfig.startPage,
        wirdConfig.endPage,
        wirdConfig.dailyGoalPages,
        isKhatmComplete
      ),
    [wirdPage, wirdConfig.startPage, wirdConfig.endPage, wirdConfig.dailyGoalPages, isKhatmComplete]
  );
  const dailyGoalPct = Math.min(100, Math.round((pagesToday / Math.max(1, wirdRange.effectiveGoal)) * 100));
  const azkarPeriod = useMemo(() => detectAzkarPeriod(now.getHours()), [now]);
  const isFriday = now.getDay() === 5;
  const hijriStr = useMemo(
    () => formatHijriDateArabic(now, storageService.getHijriOffset()),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [now, prayerSyncTick]
  );
  const gregorianStr = useMemo(() => formatGregorianDateArabic(now), [now]);

  const handleLogPage = () => {
    const res = wirdService.logNextUnreadPage();
    if (!res.added) {
      if (res.reason === 'khatm-complete') {
        showToast('تم إتمام نطاق الختمة بالكامل — افتح خطة الورد لبدء دورة جديدة');
      } else if (res.reason === 'already-read') {
        showToast('هذه الصفحة مسجلة بالفعل في ورد اليوم');
      } else {
        showToast(`الصفحة التي عليها الدور هي ص ${toArabicDigits(res.expectedPage)}`);
      }
      return;
    }
    if (res.justCompletedKhatm) {
      showToast('ما شاء الله! أتممت الختمة المباركة');
    } else if (res.justCompletedGoal) {
      showToast(`تقبّل الله! أتممت ورد اليوم (${toArabicDigits(res.count)} / ${toArabicDigits(res.goal)})`);
    } else {
      showToast(`تم تسجيل صفحة من ورد اليوم (${toArabicDigits(res.count)} / ${toArabicDigits(res.goal)})`);
    }
  };

  const handleUndoPage = () => {
    const res = wirdService.undoLastPageRead();
    if (res.removedPage !== null) {
      showToast(`تم التراجع عن صفحة ${toArabicDigits(res.removedPage)}`);
    }
  };

  const handleOpenWird = () => {
    const target = wirdRange.isGoalMet ? wirdPage : wirdRange.nextPage;
    onNavigate({ name: 'quran-read', initialPage: target, isWirdMode: true });
  };

  const handleCopyDhikr = async () => {
    if (!dailyDhikr) return;
    const text = dailyDhikr.reference
      ? `${dailyDhikr.text}\n— ${dailyDhikr.reference}`
      : dailyDhikr.text;
    const ok = await copyCardText(text, 'تم نسخ الذكر', showToast);
    if (ok) {
      setCopiedDhikr(true);
      window.setTimeout(() => setCopiedDhikr(false), 1800);
    }
  };

  const handleShareDhikr = () => {
    if (!dailyDhikr) return;
    setDhikrShareOpen(true);
  };

  return (
    <div className="min-h-screen bg-[var(--canvas)] text-[var(--ink)] pb-24 lg:pb-14">
      {/* Mobile top bar */}
      <header className="lg:hidden sticky top-0 z-20 h-14 px-4 flex items-center justify-between border-b border-[var(--line)] bg-[var(--canvas)]/95 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <svg
            width="30"
            height="30"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="text-[var(--primary)] shrink-0"
          >
            <rect x="5" y="5" width="14" height="14" rx="1.5" stroke="currentColor" strokeWidth="1.75" />
            <rect
              x="5"
              y="5"
              width="14"
              height="14"
              rx="1.5"
              transform="rotate(45 12 12)"
              stroke="var(--brass)"
              strokeWidth="1.75"
            />
            <circle cx="12" cy="12" r="2.2" fill="currentColor" />
          </svg>
          <span className="font-amiri font-bold text-[29px] leading-none tracking-tight text-[var(--ink)]">
            أوراد
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleDarkQuick}
            aria-label={resolvedDark ? 'الوضع النهاري' : 'الوضع الليلي'}
            className="w-10 h-10 rounded-full flex items-center justify-center text-[var(--ink)]/90 hover:text-[var(--ink)] hover:bg-[var(--surface-muted)] transition-colors cursor-pointer"
          >
            {resolvedDark ? (
              <Sun className="w-6 h-6" strokeWidth={1.75} />
            ) : (
              <Moon className="w-6 h-6" strokeWidth={1.75} />
            )}
          </button>
          <button
            type="button"
            data-tour="nav-settings"
            onClick={() => onNavigate({ name: 'settings' })}
            aria-label="الإعدادات"
            className="w-10 h-10 rounded-full flex items-center justify-center text-[var(--ink)]/90 hover:text-[var(--ink)] hover:bg-[var(--surface-muted)] transition-colors cursor-pointer"
          >
            <Settings className="w-6 h-6" strokeWidth={1.75} />
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 space-y-6">
        {/* Architectural Hero — Rotating Sacred Mosques (9 local offline photos) */}
        <section className="relative rounded-2xl overflow-hidden border border-[var(--line)] bg-[#0E2621] min-h-[270px] sm:min-h-[310px] flex flex-col justify-between">
          <SacredMosquesHeroBg
            activeIndex={heroIndex}
            onAdvance={setHeroIndex}
          />

          <div className="relative z-10 p-6 sm:p-9 flex flex-col md:flex-row md:items-end justify-between gap-6 flex-1">
            <div className="space-y-2.5 max-w-xl">
              <div className="text-xs sm:text-sm text-[#E9E2D0]/90 font-medium tracking-wide">
                <span>{hijriStr}</span>
                <span className="mx-2 opacity-60">·</span>
                <span>{gregorianStr}</span>
              </div>
              <h1 className="font-amiri font-bold text-3xl sm:text-5xl text-[#FAF8F2] leading-[1.2]">
                سكينة اليوم تبدأ بالقرآن والذكر
              </h1>
              <p className="text-sm sm:text-base text-[#E3ECE8]/85 leading-relaxed">
                {khatm.isCustomRange
                  ? `أكمل وردك اليومي من سورة ${primarySurah.arabicName}، صفحة ${toArabicDigits(wirdPage)} من نطاق ص ${toArabicDigits(khatm.startPage)} – ${toArabicDigits(khatm.endPage)}.`
                  : `أكمل وردك اليومي من سورة ${primarySurah.arabicName}، صفحة ${toArabicDigits(wirdPage)} من ${toArabicDigits(TOTAL_QURAN_PAGES)}.`}
              </p>

              <div className="pt-2 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
                <button
                  type="button"
                  data-tour="home-wird"
                  onClick={handleOpenWird}
                  className="h-11 px-6 rounded-xl bg-[#FAF6EE]/25 hover:bg-[#FAF6EE]/38 text-white border border-[#FAF6EE]/55 backdrop-blur-[3px] font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shadow-sm"
                  style={{ textShadow: '0 1px 2px rgba(0, 0, 0, 0.35)' }}
                >
                  <BookOpen className="w-4 h-4 drop-shadow-sm" />
                  <span>أكمل الورد اليومي</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'quran' })}
                  className="h-11 px-5 rounded-xl border border-white/25 bg-[#071D19]/20 text-[#FAF8F2] font-medium text-sm inline-flex items-center justify-center gap-2 hover:bg-[#071D19]/35 transition-colors cursor-pointer whitespace-nowrap backdrop-blur-[2px]"
                >
                  <span>تصفح المصحف</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Next Prayer Highlight */}
            <button
              type="button"
              data-tour="home-prayer"
              onClick={() => onNavigate({ name: 'alerts' })}
              className="text-right w-full md:w-auto self-start md:self-end rounded-xl bg-[#071D19]/28 backdrop-blur-[3px] border border-white/25 px-5 py-4 min-w-[230px] hover:bg-[#071D19]/42 transition-colors cursor-pointer"
              style={{ textShadow: '0 1px 3px rgba(0, 0, 0, 0.4)' }}
            >
              <div className="flex items-center justify-between gap-3 text-[11px] text-[#D9B96D] font-medium">
                <span>الصلاة القادمة</span>
                <span className="inline-flex items-center gap-1 text-[#DCE6E2]/80">
                  <MapPin className="w-3 h-3" />
                  {savedUserLocation ? location.city : 'مكة المكرمة (افتراضي)'}
                </span>
              </div>
              <div className="mt-1.5 flex items-baseline justify-between gap-4">
                <span className="font-tajawal font-bold text-2xl text-white">
                  {nextPrayerInfo.name}
                </span>
                <span className="font-tajawal font-bold text-xl text-[#FAF6EE] tabular-nums">
                  {prayerService.formatPrayerTime(nextPrayerInfo.time)}
                </span>
              </div>
              <div className="mt-1 text-xs text-[#DCE6E2]/80 tabular-nums">
                {nextPrayerInfo.countdown}
              </div>
            </button>
          </div>

          {/* Quiet Sacred Mosque Caption & Switcher */}
          <div className="relative z-10 px-6 sm:px-9 pb-2.5 flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-[#E9E2D0]/90">
              <MapPin className="w-3 h-3 text-[#D9B96D] shrink-0" />
              <span className="font-bold text-[#FAF8F2]">{activeHeroSlide.mosqueName}</span>
              <span className="opacity-55">·</span>
              <span className="opacity-85">{activeHeroSlide.caption}</span>
            </div>
            <div
              role="group"
              aria-label="التبديل بين المساجد الثلاثة"
              className="flex items-center gap-3 text-[11px] sm:text-xs"
            >
              {SACRED_MOSQUE_LABELS.map((m) => {
                const isActive = activeHeroSlide.mosqueId === m.id;
                const shortLabel = m.name.replace('المسجد ', '');
                return (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={isActive}
                    title={`عرض صور ${m.name}`}
                    onClick={() => setHeroIndex((prev) => pickSlideIndexForMosque(prev, m.id))}
                    className={`pb-0.5 border-b transition-colors cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'border-[#D9B96D] text-[#FAF8F2] font-bold'
                        : 'border-transparent text-[#DCE6E2]/70 hover:text-[#FAF8F2]'
                    }`}
                  >
                    {shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Hairline 5-Prayer Strip */}
          <div className="relative z-10 border-t border-white/15 bg-[#061A16]/75 backdrop-blur-sm">
            <div className="grid grid-cols-5 divide-x divide-x-reverse divide-white/10">
              {fivePrayers.map((p) => {
                const isNext = nextPrayerInfo.key === p.key;
                return (
                  <button
                    key={p.key}
                    type="button"
                    onClick={() => onNavigate({ name: 'alerts' })}
                    className={`py-2.5 sm:py-3 px-2 text-center transition-colors cursor-pointer ${
                      isNext ? 'bg-[#D9B96D]/18' : 'hover:bg-white/5'
                    }`}
                  >
                    <div
                      className={`text-[11px] sm:text-xs ${
                        isNext ? 'text-[#D9B96D] font-bold' : 'text-[#DCE6E2]/80'
                      }`}
                    >
                      {p.label}
                    </div>
                    <div
                      className={`mt-0.5 text-[11px] sm:text-sm tabular-nums ${
                        isNext ? 'text-white font-bold' : 'text-[#FAF8F2]/90 font-medium'
                      }`}
                    >
                      {prayerService.formatPrayerTime(p.time)}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Friday Surah Al-Kahf quiet reminder */}
        {isFriday && (
          <button
            type="button"
            onClick={() => onNavigate({ name: 'quran-read', initialPage: 293, isWirdMode: false })}
            className="w-full rounded-xl border border-[var(--brass)]/40 bg-[var(--brass-soft)] px-5 py-3.5 flex items-center justify-between gap-4 text-right hover:opacity-90 transition-opacity cursor-pointer"
          >
            <div>
              <div className="text-sm font-bold text-[var(--ink)]">سنن يوم الجمعة · سورة الكهف</div>
              <div className="text-xs text-[var(--ink-muted)] mt-0.5 tabular-nums">
                افتح سورة الكهف مباشرة عند الصفحة {toArabicDigits(293)}.
              </div>
            </div>
            <ChevronLeft className="w-5 h-5 text-[var(--brass)] shrink-0" />
          </button>
        )}

        {/* Main 2-Column Editorial Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
          {/* Card 1: Smart Daily Wird & Khatm Progress */}
          <div className="lg:col-span-7 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 flex flex-col justify-between gap-5">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-medium text-[var(--primary)]">الورد اليومي والختمة</span>
                  {completedKhatms > 0 && (
                    <span className="text-[11px] font-bold text-[var(--brass)] tabular-nums">
                      · {toArabicDigits(completedKhatms)} ختمة
                    </span>
                  )}
                </div>
                <h2 className="font-tajawal font-bold text-xl sm:text-2xl mt-1">
                  سورة {primarySurah.arabicName}
                </h2>
                <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-1 tabular-nums leading-relaxed">
                  {khatm.isCustomRange
                    ? `نطاق ص ${toArabicDigits(khatm.startPage)} – ${toArabicDigits(khatm.endPage)} · وردك ص ${toArabicDigits(wirdPage)} · ${toArabicDigits(khatm.percent)}% مكتمل`
                    : `صفحة ${toArabicDigits(wirdPage)} من ${toArabicDigits(TOTAL_QURAN_PAGES)} · ${toArabicDigits(khatm.percent)}% مكتمل`}
                  {khatm.isComplete
                    ? ' · تمت الختمة'
                    : ` · متبقي نحو ${toArabicDigits(khatm.estimatedDaysLeft)} يوم`}
                </p>
                <p className="text-xs font-medium text-[var(--ink)] mt-1.5 tabular-nums">
                  {wirdRange.isGoalMet ? (
                    <span className="text-[#0E723B] dark:text-[#7CEAA4] inline-flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" />
                      أتممت ورد اليوم (ص {toArabicDigits(wirdRange.startPage)} - {toArabicDigits(wirdRange.endPage)})
                    </span>
                  ) : (
                    <span>
                      ورد اليوم: من ص {toArabicDigits(wirdRange.startPage)} إلى ص {toArabicDigits(wirdRange.endPage)}
                    </span>
                  )}
                </p>
              </div>
              <div className="text-left shrink-0">
                <div className={`text-2xl font-bold tabular-nums ${streakDays > 0 ? 'text-[var(--brass)]' : 'text-[var(--ink-muted)]/60'}`}>
                  {toArabicDigits(streakDays)}
                </div>
                <div className="text-[11px] text-[var(--ink-muted)]">يوم متواصل</div>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
                <span>هدف اليوم</span>
                <span className="tabular-nums font-semibold text-[var(--ink)]">
                  {toArabicDigits(pagesToday)} / {toArabicDigits(wirdRange.effectiveGoal)} صفحات
                </span>
              </div>
              <div className="h-2 rounded-full bg-[var(--surface-muted)] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    wirdRange.isGoalMet ? 'bg-[#0E723B] dark:bg-[#4ADE80]' : 'bg-[var(--primary)]'
                  }`}
                  style={{ width: `${dailyGoalPct}%` }}
                />
              </div>
            </div>

            <div className="pt-1 border-t border-[var(--line)]">
              <WeeklyWirdStrip days={wirdWeekly} compact />
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
              <button
                type="button"
                onClick={handleOpenWird}
                className="h-10 px-5 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] text-sm font-bold hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
              >
                {khatm.isComplete ? 'مراجعة الختمة' : wirdRange.isGoalMet ? 'مراجعة الورد' : 'متابعة الورد'}
              </button>
              <button
                type="button"
                onClick={handleLogPage}
                disabled={khatm.isComplete}
                className="h-10 px-4 rounded-xl border border-[var(--line)] text-sm font-medium text-[var(--ink)] hover:bg-[var(--surface-muted)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                {khatm.isComplete ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>{khatm.isComplete ? 'تمت الختمة' : 'تسجيل صفحة'}</span>
              </button>
              <button
                type="button"
                onClick={() => setWirdPlanOpen(true)}
                className="h-10 px-3.5 rounded-xl border border-[var(--line)] text-xs sm:text-sm font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-muted)] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>خطة الورد</span>
              </button>
              {pagesToday > 0 && (
                <button
                  type="button"
                  onClick={handleUndoPage}
                  aria-label="تراجع عن آخر صفحة"
                  className="h-10 px-3 rounded-xl text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-muted)] transition-colors inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                  <span>تراجع</span>
                </button>
              )}
            </div>
          </div>

          {/* Card 2: Time-Aware Azkar & Tasbeeh */}
          <div className="lg:col-span-5 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 flex flex-col justify-between gap-5">
            <div>
              <div className="text-xs font-medium text-[var(--brass)]">مناسبة للوقت الحالي</div>
              <h2 className="font-tajawal font-bold text-xl sm:text-2xl mt-1">
                {azkarPeriod.title}
              </h2>
              <p className="text-sm text-[var(--ink-muted)] mt-1 leading-relaxed">
                {azkarPeriod.subtitle}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate({ name: 'azkar' })}
                className="h-11 rounded-xl border border-[var(--line)] bg-[var(--canvas)] hover:bg-[var(--surface-muted)] transition-colors text-sm font-bold text-[var(--ink)] cursor-pointer whitespace-nowrap"
              >
                فتح الأذكار
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ name: 'tasbeeh' })}
                className="h-11 rounded-xl border border-[var(--line)] bg-[var(--canvas)] hover:bg-[var(--surface-muted)] transition-colors text-sm font-medium text-[var(--ink)] cursor-pointer whitespace-nowrap"
              >
                المسبحة الرقمية
              </button>
            </div>
          </div>

          {/* Card 3: Verbatim Daily Dhikr */}
          <div className="lg:col-span-7 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-medium text-[var(--primary)]">ذكر اليوم المأثور</div>
                <div className="text-xs text-[var(--ink-muted)] mt-0.5">
                  {dailyDhikr?.categoryTitle ?? 'من كتاب حصن المسلم'}
                </div>
              </div>
              {dailyDhikr && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={handleCopyDhikr}
                    aria-label="نسخ الذكر"
                    className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-muted)] cursor-pointer"
                  >
                    {copiedDhikr ? <Check className="w-4 h-4 text-[var(--primary)]" /> : <Copy className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={handleShareDhikr}
                    aria-label="مشاركة الذكر كبطاقة أو نص"
                    title="مشاركة كبطاقة أو نص"
                    className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-muted)] cursor-pointer"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            <blockquote className="font-amiri text-xl sm:text-2xl leading-[2] text-[var(--ink)]">
              {dailyDhikr ? dailyDhikr.text : 'جاري تحميل ذكر اليوم...'}
            </blockquote>

            {dailyDhikr?.reference && (
              <div className="text-xs text-[var(--ink-muted)] border-t border-[var(--line)] pt-3">
                {dailyDhikr.reference}
              </div>
            )}
          </div>

          {/* Card 4: Hairline Quick Access List */}
          <div className="lg:col-span-5 rounded-2xl border border-[var(--line)] bg-[var(--surface)] overflow-hidden">
            <div className="px-6 py-4 border-b border-[var(--line)]">
              <h2 className="font-tajawal font-bold text-base">وصول سريع</h2>
            </div>
            <div className="divide-y divide-[var(--line)]">
              {[
                {
                  title: 'اتجاه القبلة',
                  subtitle: 'بوصلة القبلة والمسافة إلى الكعبة',
                  icon: Compass,
                  route: { name: 'qibla' } as AppRoute,
                },
                {
                  title: 'الحديث الشريف',
                  subtitle: 'دواوين السنة النبوية والبحث والشرح',
                  icon: Library,
                  route: { name: 'hadith' } as AppRoute,
                },
                {
                  title: 'القراء والتلاوات',
                  subtitle: 'استماع وتحميل السور بدون إنترنت',
                  icon: Headphones,
                  route: { name: 'quran', initialTab: 'audio' } as AppRoute,
                },
                {
                  title: 'مواقيت الصلاة والتنبيهات',
                  subtitle: 'الأذان والتذكيرات المخصصة',
                  icon: Bell,
                  route: { name: 'alerts' } as AppRoute,
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => onNavigate(item.route)}
                    className="w-full px-6 py-3.5 flex items-center justify-between gap-3 text-right hover:bg-[var(--surface-muted)]/60 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <Icon className="w-5 h-5 text-[var(--primary)] shrink-0" />
                      <div className="min-w-0">
                        <div className="font-medium text-sm text-[var(--ink)]">{item.title}</div>
                        <div className="text-xs text-[var(--ink-muted)] truncate">{item.subtitle}</div>
                      </div>
                    </div>
                    <ChevronLeft className="w-4 h-4 text-[var(--ink-muted)] shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <WirdPlanModal
        open={wirdPlanOpen}
        onClose={() => setWirdPlanOpen(false)}
        onStartReading={(page) => onNavigate({ name: 'quran-read', initialPage: page, isWirdMode: true })}
      />

      <AzkarShareCardModal
        item={
          dhikrShareOpen && dailyDhikr
            ? {
                text: dailyDhikr.rawText,
                count: dailyDhikr.targetCount,
                fadl: dailyDhikr.benefit || dailyDhikr.reference || undefined,
                hideCounter: dailyDhikr.hideCounter,
              }
            : null
        }
        categoryTitle={dailyDhikr?.categoryTitle ?? 'ذكر اليوم المأثور'}
        onClose={() => setDhikrShareOpen(false)}
      />
    </div>
  );
};

function loadSavedLocation(): SavedLocation | null {
  try {
    const raw = localStorage.getItem('awrad_prayer_location');
    if (!raw) return null;
    return JSON.parse(raw) as SavedLocation;
  } catch {
    return null;
  }
}
