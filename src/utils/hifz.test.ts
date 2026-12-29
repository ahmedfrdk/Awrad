import assert from 'node:assert/strict';
import test from 'node:test';
import { advanceHifzCursor, clampHifzRange, shouldHideAyahInHifz } from './hifz.ts';

test('clampHifzRange orders swapped bounds and clamps within surah verse count', () => {
  assert.deepEqual(clampHifzRange(5, 2, 7), { startAyah: 2, endAyah: 5 });
  assert.deepEqual(clampHifzRange(-3, 99, 7), { startAyah: 1, endAyah: 7 });
  assert.deepEqual(clampHifzRange(3, 3, 7), { startAyah: 3, endAyah: 3 });
});

test('advanceHifzCursor steps through range, loops accurately, and finishes finite loops', () => {
  const cfg = { surah: 1, startAyah: 2, endAyah: 4, repeatsPerAyah: 2, rangeLoops: 2 };
  assert.deepEqual(advanceHifzCursor(cfg, 2, 1), { nextAyah: 3, nextLoop: 1, done: false });
  assert.deepEqual(advanceHifzCursor(cfg, 4, 1), { nextAyah: 2, nextLoop: 2, done: false });
  assert.deepEqual(advanceHifzCursor(cfg, 4, 2), { nextAyah: 2, nextLoop: 2, done: true });

  const infCfg = { ...cfg, rangeLoops: 0 };
  assert.deepEqual(advanceHifzCursor(infCfg, 4, 5), { nextAyah: 2, nextLoop: 6, done: false });
});

test('shouldHideAyahInHifz respects global toggle and per-ayah reveals', () => {
  const revealed = new Set(['1_2']);
  assert.equal(shouldHideAyahInHifz(false, revealed, '1_1'), false);
  assert.equal(shouldHideAyahInHifz(true, revealed, '1_1'), true);
  assert.equal(shouldHideAyahInHifz(true, revealed, '1_2'), false);
});
