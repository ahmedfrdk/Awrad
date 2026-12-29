import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Cloud,
  Compass,
  MapPin,
  Moon,
  Plus,
  Settings,
  Sun,
  Sunrise,
  Sunset,
} from 'lucide-react';
import { AppBar } from '../components/AppBar';
import { AlertsListCard } from '../components/prayer/AlertsListCard';
import { AndroidAlarmHealthModal } from '../components/prayer/AndroidAlarmHealthModal';
import { PrayerHeroCard } from '../components/prayer/PrayerHeroCard';
import { PrayerRowData, PrayerScheduleCard } from '../components/prayer/PrayerScheduleCard';
import {
  ALERT_CONTENTS,
  AlertEditorModal,
  CalculationSettingsModal,
  CitySearchSheet,
  DeleteAlertModal,
  HijriAdjustmentModal,
  LocationSheet,
  SettingsHubModal,
  SoundSelectionModal,
} from '../components/prayer/PrayerSettingsModals';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import { WorldCity } from '../data/worldCities';
import { prayerService } from '../services/prayerService';
import {
  AndroidAlarmHealth,
  AndroidLocationStatus,
  getAndroidAlarmHealth,
  getAndroidLocationStatus,
  hasAndroidNativeLocation,
  isAndroidNative,
  openAndroidAppSettings,
  openAndroidLocationSettings,
  parseLocationResultDetail,
  requestAndroidCurrentLocation,
  requestAndroidNotificationPermission,
  scheduleAndroidTestReminder,
} from '../services/nativeBridge';
import { storageService } from '../services/storageService';
import { WIRD_REMINDER_ALERT_ID, wirdService } from '../services/wirdService';
import { AlertItem, AppRoute, SavedLocation } from '../types/models';
import { formatTime12Ar, toArabicDigits } from '../utils/arabic';
import {
  LocationFeedback,
  buildLocationErrorFeedback,
  buildStatusWarningFeedback,
  mapBrowserGeolocationError,
} from '../utils/locationError';
import {
  ALL_DAYS,
  CALCULATION_METHOD_OPTIONS,
  PRAYER_KEYS,
  PRAYER_LABELS_AR,
  PrayerKey,
  PrayerSettings,
  buildPrayerAlertItem,
  clampHijriOffset,
  clampPreAdhanOffset,
  computeNextPrayerCountdown,
  formatAlertDaysSummary,
  generateAlertId,
  getLocalDateKey,
  isSunriseKey,
  isValidPrayerKey,
  normalizeAlertDays,
  reconcileAlerts,
} from '../utils/prayerLogic';
import { findNearestCity } from '../utils/qibla';

interface NotificationsScreenProps {
  onBack: () => void;
  onNavigate?: (route: AppRoute) => void;
}

const DEFAULT_MAKKAH_LOCATION: SavedLocation = {
  lat: 21.4225,
  long: 39.8262,
  city: 'مكة المكرمة، السعودية',
  country: 'Saudi Arabia',
  isoCode: 'SA',
};

function getPrayerIcon(key: PrayerKey) {
  switch (key) {
    case 'Fajr':
      return <Moon className="w-5 h-5" />;
    case 'Sunrise':
      return <Sunrise className="w-5 h-5" />;
    case 'Dhuhr':
      return <Sun className="w-5 h-5" />;
    case 'Asr':
      return <Cloud className="w-5 h-5" />;
    case 'Maghrib':
      return <Sunset className="w-5 h-5" />;
    case 'Isha':
      return <Moon className="w-5 h-5 fill-current" />;
  }
}

type NotificationPermissionState = 'granted' | 'denied' | 'unsupported';

async function requestBrowserNotificationPermission(): Promise<NotificationPermissionState> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  if (Notification.permission === 'granted') return 'granted';
  if (Notification.permission === 'denied') return 'denied';
  try {
    const result = await Notification.requestPermission();
    return result === 'granted' ? 'granted' : 'denied';
  } catch {
    return 'unsupported';
  }
}

function getCurrentTimeInputValue(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

export const NotificationsScreen: React.FC<NotificationsScreenProps> = ({ onBack, onNavigate }) => {
  const { notificationsEnabled } = useSettings();
  const { showToast } = useToast();

  const [city, setCity] = useState<string | null>(null);
  const [currentLocation, setCurrentLocation] = useState<SavedLocation>(DEFAULT_MAKKAH_LOCATION);
  const [prayerSettings, setPrayerSettings] = useState<PrayerSettings>(() =>
    storageService.getPrayerSettings()
  );
  const [prayerTimes, setPrayerTimes] = useState<ReturnType<typeof prayerService.getTimes> | null>(
    null
  );
  const [tomorrowFajr, setTomorrowFajr] = useState<Date | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [hijriOffset, setHijriOffset] = useState(0);
  const [, setTick] = useState(0);
  const dateKeyRef = useRef<string>(getLocalDateKey(new Date()));

  // Modal / Sheet states
  const [showLocationSheet, setShowLocationSheet] = useState(false);
  const [showCitySearch, setShowCitySearch] = useState(false);
  const [cityQuery, setCityQuery] = useState('');
  const [showSettingsDialog, setShowSettingsDialog] = useState(false);
  const [showCalcDialog, setShowCalcDialog] = useState(false);
  const [draftCalcSettings, setDraftCalcSettings] = useState<PrayerSettings>(() =>
    storageService.getPrayerSettings()
  );
  const [showHijriDialog, setShowHijriDialog] = useState(false);
  const [showSoundDialog, setShowSoundDialog] = useState(false);
  const [showAddAlertDialog, setShowAddAlertDialog] = useState(false);
  const [editingAlert, setEditingAlert] = useState<AlertItem | null>(null);
  const [alertToDelete, setAlertToDelete] = useState<AlertItem | null>(null);
  const [showAlarmHealthDialog, setShowAlarmHealthDialog] = useState(false);
  const [alarmHealth, setAlarmHealth] = useState<AndroidAlarmHealth | null>(() =>
    getAndroidAlarmHealth()
  );
  const [locationStatus, setLocationStatus] = useState<AndroidLocationStatus | null>(() =>
    getAndroidLocationStatus()
  );
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [locationFeedback, setLocationFeedback] = useState<LocationFeedback | null>(null);
  const waitingNativeLocationRef = useRef(false);
  const nativeLocationGuardRef = useRef<number | null>(null);

  // Sound selection state
  const [selectedSound, setSelectedSound] = useState(() =>
    storageService.getSelectedAdhanSound()
  );
  const [playingSound, setPlayingSound] = useState<string | null>(null);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);

  // Add/Edit alert form state
  const [alertContentIdx, setAlertContentIdx] = useState(0);
  const [alertCustomTitle, setAlertCustomTitle] = useState('');
  const [alertSilent, setAlertSilent] = useState(false);
  const [alertTimeValue, setAlertTimeValue] = useState(getCurrentTimeInputValue);
  const [alertRepeat, setAlertRepeat] = useState(true);
  const [alertDays, setAlertDays] = useState<number[]>([...ALL_DAYS]);
  const [alertOffsetMinutes, setAlertOffsetMinutes] = useState(0);

  const stopPreviewAudio = useCallback(() => {
    if (previewAudioRef.current) {
      previewAudioRef.current.pause();
      previewAudioRef.current.currentTime = 0;
      previewAudioRef.current = null;
    }
    setPlayingSound(null);
  }, []);

  useEffect(() => {
    return () => stopPreviewAudio();
  }, [stopPreviewAudio]);

  const persistAlerts = useCallback((next: AlertItem[]) => {
    setAlerts(next);
    storageService.saveAlerts(next);
  }, []);

  const syncScheduleAndAlerts = useCallback(
    (
      loc: SavedLocation,
      settings: PrayerSettings,
      now = new Date(),
      sourceAlerts?: AlertItem[]
    ) => {
      dateKeyRef.current = getLocalDateKey(now);
      const times = prayerService.getTimes(loc.lat, loc.long, loc.isoCode, now, settings);
      const nextFajr = prayerService.getTomorrowFajr(
        loc.lat,
        loc.long,
        loc.isoCode,
        now,
        settings
      );
      setCurrentLocation(loc);
      setCity(loc.city);
      setPrayerTimes(times);
      setTomorrowFajr(nextFajr);

      const base = sourceAlerts ?? storageService.loadAlerts();
      const { alerts: reconciled, changed } = reconcileAlerts(
        base,
        (prayerKey, offsetMinutes, refNow) =>
          prayerService.getNextOccurrenceForPrayer(
            loc.lat,
            loc.long,
            loc.isoCode,
            prayerKey,
            offsetMinutes,
            refNow,
            settings
          ),
        now
      );
      if (changed) {
        storageService.saveAlerts(reconciled);
      }
      setAlerts(reconciled);
    },
    []
  );

  // Initial load
  useEffect(() => {
    const savedOffset = storageService.getHijriOffset();
    const savedSettings = storageService.getPrayerSettings();
    const savedLoc = storageService.getLocation() ?? DEFAULT_MAKKAH_LOCATION;
    setHijriOffset(savedOffset);
    setPrayerSettings(savedSettings);
    syncScheduleAndAlerts(savedLoc, savedSettings, new Date(), storageService.loadAlerts());
    setIsLoading(false);
  }, [syncScheduleAndAlerts]);

  // Refresh countdown, active prayer highlight, and rollover automatically at midnight
  useEffect(() => {
    const id = window.setInterval(() => {
      const now = new Date();
      if (getLocalDateKey(now) !== dateKeyRef.current) {
        syncScheduleAndAlerts(currentLocation, prayerSettings, now);
      }
      setTick((t) => t + 1);
    }, 15000);
    return () => window.clearInterval(id);
  }, [currentLocation, prayerSettings, syncScheduleAndAlerts]);

  // Keep alerts list in sync if App.tsx rolls over an alert while this screen is open
  useEffect(() => {
    const onAlertsChanged = () => {
      setAlerts(storageService.loadAlerts());
    };
    window.addEventListener('awrad:alerts-changed', onAlertsChanged);
    return () => window.removeEventListener('awrad:alerts-changed', onAlertsChanged);
  }, []);

  // Keep Android native alarm permission health in sync when returning from system Settings
  const refreshAlarmHealth = useCallback(() => {
    setAlarmHealth(getAndroidAlarmHealth());
  }, []);

  const refreshLocationStatus = useCallback(() => {
    const status = getAndroidLocationStatus();
    setLocationStatus(status);
    if (!status) return;
    setLocationFeedback((prev) => {
      if (!prev) return null;
      if (prev.code === 'GPS_DISABLED' && status.gpsEnabled) return null;
      if (
        (prev.code === 'PERMISSION_DENIED' || prev.code === 'PERMISSION_DENIED_PERMANENT') &&
        status.permissionGranted
      ) {
        return null;
      }
      return prev;
    });
  }, []);

  useEffect(() => {
    if (!isAndroidNative()) return;
    refreshAlarmHealth();
    refreshLocationStatus();
    window.addEventListener('awrad:permissions-changed', refreshAlarmHealth);
    window.addEventListener('awrad:alarm-sync-result', refreshAlarmHealth);
    window.addEventListener('awrad:location-status-changed', refreshLocationStatus);
    return () => {
      window.removeEventListener('awrad:permissions-changed', refreshAlarmHealth);
      window.removeEventListener('awrad:alarm-sync-result', refreshAlarmHealth);
      window.removeEventListener('awrad:location-status-changed', refreshLocationStatus);
    };
  }, [refreshAlarmHealth, refreshLocationStatus]);

  const clearNativeLocationGuard = useCallback(() => {
    if (nativeLocationGuardRef.current !== null) {
      window.clearTimeout(nativeLocationGuardRef.current);
      nativeLocationGuardRef.current = null;
    }
  }, []);

  const applyDetectedCoordinates = useCallback(
    async (lat: number, long: number) => {
      let displayName = 'موقعي الحالي';
      let country = '';
      let isoCode = '';

      try {
        if (!navigator.onLine) {
          throw new Error('NO_INTERNET');
        }
        const controller = new AbortController();
        const timeoutId = window.setTimeout(() => controller.abort(), 8000);
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${long}&accept-language=ar`,
          { signal: controller.signal }
        );
        window.clearTimeout(timeoutId);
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
            displayName = [cityPart, country].filter(Boolean).join('، ') || 'موقع غير معروف';
          }
        } else {
          throw new Error('GEOCODE_FAILED');
        }
      } catch {
        const nearest = findNearestCity(lat, long, prayerService.getAllCities(), 500);
        if (nearest) {
          displayName = `${nearest.city}، ${nearest.country}`;
          country = nearest.countryEn;
          isoCode = nearest.isoCode;
        }
      }

      const nextLoc: SavedLocation = { lat, long, city: displayName, country, isoCode };
      storageService.saveLocation(nextLoc);
      syncScheduleAndAlerts(nextLoc, prayerSettings, new Date());
      setIsDetectingLocation(false);
      setIsLoading(false);
      setLocationFeedback(null);
      setShowLocationSheet(false);
      showToast(`تم تحديد موقعك: ${displayName}`);
    },
    [prayerSettings, showToast, syncScheduleAndAlerts]
  );

  // Listen for native Android one-shot location results
  useEffect(() => {
    const onNativeLocationResult = (evt: Event) => {
      if (!waitingNativeLocationRef.current) return;
      waitingNativeLocationRef.current = false;
      clearNativeLocationGuard();

      const parsed = parseLocationResultDetail((evt as CustomEvent).detail);
      if (parsed?.ok && typeof parsed.lat === 'number' && typeof parsed.long === 'number') {
        void applyDetectedCoordinates(parsed.lat, parsed.long);
      } else {
        setIsDetectingLocation(false);
        setIsLoading(false);
        const feedback = buildLocationErrorFeedback(parsed?.errorCode ?? 'UNAVAILABLE', {
          isAndroid: true,
        });
        setLocationFeedback(feedback);
        setShowLocationSheet(true);
      }
    };

    window.addEventListener('awrad:location-result', onNativeLocationResult);
    return () => {
      clearNativeLocationGuard();
      window.removeEventListener('awrad:location-result', onNativeLocationResult);
    };
  }, [applyDetectedCoordinates, clearNativeLocationGuard]);

  const checkMasterSwitch = (): boolean => {
    if (!notificationsEnabled) {
      showToast('تم إيقاف التنبيهات من داخل إعدادات التطبيق. يرجى تفعيلها أولاً.', true);
      return false;
    }
    return true;
  };

  const handleUseCurrentLocation = async () => {
    setLocationFeedback(null);
    setIsDetectingLocation(true);

    // 1. Prefer native Android location flow (handles permission dialog, GPS check, and last-known fallback)
    if (hasAndroidNativeLocation()) {
      waitingNativeLocationRef.current = true;
      clearNativeLocationGuard();
      // Safety guard in case the host WebView never responds; long enough not to race the permission dialog
      nativeLocationGuardRef.current = window.setTimeout(() => {
        if (!waitingNativeLocationRef.current) return;
        waitingNativeLocationRef.current = false;
        setIsDetectingLocation(false);
        setIsLoading(false);
        const feedback = buildLocationErrorFeedback('TIMEOUT', { isAndroid: true });
        setLocationFeedback(feedback);
        setShowLocationSheet(true);
      }, 60000);

      const started = requestAndroidCurrentLocation();
      if (started) return;
      waitingNativeLocationRef.current = false;
      clearNativeLocationGuard();
    }

    // 2. Standard web browser geolocation with coarse-first -> high-accuracy retry
    if (!navigator.geolocation) {
      setIsDetectingLocation(false);
      const feedback = buildLocationErrorFeedback('UNSUPPORTED', { isAndroid: isAndroidNative() });
      setLocationFeedback(feedback);
      setShowLocationSheet(true);
      return;
    }

    const requestBrowserPosition = (highAccuracy: boolean) =>
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          void applyDetectedCoordinates(pos.coords.latitude, pos.coords.longitude);
        },
        (err) => {
          if (!highAccuracy && err.code !== err.PERMISSION_DENIED) {
            // Retry once with high accuracy if network/coarse fix timed out or was unavailable
            requestBrowserPosition(true);
            return;
          }
          setIsDetectingLocation(false);
          setIsLoading(false);
          const feedback = buildLocationErrorFeedback(mapBrowserGeolocationError(err.code), {
            isAndroid: isAndroidNative(),
          });
          setLocationFeedback(feedback);
          setShowLocationSheet(true);
        },
        highAccuracy
          ? { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
          : { enableHighAccuracy: false, timeout: 12000, maximumAge: 60000 }
      );

    requestBrowserPosition(false);
  };

  const handleLocationFeedbackAction = (feedback: LocationFeedback) => {
    switch (feedback.action) {
      case 'open_gps_settings':
        openAndroidLocationSettings();
        break;
      case 'open_app_settings':
        openAndroidAppSettings();
        break;
      case 'manual_search':
        setLocationFeedback(null);
        setShowLocationSheet(false);
        setShowCitySearch(true);
        break;
      case 'retry':
      default:
        void handleUseCurrentLocation();
        break;
    }
  };

  const handleSelectCity = (selected: WorldCity) => {
    setShowCitySearch(false);
    setCityQuery('');
    const displayName = `${selected.city}، ${selected.country}`;
    const nextLoc: SavedLocation = {
      lat: selected.lat,
      long: selected.long,
      city: displayName,
      country: selected.countryEn,
      isoCode: selected.isoCode,
    };
    storageService.saveLocation(nextLoc);
    syncScheduleAndAlerts(nextLoc, prayerSettings, new Date());
    showToast(`تم اختيار: ${selected.city}`);
  };

  const handleUpdateHijriOffset = (delta: number) => {
    setHijriOffset((prev) => {
      const next = clampHijriOffset(prev + delta);
      storageService.saveHijriOffset(next);
      return next;
    });
  };

  const openCalcModal = () => {
    setDraftCalcSettings({
      ...prayerSettings,
      offsets: { ...prayerSettings.offsets },
    });
    setShowCalcDialog(true);
  };

  const handleSaveCalcSettings = () => {
    const saved = storageService.savePrayerSettings(draftCalcSettings);
    setPrayerSettings(saved);
    syncScheduleAndAlerts(currentLocation, saved, new Date());
    setShowCalcDialog(false);
    showToast('تم تحديث إعدادات الحساب والمواقيت');
  };

  const ensureNotificationPermission = async (): Promise<boolean> => {
    if (isAndroidNative()) {
      const health = getAndroidAlarmHealth();
      setAlarmHealth(health);
      if (health && !health.notificationsGranted) {
        requestAndroidNotificationPermission();
        showToast('يرجى السماح بإذن الإشعارات ليصل الأذان والتذكيرات في وقتها.', true);
        setShowAlarmHealthDialog(true);
        return false;
      }
      if (
        health &&
        (!health.exactAlarmsGranted ||
          !health.fullScreenIntentGranted ||
          !health.batteryOptimizationIgnored)
      ) {
        showToast('لضمان عمل الأذان في وقته بدقة، يرجى إكمال أذونات التنبيهات.', true);
        setShowAlarmHealthDialog(true);
      }
      return true;
    }
    const status = await requestBrowserNotificationPermission();
    if (status === 'denied') {
      showToast('إذن إشعارات المتصفح مرفوض — سيعمل التنبيه داخل التطبيق أثناء فتحه.', true);
      return true;
    }
    if (status === 'unsupported') {
      showToast('إشعارات الخلفية غير مدعومة هنا — سيعمل التنبيه أثناء فتح التطبيق');
    }
    return true;
  };

  const handleTogglePrayerAlert = async (prayerKey: PrayerKey) => {
    if (!checkMasterSwitch()) return;

    const prayerLabel = isSunriseKey(prayerKey) ? 'الشروق' : PRAYER_LABELS_AR[prayerKey];
    const existing = alerts.find((a) => a.relativePrayer === prayerKey);
    if (existing && existing.isActive) {
      const next = alerts.map((a) => (a.id === existing.id ? { ...a, isActive: false } : a));
      persistAlerts(next);
      showToast(
        isSunriseKey(prayerKey)
          ? 'تم إيقاف تنبيه وقت الشروق'
          : `تم إيقاف منبه ${prayerLabel}`
      );
      return;
    }

    const ok = await ensureNotificationPermission();
    if (!ok) return;

    const now = new Date();
    if (existing) {
      const offset = clampPreAdhanOffset(existing.offsetMinutes ?? 0);
      const nextPrayerDate = prayerService.getNextOccurrenceForPrayer(
        currentLocation.lat,
        currentLocation.long,
        currentLocation.isoCode,
        prayerKey,
        offset,
        now,
        prayerSettings
      );
      const updated = buildPrayerAlertItem({
        id: existing.id,
        prayerKey,
        nextPrayerDate,
        offsetMinutes: offset,
        days: existing.days.length > 0 ? existing.days : [...ALL_DAYS],
        isActive: true,
      });
      persistAlerts(alerts.map((a) => (a.id === existing.id ? updated : a)));
      showToast(
        isSunriseKey(prayerKey)
          ? 'تم تفعيل تنبيه وقت الشروق'
          : `تم تفعيل منبه ${prayerLabel}`
      );
      return;
    }

    const nextPrayerDate = prayerService.getNextOccurrenceForPrayer(
      currentLocation.lat,
      currentLocation.long,
      currentLocation.isoCode,
      prayerKey,
      0,
      now,
      prayerSettings
    );

    const newAlert = buildPrayerAlertItem({
      id: generateAlertId(alerts.map((a) => a.id)),
      prayerKey,
      nextPrayerDate,
      offsetMinutes: 0,
      days: [...ALL_DAYS],
      isActive: true,
    });

    persistAlerts([...alerts, newAlert]);
    showToast(
      isSunriseKey(prayerKey)
        ? 'تم تفعيل تنبيه وقت الشروق'
        : `تم تفعيل منبه ${prayerLabel}`
    );
  };

  const openAddAlertModal = (existing?: AlertItem) => {
    if (!checkMasterSwitch()) return;
    if (existing) {
      setEditingAlert(existing);
      const payloadIdx = ALERT_CONTENTS.indexOf(
        existing.payload as (typeof ALERT_CONTENTS)[number]
      );
      const titleIdx = ALERT_CONTENTS.indexOf(
        existing.title as (typeof ALERT_CONTENTS)[number]
      );
      const resolvedIdx = payloadIdx >= 0 ? payloadIdx : titleIdx >= 0 ? titleIdx : 0;
      setAlertContentIdx(resolvedIdx);
      const matchedLabel = ALERT_CONTENTS[resolvedIdx];
      setAlertCustomTitle(
        existing.id !== WIRD_REMINDER_ALERT_ID &&
          !existing.isPrayerBased &&
          existing.title &&
          existing.title !== matchedLabel
          ? existing.title
          : ''
      );
      setAlertSilent(Boolean(existing.silent));
      setAlertTimeValue(
        `${String(existing.hour).padStart(2, '0')}:${String(existing.minute).padStart(2, '0')}`
      );
      const normalized = normalizeAlertDays(existing.days);
      setAlertRepeat(existing.isPrayerBased ? true : normalized.length > 0);
      setAlertDays(normalized.length > 0 ? normalized : [...ALL_DAYS]);
      setAlertOffsetMinutes(clampPreAdhanOffset(existing.offsetMinutes ?? 0));
    } else {
      setEditingAlert(null);
      setAlertContentIdx(0);
      setAlertCustomTitle('');
      setAlertSilent(false);
      setAlertTimeValue(getCurrentTimeInputValue());
      setAlertRepeat(true);
      setAlertDays([...ALL_DAYS]);
      setAlertOffsetMinutes(0);
    }
    setShowAddAlertDialog(true);
  };

  const handleEditPrayerAlert = (prayerKey: PrayerKey) => {
    const existing = alerts.find((a) => a.relativePrayer === prayerKey);
    if (existing) {
      openAddAlertModal(existing);
    }
  };

  const handleToggleAlertDay = (day: number) => {
    setAlertDays((prev) => {
      if (prev.includes(day)) {
        return prev.filter((d) => d !== day);
      }
      return [...prev, day].sort((a, b) => a - b);
    });
  };

  const handleSaveAlert = async () => {
    const ok = await ensureNotificationPermission();
    if (!ok) return;

    const now = new Date();

    // Editing a prayer-based alert (supports pre-adhan offset + custom weekday repeat)
    if (editingAlert && editingAlert.isPrayerBased && isValidPrayerKey(editingAlert.relativePrayer)) {
      const prayerKey = editingAlert.relativePrayer;
      const offset = clampPreAdhanOffset(alertOffsetMinutes);
      const chosenDays = alertDays.length > 0 ? normalizeAlertDays(alertDays) : [...ALL_DAYS];
      const nextPrayerDate = prayerService.getNextOccurrenceForPrayer(
        currentLocation.lat,
        currentLocation.long,
        currentLocation.isoCode,
        prayerKey,
        offset,
        now,
        prayerSettings
      );
      const updated = buildPrayerAlertItem({
        id: editingAlert.id,
        prayerKey,
        nextPrayerDate,
        offsetMinutes: offset,
        days: chosenDays,
        isActive: true,
      });
      persistAlerts(alerts.map((a) => (a.id === editingAlert.id ? updated : a)));
      setShowAddAlertDialog(false);
      setEditingAlert(null);
      showToast('تم حفظ التنبيه');
      return;
    }

    const [hourStr, minuteStr] = alertTimeValue.split(':');
    const hour = Math.min(23, Math.max(0, parseInt(hourStr || '0', 10) || 0));
    const minute = Math.min(59, Math.max(0, parseInt(minuteStr || '0', 10) || 0));
    const formattedTime = formatTime12Ar(hour, minute);

    const isWirdReminder = editingAlert?.id === WIRD_REMINDER_ALERT_ID;
    const selectedContent = ALERT_CONTENTS[alertContentIdx] ?? 'القرآن';
    const trimmedCustom = alertCustomTitle.trim();
    const title = isWirdReminder
      ? editingAlert!.title
      : trimmedCustom || selectedContent;
    const payload = isWirdReminder ? 'ورد القرآن' : selectedContent;
    const id = editingAlert ? editingAlert.id : generateAlertId(alerts.map((a) => a.id));

    const chosenDays = alertRepeat
      ? alertDays.length > 0
        ? normalizeAlertDays(alertDays)
        : [...ALL_DAYS]
      : [];

    let newAlert: AlertItem;
    if (chosenDays.length > 0) {
      const daySummary = formatAlertDaysSummary(chosenDays);
      newAlert = {
        id,
        title,
        timeDisplay: chosenDays.length === 7 ? formattedTime : `${formattedTime} • ${daySummary}`,
        hour,
        minute,
        days: chosenDays,
        isActive: true,
        isPrayerBased: false,
        isAlarm: false,
        triggerDateTime: null,
        relativePrayer: null,
        offsetMinutes: 0,
        payload,
        silent: alertSilent,
      };
    } else {
      const triggerDt = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour, minute);
      if (triggerDt.getTime() <= now.getTime()) {
        triggerDt.setDate(triggerDt.getDate() + 1);
      }
      newAlert = {
        id,
        title,
        timeDisplay: `${formattedTime} (مرة واحدة)`,
        hour,
        minute,
        days: [],
        isActive: true,
        isPrayerBased: false,
        isAlarm: false,
        triggerDateTime: triggerDt.toISOString(),
        relativePrayer: null,
        offsetMinutes: 0,
        payload,
        silent: alertSilent,
      };
    }

    if (isWirdReminder) {
      wirdService.setReminderFromAlerts(true, hour, minute, chosenDays, alertSilent);
    }

    const next = editingAlert
      ? alerts.map((a) => (a.id === editingAlert.id ? newAlert : a))
      : [...alerts, newAlert];

    persistAlerts(next);
    setShowAddAlertDialog(false);
    setEditingAlert(null);
    showToast('تم حفظ التنبيه');
  };

  const handleTestReminder = async () => {
    const ok = await ensureNotificationPermission();
    if (!ok) return;

    if (scheduleAndroidTestReminder(5)) {
      showToast('سيصلك تنبيه تجريبي بعد ٥ ثوانٍ (مع زر التأجيل)');
      return;
    }

    showToast('تم إرسال تنبيه تجريبي');
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      try {
        const n = new Notification('تنبيه تجريبي — أوراد', {
          body: 'التنبيهات المخصصة تعمل بنجاح. اضغط لفتح أذكار الصباح.',
          icon: '/icon.png',
        });
        n.onclick = () => {
          window.focus();
          onNavigate?.({ name: 'azkar', initialCategory: 'sabah' });
        };
      } catch {
        // ignore browser notification failure
      }
    }
  };

  const handleDeleteAlert = (id: string) => {
    if (id === WIRD_REMINDER_ALERT_ID) {
      wirdService.setReminderFromAlerts(false);
    }
    persistAlerts(alerts.filter((a) => a.id !== id));
    showToast('تم حذف التنبيه');
  };

  const handleToggleAlert = async (alert: AlertItem, isActive: boolean) => {
    if (isActive && !checkMasterSwitch()) return;
    if (isActive) {
      const ok = await ensureNotificationPermission();
      if (!ok) return;
    }
    if (alert.id === WIRD_REMINDER_ALERT_ID) {
      wirdService.setReminderFromAlerts(isActive, alert.hour, alert.minute, alert.days, alert.silent);
    }
    const next = alerts.map((a) => {
      if (a.id !== alert.id) return a;
      if (isActive && a.isPrayerBased && isValidPrayerKey(a.relativePrayer)) {
        const nextPrayerDate = prayerService.getNextOccurrenceForPrayer(
          currentLocation.lat,
          currentLocation.long,
          currentLocation.isoCode,
          a.relativePrayer,
          a.offsetMinutes ?? 0,
          new Date(),
          prayerSettings
        );
        return buildPrayerAlertItem({
          id: a.id,
          prayerKey: a.relativePrayer,
          nextPrayerDate,
          offsetMinutes: a.offsetMinutes ?? 0,
          days: a.days,
          isActive: true,
        });
      }
      if (isActive && !a.isPrayerBased && normalizeAlertDays(a.days).length === 0) {
        const now = new Date();
        const triggerDt = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate(),
          a.hour,
          a.minute
        );
        if (triggerDt.getTime() <= now.getTime()) {
          triggerDt.setDate(triggerDt.getDate() + 1);
        }
        return { ...a, isActive: true, days: [], triggerDateTime: triggerDt.toISOString() };
      }
      return { ...a, isActive };
    });
    persistAlerts(next);
  };

  const handlePreviewSound = (soundId: string) => {
    if (playingSound === soundId) {
      stopPreviewAudio();
      return;
    }
    stopPreviewAudio();
    const audio = new Audio(`/alert_sounds/${soundId}.mp3`);
    audio.onended = () => {
      setPlayingSound(null);
      previewAudioRef.current = null;
    };
    previewAudioRef.current = audio;
    setPlayingSound(soundId);
    audio.play().catch(() => {
      setPlayingSound(null);
      showToast('تعذر تشغيل ملف الصوت', true);
    });
  };

  const handleSaveSound = () => {
    storageService.saveSelectedAdhanSound(selectedSound);
    stopPreviewAudio();
    setShowSoundDialog(false);
    showToast('تم حفظ صوت الأذان');
  };

  const filteredCities = useMemo(() => prayerService.searchCities(cityQuery), [cityQuery]);

  const methodSummary = useMemo(() => {
    const methodLabel =
      CALCULATION_METHOD_OPTIONS.find((m) => m.id === prayerSettings.method)?.label ??
      'تلقائي حسب الدولة';
    const madhabLabel =
      prayerSettings.madhab === 'Hanafi'
        ? 'الحنفي'
        : prayerSettings.madhab === 'Shafi'
          ? 'الجمهور'
          : 'مذهب تلقائي';
    return `${methodLabel} · ${madhabLabel}`;
  }, [prayerSettings]);

  const now = new Date();
  const cityLabel = city ?? 'تحديد الموقع';

  const heroData = (() => {
    if (!prayerTimes) return null;
    const map = prayerService.getPrayerTimesMap(prayerTimes);
    const fallbackTomorrowFajr =
      tomorrowFajr ?? new Date(prayerTimes.fajr.getTime() + 86_400_000);
    const nextInfo = computeNextPrayerCountdown(map, fallbackTomorrowFajr, now);

    let prevTime: Date;
    if (nextInfo.isTomorrow) {
      prevTime = map.Isha;
    } else {
      const idx = PRAYER_KEYS.indexOf(nextInfo.prayerKey);
      prevTime =
        idx <= 0 ? new Date(map.Isha.getTime() - 86_400_000) : map[PRAYER_KEYS[idx - 1]];
    }
    const totalMs = nextInfo.time.getTime() - prevTime.getTime();
    const elapsedMs = now.getTime() - prevTime.getTime();
    const progressPercent =
      totalMs > 0 ? Math.max(0, Math.min(100, (elapsedMs / totalMs) * 100)) : 0;

    return {
      nextInfo,
      progressPercent,
      nextPrayerName: PRAYER_LABELS_AR[nextInfo.prayerKey],
      nextPrayerTime: toArabicDigits(prayerService.formatPrayerTime(nextInfo.time)),
      nextPrayerCountdown: nextInfo.label,
    };
  })();

  const scheduleRows: PrayerRowData[] = prayerTimes
    ? (() => {
        const map = prayerService.getPrayerTimesMap(prayerTimes);
        const nextKey = heroData && !heroData.nextInfo.isTomorrow ? heroData.nextInfo.prayerKey : null;
        return PRAYER_KEYS.map((key) => {
          const dt = map[key];
          const alert = alerts.find((a) => a.relativePrayer === key) ?? null;
          return {
            key,
            name: PRAYER_LABELS_AR[key],
            timeFormatted: toArabicDigits(prayerService.formatPrayerTime(dt)),
            isNext: nextKey === key,
            isPassed: dt.getTime() <= now.getTime(),
            icon: getPrayerIcon(key),
            alert,
          };
        });
      })()
    : [];

  const isEditingPrayerAlert =
    editingAlert !== null && editingAlert.isPrayerBased && isValidPrayerKey(editingAlert.relativePrayer);
  const isEditingWirdReminder = editingAlert?.id === WIRD_REMINDER_ALERT_ID;

  return (
    <div className="min-h-screen bg-[var(--canvas)] text-[var(--ink)] flex flex-col pb-24 lg:pb-14">
      <div className="lg:hidden">
        <AppBar
          title="المواقيت"
          onBack={onBack}
          actions={
            <button
              type="button"
              onClick={() => setShowSettingsDialog(true)}
              aria-label="إعدادات المواقيت"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer"
            >
              <Settings className="w-5 h-5" />
            </button>
          }
        />
      </div>

      {isLoading ? (
        <div className="flex-1 flex items-center justify-center py-24">
          <div className="w-9 h-9 border-2 border-[var(--line)] border-t-[var(--primary)] rounded-full animate-spin" />
        </div>
      ) : (
        <div className="flex-1 flex flex-col max-w-6xl w-full mx-auto px-4 sm:px-6 pt-4 sm:pt-6 space-y-5">
          {/* Desktop header */}
          <div className="hidden lg:flex items-end justify-between gap-4">
            <div>
              <h1 className="font-amiri font-bold text-4xl text-[var(--ink)]">المواقيت</h1>
              <p className="text-sm text-[var(--ink-muted)] mt-1">
                جدول صلوات اليوم، منبه الأذان، والتذكيرات اليومية في مكان واحد.
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              {onNavigate && (
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'qibla' })}
                  className="h-10 px-4 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-sm font-bold text-[var(--ink)] inline-flex items-center gap-1.5 hover:bg-[var(--surface-muted)] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Compass className="w-4 h-4 text-[var(--brass)]" />
                  <span>اتجاه القبلة</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowSettingsDialog(true)}
                className="h-10 px-4 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-sm font-bold text-[var(--ink)] inline-flex items-center gap-1.5 hover:bg-[var(--surface-muted)] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Settings className="w-4 h-4 text-[var(--ink-muted)]" />
                <span>الإعدادات</span>
              </button>
              <button
                type="button"
                onClick={() => openAddAlertModal()}
                className="h-10 px-4 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] text-sm font-bold inline-flex items-center gap-1.5 hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>تنبيه جديد</span>
              </button>
            </div>
          </div>

          {/* Android-only subtle permission banner when an alarm permission is missing */}
          {alarmHealth && !alarmHealth.allHealthy && (
            <div className="rounded-2xl border border-[var(--brass)]/35 bg-[var(--brass-soft)] px-4 py-3.5 flex items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 min-w-0">
                <AlertTriangle className="w-5 h-5 text-[var(--brass)] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[var(--ink)]">
                    تحتاج {toArabicDigits(alarmHealth.issueCount)}{' '}
                    {alarmHealth.issueCount === 1 ? 'صلاحية' : 'صلاحيات'} إلى تفعيل
                  </div>
                  <div className="text-xs text-[var(--ink-muted)] mt-0.5">
                    لضمان عمل الأذان في وقته دون تأخير حتى أثناء إغلاق الشاشة.
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAlarmHealthDialog(true)}
                className="h-9 px-3.5 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] text-xs font-bold shrink-0 hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
              >
                فحص الآن
              </button>
            </div>
          )}

          {/* Hero countdown card */}
          {heroData ? (
            <PrayerHeroCard
              hijriDate={prayerService.getHijriDate(hijriOffset, now)}
              gregorianDate={prayerService.getGregorianDate(now)}
              cityLabel={cityLabel}
              nextPrayerName={heroData.nextPrayerName}
              nextPrayerTime={heroData.nextPrayerTime}
              nextPrayerCountdown={heroData.nextPrayerCountdown}
              isTomorrow={heroData.nextInfo.isTomorrow}
              progressPercent={heroData.progressPercent}
              methodSummary={methodSummary}
              onChangeLocation={() => setShowLocationSheet(true)}
              onOpenCalcSettings={openCalcModal}
            />
          ) : (
            <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-8 text-center">
              <div className="w-14 h-14 rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center mx-auto mb-4">
                <MapPin className="w-7 h-7" />
              </div>
              <p className="font-bold text-base text-[var(--ink)] mb-1">
                الرجاء تحديد الموقع لعرض مواقيت الصلاة
              </p>
              <p className="text-sm text-[var(--ink-muted)] mb-5">
                يمكنك اختيار موقعك تلقائياً أو البحث عن مدينتك يدوياً.
              </p>
              <button
                type="button"
                onClick={() => setShowLocationSheet(true)}
                className="inline-flex items-center gap-2 px-5 h-11 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] font-bold text-sm hover:opacity-90 transition-opacity cursor-pointer"
              >
                <MapPin className="w-4 h-4" />
                <span>تحديد الموقع</span>
              </button>
            </section>
          )}

          {/* Mobile quick actions */}
          <div className="flex lg:hidden items-center gap-2.5">
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate({ name: 'qibla' })}
                className="flex-1 h-11 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-sm font-bold text-[var(--ink)] inline-flex items-center justify-center gap-1.5 hover:bg-[var(--surface-muted)] transition-colors cursor-pointer"
              >
                <Compass className="w-4 h-4 text-[var(--brass)]" />
                <span>اتجاه القبلة</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => openAddAlertModal()}
              className="flex-1 h-11 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] text-sm font-bold inline-flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>تنبيه جديد</span>
            </button>
          </div>

          {/* Main 2-column responsive layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7">
              <PrayerScheduleCard
                rows={scheduleRows}
                onTogglePrayerAlert={handleTogglePrayerAlert}
                onEditPrayerAlert={handleEditPrayerAlert}
              />
            </div>
            <div className="lg:col-span-5">
              <AlertsListCard
                alerts={alerts}
                onAddAlert={() => openAddAlertModal()}
                onEditAlert={(alert) => openAddAlertModal(alert)}
                onToggleAlert={handleToggleAlert}
                onRequestDeleteAlert={setAlertToDelete}
                onTestReminder={handleTestReminder}
              />
            </div>
          </div>
        </div>
      )}

      {/* Modals & Sheets */}
      <SettingsHubModal
        open={showSettingsDialog}
        onClose={() => setShowSettingsDialog(false)}
        cityLabel={cityLabel}
        methodSummary={methodSummary}
        hijriOffset={hijriOffset}
        selectedSoundId={selectedSound}
        alarmHealthSubtitle={
          alarmHealth
            ? alarmHealth.allHealthy
              ? 'جميع الصلاحيات مفعّلة'
              : `تحتاج ${toArabicDigits(alarmHealth.issueCount)} ${
                  alarmHealth.issueCount === 1 ? 'صلاحية' : 'صلاحيات'
                } إلى تفعيل`
            : null
        }
        onOpenLocation={() => {
          setShowSettingsDialog(false);
          setShowLocationSheet(true);
        }}
        onOpenCalc={() => {
          setShowSettingsDialog(false);
          openCalcModal();
        }}
        onOpenHijri={() => {
          setShowSettingsDialog(false);
          setShowHijriDialog(true);
        }}
        onOpenSound={() => {
          setShowSettingsDialog(false);
          setSelectedSound(storageService.getSelectedAdhanSound());
          setShowSoundDialog(true);
        }}
        onOpenAlarmHealth={
          alarmHealth
            ? () => {
                setShowSettingsDialog(false);
                refreshAlarmHealth();
                setShowAlarmHealthDialog(true);
              }
            : undefined
        }
      />

      <AndroidAlarmHealthModal
        open={showAlarmHealthDialog}
        onClose={() => setShowAlarmHealthDialog(false)}
        health={alarmHealth}
        onRefresh={refreshAlarmHealth}
        onToast={showToast}
      />

      <LocationSheet
        open={showLocationSheet}
        onClose={() => {
          if (city && !isDetectingLocation) {
            setShowLocationSheet(false);
            setLocationFeedback(null);
          }
        }}
        disableBackdropClose={!city}
        isDetecting={isDetectingLocation}
        feedback={locationFeedback ?? buildStatusWarningFeedback(locationStatus)}
        onFeedbackAction={handleLocationFeedbackAction}
        onUseCurrentLocation={handleUseCurrentLocation}
        onOpenCitySearch={() => {
          setLocationFeedback(null);
          setShowLocationSheet(false);
          setShowCitySearch(true);
        }}
      />

      <CitySearchSheet
        open={showCitySearch}
        onClose={() => {
          setShowCitySearch(false);
          setCityQuery('');
        }}
        query={cityQuery}
        onQueryChange={setCityQuery}
        cities={filteredCities}
        currentCityLabel={cityLabel}
        onSelectCity={handleSelectCity}
      />

      <CalculationSettingsModal
        open={showCalcDialog}
        onClose={() => setShowCalcDialog(false)}
        draft={draftCalcSettings}
        onChange={setDraftCalcSettings}
        onSave={handleSaveCalcSettings}
      />

      <HijriAdjustmentModal
        open={showHijriDialog}
        onClose={() => setShowHijriDialog(false)}
        offset={hijriOffset}
        onDelta={handleUpdateHijriOffset}
      />

      <SoundSelectionModal
        open={showSoundDialog}
        onClose={() => {
          stopPreviewAudio();
          setShowSoundDialog(false);
        }}
        selectedSound={selectedSound}
        playingSound={playingSound}
        onSelectSound={setSelectedSound}
        onPreviewSound={handlePreviewSound}
        onSave={handleSaveSound}
      />

      <AlertEditorModal
        open={showAddAlertDialog}
        onClose={() => {
          setShowAddAlertDialog(false);
          setEditingAlert(null);
        }}
        editingAlert={editingAlert}
        isEditingPrayerAlert={isEditingPrayerAlert}
        isEditingWirdReminder={isEditingWirdReminder}
        alertContentIdx={alertContentIdx}
        onContentIdxChange={setAlertContentIdx}
        alertCustomTitle={alertCustomTitle}
        onCustomTitleChange={setAlertCustomTitle}
        alertSilent={alertSilent}
        onToggleSilent={() => setAlertSilent((s) => !s)}
        alertTimeValue={alertTimeValue}
        onTimeValueChange={setAlertTimeValue}
        alertRepeat={alertRepeat}
        onToggleRepeat={() => setAlertRepeat((r) => !r)}
        alertDays={alertDays}
        onToggleDay={handleToggleAlertDay}
        onSelectAllDays={() => setAlertDays([...ALL_DAYS])}
        alertOffsetMinutes={alertOffsetMinutes}
        onOffsetMinutesChange={setAlertOffsetMinutes}
        onSave={handleSaveAlert}
      />

      <DeleteAlertModal
        alert={alertToDelete}
        onCancel={() => setAlertToDelete(null)}
        onConfirm={() => {
          if (alertToDelete) {
            handleDeleteAlert(alertToDelete.id);
          }
          setAlertToDelete(null);
        }}
      />
    </div>
  );
};
