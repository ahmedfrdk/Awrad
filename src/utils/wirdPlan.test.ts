import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addUniquePage,
  buildWeeklyHistory,
  canLogWirdPageInOrder,
  computeEffectiveStreak,
  computeKhatmRangeProgress,
  computeTodayWirdRange,
  DEFAULT_AUTO_TRACK_DELAY_SEC,
  DEFAULT_WIRD_CONFIG,
  formatWirdPlanSummary,
  isCustomKhatmRange,
  normalizeKhatmRange,
  pruneHistory,
  reconcileWirdTurnPage,
  resolveDailyGoalPages,
  WirdHistoryDay,
} from './wirdPlan';

test('default auto-track delay is 40 seconds and default range is full Quran', () => {
  assert.equal(DEFAULT_AUTO_TRACK_DELAY_SEC, 40);
  assert.equal(DEFAULT_WIRD_CONFIG.autoTrackDelaySec, 40);
  assert.equal(DEFAULT_WIRD_CONFIG.startPage, 1);
  assert.equal(DEFAULT_WIRD_CONFIG.endPage, 604);
});

test('normalizeKhatmRange clamps bounds and swaps inverted pairs', () => {
  assert.deepEqual(normalizeKhatmRange(200, 400), { startPage: 200, endPage: 400 });
  assert.deepEqual(normalizeKhatmRange(400, 200), { startPage: 200, endPage: 400 });
  assert.deepEqual(normalizeKhatmRange(-5, 999), { startPage: 1, endPage: 604 });
  assert.equal(isCustomKhatmRange(1, 604), false);
  assert.equal(isCustomKhatmRange(200, 400), true);
  assert.equal(isCustomKhatmRange(1, 400), true);
});

test('resolveDailyGoalPages converts pages, juz, hizb, and range-aware days accurately', () => {
  assert.equal(resolveDailyGoalPages('pages', 5), 5);
  assert.equal(resolveDailyGoalPages('pages', 0), 1);
  assert.equal(resolveDailyGoalPages('juz', 0.5), 10);
  assert.equal(resolveDailyGoalPages('juz', 1), 20);
  assert.equal(resolveDailyGoalPages('juz', 2), 40);
  assert.equal(resolveDailyGoalPages('hizb', 0.5), 5);
  assert.equal(resolveDailyGoalPages('hizb', 1), 10);
  assert.equal(resolveDailyGoalPages('days', 30), 21);
  assert.equal(resolveDailyGoalPages('days', 60), 11);
  // Custom range: 200..400 = 201 pages over 20 days -> 11 pages/day
  assert.equal(resolveDailyGoalPages('days', 20, 201), 11);
});

test('canLogWirdPageInOrder enforces strict sequential order within active range', () => {
  // User has plan 200..400, next turn is 200
  assert.equal(canLogWirdPageInOrder(200, 200, 200, 400, []), true);
  // Skipping to 201 must NOT be allowed!
  assert.equal(canLogWirdPageInOrder(201, 200, 200, 400, []), false);
  // Earlier page 199 (outside range) or already logged 200 must NOT be allowed
  assert.equal(canLogWirdPageInOrder(199, 200, 200, 400, []), false);
  assert.equal(canLogWirdPageInOrder(200, 200, 200, 400, [200]), false);
  // After Khatm is complete, nothing can be logged
  assert.equal(canLogWirdPageInOrder(400, 400, 200, 400, [], true), false);
});

test('computeKhatmRangeProgress measures progress accurately inside custom range', () => {
  const start = computeKhatmRangeProgress(200, 200, 400, 10, false);
  assert.equal(start.totalPages, 201);
  assert.equal(start.completedPages, 0);
  assert.equal(start.remainingPages, 201);
  assert.equal(start.percent, 0);
  assert.equal(start.estimatedDaysLeft, 21);
  assert.equal(start.isCustomRange, true);
  assert.equal(start.isComplete, false);

  const mid = computeKhatmRangeProgress(300, 200, 400, 10, false);
  assert.equal(mid.completedPages, 100);
  assert.equal(mid.remainingPages, 101);
  assert.equal(mid.percent, 50);
  assert.equal(mid.estimatedDaysLeft, 11);

  const done = computeKhatmRangeProgress(400, 200, 400, 10, true);
  assert.equal(done.completedPages, 201);
  assert.equal(done.remainingPages, 0);
  assert.equal(done.percent, 100);
  assert.equal(done.estimatedDaysLeft, 0);
  assert.equal(done.isComplete, true);
});

test('addUniquePage prevents duplicate page counting on the same day', () => {
  const first = addUniquePage([10, 11], 12);
  assert.equal(first.added, true);
  assert.deepEqual(first.pages, [10, 11, 12]);

  const dup = addUniquePage(first.pages, 11);
  assert.equal(dup.added, false);
  assert.deepEqual(dup.pages, [10, 11, 12]);
});

test('computeTodayWirdRange calculates stable daily range and caps cleanly at custom endPage', () => {
  const mid = computeTodayWirdRange(387, 4, [387, 388]);
  assert.equal(mid.startPage, 387);
  assert.equal(mid.endPage, 390);
  assert.equal(mid.nextPage, 389);
  assert.equal(mid.pagesReadToday, 2);
  assert.equal(mid.remainingToday, 2);
  assert.equal(mid.percentToday, 50);
  assert.equal(mid.isGoalMet, false);
  assert.equal(mid.isKhatmComplete, false);

  const capped = computeTodayWirdRange(399, 4, [399, 400], 400, 200);
  assert.equal(capped.startPage, 399);
  assert.equal(capped.endPage, 400);
  assert.equal(capped.isGoalMet, true);
  assert.equal(capped.isKhatmComplete, true);

  const done = computeTodayWirdRange(601, 4, [601, 602, 603, 604]);
  assert.equal(done.endPage, 604);
  assert.equal(done.isGoalMet, true);
  assert.equal(done.isKhatmComplete, true);
});

test('computeEffectiveStreak resets to 0 immediately when a day is missed', () => {
  const history: Record<string, WirdHistoryDay> = {
    '2026-12-23': { date: '2026-12-23', pages: [1, 2], goal: 2, completed: true },
    '2026-12-24': { date: '2026-12-24', pages: [3, 4], goal: 2, completed: true },
  };
  assert.equal(computeEffectiveStreak(history, '2026-12-25'), 2);
  assert.equal(computeEffectiveStreak(history, '2026-12-26'), 0);

  const resumed = {
    ...history,
    '2026-12-26': { date: '2026-12-26', pages: [5], goal: 2, completed: false },
  };
  assert.equal(computeEffectiveStreak(resumed, '2026-12-26'), 1);
});

test('buildWeeklyHistory returns 7 chronological days with accurate flags', () => {
  const history: Record<string, WirdHistoryDay> = {
    '2026-12-26': { date: '2026-12-26', pages: [1, 2, 3, 4], goal: 4, completed: true },
    '2026-12-24': { date: '2026-12-24', pages: [1], goal: 4, completed: false },
  };
  const week = buildWeeklyHistory(history, 4, '2026-12-26');
  assert.equal(week.length, 7);
  assert.equal(week[6].date, '2026-12-26');
  assert.equal(week[6].isToday, true);
  assert.equal(week[6].completed, true);
  assert.equal(week[4].hasActivity, true);
  assert.equal(week[4].completed, false);
  assert.equal(week[0].hasActivity, false);
});

test('pruneHistory retains only newest N entries', () => {
  const history: Record<string, WirdHistoryDay> = {};
  for (let i = 1; i <= 10; i++) {
    const key = `2026-01-${String(i).padStart(2, '0')}`;
    history[key] = { date: key, pages: [i], goal: 4, completed: false };
  }
  const pruned = pruneHistory(history, 4);
  assert.deepEqual(Object.keys(pruned), ['2026-01-07', '2026-01-08', '2026-01-09', '2026-01-10']);
});

test('formatWirdPlanSummary formats clean Arabic strings', () => {
  assert.equal(formatWirdPlanSummary('juz', 1, 20), 'جزء واحد يومياً');
  assert.equal(formatWirdPlanSummary('juz', 0.5, 10), 'نصف جزء يومياً');
  assert.equal(formatWirdPlanSummary('hizb', 1, 10), 'حزب واحد يومياً');
  assert.match(formatWirdPlanSummary('days', 30, 21), /30 يوم/);
});

test('reconcileWirdTurnPage heals stuck pointers without skipping unread gaps', () => {
  // Exact scenario reported by user: pointer stuck on 77 while 77 is already logged today
  assert.deepEqual(reconcileWirdTurnPage(77, 77, 105, [77], false), {
    nextExpectedPage: 78,
    isComplete: false,
    healed: true,
  });

  // Contiguous pages logged today advance cleanly to first unread page
  assert.deepEqual(reconcileWirdTurnPage(77, 77, 105, [77, 78, 79], false), {
    nextExpectedPage: 80,
    isComplete: false,
    healed: true,
  });

  // Gap at 78 must stop at 78 and never skip it
  assert.deepEqual(reconcileWirdTurnPage(77, 77, 105, [77, 79], false), {
    nextExpectedPage: 78,
    isComplete: false,
    healed: true,
  });

  // Reaching endPage marks range complete
  assert.deepEqual(reconcileWirdTurnPage(77, 77, 78, [77, 78], false), {
    nextExpectedPage: 78,
    isComplete: true,
    healed: true,
  });

  // Single-page range (77..77)
  assert.deepEqual(reconcileWirdTurnPage(77, 77, 77, [77], false), {
    nextExpectedPage: 77,
    isComplete: true,
    healed: true,
  });

  // Healthy state stays untouched
  assert.deepEqual(reconcileWirdTurnPage(78, 77, 105, [77], false), {
    nextExpectedPage: 78,
    isComplete: false,
    healed: false,
  });

  // Clamps out-of-range pointer into [startPage, endPage]
  assert.deepEqual(reconcileWirdTurnPage(10, 77, 105, [], false), {
    nextExpectedPage: 77,
    isComplete: false,
    healed: false,
  });
});

test('computeTodayWirdRange exposes effectiveGoal capped to remaining pages in range', () => {
  const full = computeTodayWirdRange(77, 4, [], 105, 77);
  assert.equal(full.effectiveGoal, 4);

  const nearEnd = computeTodayWirdRange(103, 4, [], 105, 77);
  assert.equal(nearEnd.endPage, 105);
  assert.equal(nearEnd.effectiveGoal, 3);
  assert.equal(nearEnd.remainingToday, 3);

  const single = computeTodayWirdRange(77, 4, [], 77, 77);
  assert.equal(single.endPage, 77);
  assert.equal(single.effectiveGoal, 1);
});
