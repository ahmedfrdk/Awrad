import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Compass,
  LocateFixed,
  MapPin,
  Navigation,
  RotateCcw,
  RotateCw,
  WifiOff,
} from 'lucide-react';
import { AppBar } from '../components/AppBar';
import { CitySearchSheet, LocationSheet } from '../components/prayer/PrayerSettingsModals';
import { worldCities, WorldCity } from '../data/worldCities';
import { AppRoute, SavedLocation } from '../types/models';
import { storageService } from '../services/storageService';
import {
  androidHasCompassSensor,
  hasAndroidNativeCompass,
  hasAndroidNativeLocation,
  isAndroidNative,
  openAndroidAppSettings,
  openAndroidLocationSettings,
  parseCompassEventDetail,
  parseLocationResultDetail,
  requestAndroidCurrentLocation,
  startAndroidCompass,
  stopAndroidCompass,
} from '../services/nativeBridge';
import {
  adjustHeadingForScreenOrientation,
  calculateDistanceToKaabaKm,
  calculateQiblaBearing,
  cardinalDirectionArabic,
  findNearestCity,
  formatDistanceKm,
  formatLocationDisplayParts,
  getQiblaTurnGuidance,
  lowPassSmoothAngle,
  normalizeDegrees,
  unwrapAngle,
} from '../utils/qibla';
import {
  buildLocationErrorFeedback,
  LocationFeedback,
  mapBrowserGeolocationError,
} from '../utils/locationError';
import { toArabicDigits } from '../utils/arabic';

interface QiblaScreenProps {
  onBack: () => void;
  onNavigate: (route: AppRoute) => void;
}

type SensorMode =
  | 'detecting'
  | 'native_active'
  | 'web_absolute'
  | 'ios_needs_permission'
  | 'relative_only'
  | 'denied'
  | 'unsupported';

const DEFAULT_MAKKAH: SavedLocation = {
  city: 'مكة المكرمة',
  country: 'السعودية',
  isoCode: 'SA',
  lat: 21.4225,
  long: 39.8262,
};

function getScreenOrientationAngle(): number {
  if (typeof window === 'undefined') return 0;
  const so = window.screen?.orientation?.angle;
  if (typeof so === 'number' && Number.isFinite(so)) return so;
  const legacy = (window as unknown as { orientation?: number }).orientation;
  return typeof legacy === 'number' && Number.isFinite(legacy) ? legacy : 0;
}

function getIosPermissionRequester():
  | (() => Promise<'granted' | 'denied'>)
  | null {
  if (typeof window === 'undefined' || typeof DeviceOrientationEvent === 'undefined') {
    return null;
  }
  const fn = (
    DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    }
  ).requestPermission;
  return typeof fn === 'function' ? fn.bind(DeviceOrientationEvent) : null;
}

export const QiblaScreen: React.FC<QiblaScreenProps> = ({ onBack }) => {
  const [savedLocation, setSavedLocation] = useState<SavedLocation | null>(() =>
    storageService.getLocation()
  );
  const location = savedLocation ?? DEFAULT_MAKKAH;
  const hasSavedLocation = savedLocation !== null;

  const [sensorMode, setSensorMode] = useState<SensorMode>('detecting');
  const [heading, setHeading] = useState<number | null>(null);
  const [unwrappedHeading, setUnwrappedHeading] = useState<number>(0);
  const [isTrueNorth, setIsTrueNorth] = useState<boolean>(false);
  const [needsCalibration, setNeedsCalibration] = useState<boolean>(false);
  const [manualOffset, setManualOffset] = useState<number>(0);

  // Offline location sheet state
  const [showLocationSheet, setShowLocationSheet] = useState(false);
  const [showCitySearch, setShowCitySearch] = useState(false);
  const [cityQuery, setCityQuery] = useState('');
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [locationFeedback, setLocationFeedback] = useState<LocationFeedback | null>(null);

  const smoothedRef = useRef<number | null>(null);
  const unwrappedRef = useRef<number | null>(null);
  const wasAlignedRef = useRef<boolean>(false);
  const iosListenerRef = useRef<((e: DeviceOrientationEvent) => void) | null>(null);
  const hadAbsoluteRef = useRef<boolean>(false);
  const relativeFallbackTimerRef = useRef<number | null>(null);

  const qiblaBearing = useMemo(
    () => calculateQiblaBearing(location.lat, location.long),
    [location.lat, location.long]
  );

  const distanceKm = useMemo(
    () => calculateDistanceToKaabaKm(location.lat, location.long),
    [location.lat, location.long]
  );

  const cardinal = useMemo(() => cardinalDirectionArabic(qiblaBearing), [qiblaBearing]);
  const isAtKaaba = distanceKm < 0.05;

  const pushHeading = useCallback(
    (rawHeading: number, trueNorthFlag: boolean, smoothAlpha = 0.22) => {
      const normalized = normalizeDegrees(rawHeading);
      const smoothed =
        smoothedRef.current === null
          ? normalized
          : lowPassSmoothAngle(smoothedRef.current, normalized, smoothAlpha);
      smoothedRef.current = smoothed;
      const nextUnwrapped = unwrapAngle(unwrappedRef.current, smoothed);
      unwrappedRef.current = nextUnwrapped;

      setHeading(smoothed);
      setUnwrappedHeading(nextUnwrapped);
      setIsTrueNorth(trueNorthFlag);
    },
    []
  );

  // Keep saved location synced if updated elsewhere (e.g. another tab or Prayers screen)
  useEffect(() => {
    const syncSaved = () => {
      const latest = storageService.getLocation();
      if (latest) setSavedLocation(latest);
    };
    window.addEventListener('storage', syncSaved);
    window.addEventListener('focus', syncSaved);
    return () => {
      window.removeEventListener('storage', syncSaved);
      window.removeEventListener('focus', syncSaved);
    };
  }, []);

  // Primary compass pipeline: Native Android -> iOS permission -> Web deviceorientationabsolute
  useEffect(() => {
    const cleanupIosListener = () => {
      if (iosListenerRef.current) {
        window.removeEventListener('deviceorientation', iosListenerRef.current, true);
        iosListenerRef.current = null;
      }
    };

    if (hasAndroidNativeCompass()) {
      const available = androidHasCompassSensor();
      if (available === false) {
        setSensorMode('unsupported');
        return undefined;
      }

      const handleNativeCompass = (ev: Event) => {
        const reading = parseCompassEventDetail((ev as CustomEvent).detail);
        if (!reading) return;
        if (!reading.hasSensor) {
          setSensorMode('unsupported');
          setHeading(null);
          return;
        }
        setSensorMode('native_active');
        setNeedsCalibration(reading.needsCalibration);
        // Native QiblaSensorMonitor already applies low-pass smoothing & GeomagneticField declination
        pushHeading(reading.azimuthDeg, reading.isTrueNorth, 0.55);
      };

      window.addEventListener('awrad:compass-reading', handleNativeCompass);
      startAndroidCompass(location.lat, location.long);

      return () => {
        window.removeEventListener('awrad:compass-reading', handleNativeCompass);
        stopAndroidCompass();
      };
    }

    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
      setSensorMode('unsupported');
      return undefined;
    }

    const hasAbsEvent = 'ondeviceorientationabsolute' in window;
    if (!hasAbsEvent && getIosPermissionRequester()) {
      setSensorMode('ios_needs_permission');
      return cleanupIosListener;
    }

    // Android Chrome & desktop browsers: prefer deviceorientationabsolute for real geographic North
    hadAbsoluteRef.current = false;
    let receivedAnyEvent = false;

    const handleAbsolute = (e: Event) => {
      const oe = e as DeviceOrientationEvent;
      if (typeof oe.alpha !== 'number' || !Number.isFinite(oe.alpha)) return;
      receivedAnyEvent = true;
      hadAbsoluteRef.current = true;
      if (relativeFallbackTimerRef.current !== null) {
        window.clearTimeout(relativeFallbackTimerRef.current);
        relativeFallbackTimerRef.current = null;
      }
      const raw = adjustHeadingForScreenOrientation(360 - oe.alpha, getScreenOrientationAngle());
      setSensorMode('web_absolute');
      setNeedsCalibration(false);
      pushHeading(raw, true, 0.22);
    };

    const handleStandard = (e: DeviceOrientationEvent) => {
      if (hadAbsoluteRef.current) return;
      const wk = (e as unknown as { webkitCompassHeading?: number }).webkitCompassHeading;
      if (typeof wk === 'number' && Number.isFinite(wk)) {
        receivedAnyEvent = true;
        hadAbsoluteRef.current = true;
        setSensorMode('web_absolute');
        pushHeading(wk, true, 0.22);
        return;
      }
      if (e.absolute === true && typeof e.alpha === 'number' && Number.isFinite(e.alpha)) {
        receivedAnyEvent = true;
        hadAbsoluteRef.current = true;
        const raw = adjustHeadingForScreenOrientation(360 - e.alpha, getScreenOrientationAngle());
        setSensorMode('web_absolute');
        pushHeading(raw, true, 0.22);
        return;
      }
      if (typeof e.alpha === 'number' && Number.isFinite(e.alpha)) {
        receivedAnyEvent = true;
        setSensorMode('relative_only');
      }
    };

    if (hasAbsEvent) {
      window.addEventListener('deviceorientationabsolute', handleAbsolute, true);
    }
    window.addEventListener('deviceorientation', handleStandard, true);

    relativeFallbackTimerRef.current = window.setTimeout(() => {
      if (!receivedAnyEvent && !hadAbsoluteRef.current) {
        setSensorMode('unsupported');
      }
    }, 1800);

    return () => {
      if (hasAbsEvent) {
        window.removeEventListener('deviceorientationabsolute', handleAbsolute, true);
      }
      window.removeEventListener('deviceorientation', handleStandard, true);
      if (relativeFallbackTimerRef.current !== null) {
        window.clearTimeout(relativeFallbackTimerRef.current);
        relativeFallbackTimerRef.current = null;
      }
      cleanupIosListener();
    };
  }, [location.lat, location.long, pushHeading]);

  const requestIosCompassPermission = async () => {
    const requester = getIosPermissionRequester();
    if (!requester) {
      setSensorMode('unsupported');
      return;
    }
    try {
      const res = await requester();
      if (res !== 'granted') {
        setSensorMode('denied');
        return;
      }

      if (iosListenerRef.current) {
        window.removeEventListener('deviceorientation', iosListenerRef.current, true);
      }

      const listener = (e: DeviceOrientationEvent) => {
        const wk = (e as unknown as {
          webkitCompassHeading?: number;
          webkitCompassAccuracy?: number;
        }).webkitCompassHeading;
        const accuracy = (e as unknown as { webkitCompassAccuracy?: number })
          .webkitCompassAccuracy;

        if (typeof wk === 'number' && Number.isFinite(wk)) {
          setSensorMode('web_absolute');
          setNeedsCalibration(typeof accuracy === 'number' && (accuracy < 0 || accuracy > 25));
          pushHeading(wk, true, 0.24);
        } else if (e.absolute && typeof e.alpha === 'number' && Number.isFinite(e.alpha)) {
          const raw = adjustHeadingForScreenOrientation(
            360 - e.alpha,
            getScreenOrientationAngle()
          );
          setSensorMode('web_absolute');
          pushHeading(raw, true, 0.22);
        } else if (typeof e.alpha === 'number' && Number.isFinite(e.alpha)) {
          setSensorMode('relative_only');
        }
      };

      iosListenerRef.current = listener;
      window.addEventListener('deviceorientation', listener, true);
    } catch {
      setSensorMode('denied');
    }
  };

  // Offline location save & GPS detection (zero internet required!)
  const saveLocationFromCoords = useCallback((lat: number, long: number) => {
    const nearest = findNearestCity(lat, long, worldCities, 180);
    const nextLoc: SavedLocation = nearest
      ? {
          city: `${nearest.city}، ${nearest.country}`,
          country: nearest.countryEn,
          isoCode: nearest.isoCode,
          lat,
          long,
        }
      : {
          city: `${toArabicDigits(lat.toFixed(2))}°، ${toArabicDigits(long.toFixed(2))}°`,
          country: 'إحداثيات GPS',
          isoCode: '',
          lat,
          long,
        };
    storageService.saveLocation(nextLoc);
    setSavedLocation(nextLoc);
    setLocationFeedback(null);
    setIsDetectingLocation(false);
    setShowLocationSheet(false);
  }, []);

  useEffect(() => {
    const onNativeLoc = (ev: Event) => {
      const result = parseLocationResultDetail((ev as CustomEvent).detail);
      if (!result) return;
      if (result.ok && result.lat !== undefined && result.long !== undefined) {
        saveLocationFromCoords(result.lat, result.long);
      } else {
        setIsDetectingLocation(false);
        setLocationFeedback(
          buildLocationErrorFeedback(result.errorCode ?? 'UNAVAILABLE', { isAndroid: true })
        );
      }
    };
    window.addEventListener('awrad:location-result', onNativeLoc);
    return () => window.removeEventListener('awrad:location-result', onNativeLoc);
  }, [saveLocationFromCoords]);

  const handleUseCurrentLocation = () => {
    setLocationFeedback(null);
    setIsDetectingLocation(true);

    if (hasAndroidNativeLocation()) {
      const started = requestAndroidCurrentLocation();
      if (!started) {
        setIsDetectingLocation(false);
        setLocationFeedback(buildLocationErrorFeedback('UNAVAILABLE', { isAndroid: true }));
      }
      return;
    }

    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setIsDetectingLocation(false);
      setLocationFeedback(
        buildLocationErrorFeedback('UNSUPPORTED', { isAndroid: isAndroidNative() })
      );
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => saveLocationFromCoords(pos.coords.latitude, pos.coords.longitude),
      (err) => {
        setIsDetectingLocation(false);
        setLocationFeedback(
          buildLocationErrorFeedback(mapBrowserGeolocationError(err.code), {
            isAndroid: isAndroidNative(),
          })
        );
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
    );
  };

  const handleFeedbackAction = (feedback: LocationFeedback) => {
    if (feedback.action === 'open_gps_settings') openAndroidLocationSettings();
    else if (feedback.action === 'open_app_settings') openAndroidAppSettings();
    else if (feedback.action === 'retry') handleUseCurrentLocation();
    else {
      setShowLocationSheet(false);
      setShowCitySearch(true);
    }
  };

  const filteredCities = useMemo(() => {
    const q = cityQuery.trim().toLowerCase();
    if (!q) return worldCities.slice(0, 80);
    return worldCities
      .filter(
        (c) =>
          c.city.toLowerCase().includes(q) ||
          c.country.toLowerCase().includes(q) ||
          c.cityEn.toLowerCase().includes(q) ||
          c.countryEn.toLowerCase().includes(q)
      )
      .slice(0, 80);
  }, [cityQuery]);

  const handleSelectCity = (city: WorldCity) => {
    const nextLoc: SavedLocation = {
      city: `${city.city}، ${city.country}`,
      country: city.countryEn,
      isoCode: city.isoCode,
      lat: city.lat,
      long: city.long,
    };
    storageService.saveLocation(nextLoc);
    setSavedLocation(nextLoc);
    setShowCitySearch(false);
    setCityQuery('');
  };

  // Compass rotation angles (continuous unwrapped angle prevents 359° -> 0° spin-back)
  const isLiveCompass =
    (sensorMode === 'native_active' || sensorMode === 'web_absolute') && heading !== null;
  const activeHeading = isLiveCompass ? heading : manualOffset;
  const dialAngle = isLiveCompass ? -unwrappedHeading : -manualOffset;
  const needleAngle = qiblaBearing + dialAngle;

  const guidance = useMemo(
    () => getQiblaTurnGuidance(activeHeading, qiblaBearing, 5),
    [activeHeading, qiblaBearing]
  );
  const isAligned = isLiveCompass && !isAtKaaba && guidance.direction === 'aligned';

  // Gentle single haptic tick when locking onto the Qibla
  useEffect(() => {
    if (isAligned && !wasAlignedRef.current) {
      try {
        navigator.vibrate?.(18);
      } catch {
        // ignore unsupported vibrate API
      }
    }
    wasAlignedRef.current = isAligned;
  }, [isAligned]);

  const locationParts = useMemo(() => formatLocationDisplayParts(location), [location]);
  const currentCityLabel = hasSavedLocation ? locationParts.sheetKey : '';

  const sensorBadge = (() => {
    if (sensorMode === 'native_active' || sensorMode === 'web_absolute') {
      if (needsCalibration) {
        return {
          text: 'دقة منخفضة · حرّك الهاتف ٨',
          tone: 'border-[var(--brass)]/40 bg-[var(--brass-soft)] text-[var(--brass)]',
        };
      }
      return {
        text: isTrueNorth ? 'حساس مباشر · شمال حقيقي' : 'حساس مباشر · شمال مغناطيسي',
        tone: 'border-[var(--primary)]/30 bg-[var(--primary-soft)] text-[var(--primary)]',
      };
    }
    if (sensorMode === 'ios_needs_permission') {
      return {
        text: 'بانتظار إذن البوصلة',
        tone: 'border-[var(--brass)]/35 bg-[var(--brass-soft)] text-[var(--brass)]',
      };
    }
    return {
      text: 'وضع المعايرة اليدوية',
      tone: 'border-[var(--line)] bg-[var(--surface-muted)] text-[var(--ink-muted)]',
    };
  })();

  const manualHint = (() => {
    if (sensorMode === 'relative_only') {
      return 'المتصفح يوفر زاوية نسبية فقط بدون شمال مغناطيسي حقيقي. استخدم المعايرة اليدوية أو افتح التطبيق على هاتف يدعم البوصلة المطلقة.';
    }
    if (sensorMode === 'denied') {
      return 'لم يتم منح إذن البوصلة. يمكنك ضبط الشمال يدوياً من الشريط أدناه.';
    }
    return 'وجّه أعلى الهاتف نحو الشمال الجغرافي (٠°)؛ يشير السهم الذهبي إلى الكعبة المشرفة.';
  })();

  const renderAlignmentMessage = () => {
    if (isAtKaaba) {
      return 'أنت في المسجد الحرام بجوار الكعبة المشرفة';
    }
    if (!isLiveCompass) {
      return `زاوية القبلة ${toArabicDigits(Math.round(qiblaBearing))}° (${cardinal})`;
    }
    if (guidance.direction === 'aligned') {
      return 'أنت مقابل اتجاه القبلة تماماً';
    }
    const turnDir = guidance.direction === 'right' ? 'يميناً' : 'يساراً';
    return `استدر ${turnDir} بمقدار ${toArabicDigits(guidance.absDeg)}°`;
  };

  return (
    <div className="min-h-screen bg-[var(--canvas)] text-[var(--ink)] pb-24 lg:pb-12">
      <div className="lg:hidden">
        <AppBar title="اتجاه القبلة" onBack={onBack} />
      </div>

      <main className="max-w-2xl mx-auto px-4 sm:px-6 pt-3 sm:pt-7 space-y-3.5 sm:space-y-5">
        <div className="hidden lg:flex items-end justify-between gap-4">
          <div>
            <h1 className="font-amiri font-bold text-4xl">اتجاه القبلة</h1>
            <p className="text-sm text-[var(--ink-muted)] mt-1">
              بوصلة دقيقة للكعبة المشرفة تعمل بالكامل بدون إنترنت
            </p>
          </div>
          <span className={`px-3 py-1.5 rounded-full border text-xs font-bold ${sensorBadge.tone}`}>
            {sensorBadge.text}
          </span>
        </div>

        {/* Unsaved Location Warning */}
        {!hasSavedLocation && (
          <div className="rounded-2xl border border-[var(--brass)]/40 bg-[var(--brass-soft)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <AlertTriangle className="w-5 h-5 text-[var(--brass)] shrink-0 mt-0.5" />
              <div className="text-right">
                <div className="text-sm font-bold text-[var(--ink)]">لم يتم تحديد موقعك بعد</div>
                <p className="text-xs text-[var(--ink-muted)] mt-0.5 leading-relaxed">
                  يُعرض الآن موقع مكة الافتراضي. حدّد مدينتك أو شغّل GPS لحساب زاوية القبلة الصحيحة لك.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowLocationSheet(true)}
              className="h-9 px-4 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <LocateFixed className="w-3.5 h-3.5" />
              تحديد الموقع
            </button>
          </div>
        )}

        {/* Active City Card */}
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-sm truncate">
                {locationParts.primary}
                {locationParts.secondary ? (
                  <span className="font-normal text-[var(--ink-muted)]"> · {locationParts.secondary}</span>
                ) : null}
              </div>
              <div className="text-xs text-[var(--ink-muted)] tabular-nums mt-0.5">
                {toArabicDigits(formatDistanceKm(distanceKm))} عن المسجد الحرام
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowLocationSheet(true)}
            className="h-9 px-3.5 rounded-xl border border-[var(--line)] bg-[var(--canvas)] text-xs font-bold hover:bg-[var(--surface-muted)] cursor-pointer whitespace-nowrap shrink-0"
          >
            تغيير المدينة
          </button>
        </div>

        {/* Main Compass Card */}
        <section
          className={`rounded-3xl border bg-[var(--surface)] p-4 sm:p-7 flex flex-col items-center gap-4 sm:gap-5 transition-colors duration-300 ${
            isAligned ? 'border-[var(--primary)]/50 shadow-sm' : 'border-[var(--line)]'
          }`}
        >
          {/* Mobile Sensor Status Chip */}
          <div className="lg:hidden">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-bold ${sensorBadge.tone}`}
            >
              <Compass className="w-3.5 h-3.5" />
              {sensorBadge.text}
            </span>
          </div>

          {/* Live Alignment Banner */}
          <div
            className={`px-4 py-2 rounded-xl text-sm font-bold inline-flex items-center gap-2 transition-colors ${
              isAligned || isAtKaaba
                ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                : 'bg-[var(--canvas)] text-[var(--ink)]'
            }`}
          >
            {isAligned || isAtKaaba ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : isLiveCompass && guidance.direction === 'right' ? (
              <RotateCw className="w-4 h-4 text-[var(--brass)] shrink-0" />
            ) : isLiveCompass && guidance.direction === 'left' ? (
              <RotateCcw className="w-4 h-4 text-[var(--brass)] shrink-0" />
            ) : (
              <Navigation className="w-4 h-4 -rotate-45 text-[var(--brass)] shrink-0" />
            )}
            <span className="tabular-nums">{renderAlignmentMessage()}</span>
          </div>

          {/* Precision Compass Dial */}
          <div className="relative w-[256px] h-[256px] sm:w-[304px] sm:h-[304px] flex items-center justify-center select-none">
            {/* Soft Alignment Halo */}
            {isAligned && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-2 rounded-full bg-[var(--primary)]/10 animate-pulse"
              />
            )}

            {/* Fixed Top Phone Reference Indicator */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center"
            >
              <div
                className={`w-0 h-0 border-l-[8px] border-r-[8px] border-t-[11px] border-l-transparent border-r-transparent transition-colors duration-200 ${
                  isAligned ? 'border-t-[var(--primary)]' : 'border-t-[var(--brass)]'
                }`}
              />
            </div>

            {/* Outer Static Bezel Ring */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 rounded-full border-2 transition-colors duration-200 ${
                isAligned ? 'border-[var(--primary)]/45' : 'border-[var(--line)]'
              }`}
              style={{
                background:
                  'radial-gradient(circle at 50% 50%, var(--canvas) 0%, var(--surface) 68%, var(--surface-muted) 100%)',
              }}
            />

            {/* Smoothly Rotating Rose Ring */}
            <svg
              viewBox="0 0 300 300"
              className="relative w-full h-full z-10 will-change-transform"
              style={{
                transform: `rotate(${dialAngle}deg)`,
                transition: isLiveCompass
                  ? 'transform 110ms linear'
                  : 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <circle
                cx="150"
                cy="150"
                r="134"
                fill="none"
                stroke="var(--line)"
                strokeWidth="1"
              />
              <circle
                cx="150"
                cy="150"
                r="80"
                fill="none"
                stroke="var(--line)"
                strokeWidth="0.9"
                strokeDasharray="2 5"
              />

              {/* 72 precision ticks (every 5°) */}
              {Array.from({ length: 72 }).map((_, i) => {
                const deg = i * 5;
                const rad = (deg * Math.PI) / 180;
                const isCardinal = i % 18 === 0;
                const isMajor = i % 6 === 0;
                const rOuter = 134;
                const rInner = isCardinal ? 118 : isMajor ? 123 : 128;
                return (
                  <line
                    key={i}
                    x1={150 + rInner * Math.sin(rad)}
                    y1={150 - rInner * Math.cos(rad)}
                    x2={150 + rOuter * Math.sin(rad)}
                    y2={150 - rOuter * Math.cos(rad)}
                    stroke={
                      i === 0
                        ? 'var(--primary)'
                        : isCardinal
                        ? 'var(--ink)'
                        : 'var(--ink-muted)'
                    }
                    strokeWidth={isCardinal ? 2.4 : isMajor ? 1.5 : 0.9}
                    opacity={isCardinal ? 0.95 : isMajor ? 0.65 : 0.32}
                  />
                );
              })}

              {/* North tick highlight dot */}
              <circle cx="150" cy="38" r="2.4" fill="var(--primary)" />

              {/* Cardinal Letters (centered cleanly inside tick ring and counter-rotated to stay upright) */}
              {[
                { label: 'ش', x: 150, y: 52, color: 'var(--primary)', size: 16 },
                { label: 'ق', x: 248, y: 150, color: 'var(--ink-muted)', size: 14 },
                { label: 'ج', x: 150, y: 248, color: 'var(--ink-muted)', size: 14 },
                { label: 'غ', x: 52, y: 150, color: 'var(--ink-muted)', size: 14 },
              ].map((c) => (
                <text
                  key={c.label}
                  x={c.x}
                  y={c.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={c.color}
                  fontSize={c.size}
                  fontWeight="700"
                  transform={`rotate(${-dialAngle} ${c.x} ${c.y})`}
                >
                  {c.label}
                </text>
              ))}

              {/* Intercardinal Degree Markers on exact r=98 polar circle, counter-rotated upright */}
              {[
                { label: '٤٥°', x: 219.3, y: 80.7 },
                { label: '١٣٥°', x: 219.3, y: 219.3 },
                { label: '٢٢٥°', x: 80.7, y: 219.3 },
                { label: '٣١٥°', x: 80.7, y: 80.7 },
              ].map((d) => (
                <text
                  key={d.label}
                  x={d.x}
                  y={d.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="var(--ink-muted)"
                  fontSize="9.5"
                  fontWeight="600"
                  opacity="0.7"
                  transform={`rotate(${-dialAngle} ${d.x} ${d.y})`}
                >
                  {d.label}
                </text>
              ))}
            </svg>

            {/* Qibla Bearing Pointer (exact SVG coordinates matching dial viewBox, zero skew) */}
            {!isAtKaaba && (
              <svg
                viewBox="0 0 300 300"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 w-full h-full z-10 will-change-transform"
                style={{
                  transform: `rotate(${needleAngle}deg)`,
                  transition: isLiveCompass
                    ? 'transform 110ms linear'
                    : 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                {/* Outer Qibla bearing bug aligned cleanly outside the tick ring */}
                <polygon
                  points="150,4 142,16 158,16"
                  fill={isAligned ? 'var(--primary)' : 'var(--brass)'}
                />
                {/* Subtle counterweight tail */}
                <line
                  x1="150"
                  y1="150"
                  x2="150"
                  y2="198"
                  stroke={isAligned ? 'var(--primary)' : 'var(--brass)'}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  opacity="0.28"
                />
                {/* Precision shaft stopping cleanly inside the dashed inner circle */}
                <line
                  x1="150"
                  y1="150"
                  x2="150"
                  y2="82"
                  stroke={isAligned ? 'var(--primary)' : 'var(--brass)'}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                {/* Symmetric upward arrowhead aligned dead-center along shaft */}
                <polygon
                  points="150,62 138,89 150,82 162,89"
                  fill={isAligned ? 'var(--primary)' : 'var(--brass)'}
                />
              </svg>
            )}

            {/* Center Kaaba Hub */}
            <div className="pointer-events-none absolute inset-0 m-auto z-20 w-[20%] h-[20%] min-w-[50px] min-h-[50px] rounded-full bg-[var(--surface)] border-2 border-[var(--line)] shadow-sm flex flex-col items-center justify-center gap-0.5">
              <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-[3px] bg-[#181614] border-t-[3px] border-[#D9B96D] ring-1 ring-white/15 shadow-xs" />
              <span className="text-[10px] font-bold text-[var(--ink-muted)] tabular-nums leading-none mt-0.5">
                {toArabicDigits(Math.round(activeHeading))}°
              </span>
            </div>
          </div>

          {/* 3-Column Metrics Strip */}
          <div className="grid grid-cols-3 gap-2 sm:gap-4 w-full border-t border-[var(--line)] pt-5 text-center">
            <div className="rounded-xl bg-[var(--canvas)] py-3 px-2">
              <div className="text-[11px] text-[var(--ink-muted)]">زاوية القبلة</div>
              <div className="font-bold text-xl sm:text-2xl tabular-nums mt-0.5 text-[var(--primary)]">
                {toArabicDigits(Math.round(qiblaBearing))}°
              </div>
            </div>
            <div className="rounded-xl bg-[var(--canvas)] py-3 px-2">
              <div className="text-[11px] text-[var(--ink-muted)]">الاتجاه</div>
              <div className="font-bold text-base sm:text-lg mt-1 leading-tight">{cardinal}</div>
            </div>
            <div className="rounded-xl bg-[var(--canvas)] py-3 px-2">
              <div className="text-[11px] text-[var(--ink-muted)]">المسافة</div>
              <div className="font-bold text-base sm:text-lg tabular-nums mt-1 leading-tight">
                {toArabicDigits(formatDistanceKm(distanceKm))}
              </div>
            </div>
          </div>

          {/* Calibration Alert (Native & iOS when magnetic interference detected) */}
          {isLiveCompass && needsCalibration && (
            <div className="w-full rounded-2xl border border-[var(--brass)]/40 bg-[var(--brass-soft)] p-3.5 text-right flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-[var(--brass)] shrink-0 mt-0.5" />
              <div className="text-xs leading-relaxed text-[var(--ink)]">
                <span className="font-bold">يرجى معايرة البوصلة:</span> حرّك الهاتف في الهواء على
                شكل الرقم <strong>٨</strong> مبتعداً عن الأجسام المعدنية والمغناطيس للحصول على أعلى
                دقة.
              </div>
            </div>
          )}

          {/* iOS Permission Trigger */}
          {sensorMode === 'ios_needs_permission' && (
            <div className="w-full max-w-sm space-y-2 pt-2 border-t border-[var(--line)]">
              <button
                type="button"
                onClick={requestIosCompassPermission}
                className="w-full h-11 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer hover:opacity-90 transition-opacity"
              >
                <Compass className="w-4 h-4" />
                تفعيل بوصلة الهاتف
              </button>
              <p className="text-xs text-[var(--ink-muted)] text-center leading-relaxed">
                يلزم منح إذن مستشعر الاتجاه على أجهزة iPhone و iPad.
              </p>
            </div>
          )}

          {/* Manual Calibration Panel (shown when live absolute sensor is unavailable) */}
          {!isLiveCompass && (
            <div className="w-full max-w-md space-y-3 pt-4 border-t border-[var(--line)]">
              <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
                <span className="inline-flex items-center gap-1.5 font-medium text-[var(--ink)]">
                  <Compass className="w-3.5 h-3.5 text-[var(--primary)]" />
                  معايرة يدوية لاتجاه الجهاز
                </span>
                <button
                  type="button"
                  onClick={() => setManualOffset(0)}
                  className="inline-flex items-center gap-1 hover:text-[var(--ink)] cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  إعادة ضبط
                </button>
              </div>

              <input
                type="range"
                aria-label="زاوية توجيه الجهاز يدوياً"
                min={0}
                max={359}
                value={manualOffset}
                onChange={(e) => setManualOffset(Number(e.target.value))}
                className="w-full accent-[var(--primary)] cursor-pointer"
              />

              <div className="grid grid-cols-4 gap-2">
                {[
                  { label: 'شمال ٠°', val: 0 },
                  { label: 'شرق ٩٠°', val: 90 },
                  { label: 'جنوب ١٨٠°', val: 180 },
                  { label: 'غرب ٢٧٠°', val: 270 },
                ].map((preset) => (
                  <button
                    key={preset.val}
                    type="button"
                    onClick={() => setManualOffset(preset.val)}
                    className={`h-8 rounded-lg border text-[11px] font-bold transition-colors cursor-pointer ${
                      manualOffset === preset.val
                        ? 'border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]'
                        : 'border-[var(--line)] bg-[var(--canvas)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <p className="text-xs text-[var(--ink-muted)] text-center leading-relaxed">
                {manualHint}
              </p>
            </div>
          )}

          {/* Offline Readiness Note */}
          <div className="flex items-center gap-1.5 text-[11px] text-[var(--ink-muted)] pt-1">
            <WifiOff className="w-3.5 h-3.5" />
            <span>حساب القبلة والمدن والحساسات تعمل بالكامل بدون إنترنت</span>
          </div>
        </section>
      </main>

      {/* Reusable Offline-Capable Location & City Search Sheets */}
      <LocationSheet
        open={showLocationSheet}
        onClose={() => {
          if (!isDetectingLocation) {
            setShowLocationSheet(false);
            setLocationFeedback(null);
          }
        }}
        disableBackdropClose={false}
        onUseCurrentLocation={handleUseCurrentLocation}
        onOpenCitySearch={() => {
          setShowLocationSheet(false);
          setShowCitySearch(true);
        }}
        isDetecting={isDetectingLocation}
        feedback={locationFeedback}
        onFeedbackAction={handleFeedbackAction}
      />

      <CitySearchSheet
        open={showCitySearch}
        onClose={() => setShowCitySearch(false)}
        query={cityQuery}
        onQueryChange={setCityQuery}
        cities={filteredCities}
        currentCityLabel={currentCityLabel}
        onSelectCity={handleSelectCity}
      />
    </div>
  );
};
