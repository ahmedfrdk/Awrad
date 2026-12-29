import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { AudioPlayerWidget } from './components/AudioPlayerWidget';
import { DesktopTopBar, MobileBottomNav } from './components/NavChrome';
import { AppOnboardingTour } from './components/onboarding/AppOnboardingTour';
import { SettingsProvider, useSettings } from './context/SettingsContext';
import { ToastProvider, useToast } from './context/ToastContext';
import { HomeScreen } from './screens/HomeScreen';
import { madinahPageService } from './services/madinahPageService';
import { prayerService } from './services/prayerService';
import { quranService } from './services/quranService';

const AzkarDetailScreen = lazy(() =>
  import('./screens/AzkarDetailScreen').then((m) => ({ default: m.AzkarDetailScreen }))
);
const AzkarScreen = lazy(() =>
  import('./screens/AzkarScreen').then((m) => ({ default: m.AzkarScreen }))
);
const DownloadedSurahsScreen = lazy(() =>
  import('./screens/DownloadedSurahsScreen').then((m) => ({ default: m.DownloadedSurahsScreen }))
);
const HadithChaptersScreen = lazy(() =>
  import('./screens/HadithChaptersScreen').then((m) => ({ default: m.HadithChaptersScreen }))
);
const HadithFavoritesScreen = lazy(() =>
  import('./screens/HadithFavoritesScreen').then((m) => ({ default: m.HadithFavoritesScreen }))
);
const HadithLibraryScreen = lazy(() =>
  import('./screens/HadithLibraryScreen').then((m) => ({ default: m.HadithLibraryScreen }))
);
const HadithListScreen = lazy(() =>
  import('./screens/HadithListScreen').then((m) => ({ default: m.HadithListScreen }))
);
const NotificationsScreen = lazy(() =>
  import('./screens/NotificationsScreen').then((m) => ({ default: m.NotificationsScreen }))
);
const PrayerAlarmScreen = lazy(() =>
  import('./screens/PrayerAlarmScreen').then((m) => ({ default: m.PrayerAlarmScreen }))
);
const QiblaScreen = lazy(() =>
  import('./screens/QiblaScreen').then((m) => ({ default: m.QiblaScreen }))
);
const QuranReadingScreen = lazy(() =>
  import('./screens/QuranReadingScreen').then((m) => ({ default: m.QuranReadingScreen }))
);
const QuranScreen = lazy(() =>
  import('./screens/QuranScreen').then((m) => ({ default: m.QuranScreen }))
);
const SettingsScreen = lazy(() =>
  import('./screens/SettingsScreen').then((m) => ({ default: m.SettingsScreen }))
);
const TafsirScreen = lazy(() =>
  import('./screens/TafsirScreen').then((m) => ({ default: m.TafsirScreen }))
);
const TasbeehScreen = lazy(() =>
  import('./screens/TasbeehScreen').then((m) => ({ default: m.TasbeehScreen }))
);
import { storageService } from './services/storageService';
import { wirdService } from './services/wirdService';
import { AppRoute } from './types/models';
import {
  buildNativeSyncPayload,
  consumeAndroidInitialPayload,
  isAndroidNative,
  pushPrayerStateToNative,
} from './services/nativeBridge';
import {
  buildPrayerAlertItem,
  getLocalDateKey,
  getPrayerAlertBody,
  isValidPrayerKey,
  resolvePayloadTarget,
  shouldAlertFireNow,
  shouldOpenFullAlarmScreen,
} from './utils/prayerLogic';
import { dispatchHardwareBack } from './utils/backNavigation';

function routeFromPayload(payload: string): AppRoute {
  switch (resolvePayloadTarget(payload)) {
    case 'wird': {
      const wirdPage = wirdService.getWirdPage();
      return { name: 'quran-read', initialPage: wirdPage, isWirdMode: true };
    }
    case 'quran':
      return { name: 'quran' };
    case 'azkar-sabah':
      return { name: 'azkar', initialCategory: 'sabah' };
    case 'azkar-massa':
      return { name: 'azkar', initialCategory: 'massa' };
    case 'azkar':
      return { name: 'azkar' };
    case 'hadith':
      return { name: 'hadith' };
    case 'alerts':
      return { name: 'alerts' };
    default:
      return { name: 'home' };
  }
}

const AppShell: React.FC = () => {
  const [stack, setStack] = useState<AppRoute[]>([{ name: 'home' }]);
  const [focusModeActive, setFocusModeActive] = useState(false);
  const [readerChromeVisible, setReaderChromeVisible] = useState(true);
  const [readerHifzActive, setReaderHifzActive] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState<boolean>(
    () => !storageService.isOnboardingCompleted()
  );
  const { notificationsEnabled, tajweedEnabled } = useSettings();
  const { showToast } = useToast();
  const triggeredKeysRef = useRef<Set<string>>(new Set());
  const lastSyncKeyRef = useRef<string>('');

  const currentRoute = stack[stack.length - 1];

  // Preload offline Uthmanic Quran JSON and active Mushaf pages quietly for instant opening
  useEffect(() => {
    quranService.preload();
    const lastPage = wirdService.getLastPage() ?? 1;
    const preferredEdition = tajweedEnabled ? 'v4' : 'v2';
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof w.requestIdleCallback === 'function') {
      const idleId = w.requestIdleCallback(
        () => madinahPageService.preloadAll(lastPage, preferredEdition),
        { timeout: 1200 }
      );
      return () => w.cancelIdleCallback?.(idleId);
    }
    const timer = window.setTimeout(
      () => madinahPageService.preloadAll(lastPage, preferredEdition),
      250
    );
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const navigate = useCallback((route: AppRoute) => {
    setFocusModeActive(false);
    setStack((prev) => {
      if (route.name === 'home') {
        return [{ name: 'home' }];
      }
      const top = prev[prev.length - 1];
      if (
        top.name === route.name &&
        !(route.name === 'azkar' && route.initialCategory) &&
        !(route.name === 'quran' && route.initialTab) &&
        (route.name === 'quran' || route.name === 'azkar' || route.name === 'hadith' || route.name === 'alerts')
      ) {
        return prev;
      }
      const next = [...prev, route];
      return next.length > 24 ? next.slice(next.length - 24) : next;
    });
    window.scrollTo({ top: 0 });
  }, []);

  const goBack = useCallback(() => {
    setFocusModeActive(false);
    setStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : [{ name: 'home' }]));
    window.scrollTo({ top: 0 });
  }, []);

  const stackRef = useRef(stack);
  stackRef.current = stack;

  // Wire Android hardware back button & predictive back gesture to active modals and route stack
  useEffect(() => {
    window.__awradHandleBack = () =>
      dispatchHardwareBack(() => {
        const currentStack = stackRef.current;
        if (currentStack.length > 1) {
          goBack();
          return true;
        }
        if (currentStack[0]?.name !== 'home') {
          setFocusModeActive(false);
          setStack([{ name: 'home' }]);
          window.scrollTo({ top: 0 });
          return true;
        }
        return false;
      });
    return () => {
      delete window.__awradHandleBack;
    };
  }, [goBack]);

  // Display toast feedback after Android native gallery image save completes
  useEffect(() => {
    const onImageSaveResult = (e: Event) => {
      const detail = (e as CustomEvent<{ saved?: boolean; cancelled?: boolean }>).detail;
      if (!detail || detail.cancelled) return;
      if (detail.saved) {
        showToast('تم حفظ البطاقة في معرض الصور');
      } else {
        showToast('تعذر حفظ الصورة في المعرض', true);
      }
    };
    window.addEventListener('awrad:image-save-result', onImageSaveResult);
    return () => window.removeEventListener('awrad:image-save-result', onImageSaveResult);
  }, [showToast]);

  // Allow users to replay the welcome & guided tour anytime from Settings
  useEffect(() => {
    const onStartOnboarding = () => setOnboardingOpen(true);
    window.addEventListener('awrad:start-onboarding', onStartOnboarding);
    return () => window.removeEventListener('awrad:start-onboarding', onStartOnboarding);
  }, []);

  const consumeAzkarInitialCategory = useCallback(() => {
    setStack((prev) =>
      prev.map((route, idx) =>
        idx === prev.length - 1 && route.name === 'azkar' && route.initialCategory
          ? { name: 'azkar' }
          : route
      )
    );
  }, []);

  // In-app alert scheduler checking active alerts every 15 seconds while open
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (!notificationsEnabled) return;
      const now = new Date();
      const hour = now.getHours();
      const minute = now.getMinutes();
      const dateStamp = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}-${hour}:${minute}`;
      const alerts = storageService.loadAlerts();
      let changed = false;

      for (let i = 0; i < alerts.length; i += 1) {
        const alert = alerts[i];
        if (!shouldAlertFireNow(alert, now)) continue;

        const key = `${alert.id}:${dateStamp}`;
        if (triggeredKeysRef.current.has(key)) continue;
        triggeredKeysRef.current.add(key);

        // Smart Wird reminder: never disturb the user if today's goal is already completed
        if (alert.payload === 'ورد القرآن' && wirdService.isTodayGoalMet()) {
          continue;
        }

        const isPrayer = alert.isPrayerBased && isValidPrayerKey(alert.relativePrayer);
        const bodyText = isPrayer
          ? getPrayerAlertBody(alert.relativePrayer as NonNullable<Parameters<typeof getPrayerAlertBody>[0]>, alert.offsetMinutes)
          : alert.payload && alert.payload !== alert.title
            ? alert.payload
            : `حان الآن موعد ${alert.title}`;

        if (alert.days.length === 0 && !alert.relativePrayer) {
          alerts[i] = { ...alert, isActive: false, triggerDateTime: null };
          changed = true;
        } else if (isPrayer && isValidPrayerKey(alert.relativePrayer)) {
          // Advance prayer alert to its next occurrence while keeping it active daily
          const savedLoc = storageService.getLocation() ?? {
            lat: 21.4225,
            long: 39.8262,
            city: 'مكة المكرمة',
            country: 'SA',
            isoCode: 'SA',
          };
          const probeNow = new Date(now.getTime() + 60_000);
          const nextPrayerDate = prayerService.getNextOccurrenceForPrayer(
            savedLoc.lat,
            savedLoc.long,
            savedLoc.isoCode,
            alert.relativePrayer,
            alert.offsetMinutes,
            probeNow
          );
          alerts[i] = buildPrayerAlertItem({
            id: alert.id,
            prayerKey: alert.relativePrayer,
            nextPrayerDate,
            offsetMinutes: alert.offsetMinutes,
            days: alert.days,
            isActive: true,
          });
          changed = true;
        }

        // On native Android, AlarmManager + AdhanPlaybackService already fire the real alarm & notification
        // (even while the app is open), so skip duplicate WebView playback/notifications here.
        if (isAndroidNative()) {
          continue;
        }

        if (shouldOpenFullAlarmScreen(alert)) {
          if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
            try {
              const n = new Notification(alert.title, {
                body: bodyText,
                icon: '/icon.png',
              });
              n.onclick = () => {
                window.focus();
                navigate({
                  name: 'alarm',
                  prayerName: alert.title,
                  notificationId: alert.id,
                });
              };
            } catch {
              // ignore browser notification failure
            }
          }
          navigate({
            name: 'alarm',
            prayerName: alert.title,
            notificationId: alert.id,
          });
        } else {
          showToast(isPrayer ? bodyText : `حان الآن موعد ${alert.title}`);
          if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
            try {
              const n = new Notification(alert.title, {
                body: bodyText,
                icon: '/icon.png',
                silent: Boolean(alert.silent),
              });
              n.onclick = () => {
                window.focus();
                navigate(isPrayer ? { name: 'alerts' } : routeFromPayload(alert.payload));
              };
            } catch {
              // ignore browser notification failure
            }
          }
        }
      }

      if (changed) {
        storageService.saveAlerts(alerts);
      }
    }, 15000);

    return () => window.clearInterval(timer);
  }, [notificationsEnabled, navigate, showToast]);

  // Display audio service feedback toasts (sleep timer, Hifz range repeat completion, etc.)
  useEffect(() => {
    const onAudioToast = (e: Event) => {
      const msg = String((e as CustomEvent<string>).detail || '').trim();
      if (msg) showToast(msg);
    };
    window.addEventListener('awrad:audio-toast', onAudioToast);
    return () => window.removeEventListener('awrad:audio-toast', onAudioToast);
  }, [showToast]);

  // Synchronize prayer schedule, settings, hijri offset, adhan sound, smart Wird state, and alerts to Android native alarms
  useEffect(() => {
    const syncNow = (force = false) => {
      if (!isAndroidNative()) return;
      const savedLoc = storageService.getLocation() ?? {
        lat: 21.4225,
        long: 39.8262,
        city: 'مكة المكرمة، السعودية',
        country: 'Saudi Arabia',
        isoCode: 'SA',
      };
      const todayKey = getLocalDateKey(new Date());
      const payload = buildNativeSyncPayload({
        notificationsEnabled,
        location: savedLoc,
        settings: storageService.getPrayerSettings(),
        hijriOffsetDays: storageService.getHijriOffset(),
        selectedAdhanSound: storageService.getSelectedAdhanSound(),
        wirdCompletedDateIso: wirdService.isTodayGoalMet() ? todayKey : null,
        alerts: storageService.loadAlerts(),
      });
      const dedupeKey = `${todayKey}|${JSON.stringify(payload)}`;
      if (!force && dedupeKey === lastSyncKeyRef.current) return;
      if (pushPrayerStateToNative(payload)) {
        lastSyncKeyRef.current = dedupeKey;
      }
    };
    const onSyncNeeded = () => syncNow(false);
    const onPermissionsChanged = () => syncNow(true);
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden' || document.visibilityState === 'visible') {
        syncNow(false);
      }
    };

    syncNow(false);
    window.addEventListener('awrad:prayer-sync-needed', onSyncNeeded);
    window.addEventListener('awrad:permissions-changed', onPermissionsChanged);
    window.addEventListener('pagehide', onSyncNeeded);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('awrad:prayer-sync-needed', onSyncNeeded);
      window.removeEventListener('awrad:permissions-changed', onPermissionsChanged);
      window.removeEventListener('pagehide', onSyncNeeded);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [notificationsEnabled]);

  // Handle deep-link payloads from Android native notifications (launch & warm intent)
  useEffect(() => {
    const initial = consumeAndroidInitialPayload();
    if (initial) {
      navigate(routeFromPayload(initial));
    }
    const onOpenPayload = (e: Event) => {
      const payload = String((e as CustomEvent<string>).detail ?? '').trim();
      if (payload) {
        navigate(routeFromPayload(payload));
      }
    };
    window.addEventListener('awrad:open-payload', onOpenPayload);
    return () => window.removeEventListener('awrad:open-payload', onOpenPayload);
  }, [navigate]);

  const hideChrome = currentRoute.name === 'alarm' || (currentRoute.name === 'quran-read' && focusModeActive);

  const renderScreen = () => {
    switch (currentRoute.name) {
      case 'home':
        return <HomeScreen onNavigate={navigate} />;
      case 'quran':
        return <QuranScreen onBack={goBack} onNavigate={navigate} initialTab={currentRoute.initialTab} />;
      case 'quran-read':
        return (
          <QuranReadingScreen
            initialPage={currentRoute.initialPage}
            isWirdMode={currentRoute.isWirdMode}
            focusAyah={currentRoute.focusAyah}
            onBack={goBack}
            onFocusModeChange={setFocusModeActive}
            onReaderChromeChange={setReaderChromeVisible}
            onHifzModeChange={setReaderHifzActive}
          />
        );
      case 'tafsir':
        return (
          <TafsirScreen
            surahNumber={currentRoute.surahNumber}
            surahName={currentRoute.surahName}
            filterPageNumber={currentRoute.filterPageNumber}
            onBack={goBack}
          />
        );
      case 'downloaded-surahs':
        return <DownloadedSurahsScreen reciter={currentRoute.reciter} onBack={goBack} />;
      case 'hadith':
        return (
          <HadithLibraryScreen
            initialTab={currentRoute.initialTab}
            onBack={goBack}
            onNavigate={navigate}
          />
        );
      case 'hadith-chapters':
        return (
          <HadithChaptersScreen
            book={currentRoute.book}
            bookId={currentRoute.bookId}
            onBack={goBack}
            onNavigate={navigate}
          />
        );
      case 'hadith-list':
        return (
          <HadithListScreen
            chapter={currentRoute.chapter}
            bookTitle={currentRoute.bookTitle}
            bookId={currentRoute.bookId}
            focusHadithNumber={currentRoute.focusHadithNumber}
            highlightQuery={currentRoute.highlightQuery}
            onBack={goBack}
          />
        );
      case 'hadith-favorites':
        return <HadithFavoritesScreen onBack={goBack} />;
      case 'azkar':
        return (
          <AzkarScreen
            onBack={goBack}
            onNavigate={navigate}
            initialCategory={currentRoute.initialCategory}
            onConsumeInitialCategory={consumeAzkarInitialCategory}
          />
        );
      case 'azkar-detail':
        return (
          <AzkarDetailScreen
            title={currentRoute.title}
            azkarList={currentRoute.azkarList}
            focusIndex={currentRoute.focusIndex}
            highlightQuery={currentRoute.highlightQuery}
            onBack={goBack}
          />
        );
      case 'tasbeeh':
        return <TasbeehScreen onBack={goBack} />;
      case 'alerts':
        return <NotificationsScreen onBack={goBack} onNavigate={navigate} />;
      case 'qibla':
        return <QiblaScreen onBack={goBack} onNavigate={navigate} />;
      case 'settings':
        return <SettingsScreen onBack={goBack} onNavigate={navigate} />;
      case 'alarm':
        return <PrayerAlarmScreen prayerName={currentRoute.prayerName} onStop={goBack} />;
    }
  };

  return (
    <div className="min-h-screen bg-[var(--canvas)] text-[var(--ink)] font-tajawal transition-colors">
      <DesktopTopBar currentRoute={currentRoute} onNavigate={navigate} hidden={hideChrome} />
      <Suspense fallback={<div className="min-h-screen bg-[var(--canvas)]" aria-hidden="true" />}>
        {renderScreen()}
      </Suspense>
      <AudioPlayerWidget
        inReader={currentRoute.name === 'quran-read'}
        readerChromeVisible={readerChromeVisible}
        isHifzActive={readerHifzActive}
      />
      <MobileBottomNav currentRoute={currentRoute} onNavigate={navigate} hidden={hideChrome} />
      <AppOnboardingTour
        open={onboardingOpen && currentRoute.name !== 'alarm'}
        onClose={() => setOnboardingOpen(false)}
        onNavigate={navigate}
        onToast={showToast}
      />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <SettingsProvider>
      <ToastProvider>
        <AppShell />
      </ToastProvider>
    </SettingsProvider>
  );
};

export default App;
