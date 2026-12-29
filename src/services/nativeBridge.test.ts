import assert from 'node:assert/strict';
import test from 'node:test';
import { buildNativeSyncPayload, parseAlarmHealthJson } from './nativeBridge';
import { DEFAULT_PRAYER_SETTINGS } from '../utils/prayerLogic';

test('buildNativeSyncPayload normalizes weekdays, pre-adhan alarms, Sunrise, and one-shot dates', () => {
  const payload = buildNativeSyncPayload({
    notificationsEnabled: true,
    location: {
      lat: 30.0444,
      long: 31.2357,
      city: 'القاهرة، مصر',
      country: 'Egypt',
      isoCode: 'EG',
    },
    settings: {
      method: 'Egyptian',
      madhab: 'Shafi',
      offsets: { ...DEFAULT_PRAYER_SETTINGS.offsets, Fajr: 2 },
    },
    hijriOffsetDays: 5, // should clamp to 3
    selectedAdhanSound: 'adhan_3',
    wirdCompletedDateIso: '2026-12-28',
    alerts: [
      {
        id: 'al_fajr',
        title: 'الفجر',
        timeDisplay: 'مع أذان الفجر',
        hour: 5,
        minute: 10,
        days: [7, 1, 2], // legacy 7 -> 0
        isActive: true,
        isPrayerBased: true,
        isAlarm: true,
        triggerDateTime: null,
        relativePrayer: 'Fajr',
        offsetMinutes: 0,
        payload: 'حان الآن موعد صلاة الفجر',
        silent: true, // prayer alerts must always stay non-silent
      },
      {
        id: 'al_dhuhr_pre',
        title: 'الظهر',
        timeDisplay: 'قبل أذان الظهر بـ 10 د',
        hour: 11,
        minute: 50,
        days: [0, 1, 2, 3, 4, 5, 6],
        isActive: true,
        isPrayerBased: true,
        isAlarm: true, // must become false because offsetMinutes > 0
        triggerDateTime: null,
        relativePrayer: 'Dhuhr',
        offsetMinutes: 10,
        payload: 'بقي 10 دقيقة على أذان الظهر',
      },
      {
        id: 'al_sunrise',
        title: 'وقت الشروق',
        timeDisplay: 'عند وقت الشروق',
        hour: 6,
        minute: 35,
        days: [0, 1, 2, 3, 4, 5, 6],
        isActive: true,
        isPrayerBased: true,
        isAlarm: true, // Sunrise must never be a full Adhan alarm
        triggerDateTime: null,
        relativePrayer: 'Sunrise',
        offsetMinutes: 0,
        payload: 'حان الآن وقت الشروق',
      },
      {
        id: 'al_once',
        title: 'أذكار',
        timeDisplay: '٩:٠٠ م (مرة واحدة)',
        hour: 21,
        minute: 0,
        days: [],
        isActive: true,
        isPrayerBased: false,
        isAlarm: false,
        triggerDateTime: '2026-12-28T21:00:00.000Z',
        relativePrayer: null,
        offsetMinutes: 0,
        payload: 'أذكار',
        silent: true,
      },
    ],
  });

  assert.equal(payload.hijriOffsetDays, 3);
  assert.equal(payload.selectedAdhanSound, 'adhan_3');
  assert.equal(payload.wirdCompletedDateIso, '2026-12-28');
  assert.equal(payload.offsets.Fajr, 2);

  const [fajr, dhuhrPre, sunrise, once] = payload.alerts;
  assert.deepEqual(fajr.days, [0, 1, 2]);
  assert.equal(fajr.isAlarm, true);
  assert.equal(dhuhrPre.isAlarm, false);
  assert.equal(dhuhrPre.offsetMinutes, 10);
  assert.equal(sunrise.isAlarm, false);
  assert.equal(typeof once.oneShotDateIso, 'string');
  assert.match(once.oneShotDateIso!, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(fajr.silent, false);
  assert.equal(once.silent, true);
});

test('parseAlarmHealthJson computes issueCount and allHealthy safely', () => {
  const report = parseAlarmHealthJson(
    JSON.stringify({
      notificationsGranted: true,
      exactAlarmsGranted: false,
      fullScreenIntentGranted: true,
      batteryOptimizationIgnored: false,
      manufacturerName: 'Xiaomi',
      oemBrandTitle: 'إعدادات شاومي',
      oemSteps: ['خطوة ١', 'خطوة ٢'],
      sdkInt: 34,
      scheduledAlarmCount: 84,
      nextAlarmTriggerMillis: 1798500000000,
      nextAlarmTitle: 'أذان الفجر',
      lastSyncAtMillis: 1798490000000,
      lastSyncError: '',
      lastSyncExact: false,
    })
  );
  assert.ok(report);
  assert.equal(report.isAndroid, true);
  assert.equal(report.allHealthy, false);
  assert.equal(report.issueCount, 2);
  assert.equal(report.oemSteps.length, 2);
  assert.equal(report.scheduledAlarmCount, 84);
  assert.equal(report.nextAlarmTriggerMillis, 1798500000000);
  assert.equal(report.nextAlarmTitle, 'أذان الفجر');
  assert.equal(report.lastSyncAtMillis, 1798490000000);
  assert.equal(report.lastSyncError, '');
  assert.equal(report.lastSyncExact, false);
  assert.equal(parseAlarmHealthJson('not-json'), null);
});

test('parseLocationStatusJson parses Android location status safely', async () => {
  const { parseLocationStatusJson } = await import('./nativeBridge');
  const status = parseLocationStatusJson(
    JSON.stringify({
      permissionGranted: true,
      gpsEnabled: false,
      canRequestRationale: false,
      sdkInt: 34,
    })
  );
  assert.ok(status);
  assert.equal(status.isAndroid, true);
  assert.equal(status.permissionGranted, true);
  assert.equal(status.gpsEnabled, false);
  assert.equal(status.sdkInt, 34);
  assert.equal(parseLocationStatusJson('bad-json'), null);
  assert.equal(parseLocationStatusJson(''), null);
});

test('parseLocationResultDetail handles success objects, JSON strings, and error codes', async () => {
  const { parseLocationResultDetail } = await import('./nativeBridge');
  const okObj = parseLocationResultDetail({
    ok: true,
    lat: 30.0444,
    long: 31.2357,
    accuracy: 25,
    source: 'network',
  });
  assert.deepEqual(okObj, {
    ok: true,
    lat: 30.0444,
    long: 31.2357,
    accuracy: 25,
    source: 'network',
  });

  const gpsErr = parseLocationResultDetail(JSON.stringify({ ok: false, errorCode: 'GPS_DISABLED' }));
  assert.deepEqual(gpsErr, { ok: false, errorCode: 'GPS_DISABLED' });

  const unknownErr = parseLocationResultDetail({ ok: false, errorCode: 'WEIRD_CODE' });
  assert.deepEqual(unknownErr, { ok: false, errorCode: 'UNAVAILABLE' });

  const badCoords = parseLocationResultDetail({ ok: true, lat: 'NaN', long: 31 });
  assert.deepEqual(badCoords, { ok: false, errorCode: 'UNAVAILABLE' });
});

test('parseCompassEventDetail parses live native compass readings and rejects invalid payloads', async () => {
  const { parseCompassEventDetail } = await import('./nativeBridge');
  const live = parseCompassEventDetail({
    azimuthDeg: 136.4,
    hasSensor: true,
    isTrueNorth: true,
    needsCalibration: false,
  });
  assert.deepEqual(live, {
    azimuthDeg: 136.4,
    hasSensor: true,
    isTrueNorth: true,
    needsCalibration: false,
  });

  const fromStr = parseCompassEventDetail(
    JSON.stringify({ azimuthDeg: 22.5, hasSensor: true, isTrueNorth: false, needsCalibration: true })
  );
  assert.deepEqual(fromStr, {
    azimuthDeg: 22.5,
    hasSensor: true,
    isTrueNorth: false,
    needsCalibration: true,
  });

  const missing = parseCompassEventDetail({ hasSensor: false });
  assert.deepEqual(missing, {
    azimuthDeg: 0,
    hasSensor: false,
    isTrueNorth: false,
    needsCalibration: false,
  });

  assert.equal(parseCompassEventDetail({ hasSensor: true, azimuthDeg: 'oops' }), null);
  assert.equal(parseCompassEventDetail('not-json'), null);
  assert.equal(parseCompassEventDetail(null), null);
});

