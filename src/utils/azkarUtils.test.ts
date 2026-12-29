import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildAzkarSnippet,
  buildDailyDhikrPool,
  computeCategoryProgress,
  createDefaultTasbeehState,
  filterAzkarCategories,
  formatAzkarCountLabel,
  getTodayDateKey,
  isQuranicAzkarEntry,
  normalizeTasbeehState,
  parseZikrSegments,
  recordTasbeehTap,
  resetCurrentTasbeeh,
  resolveCountsForToday,
  searchAzkarItems,
  stripAzkarBraces,
} from './azkarUtils';

test('parseZikrSegments splits header markers cleanly', () => {
  const segs = parseZikrSegments('{دُعَاءُ الخُرُوجِ} غُفْرَانَكَ.');
  assert.deepEqual(segs, [
    { type: 'header', text: 'دُعَاءُ الخُرُوجِ' },
    { type: 'body', text: 'غُفْرَانَكَ.' },
  ]);
});

test('stripAzkarBraces removes literal curly braces for copy and share', () => {
  assert.equal(stripAzkarBraces('{الذكر قبل الوضوء} بِسْمِ اللهِ.'), 'الذكر قبل الوضوء\nبِسْمِ اللهِ.');
  assert.equal(stripAzkarBraces('سُبْحَانَ اللهِ'), 'سُبْحَانَ اللهِ');
});

test('getTodayDateKey formats local date YYYY-MM-DD', () => {
  const d = new Date(2026, 0, 5);
  assert.equal(getTodayDateKey(d), '2026-01-05');
});

test('resolveCountsForToday restores saved counts on same day and resets stale day', () => {
  const items = [
    { text: 'a', count: 3 },
    { text: 'b', count: 1 },
  ];
  assert.deepEqual(
    resolveCountsForToday(items, { date: '2026-12-26', counts: { 0: 1, 1: 0 } }, '2026-12-26'),
    { 0: 1, 1: 0 }
  );
  assert.deepEqual(
    resolveCountsForToday(items, { date: '2026-12-25', counts: { 0: 0, 1: 0 } }, '2026-12-26'),
    { 0: 3, 1: 1 }
  );
  // Clamps out-of-range values defensively
  assert.deepEqual(
    resolveCountsForToday(items, { date: '2026-12-26', counts: { 0: 99, 1: -5 } }, '2026-12-26'),
    { 0: 3, 1: 0 }
  );
});

test('computeCategoryProgress ignores hideCounter items and detects started/completed states', () => {
  const items = [
    { text: 'a', count: 3 },
    { text: 'b', count: 1, hideCounter: true },
    { text: 'c', count: 2 },
  ];
  assert.deepEqual(computeCategoryProgress(items, { 0: 3, 2: 2 }), {
    countableTotal: 2,
    completedCount: 0,
    isCompleted: false,
    hasStarted: false,
  });
  assert.deepEqual(computeCategoryProgress(items, { 0: 2, 2: 0 }), {
    countableTotal: 2,
    completedCount: 1,
    isCompleted: false,
    hasStarted: true,
  });
  assert.deepEqual(computeCategoryProgress(items, { 0: 0, 2: 0 }), {
    countableTotal: 2,
    completedCount: 2,
    isCompleted: true,
    hasStarted: true,
  });
});

test('filterAzkarCategories matches diacritics-insensitive title and item text', () => {
  const cats = [
    { category: 'أذكار الوضوء', array: [{ text: 'بِسْمِ اللهِ', count: 1 }] },
    { category: 'أذكار المطر', array: [{ text: 'اللَّهُمَّ صَيِّباً نَافِعاً', count: 1 }] },
    { category: 'مسبحة', isTasbeeh: true, array: [] },
  ];
  assert.equal(filterAzkarCategories(cats, 'وضوء').length, 1);
  assert.equal(filterAzkarCategories(cats, 'صيبا نافعا')[0].category, 'أذكار المطر');
  assert.equal(filterAzkarCategories(cats, 'تسبيح')[0].category, 'مسبحة');
  assert.equal(filterAzkarCategories(cats, '').length, 3);
});

test('tasbeeh state tracks per-preset counts, daily rollover, cycle completion, and reset', () => {
  let state = createDefaultTasbeehState('2026-12-26', 5);
  state = { ...state, target: 3, selectedId: 'subhanallah', countsByPreset: { subhanallah: 2 } };
  const tap = recordTasbeehTap(state, '2026-12-26');
  assert.equal(tap.currentCount, 3);
  assert.equal(tap.completedCycle, true);
  assert.equal(tap.nextState.dailyTotal, 1);
  assert.equal(tap.nextState.lifetimeTotal, 6);

  // Next day resets dailyTotal while keeping lifetimeTotal and per-preset counts
  const normalizedNextDay = normalizeTasbeehState(tap.nextState, '2026-12-27');
  assert.equal(normalizedNextDay.dailyTotal, 0);
  assert.equal(normalizedNextDay.lifetimeTotal, 6);
  assert.equal(normalizedNextDay.countsByPreset.subhanallah, 3);

  const reset = resetCurrentTasbeeh(normalizedNextDay);
  assert.equal(reset.countsByPreset.subhanallah, 0);
  assert.equal(reset.lifetimeTotal, 6);
});

test('formatAzkarCountLabel produces grammatically accurate Arabic count strings', () => {
  assert.equal(formatAzkarCountLabel(1, 'دعاء السفر'), 'دعاء واحد');
  assert.equal(formatAzkarCountLabel(2, 'أذكار الخلاء'), 'ذكران');
  assert.equal(formatAzkarCountLabel(4, 'أذكار الوضوء'), '٤ أذكار');
  assert.equal(formatAzkarCountLabel(11, 'الرقية الشرعية'), '١١ ذكراً');
  assert.equal(formatAzkarCountLabel(31, 'أذكار الصباح'), '٣١ ذكراً');
  assert.equal(formatAzkarCountLabel(12, 'أدعية قرآنية جامعة'), '١٢ ذكراً');
});

test('searchAzkarItems returns matching dhikrs with category metadata and ignores short queries and tasbeeh', () => {
  const cats = [
    {
      category: 'أذكار الصباح',
      array: [
        { text: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ', count: 1 },
        {
          text: '{سَيِّدُ الاِسْتِغْفَارِ} اللَّهُمَّ أَنْتَ رَبِّي لا إِلَهَ إِلاَّ أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ',
          count: 1,
          fadl: 'من قالها موقناً بها دخل الجنة',
        },
      ],
    },
    {
      category: 'أذكار المساء',
      array: [
        {
          text: 'اللَّهُمَّ أَنْتَ رَبِّي لا إِلَهَ إِلاَّ أَنْتَ',
          count: 1,
        },
      ],
    },
    { category: 'مسبحة', isTasbeeh: true, array: [] },
  ];

  // Short queries return []
  assert.deepEqual(searchAzkarItems(cats, 'أ'), []);
  assert.deepEqual(searchAzkarItems(cats, '   '), []);

  // Diacritics-insensitive match across categories
  const hits = searchAzkarItems(cats, 'اللهم انت ربي');
  assert.equal(hits.length, 2);
  assert.equal(hits[0].categoryTitle, 'أذكار الصباح');
  assert.equal(hits[0].itemIndex, 1);
  assert.equal(hits[0].matchedIn, 'text');
  assert.equal(hits[1].categoryTitle, 'أذكار المساء');
  assert.equal(hits[1].itemIndex, 0);

  // Header text inside braces matches cleanly as well
  const headerHits = searchAzkarItems(cats, 'سيد الاستغفار');
  assert.equal(headerHits.length, 1);
  assert.equal(headerHits[0].categoryTitle, 'أذكار الصباح');
  assert.equal(headerHits[0].matchedIn, 'text');

  // Matches fadl when body text does not contain query
  const fadlHits = searchAzkarItems(cats, 'دخل الجنة');
  assert.equal(fadlHits.length, 1);
  assert.equal(fadlHits[0].matchedIn, 'fadl');
});

test('buildAzkarSnippet centers long dhikrs around the first match', () => {
  const longText = `${'بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ '.repeat(8)}اللَّهُمَّ أَنْتَ رَبِّي لا إِلَهَ إِلاَّ أَنْتَ`;
  const snippet = buildAzkarSnippet(longText, 'اللهم انت ربي');
  assert.ok(snippet.startsWith('… '));
  assert.ok(snippet.includes('اللَّهُمَّ أَنْتَ رَبِّي'));

  const shortText = 'اللَّهُمَّ أَنْتَ رَبِّي';
  assert.equal(buildAzkarSnippet(shortText, 'اللهم انت ربي'), shortText);
});

test('isQuranicAzkarEntry excludes surahs and ayahs while keeping prophetic adhkar', () => {
  assert.equal(
    isQuranicAzkarEntry('{بِسْمِ اللهِ الرَّحْمَنِ الرَّحِيمِ} قُلْ أَعُوذُ بِرَبِّ النَّاسِ'),
    true
  );
  assert.equal(
    isQuranicAzkarEntry('{آية الكرسي: أَعُوذُ بِاللَّهِ} ﴿ اللَّهُ لَا إِلَهَ إِلَّا هُوَ ﴾'),
    true
  );
  assert.equal(
    isQuranicAzkarEntry('بِسْمِ اللهِ الذي لا يَضُرُّ مع اسمه شيء في الأرض ولا في السماء'),
    false
  );
  assert.equal(
    isQuranicAzkarEntry('رَضِيتُ بِاللهِ رَبَّاً وَبِالإِسْلامِ دِيناً'),
    false
  );
});

test('buildDailyDhikrPool keeps unique non-Quranic adhkar only', () => {
  const pool = buildDailyDhikrPool([
    {
      title: 'أذكار الصباح',
      items: [
        { text: '{بِسْمِ اللهِ الرَّحْمَنِ الرَّحِيمِ} قُلْ هُوَ اللَّهُ أَحَدٌ', targetCount: 3 },
        { text: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', targetCount: 100, reference: 'مسلم' },
      ],
    },
    {
      title: 'أذكار المساء',
      items: [
        { text: 'سبحان الله وبحمده', targetCount: 100 },
        { text: 'أستغفر الله وأتوب إليه', targetCount: 100 },
      ],
    },
  ]);

  assert.equal(pool.length, 2);
  assert.equal(pool[0].text, 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ');
  assert.equal(pool[0].targetCount, 100);
  assert.equal(pool[1].text, 'أستغفر الله وأتوب إليه');
});

