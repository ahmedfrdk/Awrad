import test from 'node:test';
import assert from 'node:assert/strict';
import { getLocalDateIso } from '../utils/quranLogic';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

// Install shim before importing wirdService
const memoryStorage = createMemoryStorage();
Object.defineProperty(globalThis, 'localStorage', {
  value: memoryStorage,
  configurable: true,
});

import { wirdService } from './wirdService';

test.beforeEach(() => {
  memoryStorage.clear();
});

test('fresh user free browsing does not drift the sequential Wird turn pointer', () => {
  assert.equal(wirdService.getWirdPage(), 1);
  wirdService.saveBrowsePage(77);
  wirdService.saveBrowsePage(78);
  assert.equal(wirdService.getWirdPage(), 1);
  assert.equal(wirdService.canLogPage(1), true);
  assert.equal(wirdService.canLogPage(78), false);
});

test('page 77 -> 78 sequential flow advances turn cleanly on manual log', () => {
  wirdService.saveConfig({ startPage: 77, endPage: 105, mode: 'pages', value: 4 });
  assert.equal(wirdService.getWirdPage(), 77);
  assert.equal(wirdService.canLogPage(77), true);
  assert.equal(wirdService.canLogPage(78), false);

  const res = wirdService.markPageRead(77, true);
  assert.equal(res.added, true);
  assert.equal(res.nextPage, 78);
  assert.equal(res.expectedPage, 78);
  assert.equal(res.count, 1);
  assert.equal(res.goal, 4);

  assert.equal(wirdService.getWirdPage(), 78);
  assert.equal(wirdService.canLogPage(77), false);
  assert.equal(wirdService.canLogPage(78), true);
});

test('changing startPage to an already-read page (77) resets cleanly with zero deadlock', () => {
  // User previously read 1..77 under default full-Quran plan
  wirdService.saveConfig({ startPage: 1, endPage: 604, mode: 'pages', value: 4 });
  wirdService.saveWirdPage(77);
  const first = wirdService.markPageRead(77, true);
  assert.equal(first.added, true);
  assert.equal(wirdService.getWirdPage(), 78);

  // Now user switches to custom Khatm starting at Surah An-Nisa (page 77..105)
  wirdService.saveConfig({ startPage: 77, endPage: 105 });
  assert.equal(wirdService.getWirdPage(), 77);
  assert.equal(wirdService.canLogPage(77), true);
  assert.equal(wirdService.getPagesReadToday(), 0);

  const second = wirdService.markPageRead(77, true);
  assert.equal(second.added, true);
  assert.equal(second.nextPage, 78);
  assert.equal(wirdService.getWirdPage(), 78);
  assert.equal(wirdService.canLogPage(78), true);
});

test('self-heals pre-existing stuck localStorage where KEY_WIRD_PAGE=77 while 77 is already logged today', () => {
  const today = getLocalDateIso();
  memoryStorage.setItem(
    'awrad_wird_config_v2',
    JSON.stringify({ mode: 'pages', value: 4, dailyGoalPages: 4, startPage: 77, endPage: 105, autoTrack: true, autoTrackDelaySec: 40, reminderEnabled: false, reminderHour: 20, reminderMinute: 0 })
  );
  memoryStorage.setItem('awrad_wird_page_v2', '77');
  memoryStorage.setItem(
    'awrad_wird_history_v2',
    JSON.stringify({ [today]: { date: today, pages: [77], goal: 4, completed: false } })
  );

  // Must automatically advance past already-logged 77 to 78
  assert.equal(wirdService.getWirdPage(), 78);
  assert.equal(wirdService.canLogPage(78), true);
  assert.equal(wirdService.canLogPage(77), false);
  assert.equal(memoryStorage.getItem('awrad_wird_page_v2'), '78');
});

test('editing only endPage preserves progress and handles shrinking/extending cleanly', () => {
  wirdService.saveConfig({ startPage: 77, endPage: 105, mode: 'pages', value: 4 });
  wirdService.markPageRead(77, true);
  wirdService.markPageRead(78, true);
  assert.equal(wirdService.getWirdPage(), 79);

  // Trim endPage to 90 -> progress and turn 79 must remain intact
  wirdService.saveConfig({ endPage: 90 });
  assert.equal(wirdService.getWirdPage(), 79);
  assert.equal(wirdService.getPagesReadToday(), 2);
  assert.equal(wirdService.isKhatmComplete(), false);

  // Trim endPage down to 78 -> range is now complete at 78
  wirdService.saveConfig({ endPage: 78 });
  assert.equal(wirdService.getWirdPage(), 78);
  assert.equal(wirdService.isKhatmComplete(), true);
  assert.equal(wirdService.canLogPage(78), false);

  // Extend endPage to 82 -> resumes cleanly at 79!
  wirdService.saveConfig({ endPage: 82 });
  assert.equal(wirdService.isKhatmComplete(), false);
  assert.equal(wirdService.getWirdPage(), 79);
  assert.equal(wirdService.canLogPage(79), true);
});

test('single-page Khatm range (77..77) completes, blocks duplicates, and undoes cleanly', () => {
  wirdService.saveConfig({ startPage: 77, endPage: 77, mode: 'pages', value: 4 });
  assert.equal(wirdService.getTodayRange().effectiveGoal, 1);

  const done = wirdService.markPageRead(77, true);
  assert.equal(done.added, true);
  assert.equal(done.justCompletedKhatm, true);
  assert.equal(done.justCompletedGoal, true);
  assert.equal(done.goal, 1);
  assert.equal(wirdService.isKhatmComplete(), true);

  const dup = wirdService.markPageRead(77, true);
  assert.equal(dup.added, false);
  assert.equal(dup.reason, 'khatm-complete');

  const undone = wirdService.undoLastPageRead();
  assert.equal(undone.removedPage, 77);
  assert.equal(wirdService.isKhatmComplete(), false);
  assert.equal(wirdService.getWirdPage(), 77);
  assert.equal(wirdService.canLogPage(77), true);
});

test('undoLastPageRead rewinds turn pointer and keeps anchor page valid', () => {
  wirdService.saveConfig({ startPage: 77, endPage: 105, mode: 'pages', value: 4 });
  wirdService.markPageRead(77, true);
  wirdService.markPageRead(78, true);
  assert.equal(wirdService.getWirdPage(), 79);

  const u1 = wirdService.undoLastPageRead();
  assert.equal(u1.removedPage, 78);
  assert.equal(u1.count, 1);
  assert.equal(wirdService.getWirdPage(), 78);
  assert.equal(wirdService.canLogPage(78), true);

  const u2 = wirdService.undoLastPageRead();
  assert.equal(u2.removedPage, 77);
  assert.equal(u2.count, 0);
  assert.equal(wirdService.getWirdPage(), 77);
  assert.equal(wirdService.canLogPage(77), true);
});
