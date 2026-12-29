import type { AlertItem } from '../types/models';

export type PrayerKey = 'Fajr' | 'Sunrise' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha';

export type PrayerCalculationMethodId =
  | 'auto'
  | 'Egyptian'
  | 'UmmAlQura'
  | 'MuslimWorldLeague'
  | 'Karachi'
  | 'NorthAmerica'
  | 'Kuwait'
  | 'Qatar'
  | 'Dubai'
  | 'Turkey'
  | 'Tehran'
  | 'MoonsightingCommittee'
  | 'Singapore'
  | 'France';

export type AsrMadhabId = 'auto' | 'Shafi' | 'Hanafi';

export type PrayerMinuteOffsets = Record<PrayerKey, number>;

export interface PrayerSettings {
  method: PrayerCalculationMethodId;
  madhab: AsrMadhabId;
  offsets: PrayerMinuteOffsets;
}

export const PRAYER_KEYS: readonly PrayerKey[] = [
  'Fajr',
  'Sunrise',
  'Dhuhr',
  'Asr',
  'Maghrib',
  'Isha',
] as const;

export const PRAYER_LABELS_AR: Record<PrayerKey, string> = {
  Fajr: 'الفجر',
  Sunrise: 'الشروق',
  Dhuhr: 'الظهر',
  Asr: 'العصر',
  Maghrib: 'المغرب',
  Isha: 'العشاء',
};

export const ALL_DAYS: readonly number[] = [0, 1, 2, 3, 4, 5, 6] as const;

/** Display order from Saturday (6) through Friday (5) using standard JS Date.getDay() values (0 = Sunday). */
export const WEEKDAY_OPTIONS: readonly { day: number; label: string; short: string }[] = [
  { day: 6, label: 'السبت', short: 'س' },
  { day: 0, label: 'الأحد', short: 'ح' },
  { day: 1, label: 'الإثنين', short: 'ن' },
  { day: 2, label: 'الثلاثاء', short: 'ث' },
  { day: 3, label: 'الأربعاء', short: 'ر' },
  { day: 4, label: 'الخميس', short: 'خ' },
  { day: 5, label: 'الجمعة', short: 'ج' },
] as const;

export const PRE_ADHAN_OFFSET_OPTIONS: readonly number[] = [0, 5, 10, 15, 20, 30] as const;

export const CALCULATION_METHOD_OPTIONS: readonly {
  id: PrayerCalculationMethodId;
  label: string;
}[] = [
  { id: 'auto', label: 'تلقائي حسب الدولة' },
  { id: 'Egyptian', label: 'الهيئة المصرية العامة للمساحة' },
  { id: 'UmmAlQura', label: 'أم القرى (مكة المكرمة)' },
  { id: 'MuslimWorldLeague', label: 'رابطة العالم الإسلامي' },
  { id: 'Karachi', label: 'جامعة العلوم الإسلامية بكراتشي' },
  { id: 'NorthAmerica', label: 'ISNA (أمريكا الشمالية)' },
  { id: 'Kuwait', label: 'الكويت' },
  { id: 'Qatar', label: 'قطر' },
  { id: 'Dubai', label: 'دبي' },
  { id: 'Turkey', label: 'رئاسة الشؤون الدينية (تركيا)' },
  { id: 'MoonsightingCommittee', label: 'لجنة رؤية الهلال' },
  { id: 'Singapore', label: 'سنغافورة / جنوب شرق آسيا' },
  { id: 'France', label: 'فرنسا (12°)' },
  { id: 'Tehran', label: 'طهران' },
] as const;

export const MADHAB_OPTIONS: readonly { id: AsrMadhabId; label: string }[] = [
  { id: 'auto', label: 'تلقائي حسب الدولة' },
  { id: 'Shafi', label: 'الجمهور (الشافعي / المالكي / الحنبلي)' },
  { id: 'Hanafi', label: 'الحنفي' },
] as const;

export const DEFAULT_PRAYER_OFFSETS: PrayerMinuteOffsets = {
  Fajr: 0,
  Sunrise: 0,
  Dhuhr: 0,
  Asr: 0,
  Maghrib: 0,
  Isha: 0,
};

export const DEFAULT_PRAYER_SETTINGS: PrayerSettings = {
  method: 'auto',
  madhab: 'auto',
  offsets: { ...DEFAULT_PRAYER_OFFSETS },
};

const VALID_METHODS = new Set<string>(CALCULATION_METHOD_OPTIONS.map((m) => m.id));
const VALID_MADHABS = new Set<string>(MADHAB_OPTIONS.map((m) => m.id));

export function clampMinuteOffset(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(-60, Math.min(60, Math.round(value)));
}

export function clampPreAdhanOffset(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(60, Math.round(value)));
}

export function clampHijriOffset(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(-3, Math.min(3, Math.round(value)));
}

export function sanitizePrayerSettings(raw: Partial<PrayerSettings> | null | undefined): PrayerSettings {
  const method: PrayerCalculationMethodId =
    raw && typeof raw.method === 'string' && VALID_METHODS.has(raw.method)
      ? (raw.method as PrayerCalculationMethodId)
      : 'auto';
  const madhab: AsrMadhabId =
    raw && typeof raw.madhab === 'string' && VALID_MADHABS.has(raw.madhab)
      ? (raw.madhab as AsrMadhabId)
      : 'auto';
  const offsets: PrayerMinuteOffsets = { ...DEFAULT_PRAYER_OFFSETS };
  if (raw?.offsets && typeof raw.offsets === 'object') {
    for (const key of PRAYER_KEYS) {
      offsets[key] = clampMinuteOffset(Number(raw.offsets[key] ?? 0));
    }
  }
  return { method, madhab, offsets };
}

/** Normalizes weekday numbers to JS Date.getDay() values (0..6), migrating legacy ISO Sunday (7) to 0. */
export function normalizeAlertDays(days: unknown): number[] {
  if (!Array.isArray(days)) return [];
  const normalized = new Set<number>();
  for (const item of days) {
    const n = Number(item);
    if (!Number.isInteger(n)) continue;
    if (n === 7) {
      normalized.add(0);
    } else if (n >= 0 && n <= 6) {
      normalized.add(n);
    }
  }
  return Array.from(normalized).sort((a, b) => a - b);
}

export function isDayMatched(days: number[], jsDay: number): boolean {
  const normalized = normalizeAlertDays(days);
  if (normalized.length === 0) return false;
  return normalized.includes(jsDay);
}

export function formatAlertDaysSummary(days: number[]): string {
  const normalized = normalizeAlertDays(days);
  if (normalized.length === 0) return 'مرة واحدة';
  if (normalized.length === 7) return 'يومياً';
  const labelMap = new Map<number, string>(WEEKDAY_OPTIONS.map((w) => [w.day, w.label]));
  const ordered = WEEKDAY_OPTIONS.filter((w) => normalized.includes(w.day)).map(
    (w) => labelMap.get(w.day) ?? ''
  );
  return ordered.join('، ');
}

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Uses local noon to avoid DST/midnight rollovers when applying Hijri day offsets. */
export function calculateHijriDateAdjusted(offsetDays = 0, now = new Date()): Date {
  const safeOffset = clampHijriOffset(offsetDays);
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + safeOffset, 12, 0, 0);
}

export function subtractMinutes(date: Date, minutes: number): Date {
  const safe = clampPreAdhanOffset(minutes);
  return new Date(date.getTime() - safe * 60_000);
}

export function isSunriseKey(prayerKey: string | null | undefined): boolean {
  return prayerKey === 'Sunrise';
}

export function isValidPrayerKey(value: string | null | undefined): value is PrayerKey {
  return typeof value === 'string' && (PRAYER_KEYS as readonly string[]).includes(value);
}

export function getPrayerAlertTitle(prayerKey: PrayerKey): string {
  if (prayerKey === 'Sunrise') return 'وقت الشروق';
  return PRAYER_LABELS_AR[prayerKey];
}

export function formatPrayerAlertTimeDisplay(
  prayerKey: PrayerKey,
  offsetMinutes: number,
  days: number[] = [...ALL_DAYS]
): string {
  const safeOffset = clampPreAdhanOffset(offsetMinutes);
  const name = PRAYER_LABELS_AR[prayerKey];
  const base =
    prayerKey === 'Sunrise'
      ? safeOffset > 0
        ? `قبل الشروق بـ ${safeOffset} د`
        : 'عند وقت الشروق'
      : safeOffset > 0
        ? `قبل أذان ${name} بـ ${safeOffset} د`
        : `مع أذان ${name}`;
  const normalizedDays = normalizeAlertDays(days);
  if (normalizedDays.length > 0 && normalizedDays.length < 7) {
    return `${base} • ${formatAlertDaysSummary(normalizedDays)}`;
  }
  return base;
}

export function getPrayerAlertBody(prayerKey: PrayerKey, offsetMinutes: number): string {
  const safeOffset = clampPreAdhanOffset(offsetMinutes);
  const name = PRAYER_LABELS_AR[prayerKey];
  if (prayerKey === 'Sunrise') {
    return safeOffset > 0 ? `بقي ${safeOffset} دقيقة على وقت الشروق` : 'حان الآن وقت الشروق';
  }
  return safeOffset > 0
    ? `بقي ${safeOffset} دقيقة على أذان ${name}`
    : `حان الآن موعد صلاة ${name}`;
}

export function shouldOpenFullAlarmScreen(alert: AlertItem): boolean {
  return (
    Boolean(alert.isAlarm) &&
    Boolean(alert.relativePrayer) &&
    !isSunriseKey(alert.relativePrayer) &&
    clampPreAdhanOffset(alert.offsetMinutes) === 0
  );
}

export interface NextPrayerCountdownResult {
  prayerKey: PrayerKey;
  time: Date;
  isTomorrow: boolean;
  hours: number;
  minutes: number;
  label: string;
}

export function computeNextPrayerCountdown(
  prayerTimesMap: Record<PrayerKey, Date>,
  tomorrowFajr: Date,
  now: Date
): NextPrayerCountdownResult {
  for (const key of PRAYER_KEYS) {
    const dt = prayerTimesMap[key];
    if (dt.getTime() > now.getTime()) {
      return buildCountdownResult(key, dt, now, false);
    }
  }
  return buildCountdownResult('Fajr', tomorrowFajr, now, true);
}

function buildCountdownResult(
  prayerKey: PrayerKey,
  time: Date,
  now: Date,
  isTomorrow: boolean
): NextPrayerCountdownResult {
  const diffMs = Math.max(0, time.getTime() - now.getTime());
  const totalMinutes = Math.floor(diffMs / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const prayerName = PRAYER_LABELS_AR[prayerKey];
  let label: string;
  if (hours > 0) {
    label = `${prayerName} بعد ${hours} س ${minutes} د`;
  } else if (minutes > 0) {
    label = `${prayerName} بعد ${minutes} د`;
  } else {
    label = `${prayerName} الآن`;
  }
  return { prayerKey, time, isTomorrow, hours, minutes, label };
}

export function generateAlertId(existingIds: Iterable<string> = [], nowMs = Date.now()): string {
  const used = new Set(existingIds);
  const rand = Math.floor(Math.random() * 10000);
  let candidate = `al_${nowMs}_${rand}`;
  let counter = 0;
  while (used.has(candidate)) {
    counter += 1;
    candidate = `al_${nowMs}_${rand}_${counter}`;
  }
  return candidate;
}

export function shouldAlertFireNow(alert: AlertItem, now: Date): boolean {
  if (!alert.isActive) return false;
  if (alert.hour !== now.getHours() || alert.minute !== now.getMinutes()) return false;

  const normalizedDays = normalizeAlertDays(alert.days);
  if (normalizedDays.length > 0) {
    return normalizedDays.includes(now.getDay());
  }

  // One-shot alert with an explicit trigger timestamp must match the same local calendar day.
  if (alert.triggerDateTime) {
    const dt = new Date(alert.triggerDateTime);
    if (Number.isNaN(dt.getTime())) return false;
    return getLocalDateKey(dt) === getLocalDateKey(now);
  }

  return true;
}

export function computeNextOccurrenceForDays(
  hour: number,
  minute: number,
  days: number[],
  now = new Date()
): Date {
  const normalizedDays = normalizeAlertDays(days);
  const candidate = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    hour,
    minute,
    0,
    0
  );
  if (normalizedDays.length === 0) {
    if (candidate.getTime() <= now.getTime()) {
      candidate.setDate(candidate.getDate() + 1);
    }
    return candidate;
  }
  for (let i = 0; i < 8; i += 1) {
    const check = new Date(candidate.getTime());
    check.setDate(check.getDate() + i);
    if (check.getTime() > now.getTime() && normalizedDays.includes(check.getDay())) {
      return check;
    }
  }
  candidate.setDate(candidate.getDate() + 1);
  return candidate;
}

export function buildPrayerAlertItem(params: {
  id: string;
  prayerKey: PrayerKey;
  nextPrayerDate: Date;
  offsetMinutes?: number;
  days?: number[];
  isActive?: boolean;
}): AlertItem {
  const { id, prayerKey, nextPrayerDate, isActive = true } = params;
  const offsetMinutes = clampPreAdhanOffset(params.offsetMinutes ?? 0);
  const rawDays = params.days ? normalizeAlertDays(params.days) : [];
  const days = rawDays.length > 0 ? rawDays : [...ALL_DAYS];
  const triggerDt = subtractMinutes(nextPrayerDate, offsetMinutes);
  const isSunrise = isSunriseKey(prayerKey);

  return {
    id,
    title: getPrayerAlertTitle(prayerKey),
    timeDisplay: formatPrayerAlertTimeDisplay(prayerKey, offsetMinutes, days),
    hour: triggerDt.getHours(),
    minute: triggerDt.getMinutes(),
    days,
    isActive,
    isPrayerBased: true,
    isAlarm: !isSunrise && offsetMinutes === 0,
    triggerDateTime: triggerDt.toISOString(),
    relativePrayer: prayerKey,
    offsetMinutes,
    payload: getPrayerAlertBody(prayerKey, offsetMinutes),
  };
}

/**
 * Reconciles persisted alerts against current time and prayer schedule:
 * - Migrates legacy ISO weekday 7 -> 0.
 * - Converts old one-shot prayer alerts into daily recurring alerts instead of disabling them.
 * - Refreshes prayer alert trigger times/labels whenever date, city, method, madhab, or offsets change.
 * - Disables expired one-shot custom alerts only.
 */
export function reconcileAlerts(
  alerts: AlertItem[],
  resolveNextPrayerDate: (prayerKey: PrayerKey, offsetMinutes: number, now: Date) => Date | null,
  now = new Date()
): { alerts: AlertItem[]; changed: boolean } {
  let changed = false;

  const updated = alerts.map((alert) => {
    const normalizedDays = normalizeAlertDays(alert.days);
    const daysChanged =
      normalizedDays.length !== alert.days.length ||
      normalizedDays.some((d, idx) => d !== alert.days[idx]);

    if (alert.isPrayerBased && isValidPrayerKey(alert.relativePrayer)) {
      const prayerKey = alert.relativePrayer;
      const offsetMinutes = clampPreAdhanOffset(alert.offsetMinutes ?? 0);
      const effectiveDays = normalizedDays.length > 0 ? normalizedDays : [...ALL_DAYS];
      const nextPrayerDate = resolveNextPrayerDate(prayerKey, offsetMinutes, now);

      if (nextPrayerDate) {
        const rebuilt = buildPrayerAlertItem({
          id: alert.id,
          prayerKey,
          nextPrayerDate,
          offsetMinutes,
          days: effectiveDays,
          isActive: alert.isActive,
        });

        const differs =
          rebuilt.title !== alert.title ||
          rebuilt.timeDisplay !== alert.timeDisplay ||
          rebuilt.hour !== alert.hour ||
          rebuilt.minute !== alert.minute ||
          rebuilt.isAlarm !== alert.isAlarm ||
          rebuilt.offsetMinutes !== alert.offsetMinutes ||
          rebuilt.triggerDateTime !== alert.triggerDateTime ||
          rebuilt.payload !== alert.payload ||
          rebuilt.days.length !== alert.days.length ||
          daysChanged;

        if (differs) {
          changed = true;
          return rebuilt;
        }
        return alert;
      }

      if (daysChanged || normalizedDays.length === 0) {
        changed = true;
        return {
          ...alert,
          days: effectiveDays,
          isAlarm: !isSunriseKey(prayerKey) && offsetMinutes === 0,
        };
      }
      return alert;
    }

    // Custom (non-prayer) alerts
    if (normalizedDays.length === 0) {
      if (alert.isActive && alert.triggerDateTime) {
        const dt = new Date(alert.triggerDateTime);
        if (!Number.isNaN(dt.getTime()) && dt.getTime() < now.getTime()) {
          changed = true;
          return {
            ...alert,
            days: [],
            isActive: false,
            triggerDateTime: null,
          };
        }
      }
      if (daysChanged) {
        changed = true;
        return { ...alert, days: [] };
      }
      return alert;
    }

    // Recurring custom alert
    if (daysChanged || alert.triggerDateTime !== null) {
      changed = true;
      return {
        ...alert,
        days: normalizedDays,
        triggerDateTime: null,
      };
    }
    return alert;
  });

  return { alerts: updated, changed };
}

export type PayloadTarget =
  | 'wird'
  | 'quran'
  | 'azkar-sabah'
  | 'azkar-massa'
  | 'azkar'
  | 'hadith'
  | 'alerts'
  | 'home';

/** Maps notification payloads (from Web or Android intents) to a deterministic in-app destination. */
export function resolvePayloadTarget(payload: string): PayloadTarget {
  const clean = payload.trim();
  if (clean === 'ورد القرآن') return 'wird';
  if (clean === 'القرآن') return 'quran';
  if (clean === 'أذكار الصباح') return 'azkar-sabah';
  if (clean === 'أذكار المساء') return 'azkar-massa';
  if (clean === 'أذكار') return 'azkar';
  if (clean === 'أحاديث') return 'hadith';
  if (isValidPrayerKey(clean)) return 'alerts';
  return 'home';
}

