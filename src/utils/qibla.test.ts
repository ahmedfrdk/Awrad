import test from 'node:test';
import assert from 'node:assert/strict';
import {
  adjustHeadingForScreenOrientation,
  calculateDistanceToKaabaKm,
  calculateQiblaBearing,
  cardinalDirectionArabic,
  findNearestCity,
  formatDistanceKm,
  formatLocationDisplayParts,
  getQiblaTurnGuidance,
  isAlignedToQibla,
  KAABA_LATITUDE,
  KAABA_LONGITUDE,
  lowPassSmoothAngle,
  shortestAngleDelta,
  unwrapAngle,
} from './qibla';

test('Qibla bearings match known reference cities', () => {
  assert.ok(Math.abs(calculateQiblaBearing(30.0444, 31.2357) - 136.1) < 1.5);
  assert.ok(Math.abs(calculateQiblaBearing(51.5074, -0.1278) - 119.0) < 1.5);
  assert.ok(Math.abs(calculateQiblaBearing(24.7136, 46.6753) - 244.0) < 1.5);
  assert.ok(Math.abs(calculateQiblaBearing(-6.2088, 106.8456) - 295.2) < 1.5);
});

test('Distance to Kaaba is zero at exact coordinates', () => {
  assert.ok(calculateDistanceToKaabaKm(KAABA_LATITUDE, KAABA_LONGITUDE) < 0.05);
  assert.equal(formatDistanceKm(0.45), '450 م');
  assert.equal(formatDistanceKm(12.34), '12.3 كم');
  assert.equal(formatDistanceKm(1285.2), '1285 كم');
});

test('Arabic cardinal directions resolve cleanly', () => {
  assert.equal(cardinalDirectionArabic(0), 'شمال');
  assert.equal(cardinalDirectionArabic(136), 'جنوب شرق');
  assert.equal(cardinalDirectionArabic(270), 'غرب');
});

test('shortestAngleDelta and lowPassSmoothAngle cross 359 <-> 0 without spin-back', () => {
  assert.equal(shortestAngleDelta(355, 5), 10);
  assert.equal(shortestAngleDelta(5, 355), -10);
  assert.equal(shortestAngleDelta(0, 180), 180);
  assert.equal(shortestAngleDelta(180, 0), 180);

  const smoothed = lowPassSmoothAngle(355, 5, 0.5);
  assert.equal(smoothed, 0);
  const smoothedBack = lowPassSmoothAngle(2, 358, 0.5);
  assert.equal(smoothedBack, 0);
});

test('unwrapAngle keeps continuous angle progression across north', () => {
  assert.equal(unwrapAngle(null, 358), 358);
  assert.equal(unwrapAngle(358, 2), 362);
  assert.equal(unwrapAngle(362, 358), 358);
  assert.equal(unwrapAngle(2, 356), -4);
});

test('isAlignedToQibla and getQiblaTurnGuidance provide accurate cues', () => {
  assert.equal(isAlignedToQibla(134, 136, 5), true);
  assert.equal(isAlignedToQibla(358, 2, 5), true);
  assert.equal(isAlignedToQibla(100, 136, 5), false);

  const turnRight = getQiblaTurnGuidance(100, 136, 5);
  assert.equal(turnRight.direction, 'right');
  assert.equal(turnRight.absDeg, 36);

  const turnLeft = getQiblaTurnGuidance(170, 136, 5);
  assert.equal(turnLeft.direction, 'left');
  assert.equal(turnLeft.absDeg, 34);

  const aligned = getQiblaTurnGuidance(135, 136, 5);
  assert.equal(aligned.direction, 'aligned');
  assert.equal(aligned.absDeg, 0);
});

test('adjustHeadingForScreenOrientation compensates rotated displays', () => {
  assert.equal(adjustHeadingForScreenOrientation(10, 0), 10);
  assert.equal(adjustHeadingForScreenOrientation(10, 90), 100);
  assert.equal(adjustHeadingForScreenOrientation(300, 90), 30);
  assert.equal(adjustHeadingForScreenOrientation(10, -90), 280);
});

test('findNearestCity matches offline bundled cities and respects maxDistanceKm', () => {
  const sample = [
    { city: 'القاهرة', country: 'مصر', isoCode: 'EG', lat: 30.0444, long: 31.2357 },
    { city: 'الرياض', country: 'السعودية', isoCode: 'SA', lat: 24.7136, long: 46.6753 },
  ];
  assert.equal(findNearestCity(30.05, 31.24, sample)?.city, 'القاهرة');
  assert.equal(findNearestCity(24.7, 46.7, sample)?.city, 'الرياض');
  assert.equal(findNearestCity(0, 0, sample, 180), null);
});

test('formatLocationDisplayParts prevents mixed Arabic/English city labels', () => {
  assert.deepEqual(
    formatLocationDisplayParts({ city: 'القاهرة، مصر', country: 'Egypt' }),
    { primary: 'القاهرة', secondary: 'مصر', sheetKey: 'القاهرة، مصر' }
  );
  assert.deepEqual(
    formatLocationDisplayParts({ city: 'القاهرة', country: 'مصر' }),
    { primary: 'القاهرة', secondary: 'مصر', sheetKey: 'القاهرة، مصر' }
  );
  assert.deepEqual(
    formatLocationDisplayParts({ city: 'مكة المكرمة', country: 'Saudi Arabia' }),
    { primary: 'مكة المكرمة', secondary: '', sheetKey: 'مكة المكرمة' }
  );
  assert.deepEqual(
    formatLocationDisplayParts({ city: '30.04°، 31.24°', country: 'إحداثيات GPS' }),
    { primary: '30.04°', secondary: '31.24°', sheetKey: '30.04°، 31.24°' }
  );
});
