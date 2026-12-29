import assert from 'node:assert/strict';
import test from 'node:test';
import {
  TOUR_STEPS,
  clampCutoutRect,
  computeSpotlightPlacement,
  shouldShowOnboarding,
} from './onboarding';

test('shouldShowOnboarding triggers only when completion flag is missing or not true', () => {
  assert.equal(shouldShowOnboarding(null), true);
  assert.equal(shouldShowOnboarding(undefined), true);
  assert.equal(shouldShowOnboarding('false'), true);
  assert.equal(shouldShowOnboarding('true'), false);
});

test('TOUR_STEPS cover core screens with unique ids and non-empty Arabic copy', () => {
  const ids = new Set(TOUR_STEPS.map((s) => s.id));
  assert.equal(ids.size, TOUR_STEPS.length);
  assert.ok(TOUR_STEPS.length >= 6);
  for (const step of TOUR_STEPS) {
    assert.ok(step.anchor.length > 0);
    assert.ok(step.title.length > 0);
    assert.ok(step.description.length > 0);
    assert.ok(step.actionHint.length > 0);
  }
});

test('computeSpotlightPlacement places tooltip below top targets and above bottom nav targets', () => {
  const topTarget = { top: 60, left: 20, right: 160, bottom: 104, width: 140, height: 44 };
  const below = computeSpotlightPlacement(topTarget, 390, 844, 340, 190);
  assert.equal(below.arrowPosition, 'top');
  assert.ok(below.top >= topTarget.bottom);
  assert.ok(below.left >= 16 && below.left + 340 <= 390 - 16);

  const bottomTarget = { top: 780, left: 260, right: 338, bottom: 844, width: 78, height: 64 };
  const above = computeSpotlightPlacement(bottomTarget, 390, 844, 340, 190);
  assert.equal(above.arrowPosition, 'bottom');
  assert.ok(above.top + 190 <= bottomTarget.top);
  assert.ok(above.left >= 16 && above.left + 340 <= 390 - 16);
});

test('clampCutoutRect pads target rect while staying inside viewport margins', () => {
  const rect = clampCutoutRect(
    { top: 2, left: 0, right: 392, bottom: 845, width: 392, height: 843 },
    390,
    844,
    8
  );
  assert.equal(rect.left, 4);
  assert.equal(rect.top, 4);
  assert.ok(rect.left + rect.width <= 386);
  assert.ok(rect.top + rect.height <= 840);
});
