import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampZoomOffset,
  clampZoomScale,
  computePinchTransform,
  computeWheelZoomTransform,
  shouldSnapResetZoom,
} from './zoomMath';

test('clampZoomScale keeps scale within [1, 3]', () => {
  assert.equal(clampZoomScale(0.5), 1);
  assert.equal(clampZoomScale(1.8), 1.8);
  assert.equal(clampZoomScale(4.2), 3);
  assert.equal(clampZoomScale(Number.NaN), 1);
});

test('clampZoomOffset resets to origin at 1x and clamps at higher scales', () => {
  assert.deepEqual(clampZoomOffset(1, 50, -40, 400, 800), { x: 0, y: 0 });
  // At 2x on a 400x800 frame, maxX = 200, maxY = 400
  assert.deepEqual(clampZoomOffset(2, 260, -500, 400, 800), { x: 200, y: -400 });
  assert.deepEqual(clampZoomOffset(2, -120, 180, 400, 800), { x: -120, y: 180 });
});

test('computePinchTransform zooms centered when pinching around frame center', () => {
  const rect = { left: 0, top: 0, width: 400, height: 800 };
  const result = computePinchTransform({
    startScale: 1,
    startOffset: { x: 0, y: 0 },
    startDist: 100,
    currentDist: 200,
    startMid: { x: 200, y: 400 },
    currentMid: { x: 200, y: 400 },
    rect,
  });
  assert.equal(result.scale, 2);
  assert.deepEqual(result.offset, { x: 0, y: 0 });
});

test('computePinchTransform keeps off-center focal point anchored', () => {
  const rect = { left: 0, top: 0, width: 400, height: 800 };
  const result = computePinchTransform({
    startScale: 1,
    startOffset: { x: 0, y: 0 },
    startDist: 100,
    currentDist: 200,
    startMid: { x: 300, y: 400 },
    currentMid: { x: 300, y: 400 },
    rect,
  });
  assert.equal(result.scale, 2);
  // Focal point +100px right of center shifts offset -100px so it stays under fingers
  assert.deepEqual(result.offset, { x: -100, y: 0 });
});

test('computeWheelZoomTransform snaps to origin when returning to 1x', () => {
  const rect = { left: 0, top: 0, width: 400, height: 800 };
  const result = computeWheelZoomTransform({
    currentScale: 1.5,
    currentOffset: { x: 40, y: -30 },
    targetScale: 0.9,
    focalPoint: { x: 300, y: 200 },
    rect,
  });
  assert.equal(result.scale, 1);
  assert.deepEqual(result.offset, { x: 0, y: 0 });
});

test('shouldSnapResetZoom flags scales close to 1x', () => {
  assert.equal(shouldSnapResetZoom(1.03), true);
  assert.equal(shouldSnapResetZoom(1.15), false);
});
