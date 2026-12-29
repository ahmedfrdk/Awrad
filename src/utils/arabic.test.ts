import test from 'node:test';
import assert from 'node:assert/strict';
import { getNormalizedMatchRanges, getUthmaniHighlightRanges } from './arabic';
import { buildHizbIndex, RawQuranAyah } from './quranLogic';

test('getNormalizedMatchRanges highlights diacritized Uthmani Arabic matches cleanly', () => {
  const ayah = 'قُلْ هُوَ ٱللَّهُ أَحَدٌ';
  const ranges = getNormalizedMatchRanges(ayah, 'قل هو الله');
  assert.equal(ranges.length, 1);
  const [start, end] = ranges[0];
  assert.equal(ayah.slice(start, end), 'قُلْ هُوَ ٱللَّهُ');
});

test('getNormalizedMatchRanges matches superscript alef and multiple occurrences', () => {
  const ayah = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ ٱلرَّحْمَٰنُ';
  const ranges = getNormalizedMatchRanges(ayah, 'الرحمن');
  assert.equal(ranges.length, 2);
  assert.equal(ayah.slice(ranges[0][0], ranges[0][1]), 'ٱلرَّحْمَٰنِ');
  assert.equal(ayah.slice(ranges[1][0], ranges[1][1]), 'ٱلرَّحْمَٰنُ');
});

test('getNormalizedMatchRanges returns empty array on empty query or no match', () => {
  assert.deepEqual(getNormalizedMatchRanges('قُلْ هُوَ ٱللَّهُ أَحَدٌ', ''), []);
  assert.deepEqual(getNormalizedMatchRanges('قُلْ هُوَ ٱللَّهُ أَحَدٌ', 'موسى'), []);
});

test('getUthmaniHighlightRanges highlights Uthmani hamza, dagger-alef, and partial-word queries', () => {
  // User's exact example: Al-Alaq 9 and Al-Maun 1
  const alaq9 = 'أَرَءَيْتَ ٱلَّذِى يَنْهَىٰ';
  const r1 = getUthmaniHighlightRanges(alaq9, 'أرأيت الذي ينهى', 'أرأيت ال');
  assert.equal(r1.length, 1);
  assert.equal(alaq9.slice(r1[0][0], r1[0][1]), 'أَرَءَيْتَ ٱلَّذِى');

  const maun1 = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ أَرَءَيْتَ ٱلَّذِى يُكَذِّبُ بِٱلدِّينِ';
  const r2 = getUthmaniHighlightRanges(
    maun1,
    'بسم الله الرحمن الرحيم أرأيت الذي يكذب بالدين',
    'أرأيت ال'
  );
  assert.equal(r2.length, 1);
  assert.equal(maun1.slice(r2[0][0], r2[0][1]), 'أَرَءَيْتَ ٱلَّذِى');

  // Dagger-alef omission: السماوات <-> ٱلسَّمَٰوَٰتِ
  const kursiu = 'لَّهُۥ مَا فِى ٱلسَّمَٰوَٰتِ وَمَا فِى ٱلْأَرْضِ';
  const r3 = getUthmaniHighlightRanges(kursiu, 'له ما في السماوات وما في الأرض', 'السماوات');
  assert.equal(r3.length, 1);
  assert.equal(kursiu.slice(r3[0][0], r3[0][1]), 'ٱلسَّمَٰوَٰتِ');

  // Waw-alef orthography: الصلاة <-> ٱلصَّلَوٰةَ
  const baq43 = 'وَأَقِيمُوا۟ ٱلصَّلَوٰةَ وَءَاتُوا۟ ٱلزَّكَوٰةَ';
  const r4 = getUthmaniHighlightRanges(baq43, 'وأقيموا الصلاة وآتوا الزكاة', 'الصلاة');
  assert.equal(r4.length, 1);
  assert.equal(baq43.slice(r4[0][0], r4[0][1]), 'ٱلصَّلَوٰةَ');

  // Merged vocative: يا أيها الناس <-> يَٰٓأَيُّهَا ٱلنَّاسُ
  const baq21 = 'يَٰٓأَيُّهَا ٱلنَّاسُ ٱعْبُدُوا۟ رَبَّكُمُ';
  const r5 = getUthmaniHighlightRanges(baq21, 'يا أيها الناس اعبدوا ربكم', 'يا أيها الناس');
  assert.equal(r5.length, 1);
  assert.equal(baq21.slice(r5[0][0], r5[0][1]), 'يَٰٓأَيُّهَا ٱلنَّاسُ');

  // 3-to-1 fusion (Ta-Ha 20:94) and 2-to-1 fusion (Jinn 72:16)
  const taha94 = 'قَالَ يَبْنَؤُمَّ لَا تَأْخُذْ بِلِحْيَتِى';
  const r6 = getUthmaniHighlightRanges(taha94, 'قال يا ابن أم لا تأخذ بلحيتي', 'يا ابن أم');
  assert.equal(r6.length, 1);
  assert.equal(taha94.slice(r6[0][0], r6[0][1]), 'يَبْنَؤُمَّ');

  const jinn16 = 'وَأَلَّوِ ٱسْتَقَٰمُوا۟ عَلَى ٱلطَّرِيقَةِ';
  const r7 = getUthmaniHighlightRanges(jinn16, 'وأن لو استقاموا على الطريقة', 'وأن لو');
  assert.equal(r7.length, 1);
  assert.equal(jinn16.slice(r7[0][0], r7[0][1]), 'وَأَلَّوِ');

  // Direct character-level match stays exact when Uthmani matches directly
  const ikhlas = 'قُلْ هُوَ ٱللَّهُ أَحَدٌ';
  const r8 = getUthmaniHighlightRanges(ikhlas, 'قل هو الله أحد', 'قل هو الله');
  assert.equal(r8.length, 1);
  assert.equal(ikhlas.slice(r8[0][0], r8[0][1]), 'قُلْ هُوَ ٱللَّهُ');
});

test('buildHizbIndex extracts ordered first ayah for each hizb from hizbQuarter', () => {
  const mk = (s: number, a: number, p: number, j: number, h: number): RawQuranAyah => ({
    g: s * 100 + a,
    s,
    a,
    p,
    j,
    h,
    sj: false,
    u: '',
    c: '',
    b: 0,
  });

  const index = buildHizbIndex([
    mk(1, 1, 1, 1, 1),
    mk(2, 1, 2, 1, 1),
    mk(2, 26, 5, 1, 2),
    mk(2, 75, 11, 1, 5), // hizb 2
    mk(2, 92, 14, 1, 6),
    mk(2, 142, 22, 2, 9), // hizb 3
  ]);

  assert.deepEqual(index, [
    { hizb: 1, juz: 1, startPage: 1, startSurah: 1, startAyah: 1 },
    { hizb: 2, juz: 1, startPage: 11, startSurah: 2, startAyah: 75 },
    { hizb: 3, juz: 2, startPage: 22, startSurah: 2, startAyah: 142 },
  ]);
});
