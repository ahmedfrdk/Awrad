import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  HandHeart,
  Library,
  Loader2,
  MapPin,
  Search,
  X,
} from 'lucide-react';
import { AppRoute, SavedLocation } from '../../types/models';
import { WorldCity } from '../../data/worldCities';
import { prayerService } from '../../services/prayerService';
import { storageService } from '../../services/storageService';
import {
  hasAndroidNativeLocation,
  isAndroidNative,
  openAndroidAppSettings,
  openAndroidLocationSettings,
  parseLocationResultDetail,
  requestAndroidCurrentLocation,
} from '../../services/nativeBridge';
import {
  LocationFeedback,
  buildLocationErrorFeedback,
  mapBrowserGeolocationError,
} from '../../utils/locationError';
import { findNearestCity } from '../../utils/qibla';
import { useBackButton } from '../../utils/backNavigation';
import { toArabicDigits } from '../../utils/arabic';
import {
  OnboardingPhase,
  TOUR_STEPS,
  clampCutoutRect,
  computeSpotlightPlacement,
} from '../../utils/onboarding';

interface AppOnboardingTourProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (route: AppRoute) => void;
  onToast: (message: string, isError?: boolean) => void;
}

const FEATURES = [
  {
    icon: BookOpen,
    title: 'المصحف الشريف',
    subtitle: 'عادي وتجويد ملوّن، تفسير وحفظ وتلاوة',
  },
  {
    icon: HandHeart,
    title: 'الأذكار والتسبيح',
    subtitle: 'أذكار الصباح والمساء بعدّاد ذكي ومسبحة',
  },
  {
    icon: Library,
    title: 'مكتبة الحديث',
    subtitle: 'كتب موثقة وبحث ومفضلة ومشاركة بطاقات',
  },
  {
    icon: Clock,
    title: 'المواقيت والأذان',
    subtitle: 'تنبيهات دقيقة واتجاه القبلة حسب مدينتك',
  },
];

function findVisibleAnchorElement(anchor: string): HTMLElement | null {
  const nodes = Array.from(
    document.querySelectorAll<HTMLElement>(`[data-tour="${anchor}"]`)
  );
  for (const el of nodes) {
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return el;
    }
  }
  return null;
}

export const AppOnboardingTour: React.FC<AppOnboardingTourProps> = ({
  open,
  onClose,
  onNavigate,
  onToast,
}) => {
  const [phase, setPhase] = useState<OnboardingPhase>('welcome');
  const [stepIndex, setStepIndex] = useState(0);
  const [savedLocation, setSavedLocation] = useState<SavedLocation | null>(() =>
    storageService.getLocation()
  );
  const [detecting, setDetecting] = useState(false);
  const [locationFeedback, setLocationFeedback] = useState<LocationFeedback | null>(null);
  const [manualSearchOpen, setManualSearchOpen] = useState(false);
  const [cityQuery, setCityQuery] = useState('');
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
  const [viewport, setViewport] = useState<{ w: number; h: number }>(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 390,
    h: typeof window !== 'undefined' ? window.innerHeight : 844,
  }));
  const [tooltipHeight, setTooltipHeight] = useState(210);

  const tooltipRef = useRef<HTMLDivElement | null>(null);
  const waitingNativeRef = useRef(false);
  const nativeGuardRef = useRef<number | null>(null);
  const allCities = useMemo(() => prayerService.getAllCities(), []);

  const clearNativeGuard = useCallback(() => {
    if (nativeGuardRef.current !== null) {
      window.clearTimeout(nativeGuardRef.current);
      nativeGuardRef.current = null;
    }
  }, []);

  // Reset state cleanly each time onboarding opens
  useEffect(() => {
    if (!open) return;
    setPhase('welcome');
    setStepIndex(0);
    setSavedLocation(storageService.getLocation());
    setLocationFeedback(null);
    setManualSearchOpen(false);
    setCityQuery('');
    setDetecting(false);
    setTargetRect(null);
    onNavigate({ name: 'home' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const finishOnboarding = useCallback(
    (returnHome = true) => {
      clearNativeGuard();
      waitingNativeRef.current = false;
      storageService.setOnboardingCompleted(true);
      if (returnHome) {
        onNavigate({ name: 'home' });
      }
      onClose();
      onToast('أهلاً بك في أوراد، نتمنى لك تجربة مباركة');
    },
    [clearNativeGuard, onClose, onNavigate, onToast]
  );

  // Android hardware back button handling
  useBackButton(open, () => {
    if (phase === 'tour') {
      if (stepIndex > 0) {
        const prevIdx = stepIndex - 1;
        setStepIndex(prevIdx);
        onNavigate(TOUR_STEPS[prevIdx].ensureRoute);
      } else {
        setPhase('welcome');
        onNavigate({ name: 'home' });
      }
      return;
    }
    if (manualSearchOpen) {
      setManualSearchOpen(false);
      return;
    }
    finishOnboarding(true);
  });

  const applyDetectedCoords = useCallback(
    async (lat: number, long: number) => {
      let displayName = `${lat.toFixed(2)}, ${long.toFixed(2)}`;
      let country = '';
      let isoCode = '';

      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${long}&accept-language=ar`,
          { headers: { Accept: 'application/json' } }
        );
        if (res.ok) {
          const data = (await res.json()) as {
            address?: {
              city?: string;
              town?: string;
              village?: string;
              state?: string;
              country?: string;
              country_code?: string;
            };
          };
          const addr = data.address;
          if (addr) {
            const cityPart = addr.city || addr.town || addr.village || addr.state || '';
            country = addr.country || '';
            isoCode = (addr.country_code || '').toUpperCase();
            displayName = [cityPart, country].filter(Boolean).join('، ') || displayName;
          }
        } else {
          throw new Error('GEOCODE_FAILED');
        }
      } catch {
        const nearest = findNearestCity(lat, long, allCities, 500);
        if (nearest) {
          displayName = `${nearest.city}، ${nearest.country}`;
          country = nearest.countryEn;
          isoCode = nearest.isoCode;
        }
      }

      const nextLoc: SavedLocation = { lat, long, city: displayName, country, isoCode };
      storageService.saveLocation(nextLoc);
      setSavedLocation(nextLoc);
      setDetecting(false);
      setLocationFeedback(null);
      setManualSearchOpen(false);
      onToast(`تم تحديد موقعك: ${displayName}`);
    },
    [allCities, onToast]
  );

  // Listen for Android native one-shot location result
  useEffect(() => {
    if (!open) return;
    const onNativeLoc = (evt: Event) => {
      if (!waitingNativeRef.current) return;
      waitingNativeRef.current = false;
      clearNativeGuard();
      const parsed = parseLocationResultDetail((evt as CustomEvent).detail);
      if (parsed?.ok && typeof parsed.lat === 'number' && typeof parsed.long === 'number') {
        void applyDetectedCoords(parsed.lat, parsed.long);
      } else {
        setDetecting(false);
        setLocationFeedback(
          buildLocationErrorFeedback(parsed?.errorCode ?? 'UNAVAILABLE', { isAndroid: true })
        );
      }
    };
    window.addEventListener('awrad:location-result', onNativeLoc);
    return () => {
      clearNativeGuard();
      window.removeEventListener('awrad:location-result', onNativeLoc);
    };
  }, [open, applyDetectedCoords, clearNativeGuard]);

  const handleRequestLocation = useCallback(() => {
    setLocationFeedback(null);
    setDetecting(true);

    if (hasAndroidNativeLocation()) {
      waitingNativeRef.current = true;
      clearNativeGuard();
      nativeGuardRef.current = window.setTimeout(() => {
        if (!waitingNativeRef.current) return;
        waitingNativeRef.current = false;
        setDetecting(false);
        setLocationFeedback(buildLocationErrorFeedback('TIMEOUT', { isAndroid: true }));
      }, 60000);
      if (requestAndroidCurrentLocation()) return;
      waitingNativeRef.current = false;
      clearNativeGuard();
    }

    if (!navigator.geolocation) {
      setDetecting(false);
      setLocationFeedback(
        buildLocationErrorFeedback('UNSUPPORTED', { isAndroid: isAndroidNative() })
      );
      return;
    }

    const runGeo = (highAccuracy: boolean) =>
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          void applyDetectedCoords(pos.coords.latitude, pos.coords.longitude);
        },
        (err) => {
          if (!highAccuracy && err.code !== err.PERMISSION_DENIED) {
            runGeo(true);
            return;
          }
          setDetecting(false);
          setLocationFeedback(
            buildLocationErrorFeedback(mapBrowserGeolocationError(err.code), {
              isAndroid: isAndroidNative(),
            })
          );
        },
        { enableHighAccuracy: highAccuracy, timeout: highAccuracy ? 15000 : 10000, maximumAge: 60000 }
      );

    runGeo(false);
  }, [applyDetectedCoords, clearNativeGuard]);

  const handleLocationFeedbackAction = useCallback(
    (action: LocationFeedback['action']) => {
      if (action === 'open_gps_settings') {
        openAndroidLocationSettings();
      } else if (action === 'open_app_settings') {
        openAndroidAppSettings();
      } else if (action === 'retry') {
        handleRequestLocation();
      } else {
        setManualSearchOpen(true);
      }
    },
    [handleRequestLocation]
  );

  const handleSelectCity = useCallback(
    (city: WorldCity) => {
      const displayName = `${city.city}، ${city.country}`;
      const nextLoc: SavedLocation = {
        lat: city.lat,
        long: city.long,
        city: displayName,
        country: city.countryEn,
        isoCode: city.isoCode,
      };
      storageService.saveLocation(nextLoc);
      setSavedLocation(nextLoc);
      setManualSearchOpen(false);
      setLocationFeedback(null);
      setCityQuery('');
      onToast(`تم اختيار: ${city.city}`);
    },
    [onToast]
  );

  const filteredCities = useMemo(() => {
    const q = cityQuery.trim().toLowerCase();
    if (!q) return allCities.slice(0, 12);
    return allCities
      .filter(
        (c) =>
          c.city.toLowerCase().includes(q) ||
          c.cityEn.toLowerCase().includes(q) ||
          c.country.toLowerCase().includes(q) ||
          c.countryEn.toLowerCase().includes(q)
      )
      .slice(0, 20);
  }, [allCities, cityQuery]);

  // Measure active spotlight anchor whenever tour step or viewport changes
  const activeStep = TOUR_STEPS[stepIndex] ?? TOUR_STEPS[0];

  useEffect(() => {
    if (!open || phase !== 'tour') return;
    onNavigate(activeStep.ensureRoute);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, phase, stepIndex]);

  useEffect(() => {
    if (!open || phase !== 'tour') return;

    let cancelled = false;
    let retryTimer: number | null = null;
    let retries = 0;

    const measure = () => {
      if (cancelled) return;
      setViewport({ w: window.innerWidth, h: window.innerHeight });
      const el = findVisibleAnchorElement(activeStep.anchor);
      if (el) {
        const rect = el.getBoundingClientRect();
        // Scroll off-screen elements gently into view
        if (rect.top < 16 || rect.bottom > window.innerHeight - 16) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        setTargetRect(el.getBoundingClientRect());
      } else if (retries < 20) {
        retries += 1;
        retryTimer = window.setTimeout(measure, 100);
      } else {
        setTargetRect(null);
      }
    };

    measure();
    const t1 = window.setTimeout(measure, 180);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);

    return () => {
      cancelled = true;
      if (retryTimer !== null) window.clearTimeout(retryTimer);
      window.clearTimeout(t1);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
  }, [open, phase, activeStep.anchor]);

  // Track rendered tooltip height so placement never clips
  useEffect(() => {
    if (!open || phase !== 'tour' || !tooltipRef.current) return;
    const nextH = tooltipRef.current.offsetHeight;
    if (nextH > 0 && Math.abs(nextH - tooltipHeight) > 4) {
      setTooltipHeight(nextH);
    }
  }, [open, phase, stepIndex, targetRect, tooltipHeight]);

  const handleStartTour = () => {
    setManualSearchOpen(false);
    setStepIndex(0);
    onNavigate({ name: 'home' });
    setPhase('tour');
  };

  const handleAdvanceTour = (useActionNav = false) => {
    const step = TOUR_STEPS[stepIndex];
    if (useActionNav && step?.navigateOnAction) {
      onNavigate(step.navigateOnAction);
    }
    if (stepIndex >= TOUR_STEPS.length - 1) {
      finishOnboarding(!useActionNav);
      return;
    }
    setStepIndex((prev) => prev + 1);
  };

  const handlePrevTour = () => {
    if (stepIndex <= 0) {
      setPhase('welcome');
      onNavigate({ name: 'home' });
      return;
    }
    setStepIndex((prev) => prev - 1);
  };

  if (!open) return null;

  // PHASE 1: Welcome & First-Launch Location Permission
  if (phase === 'welcome') {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="مرحباً بك في تطبيق أوراد"
        className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      >
        <div className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[var(--surface)] text-[var(--ink)] border border-[var(--line)] shadow-2xl">
          {/* Header with Awrad motif */}
          <div className="px-6 pt-6 pb-4 flex items-start justify-between gap-4 border-b border-[var(--line)]">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#0E2621] flex items-center justify-center shrink-0">
                <svg
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <rect
                    x="5"
                    y="5"
                    width="14"
                    height="14"
                    rx="1.5"
                    stroke="#FAF6EE"
                    strokeWidth="1.75"
                  />
                  <rect
                    x="5"
                    y="5"
                    width="14"
                    height="14"
                    rx="1.5"
                    transform="rotate(45 12 12)"
                    stroke="#D9B96D"
                    strokeWidth="1.75"
                  />
                  <circle cx="12" cy="12" r="2.2" fill="#D9B96D" />
                </svg>
              </div>
              <div>
                <h2 className="font-amiri font-bold text-2xl leading-tight">
                  مرحباً بك في أوراد
                </h2>
                <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                  دون إعلانات · يعمل بدون إنترنت
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => finishOnboarding(true)}
              aria-label="تخطي العرض التعريفي"
              className="w-10 h-10 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-muted)] transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 space-y-5">
            {/* Concise Feature Highlights (hairline grid, zero nested cards) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-3.5 pb-5 border-b border-[var(--line)]">
              {FEATURES.map((feat) => {
                const Icon = feat.icon;
                return (
                  <div key={feat.title} className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center shrink-0">
                      <Icon className="w-[18px] h-[18px]" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold leading-snug">{feat.title}</div>
                      <div className="text-xs text-[var(--ink-muted)] leading-relaxed mt-0.5">
                        {feat.subtitle}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* First-launch Location Setup */}
            <div className="space-y-3">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[var(--primary)] mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm font-bold">حدّد موقعك لمواقيت الصلاة</div>
                  <p className="text-xs text-[var(--ink-muted)] leading-relaxed mt-0.5">
                    {savedLocation
                      ? 'تم ضبط موقعك بنجاح لحساب مواقيت الصلاة والأذان واتجاه القبلة.'
                      : 'نحتاج إذن الموقع لحساب المواقيت والأذان بدقة حسب مدينتك بدلاً من الإعداد الافتراضي (مكة المكرمة).'}
                  </p>
                </div>
              </div>

              {savedLocation && (
                <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
                  <div className="flex items-center gap-2 text-sm font-bold min-w-0">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span className="truncate">{savedLocation.city}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setManualSearchOpen((v) => !v)}
                    className="text-xs font-medium underline underline-offset-4 shrink-0 cursor-pointer"
                  >
                    تغيير
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleRequestLocation}
                  disabled={detecting}
                  className="h-11 px-4 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] text-sm font-bold inline-flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-70 transition-opacity cursor-pointer whitespace-nowrap"
                >
                  {detecting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                      <span>جارٍ تحديد موقعك...</span>
                    </>
                  ) : (
                    <>
                      <Compass className="w-4 h-4 shrink-0" />
                      <span>{savedLocation ? 'تحديث موقعي' : 'تحديد موقعي الآن'}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setManualSearchOpen((v) => !v)}
                  className="h-11 px-4 rounded-xl border border-[var(--line)] bg-[var(--canvas)] text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-[var(--surface-muted)] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Search className="w-4 h-4 text-[var(--ink-muted)] shrink-0" />
                  <span>اختيار المدينة يدوياً</span>
                </button>
              </div>

              {locationFeedback && (
                <div className="px-3.5 py-3 rounded-xl bg-amber-500/10 text-xs leading-relaxed space-y-2">
                  <div className="font-bold text-amber-800 dark:text-amber-200">
                    {locationFeedback.title}
                  </div>
                  <p className="text-[var(--ink-muted)]">{locationFeedback.description}</p>
                  <button
                    type="button"
                    onClick={() => handleLocationFeedbackAction(locationFeedback.action)}
                    className="h-9 px-3.5 rounded-lg bg-[var(--surface)] border border-[var(--line)] text-xs font-bold text-[var(--ink)] hover:bg-[var(--surface-muted)] cursor-pointer"
                  >
                    {locationFeedback.actionLabel}
                  </button>
                </div>
              )}

              {manualSearchOpen && (
                <div className="pt-1 space-y-2">
                  <div className="relative">
                    <Search className="w-4 h-4 text-[var(--ink-muted)] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={cityQuery}
                      onChange={(e) => setCityQuery(e.target.value)}
                      placeholder="ابحث عن مدينتك (مثلاً: القاهرة، الرياض، إسطنبول)..."
                      className="w-full h-11 pr-9 pl-3 rounded-xl border border-[var(--line)] bg-[var(--canvas)] text-sm outline-none focus:border-[var(--primary)]"
                    />
                  </div>
                  <div className="max-h-44 overflow-y-auto divide-y divide-[var(--line)] rounded-xl border border-[var(--line)] bg-[var(--canvas)]">
                    {filteredCities.length === 0 ? (
                      <div className="px-3 py-4 text-center text-xs text-[var(--ink-muted)]">
                        لا توجد نتائج مطابقة
                      </div>
                    ) : (
                      filteredCities.map((city) => (
                        <button
                          key={`${city.isoCode}-${city.cityEn}-${city.lat}`}
                          type="button"
                          onClick={() => handleSelectCity(city)}
                          className="w-full px-3.5 py-2.5 text-right flex items-center justify-between gap-2 hover:bg-[var(--surface-muted)] transition-colors cursor-pointer"
                        >
                          <span className="text-sm font-medium">{city.city}</span>
                          <span className="text-xs text-[var(--ink-muted)]">{city.country}</span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Footer actions */}
            <div className="pt-3 border-t border-[var(--line)] flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <button
                type="button"
                onClick={handleStartTour}
                className="flex-1 h-12 px-5 rounded-xl bg-[#0E2621] text-[#FAF8F2] dark:bg-[var(--brass)] dark:text-[#0B1210] text-sm font-bold inline-flex items-center justify-center gap-2 hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
              >
                <span>ابدأ الجولة التعريفية</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => finishOnboarding(true)}
                className="h-12 px-4 rounded-xl text-sm font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-muted)] transition-colors cursor-pointer whitespace-nowrap"
              >
                تخطي
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // PHASE 2: Interactive Spotlight Coach-Mark Walkthrough
  const padding = activeStep.spotlightPadding ?? 6;
  const radius = activeStep.spotlightRadius ?? 14;
  const cutout = targetRect
    ? clampCutoutRect(targetRect, viewport.w, viewport.h, padding)
    : null;
  const tooltipW = Math.min(344, Math.max(260, viewport.w - 32));
  const placement = targetRect
    ? computeSpotlightPlacement(targetRect, viewport.w, viewport.h, tooltipW, tooltipHeight)
    : {
        top: Math.max(24, (viewport.h - tooltipHeight) / 2),
        left: Math.max(16, (viewport.w - tooltipW) / 2),
        arrowPosition: 'top' as const,
      };
  const isLastStep = stepIndex >= TOUR_STEPS.length - 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`جولة تعريفية: ${activeStep.title}`}
      className="fixed inset-0 z-[100]"
    >
      {/* Dimmed overlay with spotlight cutout */}
      <svg
        className="fixed inset-0 w-full h-full pointer-events-auto"
        width={viewport.w}
        height={viewport.h}
        aria-hidden="true"
      >
        <defs>
          <mask id="awrad-tour-spotlight-mask">
            <rect x="0" y="0" width={viewport.w} height={viewport.h} fill="white" />
            {cutout && (
              <rect
                x={cutout.left}
                y={cutout.top}
                width={cutout.width}
                height={cutout.height}
                rx={radius}
                ry={radius}
                fill="black"
              />
            )}
          </mask>
        </defs>
        <rect
          x="0"
          y="0"
          width={viewport.w}
          height={viewport.h}
          fill="rgba(5, 14, 12, 0.72)"
          mask="url(#awrad-tour-spotlight-mask)"
        />
      </svg>

      {/* Highlighted target ring — tapping it triggers the step's navigation & advances */}
      {cutout && (
        <button
          type="button"
          onClick={() => handleAdvanceTour(true)}
          aria-label={activeStep.actionHint}
          className="fixed z-[101] border-2 border-[#D9B96D] shadow-[0_0_0_4px_rgba(217,185,109,0.22)] cursor-pointer bg-transparent"
          style={{
            top: cutout.top,
            left: cutout.left,
            width: cutout.width,
            height: cutout.height,
            borderRadius: radius,
          }}
        />
      )}

      {/* Floating Tooltip Card */}
      <div
        ref={tooltipRef}
        className="fixed z-[102] rounded-2xl bg-[var(--surface)] text-[var(--ink)] border border-[var(--line)] shadow-2xl p-5 space-y-3"
        style={{
          top: placement.top,
          left: placement.left,
          width: tooltipW,
        }}
      >
        <div className="flex items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
          <span className="tabular-nums font-medium">
            {toArabicDigits(stepIndex + 1)} من {toArabicDigits(TOUR_STEPS.length)}
          </span>
          <button
            type="button"
            onClick={() => finishOnboarding(true)}
            className="text-xs font-medium hover:text-[var(--ink)] transition-colors cursor-pointer"
          >
            تخطي الجولة
          </button>
        </div>

        <div className="space-y-1.5">
          <h3 className="font-bold text-base leading-snug">{activeStep.title}</h3>
          <p className="text-xs sm:text-[13px] text-[var(--ink-muted)] leading-relaxed">
            {activeStep.description}
          </p>
          <p className="text-[11px] font-medium text-[var(--primary)] pt-0.5">
            {activeStep.actionHint}
          </p>
        </div>

        <div className="pt-2 border-t border-[var(--line)] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handlePrevTour}
            className="h-10 px-3 rounded-xl text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-muted)] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <ArrowRight className="w-3.5 h-3.5" />
            <span>السابق</span>
          </button>

          <button
            type="button"
            onClick={() => handleAdvanceTour(!isLastStep && Boolean(activeStep.navigateOnAction))}
            className="h-10 px-4 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] text-xs font-bold inline-flex items-center gap-1.5 hover:opacity-90 cursor-pointer whitespace-nowrap"
          >
            <span>{isLastStep ? 'إنهاء الجولة' : 'التالي'}</span>
            {!isLastStep && <ArrowLeft className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>
    </div>
  );
};
