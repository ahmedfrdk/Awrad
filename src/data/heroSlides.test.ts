import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HERO_SLIDES,
  getInitialHeroSlideIndex,
  pickSlideIndexForMosque,
} from './heroSlides';

test('HERO_SLIDES contains 3 distinct slides for each of the 3 Holy Mosques', () => {
  assert.equal(HERO_SLIDES.length, 9);
  for (const id of ['haram', 'nabawi', 'aqsa'] as const) {
    const group = HERO_SLIDES.filter((s) => s.mosqueId === id);
    assert.equal(group.length, 3);
    assert.equal(new Set(group.map((s) => s.src)).size, 3);
  }
});

test('getInitialHeroSlideIndex matches dawn, day, and night moods', () => {
  assert.equal(HERO_SLIDES[getInitialHeroSlideIndex(6)].timeSlot, 'dawn');
  assert.equal(HERO_SLIDES[getInitialHeroSlideIndex(11)].timeSlot, 'day');
  assert.equal(HERO_SLIDES[getInitialHeroSlideIndex(22)].timeSlot, 'night');
});

test('pickSlideIndexForMosque switches mosque or cycles through its 3 photos', () => {
  const firstNabawi = pickSlideIndexForMosque(0, 'nabawi');
  assert.equal(HERO_SLIDES[firstNabawi].mosqueId, 'nabawi');

  const secondNabawi = pickSlideIndexForMosque(firstNabawi, 'nabawi');
  assert.equal(HERO_SLIDES[secondNabawi].mosqueId, 'nabawi');
  assert.notEqual(secondNabawi, firstNabawi);

  const thirdNabawi = pickSlideIndexForMosque(secondNabawi, 'nabawi');
  assert.equal(HERO_SLIDES[thirdNabawi].mosqueId, 'nabawi');
  assert.notEqual(thirdNabawi, firstNabawi);
  assert.notEqual(thirdNabawi, secondNabawi);
});
