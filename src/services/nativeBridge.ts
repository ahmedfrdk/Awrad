import { AlertItem, SavedLocation } from '../types/models';
import {
  PrayerSettings,
  clampHijriOffset,
  clampPreAdhanOffset,
  getLocalDateKey,
  isSunriseKey,
  normalizeAlertDays,
} from '../utils/prayerLogic';

export interface AwradNativeInterface {
  setDarkMode?: (isDark: boolean) => void;
  setChromeColor?: (bgHex: string, isDark: boolean) => void;
  getAlarmHealthJson?: () => string;
  requestNotificationPermission?: () => void;
  openExactAlarmSettings?: () => void;
  openFullScreenIntentSettings?: () => void;
  openBatteryOptimizationSettings?: () => void;
  openAppNotificationSettings?: () => void;
  syncPrayerState?: (json: string) => void;
  scheduleTestAdhan?: (delaySeconds: number) => void;
  cancelTestAdhan?: () => void;
  scheduleTestReminder?: (delaySeconds: number) => void;
  consumeInitialPayload?: () => string;
  setKeepScreenOn?: (keepOn: boolean) => void;
  getLocationStatusJson?: () => string;
  requestCurrentLocation?: () => void;
  openLocationSettings?: () => void;
  openAppDetailsSettings?: () => void;
  hasCompassSensor?: () => boolean;
  startCompass?: (lat: number, lng: number) => void;
  stopCompass?: () => void;
  saveBackupFile?: (filename: string, jsonContent: string) => boolean;
  shareImage?: (filename: string, base64Png: string, title: string, text: string) => boolean;
  saveImage?: (filename: string, base64Png: string) => boolean;
  audioPlayUrl?: (url: string, title: string, artist: string, speed: number, startMs: number) => boolean;
  audioPause?: () => void;
  audioResume?: () => void;
  audioSeekTo?: (positionMs: number) => void;
  audioSetSpeed?: (speed: number) => void;
  audioStop?: () => void;
}

declare global {
  interface Window {
    AwradNative?: AwradNativeInterface;
    __awradHandleBack?: () => boolean;
  }
}

export interface AndroidAlarmHealth {
  isAndroid: boolean;
  notificationsGranted: boolean;
  exactAlarmsGranted: boolean;
  fullScreenIntentGranted: boolean;
  batteryOptimizationIgnored: boolean;
  allHealthy: boolean;
  issueCount: number;
  manufacturerName: string;
  oemBrandTitle: string;
  oemSteps: string[];
  sdkInt: number;
  scheduledAlarmCount?: number;
  nextAlarmTriggerMillis?: number;
  nextAlarmTitle?: string;
  lastSyncAtMillis?: number;
  lastSyncError?: string;
  lastSyncExact?: boolean;
}

export interface AndroidLocationStatus {
  isAndroid: boolean;
  permissionGranted: boolean;
  gpsEnabled: boolean;
  canRequestRationale: boolean;
  sdkInt: number;
}

export type NativeLocationErrorCode =
  | 'PERMISSION_DENIED'
  | 'PERMISSION_DENIED_PERMANENT'
  | 'GPS_DISABLED'
  | 'TIMEOUT'
  | 'UNAVAILABLE'
  | 'UNSUPPORTED';

export interface AndroidLocationResult {
  ok: boolean;
  lat?: number;
  long?: number;
  accuracy?: number;
  source?: string;
  errorCode?: NativeLocationErrorCode;
}

export interface NativeSyncAlertPayload {
  id: string;
  title: string;
  hour: number;
  minute: number;
  days: number[];
  isActive: boolean;
  isPrayerBased: boolean;
  isAlarm: boolean;
  relativePrayer: string | null;
  offsetMinutes: number;
  payload: string;
  oneShotDateIso: string | null;
  silent: boolean;
}

export interface NativePrayerSyncPayload {
  notificationsEnabled: boolean;
  location: SavedLocation | null;
  method: string;
  madhab: string;
  offsets: PrayerSettings['offsets'];
  hijriOffsetDays: number;
  selectedAdhanSound: string;
  wirdCompletedDateIso?: string | null;
  alerts: NativeSyncAlertPayload[];
}

export function buildNativeSyncPayload(params: {
  notificationsEnabled: boolean;
  location: SavedLocation | null;
  settings: PrayerSettings;
  hijriOffsetDays: number;
  selectedAdhanSound: string;
  wirdCompletedDateIso?: string | null;
  alerts: AlertItem[];
}): NativePrayerSyncPayload {
  return {
    notificationsEnabled: Boolean(params.notificationsEnabled),
    location: params.location
      ? {
          lat: params.location.lat,
          long: params.location.long,
          city: params.location.city,
          country: params.location.country,
          isoCode: params.location.isoCode,
        }
      : null,
    method: params.settings.method,
    madhab: params.settings.madhab,
    offsets: { ...params.settings.offsets },
    hijriOffsetDays: clampHijriOffset(params.hijriOffsetDays),
    selectedAdhanSound: params.selectedAdhanSound || 'adhan_1',
    wirdCompletedDateIso: params.wirdCompletedDateIso ?? null,
    alerts: params.alerts.map((a) => {
      const normalizedDays = normalizeAlertDays(a.days);
      const offsetMinutes = a.isPrayerBased ? clampPreAdhanOffset(a.offsetMinutes ?? 0) : 0;
      const isAlarm = a.isPrayerBased
        ? !isSunriseKey(a.relativePrayer) && offsetMinutes === 0 && Boolean(a.isAlarm)
        : false;
      let oneShotDateIso: string | null = null;
      if (!a.isPrayerBased && normalizedDays.length === 0 && a.triggerDateTime) {
        const dt = new Date(a.triggerDateTime);
        if (!Number.isNaN(dt.getTime())) {
          oneShotDateIso = getLocalDateKey(dt);
        }
      }
      return {
        id: a.id,
        title: a.title,
        hour: Math.min(23, Math.max(0, Math.round(a.hour || 0))),
        minute: Math.min(59, Math.max(0, Math.round(a.minute || 0))),
        days: normalizedDays,
        isActive: Boolean(a.isActive),
        isPrayerBased: Boolean(a.isPrayerBased),
        isAlarm,
        relativePrayer: a.relativePrayer ?? null,
        offsetMinutes,
        payload: a.payload || a.title,
        oneShotDateIso,
        silent: !a.isPrayerBased && Boolean(a.silent),
      };
    }),
  };
}

export function parseAlarmHealthJson(raw: string | null | undefined): AndroidAlarmHealth | null {
  if (!raw) return null;
  try {
    const obj = JSON.parse(raw) as Partial<AndroidAlarmHealth>;
    if (!obj || typeof obj !== 'object') return null;
    const notificationsGranted = Boolean(obj.notificationsGranted);
    const exactAlarmsGranted = Boolean(obj.exactAlarmsGranted);
    const fullScreenIntentGranted = Boolean(obj.fullScreenIntentGranted);
    const batteryOptimizationIgnored = Boolean(obj.batteryOptimizationIgnored);
    const issueCount = [
      notificationsGranted,
      exactAlarmsGranted,
      fullScreenIntentGranted,
      batteryOptimizationIgnored,
    ].filter((ok) => !ok).length;

    return {
      isAndroid: true,
      notificationsGranted,
      exactAlarmsGranted,
      fullScreenIntentGranted,
      batteryOptimizationIgnored,
      allHealthy: issueCount === 0,
      issueCount,
      manufacturerName: String(obj.manufacturerName ?? ''),
      oemBrandTitle: String(obj.oemBrandTitle ?? 'إعدادات موثوقية الأذان'),
      oemSteps: Array.isArray(obj.oemSteps) ? obj.oemSteps.map(String) : [],
      sdkInt: Number(obj.sdkInt ?? 0) || 0,
      scheduledAlarmCount:
        obj.scheduledAlarmCount !== undefined && Number.isFinite(Number(obj.scheduledAlarmCount))
          ? Math.max(0, Math.round(Number(obj.scheduledAlarmCount)))
          : undefined,
      nextAlarmTriggerMillis:
        obj.nextAlarmTriggerMillis !== undefined && Number.isFinite(Number(obj.nextAlarmTriggerMillis))
          ? Math.max(0, Number(obj.nextAlarmTriggerMillis))
          : undefined,
      nextAlarmTitle: typeof obj.nextAlarmTitle === 'string' ? obj.nextAlarmTitle : undefined,
      lastSyncAtMillis:
        obj.lastSyncAtMillis !== undefined && Number.isFinite(Number(obj.lastSyncAtMillis))
          ? Math.max(0, Number(obj.lastSyncAtMillis))
          : undefined,
      lastSyncError: typeof obj.lastSyncError === 'string' ? obj.lastSyncError : undefined,
      lastSyncExact: typeof obj.lastSyncExact === 'boolean' ? obj.lastSyncExact : undefined,
    };
  } catch {
    return null;
  }
}

function getNative(): AwradNativeInterface | null {
  if (typeof window === 'undefined') return null;
  return window.AwradNative ?? null;
}

export function isAndroidNative(): boolean {
  const native = getNative();
  return Boolean(native && typeof native.getAlarmHealthJson === 'function');
}

export function getAndroidAlarmHealth(): AndroidAlarmHealth | null {
  const native = getNative();
  if (!native?.getAlarmHealthJson) return null;
  try {
    return parseAlarmHealthJson(native.getAlarmHealthJson());
  } catch {
    return null;
  }
}

export function requestAndroidNotificationPermission(): void {
  getNative()?.requestNotificationPermission?.();
}

export function openAndroidExactAlarmSettings(): void {
  getNative()?.openExactAlarmSettings?.();
}

export function openAndroidFullScreenIntentSettings(): void {
  getNative()?.openFullScreenIntentSettings?.();
}

export function openAndroidBatterySettings(): void {
  getNative()?.openBatteryOptimizationSettings?.();
}

export function openAndroidNotificationSettings(): void {
  getNative()?.openAppNotificationSettings?.();
}

export function scheduleAndroidTestAdhan(delaySeconds = 30): boolean {
  const native = getNative();
  if (!native?.scheduleTestAdhan) return false;
  native.scheduleTestAdhan(Math.min(120, Math.max(5, Math.round(delaySeconds))));
  return true;
}

export function cancelAndroidTestAdhan(): void {
  getNative()?.cancelTestAdhan?.();
}

export function scheduleAndroidTestReminder(delaySeconds = 5): boolean {
  const native = getNative();
  if (!native?.scheduleTestReminder) return false;
  native.scheduleTestReminder(Math.min(60, Math.max(3, Math.round(delaySeconds))));
  return true;
}

export function consumeAndroidInitialPayload(): string {
  const native = getNative();
  if (!native?.consumeInitialPayload) return '';
  try {
    return String(native.consumeInitialPayload() ?? '').trim();
  } catch {
    return '';
  }
}

export function pushPrayerStateToNative(payload: NativePrayerSyncPayload): boolean {
  const native = getNative();
  if (!native?.syncPrayerState) return false;
  try {
    native.syncPrayerState(JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function parseLocationStatusJson(
  raw: string | null | undefined
): AndroidLocationStatus | null {
  if (!raw) return null;
  try {
    const obj = JSON.parse(raw) as Partial<AndroidLocationStatus>;
    if (!obj || typeof obj !== 'object') return null;
    return {
      isAndroid: true,
      permissionGranted: Boolean(obj.permissionGranted),
      gpsEnabled: Boolean(obj.gpsEnabled),
      canRequestRationale: Boolean(obj.canRequestRationale),
      sdkInt: Number(obj.sdkInt ?? 0) || 0,
    };
  } catch {
    return null;
  }
}

export function parseLocationResultDetail(detail: unknown): AndroidLocationResult | null {
  if (!detail) return null;
  let obj: Record<string, unknown> | null = null;
  if (typeof detail === 'string') {
    try {
      const parsed = JSON.parse(detail);
      if (parsed && typeof parsed === 'object') {
        obj = parsed as Record<string, unknown>;
      }
    } catch {
      return null;
    }
  } else if (typeof detail === 'object') {
    obj = detail as Record<string, unknown>;
  }
  if (!obj) return null;

  if (obj.ok === true) {
    const lat = Number(obj.lat);
    const long = Number(obj.long);
    if (!Number.isFinite(lat) || !Number.isFinite(long)) {
      return { ok: false, errorCode: 'UNAVAILABLE' };
    }
    return {
      ok: true,
      lat,
      long,
      accuracy: Number.isFinite(Number(obj.accuracy)) ? Number(obj.accuracy) : undefined,
      source: typeof obj.source === 'string' ? obj.source : undefined,
    };
  }

  const rawCode = typeof obj.errorCode === 'string' ? obj.errorCode : 'UNAVAILABLE';
  const validCodes: NativeLocationErrorCode[] = [
    'PERMISSION_DENIED',
    'PERMISSION_DENIED_PERMANENT',
    'GPS_DISABLED',
    'TIMEOUT',
    'UNAVAILABLE',
    'UNSUPPORTED',
  ];
  const errorCode: NativeLocationErrorCode = validCodes.includes(rawCode as NativeLocationErrorCode)
    ? (rawCode as NativeLocationErrorCode)
    : 'UNAVAILABLE';
  return { ok: false, errorCode };
}

export function hasAndroidNativeLocation(): boolean {
  const native = getNative();
  return Boolean(native && typeof native.requestCurrentLocation === 'function');
}

export function getAndroidLocationStatus(): AndroidLocationStatus | null {
  const native = getNative();
  if (!native?.getLocationStatusJson) return null;
  try {
    return parseLocationStatusJson(native.getLocationStatusJson());
  } catch {
    return null;
  }
}

export function requestAndroidCurrentLocation(): boolean {
  const native = getNative();
  if (!native?.requestCurrentLocation) return false;
  native.requestCurrentLocation();
  return true;
}

export function openAndroidLocationSettings(): void {
  getNative()?.openLocationSettings?.();
}

export function openAndroidAppSettings(): void {
  getNative()?.openAppDetailsSettings?.();
}

export interface CompassBridgeReading {
  azimuthDeg: number;
  hasSensor: boolean;
  isTrueNorth: boolean;
  needsCalibration: boolean;
}

export function parseCompassEventDetail(detail: unknown): CompassBridgeReading | null {
  if (!detail) return null;
  let obj: Record<string, unknown> | null = null;
  if (typeof detail === 'string') {
    try {
      const parsed = JSON.parse(detail);
      if (parsed && typeof parsed === 'object') {
        obj = parsed as Record<string, unknown>;
      }
    } catch {
      return null;
    }
  } else if (typeof detail === 'object') {
    obj = detail as Record<string, unknown>;
  }
  if (!obj) return null;

  const hasSensor = obj.hasSensor !== false;
  const azimuthDeg = Number(obj.azimuthDeg);
  if (hasSensor && !Number.isFinite(azimuthDeg)) {
    return null;
  }
  return {
    azimuthDeg: Number.isFinite(azimuthDeg) ? azimuthDeg : 0,
    hasSensor,
    isTrueNorth: Boolean(obj.isTrueNorth),
    needsCalibration: Boolean(obj.needsCalibration),
  };
}

export function hasAndroidNativeCompass(): boolean {
  const native = getNative();
  return Boolean(
    native &&
      typeof native.startCompass === 'function' &&
      typeof native.stopCompass === 'function'
  );
}

export function androidHasCompassSensor(): boolean | null {
  const native = getNative();
  if (!native?.hasCompassSensor) return null;
  try {
    return Boolean(native.hasCompassSensor());
  } catch {
    return null;
  }
}

export function startAndroidCompass(lat: number, lng: number): boolean {
  const native = getNative();
  if (!native?.startCompass) return false;
  try {
    native.startCompass(lat, lng);
    return true;
  } catch {
    return false;
  }
}

export function stopAndroidCompass(): void {
  try {
    getNative()?.stopCompass?.();
  } catch {
    // ignore cleanup error
  }
}

export function saveAndroidBackupFile(filename: string, jsonContent: string): boolean {
  const native = getNative();
  if (!native?.saveBackupFile) return false;
  try {
    return Boolean(native.saveBackupFile(filename, jsonContent));
  } catch {
    return false;
  }
}

export function hasAndroidNativeImageShare(): boolean {
  const native = getNative();
  return Boolean(
    native &&
      typeof native.shareImage === 'function' &&
      typeof native.saveImage === 'function'
  );
}

export function shareAndroidImage(
  filename: string,
  base64Png: string,
  title: string,
  text: string
): boolean {
  const native = getNative();
  if (!native?.shareImage) return false;
  try {
    return Boolean(native.shareImage(filename, base64Png, title, text));
  } catch {
    return false;
  }
}

export function saveAndroidImage(filename: string, base64Png: string): boolean {
  const native = getNative();
  if (!native?.saveImage) return false;
  try {
    return Boolean(native.saveImage(filename, base64Png));
  } catch {
    return false;
  }
}

export function hasAndroidNativeAudio(): boolean {
  const native = getNative();
  return Boolean(
    native &&
      typeof native.audioPlayUrl === 'function' &&
      typeof native.audioPause === 'function' &&
      typeof native.audioResume === 'function' &&
      typeof native.audioSeekTo === 'function' &&
      typeof native.audioSetSpeed === 'function' &&
      typeof native.audioStop === 'function'
  );
}

export function playAndroidAudioUrl(
  url: string,
  title: string,
  artist: string,
  speed: number,
  startMs = 0
): boolean {
  const native = getNative();
  if (!native?.audioPlayUrl) return false;
  try {
    return Boolean(native.audioPlayUrl(url, title, artist, speed, Math.max(0, Math.round(startMs))));
  } catch {
    return false;
  }
}

export function pauseAndroidAudio(): void {
  const native = getNative();
  if (!native?.audioPause) return;
  try {
    native.audioPause();
  } catch {
    // ignore native bridge error
  }
}

export function resumeAndroidAudio(): void {
  const native = getNative();
  if (!native?.audioResume) return;
  try {
    native.audioResume();
  } catch {
    // ignore native bridge error
  }
}

export function seekAndroidAudio(positionMs: number): void {
  const native = getNative();
  if (!native?.audioSeekTo) return;
  try {
    native.audioSeekTo(Math.max(0, Math.round(positionMs)));
  } catch {
    // ignore native bridge error
  }
}

export function setAndroidAudioSpeed(speed: number): void {
  const native = getNative();
  if (!native?.audioSetSpeed) return;
  try {
    native.audioSetSpeed(speed);
  } catch {
    // ignore native bridge error
  }
}

export function stopAndroidAudio(): void {
  const native = getNative();
  if (!native?.audioStop) return;
  try {
    native.audioStop();
  } catch {
    // ignore native bridge error
  }
}

