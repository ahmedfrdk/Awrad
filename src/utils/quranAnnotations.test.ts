import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyAyahAnnotations, computeCenteredScrollTop } from './quranAnnotations';
import { HighlightModel } from '../types/models';

const base: Omit<HighlightModel, 'id' | 'color' | 'note'> = {
  surahId: 28,
  ayahId: 15,
  page: 387,
  wordIndices: [],
};

test('classifyAyahAnnotations returns empty state for no items', () => {
  const res = classifyAyahAnnotations([]);
  assert.equal(res.hasNote, false);
  assert.equal(res.hasColorHighlight, false);
  assert.equal(res.isNoteOnly, false);
  assert.equal(res.highlightColor, 0);
  assert.equal(res.noteText, '');
});

test('classifyAyahAnnotations detects note-only entry (color === 0)', () => {
  const res = classifyAyahAnnotations([{ ...base, id: '28_15', color: 0, note: '  تدبّر عظيم  ' }]);
  assert.equal(res.hasNote, true);
  assert.equal(res.hasColorHighlight, false);
  assert.equal(res.isNoteOnly, true);
  assert.equal(res.highlightColor, 0);
  assert.equal(res.noteText, 'تدبّر عظيم');
});

test('classifyAyahAnnotations detects highlight-only entry', () => {
  const res = classifyAyahAnnotations([{ ...base, id: '28_15', color: 0xd9b96d, note: '   ' }]);
  assert.equal(res.hasNote, false);
  assert.equal(res.hasColorHighlight, true);
  assert.equal(res.isNoteOnly, false);
  assert.equal(res.highlightColor, 0xd9b96d);
});

test('classifyAyahAnnotations detects combined highlight and note', () => {
  const res = classifyAyahAnnotations([{ ...base, id: '28_15', color: 0x3b9d86, note: 'موضع حفظ' }]);
  assert.equal(res.hasNote, true);
  assert.equal(res.hasColorHighlight, true);
  assert.equal(res.isNoteOnly, false);
  assert.equal(res.highlightColor, 0x3b9d86);
  assert.equal(res.noteText, 'موضع حفظ');
});

test('computeCenteredScrollTop centers item and clamps cleanly', () => {
  assert.equal(computeCenteredScrollTop(400, 1000, 60, 2000), 830);
  assert.equal(computeCenteredScrollTop(400, 40, 60, 2000), 0);
  assert.equal(computeCenteredScrollTop(400, 1950, 60, 2000), 1600);
  assert.equal(computeCenteredScrollTop(500, 100, 60, 300), 0);
});
