import test from 'node:test';
import assert from 'node:assert/strict';
import type { AlertItem } from '../types/models';
import {
  buildPrayerAlertItem,
  calculateHijriDateAdjusted,
  clampHijriOffset,
  clampMinuteOffset,
  clampPreAdhanOffset,
  computeNextPrayerCountdown,
  formatAlertDaysSummary,
  formatPrayerAlertTimeDisplay,
  generateAlertId,
  getPrayerAlertBody,
  getPrayerAlertTitle,
  normalizeAlertDays,
  reconcileAlerts,
  resolvePayloadTarget,
  sanitizePrayerSettings,
  shouldAlertFireNow,
  shouldOpenFullAlarmScreen,
} from './prayerLogic';

test('normalizeAlertDays migrates legacy Sunday 7 to JS Sunday 0 and deduplicates', () => {
  assert.deepEqual(normalizeAlertDays([6, 7, 1, 2, 3, 4, 5]), [0, 1, 2, 3, 4, 5, 6]);
  assert.deepEqual(normalizeAlertDays([7, 0, 5, 5, -1, 9]), [0, 5]);
  assert.equal(formatAlertDaysSummary([6, 7, 1, 2, 3, 4, 5]), 'يومياً');
  assert.equal(formatAlertDaysSummary([]), 'مرة واحدة');
  assert.equal(formatAlertDaysSummary([5, 6]), 'السبت، الجمعة');
});

test('clamping and sanitizing prayer settings handle bounds safely', () => {
  assert.equal(clampMinuteOffset(95), 60);
  assert.equal(clampMinuteOffset(-99), -60);
  assert.equal(clampPreAdhanOffset(-5), 0);
  assert.equal(clampPreAdhanOffset(45), 45);
  assert.equal(clampHijriOffset(10), 3);
  assert.equal(clampHijriOffset(-5), -3);

  const sanitized = sanitizePrayerSettings({
    method: 'INVALID' as never,
    madhab: 'Hanafi',
    offsets: { Fajr: 120, Sunrise: -2, Dhuhr: 0, Asr: 5, Maghrib: -80, Isha: 3 },
  });
  assert.equal(sanitized.method, 'auto');
  assert.equal(sanitized.madhab, 'Hanafi');
  assert.equal(sanitized.offsets.Fajr, 60);
  assert.equal(sanitized.offsets.Sunrise, -2);
  assert.equal(sanitized.offsets.Maghrib, -60);
});

test('computeNextPrayerCountdown rolls over to tomorrow Fajr after Isha', () => {
  const today = new Date(2026, 11, 27);
  const map = {
    Fajr: new Date(2026, 11, 27, 5, 10),
    Sunrise: new Date(2026, 11, 27, 6, 40),
    Dhuhr: new Date(2026, 11, 27, 12, 0),
    Asr: new Date(2026, 11, 27, 15, 0),
    Maghrib: new Date(2026, 11, 27, 17, 10),
    Isha: new Date(2026, 11, 27, 18, 30),
  };
  const tomorrowFajr = new Date(2026, 11, 28, 5, 11);
  const afterIsha = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 21, 0);

  const next = computeNextPrayerCountdown(map, tomorrowFajr, afterIsha);
  assert.equal(next.prayerKey, 'Fajr');
  assert.equal(next.isTomorrow, true);
  assert.equal(next.hours, 8);
  assert.equal(next.minutes, 11);
  assert.equal(next.label, 'الفجر بعد 8 س 11 د');
});

test('Sunrise is never treated as a full Adhan alarm, and pre-adhan offsets are reminders', () => {
  const sunriseAlert = buildPrayerAlertItem({
    id: 'sr1',
    prayerKey: 'Sunrise',
    nextPrayerDate: new Date(2026, 11, 28, 6, 45),
  });
  assert.equal(sunriseAlert.isAlarm, false);
  assert.equal(sunriseAlert.title, 'وقت الشروق');
  assert.equal(getPrayerAlertTitle('Sunrise'), 'وقت الشروق');
  assert.equal(getPrayerAlertBody('Sunrise', 0), 'حان الآن وقت الشروق');
  assert.equal(shouldOpenFullAlarmScreen(sunriseAlert), false);

  const fajrPre = buildPrayerAlertItem({
    id: 'f_pre',
    prayerKey: 'Fajr',
    nextPrayerDate: new Date(2026, 11, 28, 5, 15),
    offsetMinutes: 15,
  });
  assert.equal(fajrPre.hour, 5);
  assert.equal(fajrPre.minute, 0);
  assert.equal(fajrPre.isAlarm, false);
  assert.equal(formatPrayerAlertTimeDisplay('Fajr', 15), 'قبل أذان الفجر بـ 15 د');
  assert.equal(getPrayerAlertBody('Fajr', 15), 'بقي 15 دقيقة على أذان الفجر');
  assert.equal(shouldOpenFullAlarmScreen(fajrPre), false);

  const fajrExact = buildPrayerAlertItem({
    id: 'f_exact',
    prayerKey: 'Fajr',
    nextPrayerDate: new Date(2026, 11, 28, 5, 15),
    offsetMinutes: 0,
  });
  assert.equal(fajrExact.isAlarm, true);
  assert.equal(shouldOpenFullAlarmScreen(fajrExact), true);
});

test('reconcileAlerts upgrades legacy one-shot prayer alerts to daily recurring and updates times on city change', () => {
  const now = new Date(2026, 11, 27, 14, 0);
  const legacyPrayerAlert: AlertItem = {
    id: 'old_fajr',
    title: 'الفجر',
    timeDisplay: 'مع أذان الفجر',
    hour: 5,
    minute: 0,
    days: [],
    isActive: true,
    isPrayerBased: true,
    isAlarm: true,
    triggerDateTime: new Date(2026, 11, 27, 5, 0).toISOString(), // already elapsed today!
    relativePrayer: 'Fajr',
    offsetMinutes: 0,
    payload: 'حان الآن موعد صلاة الفجر',
  };
  const expiredCustom: AlertItem = {
    id: 'custom_once',
    title: 'أذكار الصباح',
    timeDisplay: '٧:٠٠ ص (مرة واحدة)',
    hour: 7,
    minute: 0,
    days: [],
    isActive: true,
    isPrayerBased: false,
    isAlarm: false,
    triggerDateTime: new Date(2026, 11, 27, 7, 0).toISOString(),
    offsetMinutes: 0,
    payload: 'أذكار الصباح',
  };

  const { alerts, changed } = reconcileAlerts(
    [legacyPrayerAlert, expiredCustom],
    (key) => {
      if (key === 'Fajr') return new Date(2026, 11, 28, 5, 42); // new city Fajr time
      return null;
    },
    now
  );

  assert.equal(changed, true);
  assert.equal(alerts[0].isActive, true);
  assert.deepEqual(alerts[0].days, [0, 1, 2, 3, 4, 5, 6]);
  assert.equal(alerts[0].hour, 5);
  assert.equal(alerts[0].minute, 42);
  assert.equal(alerts[1].isActive, false);
  assert.equal(alerts[1].triggerDateTime, null);
});

test('shouldAlertFireNow respects weekdays and one-shot date', () => {
  // 2026-12-27 is Sunday (getDay() === 0)
  const sunday = new Date(2026, 11, 27, 8, 30);
  const monday = new Date(2026, 11, 28, 8, 30);

  const fridayOnly: AlertItem = {
    id: 'fri',
    title: 'سورة الكهف',
    timeDisplay: '٨:٣٠ ص',
    hour: 8,
    minute: 30,
    days: [5],
    isActive: true,
    isPrayerBased: false,
    isAlarm: false,
    triggerDateTime: null,
    offsetMinutes: 0,
    payload: 'القرآن',
  };
  assert.equal(shouldAlertFireNow(fridayOnly, sunday), false);
  assert.equal(shouldAlertFireNow(fridayOnly, new Date(2027, 0, 1, 8, 30)), true); // Friday

  const tomorrowOnce: AlertItem = {
    ...fridayOnly,
    id: 'once',
    days: [],
    triggerDateTime: monday.toISOString(),
  };
  assert.equal(shouldAlertFireNow(tomorrowOnce, sunday), false);
  assert.equal(shouldAlertFireNow(tomorrowOnce, monday), true);
});

test('generateAlertId never collides even at identical timestamps', () => {
  const existing = new Set<string>();
  for (let i = 0; i < 100; i += 1) {
    const id = generateAlertId(existing, 1700000000000);
    assert.equal(existing.has(id), false);
    existing.add(id);
  }
});

test('calculateHijriDateAdjusted shifts safely at local noon', () => {
  const base = new Date(2026, 11, 27, 0, 5);
  const plusOne = calculateHijriDateAdjusted(1, base);
  assert.equal(plusOne.getDate(), 28);
  assert.equal(plusOne.getHours(), 12);
  const minusTwo = calculateHijriDateAdjusted(-2, base);
  assert.equal(minusTwo.getDate(), 25);
});

test('resolvePayloadTarget maps Morning/Evening Azkar and all reminder types directly', () => {
  assert.equal(resolvePayloadTarget('أذكار الصباح'), 'azkar-sabah');
  assert.equal(resolvePayloadTarget('أذكار المساء'), 'azkar-massa');
  assert.equal(resolvePayloadTarget('أذكار'), 'azkar');
  assert.equal(resolvePayloadTarget('ورد القرآن'), 'wird');
  assert.equal(resolvePayloadTarget('القرآن'), 'quran');
  assert.equal(resolvePayloadTarget('أحاديث'), 'hadith');
  assert.equal(resolvePayloadTarget('Fajr'), 'alerts');
  assert.equal(resolvePayloadTarget('عام'), 'home');
  assert.equal(resolvePayloadTarget('صيام الإثنين'), 'home');
});

