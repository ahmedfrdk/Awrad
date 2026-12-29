import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildHadithSnippet,
  formatHadithCountLabel,
  formatHadithForShare,
  getHadithHighlightRanges,
  getHadithOfDayIndex,
  rankOnlineHadithResults,
  splitByHighlightQuery,
  splitHadithIsnad,
  splitHadithTextForHighlight,
} from './hadithUtils';

test('splitHadithIsnad separates classic Bukhari Isnad from Matn cleanly', () => {
  const sample =
    'حَدَّثَنَا الْحُمَيْدِيُّ عَبْدُ اللَّهِ بْنُ الزُّبَيْرِ ، قَالَ : حَدَّثَنَا سُفْيَانُ ، قَالَ : سَمِعْتُ عُمَرَ بْنَ الْخَطَّابِ رَضِيَ اللَّهُ عَنْهُ عَلَى الْمِنْبَرِ، قَالَ : سَمِعْتُ رَسُولَ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ، يَقُولُ : "إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى"';
  const res = splitHadithIsnad(sample);
  assert.ok(res.isnad && res.isnad.includes('الْحُمَيْدِيُّ'));
  assert.ok(res.matn.startsWith('"إِنَّمَا الْأَعْمَالُ'));
  assert.ok(res.narrator && res.narrator.includes('عُمَرَ'));
});

test('splitHadithIsnad preserves dialogue question inside Matn when preceded by companion attribution', () => {
  const sample =
    'حَدَّثَنَا سَعِيدُ بْنُ يَحْيَى، عَنْ أَبِي بُرْدَةَ، عَنْ أَبِي مُوسَى ـ رضى الله عنه ـ قَالَ قَالُوا يَا رَسُولَ اللَّهِ أَىُّ الإِسْلاَمِ أَفْضَلُ قَالَ ‏"‏ مَنْ سَلِمَ الْمُسْلِمُونَ مِنْ لِسَانِهِ وَيَدِهِ ‏"‏‏.‏';
  const res = splitHadithIsnad(sample);
  assert.ok(res.isnad && res.isnad.includes('سَعِيدُ بْنُ يَحْيَى'));
  assert.ok(res.matn.includes('يَا رَسُولَ اللَّهِ'));
  assert.ok(res.matn.includes('مَنْ سَلِمَ الْمُسْلِمُونَ'));
  assert.ok(res.narrator && res.narrator.includes('أَبِي مُوسَى'));
});

test('splitHadithIsnad keeps ambiguous text completely intact', () => {
  const plain = 'الدين النصيحة قلنا لمن قال لله ولكتابه ولرسوله.';
  const res = splitHadithIsnad(plain);
  assert.equal(res.isnad, null);
  assert.equal(res.matn, plain);
});

test('splitHadithIsnad handles Nawawi40 H1, H5 (قالت), and H21 (سفيان) cleanly', () => {
  const h1 =
    'عَنْ أَمِيرِ الْمُؤْمِنِينَ أَبِي حَفْصٍ عُمَرَ بْنِ الْخَطَّابِ رَضِيَ اللهُ عَنْهُ قَالَ: سَمِعْتُ رَسُولَ اللَّهِ صلى الله عليه وسلم يَقُولُ: "إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى، فَمَنْ كَانَتْ هِجْرَتُهُ إِلَى اللهِ وَرَسُولِهِ فَهِجْرَتُهُ إِلَى اللهِ وَرَسُولِهِ"';
  const r1 = splitHadithIsnad(h1);
  assert.ok(r1.narrator && r1.narrator.includes('عُمَرَ بْنِ الْخَطَّابِ'));
  assert.ok(r1.matn.startsWith('"إِنَّمَا'));

  const h5 =
    'عَنْ أُمِّ الْمُؤْمِنِينَ أُمِّ عَبْدِ اللَّهِ عَائِشَةَ رَضِيَ اللَّهُ عَنْهَا، قَالَتْ: قَالَ: رَسُولُ اللَّهِ صلى الله عليه وسلم "مَنْ أَحْدَثَ فِي أَمْرِنَا هَذَا مَا لَيْسَ مِنْهُ فَهُوَ رَدٌّ".';
  const r5 = splitHadithIsnad(h5);
  assert.ok(r5.matn.startsWith('"مَنْ أَحْدَثَ'));
  assert.equal(r5.matn.startsWith('َتْ'), false);

  const h21 =
    'عَنْ أَبِي عَمْرٍو وَقِيلَ: أَبِي عَمْرَةَ سُفْيَانَ بْنِ عَبْدِ اللَّهِ رَضِيَ اللهُ عَنْهُ قَالَ: "قُلْت: يَا رَسُولَ اللَّهِ! قُلْ لِي فِي الْإِسْلَامِ قَوْلًا"';
  const r21 = splitHadithIsnad(h21);
  assert.ok(r21.narrator && r21.narrator.includes('سُفْيَانَ بْنِ عَبْدِ اللَّهِ'));
  assert.ok(r21.matn.startsWith('"قُلْت'));
});

test('formatHadithCountLabel formats accurate Arabic count grammar', () => {
  assert.equal(formatHadithCountLabel(1), 'حديث واحد');
  assert.equal(formatHadithCountLabel(2), 'حديثان');
  assert.equal(formatHadithCountLabel(7), '٧ أحاديث');
  assert.equal(formatHadithCountLabel(42), '٤٢ حديثاً');
  assert.equal(formatHadithCountLabel(100), '١٠٠ حديث');
  assert.equal(formatHadithCountLabel(1896), '١٨٩٦ حديثاً');
});

test('getHadithOfDayIndex is deterministic and bounded', () => {
  const d = new Date(2026, 11, 26);
  const idx = getHadithOfDayIndex(42, d);
  assert.ok(idx >= 0 && idx < 42);
  assert.equal(idx, getHadithOfDayIndex(42, d));
});

test('formatHadithForShare includes attribution and Arabic-Indic number', () => {
  const out = formatHadithForShare({
    text: 'إنما الأعمال بالنيات',
    narrator: 'عمر بن الخطاب',
    number: 1,
    source: 'الأربعون النووية',
  });
  assert.ok(out.includes('عن عمر بن الخطاب'));
  assert.ok(out.includes('الأربعون النووية'));
  assert.ok(out.includes('رقم ١'));
});

test('splitByHighlightQuery highlights diacritics-insensitive matches safely', () => {
  const segs = splitByHighlightQuery('إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ', 'الاعمال');
  assert.equal(segs.some((s) => s.highlighted && s.text.includes('الْأَعْمَالُ')), true);
});

test('getHadithHighlightRanges highlights exact prefixes and multi-word fallbacks safely', () => {
  const text1 = 'عَنْ عُمَرَ قَالَ: «إِنَّمَا الْأَعْمَالُ بِالنِّيَّةِ»';
  const segsPrefix = splitHadithTextForHighlight(text1, 'انما الا');
  assert.equal(segsPrefix.some((s) => s.highlighted && s.text.includes('إِنَّمَا الْأَ')), true);

  // Variant spelling ("بالنيات" vs "بالنية"): still highlights matching words "إنما" and "الأعمال"
  const segsFallback = splitHadithTextForHighlight(text1, 'إنما الأعمال بالنيات');
  assert.equal(segsFallback.some((s) => s.highlighted && s.text.includes('إِنَّمَا')), true);
  assert.equal(segsFallback.some((s) => s.highlighted && s.text.includes('الْأَعْمَالُ')), true);

  // Short 2-char token "لا" must NOT highlight inside "الْإِسْلَامُ"
  const textIslam = 'بُنِيَ الْإِسْلَامُ عَلَى خَمْسٍ';
  const ranges = getHadithHighlightRanges(textIslam, 'لا يؤمن');
  assert.equal(ranges.length, 0);
});

test('buildHadithSnippet centers excerpt around deep matches', () => {
  const filler = 'عَنْ أَبِي هُرَيْرَةَ رَضِيَ اللَّهُ عَنْهُ أَنَّ النَّبِيَّ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ حَدَّثَ بِحَدِيثٍ طَوِيلٍ جِدًّا '.repeat(4);
  const longText = `${filler} وَإِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ لِكُلِّ امْرِئٍ مَا نَوَى.`;
  const snippet = buildHadithSnippet(longText, 'انما الاعمال', 180);
  assert.ok(snippet.startsWith('…'));
  assert.ok(snippet.includes('الْأَعْمَالُ'));
});

test('rankOnlineHadithResults prioritizes exact normalized phrase matches', () => {
  const items = [
    { id: '1', title: 'حديث آخر', hadithText: 'إن تفرقكم في هذه الشعاب إنما ذلكم من الشيطان' },
    { id: '2', title: 'ما من الأنبياء نبي إلا أعطي', hadithText: 'قال النبي صلى الله عليه وسلم ذلك' },
    { id: '3', title: 'إنما الأعمال بالنيات', hadithText: 'سَمِعْتُ رَسُولَ اللَّهِ يَقُولُ: «إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ»' },
  ];
  const ranked = rankOnlineHadithResults(items, 'انما الا');
  assert.equal(ranked[0].id, '3');
});

