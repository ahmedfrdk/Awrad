import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildLocationErrorFeedback,
  buildStatusWarningFeedback,
  mapBrowserGeolocationError,
} from './locationError';

test('buildLocationErrorFeedback provides Android-specific recovery actions', () => {
  const gpsOff = buildLocationErrorFeedback('GPS_DISABLED', { isAndroid: true });
  assert.equal(gpsOff.action, 'open_gps_settings');
  assert.equal(gpsOff.actionLabel, 'تشغيل الموقع');

  const permDenied = buildLocationErrorFeedback('PERMISSION_DENIED_PERMANENT', {
    isAndroid: true,
  });
  assert.equal(permDenied.action, 'open_app_settings');
  assert.equal(permDenied.actionLabel, 'فتح إعدادات التطبيق');

  const timeout = buildLocationErrorFeedback('TIMEOUT', { isAndroid: true });
  assert.equal(timeout.action, 'retry');
});

test('buildLocationErrorFeedback provides safe web recovery actions', () => {
  const permDenied = buildLocationErrorFeedback('PERMISSION_DENIED', { isAndroid: false });
  assert.equal(permDenied.action, 'manual_search');

  const gpsOff = buildLocationErrorFeedback('GPS_DISABLED', { isAndroid: false });
  assert.equal(gpsOff.action, 'retry');
});

test('buildStatusWarningFeedback warns only when permission is granted but GPS is off', () => {
  assert.equal(buildStatusWarningFeedback(null), null);
  assert.equal(
    buildStatusWarningFeedback({
      isAndroid: true,
      permissionGranted: false,
      gpsEnabled: false,
      canRequestRationale: true,
      sdkInt: 34,
    }),
    null
  );
  const warning = buildStatusWarningFeedback({
    isAndroid: true,
    permissionGranted: true,
    gpsEnabled: false,
    canRequestRationale: false,
    sdkInt: 34,
  });
  assert.ok(warning);
  assert.equal(warning.code, 'GPS_DISABLED');
  assert.equal(warning.action, 'open_gps_settings');
});

test('mapBrowserGeolocationError maps standard GeolocationPositionError codes', () => {
  assert.equal(mapBrowserGeolocationError(1), 'PERMISSION_DENIED');
  assert.equal(mapBrowserGeolocationError(2), 'UNAVAILABLE');
  assert.equal(mapBrowserGeolocationError(3), 'TIMEOUT');
});
