import test from 'node:test';
import assert from 'node:assert/strict';
import {
  hasQcfV2SpikeFix,
  QCF4_ARTIFACT_OVERRIDE,
  QCF4_ARTIFACT_PALETTE_INDEX,
  shouldUseV4GlyphForClassicToken,
} from './qcfGlyphFixes';

test('defines the global QCF4 CPAL slot 14 transparent artifact override', () => {
  assert.equal(QCF4_ARTIFACT_PALETTE_INDEX, 14);
  assert.equal(QCF4_ARTIFACT_OVERRIDE, '14 #00000000');
});

test('patches the 4 verified QCF2 vertical spike defects for Classic mode', () => {
  const spikes: Array<[number, string]> = [
    [3, '\uFCB6'],
    [11, '\uFC72\uFC73'],
    [55, '\uFC4C'],
    [101, '\uFCCA'],
  ];

  for (const [page, token] of spikes) {
    assert.equal(hasQcfV2SpikeFix(page), true);
    assert.equal(shouldUseV4GlyphForClassicToken(page, token), true);
  }

  assert.equal(hasQcfV2SpikeFix(1), false);
  assert.equal(shouldUseV4GlyphForClassicToken(3, '\uFC56\uFC57'), false);
});
