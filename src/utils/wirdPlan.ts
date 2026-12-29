import { getLocalDateIso, TOTAL_QURAN_PAGES } from './quranLogic';

export type WirdPlanMode = 'pages' | 'juz' | 'hizb' | 'days';

export const DEFAULT_AUTO_TRACK_DELAY_SEC = 40;

export interface WirdConfig {
  mode: WirdPlanMode;
  /** Mode-specific unit: pages (1..40), juz (0.25..3), hizb (0.5..4), or khatm days (7..180) */
  value: number;
  /** Always kept in sync with mode + value + active range */
  dailyGoalPages: number;
  /** Start page of the active Khatm plan (1..604). Full Quran default = 1 */
  startPage: number;
  /** End page of the active Khatm plan (startPage..604). Full Quran default = 604 */
  endPage: number;
  /** Automatically mark the page in turn as read after dwelling while visible */
  autoTrack: boolean;
  /** Seconds to wait on the page in turn before auto-marking it as read (default 40s) */
  autoTrackDelaySec: number;
  /** Smart daily reminder toggle (skips automatically if today's goal is already met) */
  reminderEnabled: boolean;
  reminderHour: number;
  reminderMinute: number;
  reminderDays?: number[];
  reminderSilent?: boolean;
}

export interface WirdHistoryDay {
  date: string; // YYYY-MM-DD (local)
  pages: number[]; // unique sorted page numbers read that day
  goal: number;
  completed: boolean;
}

export interface TodayWirdRange {
  startPage: number;
  endPage: number;
  nextPage: number;
  effectiveGoal: number;
  pagesReadToday: number;
  remainingToday: number;
  percentToday: number;
  isGoalMet: boolean;
  isKhatmComplete: boolean;
}

export interface KhatmRangeProgress {
  startPage: number;
  endPage: number;
  totalPages: number;
  completedPages: number;
  remainingPages: number;
  percent: number;
  estimatedDaysLeft: number;
  isCustomRange: boolean;
  isComplete: boolean;
}

export interface WeeklyDayStatus {
  date: string;
  label: string; // Arabic single/short weekday name
  pagesCount: number;
  goal: number;
  completed: boolean;
  isToday: boolean;
  hasActivity: boolean;
}

export const DEFAULT_WIRD_CONFIG: WirdConfig = {
  mode: 'pages',
  value: 4,
  dailyGoalPages: 4,
  startPage: 1,
  endPage: TOTAL_QURAN_PAGES,
  autoTrack: true,
  autoTrackDelaySec: DEFAULT_AUTO_TRACK_DELAY_SEC,
  reminderEnabled: false,
  reminderHour: 20,
  reminderMinute: 0,
  reminderDays: [0, 1, 2, 3, 4, 5, 6],
  reminderSilent: false,
};

export function clampPage(page: number): number {
  if (!Number.isFinite(page)) return 1;
  return Math.max(1, Math.min(TOTAL_QURAN_PAGES, Math.floor(page)));
}

/** Normalizes any start/end pair into a valid ascending [1..604] Khatm range. */
export function normalizeKhatmRange(
  rawStart: number,
  rawEnd: number
): { startPage: number; endPage: number } {
  const a = clampPage(rawStart);
  const b = clampPage(rawEnd);
  return a <= b ? { startPage: a, endPage: b } : { startPage: b, endPage: a };
}

/** Returns true when the user configured a sub-range smaller than the full 604-page Mushaf. */
export function isCustomKhatmRange(startPage: number, endPage: number): boolean {
  const norm = normalizeKhatmRange(startPage, endPage);
  return norm.startPage !== 1 || norm.endPage !== TOTAL_QURAN_PAGES;
}

/** Converts any plan mode + unit value into a sane daily goal in pages, respecting range length for 'days'. */
export function resolveDailyGoalPages(
  mode: WirdPlanMode,
  value: number,
  rangeTotalPages = TOTAL_QURAN_PAGES
): number {
  const safeVal = Number.isFinite(value) && value > 0 ? value : 1;
  const safeTotal = Math.max(1, Math.min(TOTAL_QURAN_PAGES, Math.floor(rangeTotalPages || TOTAL_QURAN_PAGES)));
  switch (mode) {
    case 'pages':
      return Math.max(1, Math.min(60, Math.round(safeVal)));
    case 'juz':
      return Math.max(1, Math.min(120, Math.round(safeVal * 20)));
    case 'hizb':
      return Math.max(1, Math.min(120, Math.round(safeVal * 10)));
    case 'days': {
      const days = Math.max(1, Math.min(365, Math.round(safeVal)));
      return Math.max(1, Math.ceil(safeTotal / days));
    }
  }
}

/** Human-readable Arabic summary of the chosen plan */
export function formatWirdPlanSummary(mode: WirdPlanMode, value: number, dailyGoalPages: number): string {
  switch (mode) {
    case 'pages':
      return `${dailyGoalPages} ${dailyGoalPages === 1 ? 'صفحة' : dailyGoalPages === 2 ? 'صفحتان' : dailyGoalPages <= 10 ? 'صفحات' : 'صفحة'} يومياً`;
    case 'juz': {
      if (value === 0.25) return 'ربع جزء يومياً';
      if (value === 0.5) return 'نصف جزء يومياً';
      if (value === 1) return 'جزء واحد يومياً';
      if (value === 2) return 'جزءان يومياً';
      return `${value} أجزاء يومياً`;
    }
    case 'hizb': {
      if (value === 0.5) return 'نصف حزب يومياً';
      if (value === 1) return 'حزب واحد يومياً';
      if (value === 2) return 'حزبان يومياً';
      return `${value} أحزاب يومياً`;
    }
    case 'days':
      return `ختمة كل ${Math.max(1, Math.round(value))} يوم (${dailyGoalPages} صفحة/يوم)`;
  }
}

/** Adds a page uniquely to a day's list (prevents double-counting the same page). */
export function addUniquePage(existing: number[], page: number): { pages: number[]; added: boolean } {
  const safe = clampPage(page);
  if (existing.includes(safe)) {
    return { pages: existing, added: false };
  }
  const next = [...existing, safe].sort((a, b) => a - b);
  return { pages: next, added: true };
}

/**
 * Pure self-healing invariant for the sequential Wird turn pointer:
 * - Clamps turnPage into [startPage, endPage].
 * - If not marked complete yet, advances past any contiguous pages that are
 *   already logged in `todayPages`, eliminating stale-pointer deadlocks (e.g.
 *   switching to a custom range starting on a page already read today, or
 *   restoring inconsistent storage).
 * - If advancing walks past `endPage`, marks the Khatm range complete at `endPage`.
 */
export function reconcileWirdTurnPage(
  turnPage: number,
  rawStartPage: number,
  rawEndPage: number,
  todayPages: number[],
  isComplete = false
): { nextExpectedPage: number; isComplete: boolean; healed: boolean } {
  const { startPage, endPage } = normalizeKhatmRange(rawStartPage, rawEndPage);
  const clamped = Math.max(startPage, Math.min(endPage, clampPage(turnPage)));

  if (isComplete) {
    return {
      nextExpectedPage: endPage,
      isComplete: true,
      healed: clamped !== endPage,
    };
  }

  let cursor = clamped;
  let reachedEnd = false;
  while (todayPages.includes(cursor)) {
    if (cursor >= endPage) {
      reachedEnd = true;
      break;
    }
    cursor += 1;
  }

  return {
    nextExpectedPage: reachedEnd ? endPage : cursor,
    isComplete: reachedEnd,
    healed: reachedEnd || cursor !== clamped,
  };
}

/**
 * Checks strictly whether `targetPage` is allowed to be logged right now:
 * only the exact next page in turn inside [startPage, endPage], and never twice today.
 */
export function canLogWirdPageInOrder(
  targetPage: number,
  nextExpectedPage: number,
  startPage: number,
  endPage: number,
  todayPages: number[],
  isKhatmComplete = false
): boolean {
  if (isKhatmComplete) return false;
  const norm = normalizeKhatmRange(startPage, endPage);
  const safeTarget = clampPage(targetPage);
  const safeExpected = clampPage(nextExpectedPage);
  if (safeTarget < norm.startPage || safeTarget > norm.endPage) return false;
  if (safeTarget !== safeExpected) return false;
  if (todayPages.includes(safeTarget)) return false;
  return true;
}

/**
 * Computes overall progress inside the active Khatm range [startPage, endPage].
 * `nextExpectedPage` is the next unread page in turn (or `endPage` when `isComplete` is true).
 */
export function computeKhatmRangeProgress(
  nextExpectedPage: number,
  rawStartPage: number,
  rawEndPage: number,
  dailyGoalPages: number,
  isComplete = false
): KhatmRangeProgress {
  const { startPage, endPage } = normalizeKhatmRange(rawStartPage, rawEndPage);
  const totalPages = Math.max(1, endPage - startPage + 1);
  const safeGoal = Math.max(1, Math.floor(dailyGoalPages || 4));
  const clampedNext = Math.max(startPage, Math.min(endPage, clampPage(nextExpectedPage)));
  const completedPages = isComplete ? totalPages : Math.max(0, Math.min(totalPages, clampedNext - startPage));
  const remainingPages = Math.max(0, totalPages - completedPages);
  const percent = Math.min(100, Math.round((completedPages / totalPages) * 100));
  const estimatedDaysLeft = remainingPages === 0 ? 0 : Math.ceil(remainingPages / safeGoal);

  return {
    startPage,
    endPage,
    totalPages,
    completedPages,
    remainingPages,
    percent,
    estimatedDaysLeft,
    isCustomRange: isCustomKhatmRange(startPage, endPage),
    isComplete: isComplete || remainingPages === 0,
  };
}

/**
 * Computes today's exact start/end range and completion status anchored at the
 * user's Wird start-of-day page (`anchorPage`) capped strictly to [khatmStartPage, khatmEndPage].
 */
export function computeTodayWirdRange(
  anchorPage: number,
  dailyGoalPages: number,
  todayPages: number[],
  khatmEndPage = TOTAL_QURAN_PAGES,
  khatmStartPage = 1,
  khatmAlreadyComplete = false
): TodayWirdRange {
  const norm = normalizeKhatmRange(khatmStartPage, khatmEndPage);
  const startPage = Math.max(norm.startPage, Math.min(norm.endPage, clampPage(anchorPage)));
  const goal = Math.max(1, Math.min(TOTAL_QURAN_PAGES, Math.floor(dailyGoalPages || 4)));
  const endPage = Math.min(norm.endPage, startPage + goal - 1);
  const effectiveGoal = Math.max(1, Math.min(goal, endPage - startPage + 1));
  const pagesReadToday = todayPages.filter((p) => p >= norm.startPage && p <= norm.endPage).length;
  const remainingToday = Math.max(0, effectiveGoal - pagesReadToday);
  const percentToday = Math.min(100, Math.round((pagesReadToday / effectiveGoal) * 100));
  const isGoalMet = pagesReadToday >= effectiveGoal;

  // Next unread page inside [startPage, norm.endPage]
  let nextPage = startPage;
  if (khatmAlreadyComplete) {
    nextPage = norm.endPage;
  } else {
    let found = false;
    for (let p = startPage; p <= norm.endPage; p++) {
      if (!todayPages.includes(p)) {
        nextPage = p;
        found = true;
        break;
      }
    }
    if (!found) {
      nextPage = norm.endPage;
    }
  }

  const isKhatmComplete =
    khatmAlreadyComplete || (todayPages.includes(norm.endPage) && endPage >= norm.endPage);

  return {
    startPage,
    endPage,
    nextPage,
    effectiveGoal,
    pagesReadToday,
    remainingToday,
    percentToday,
    isGoalMet,
    isKhatmComplete,
  };
}

function shiftDateIso(dateIso: string, deltaDays: number): string {
  const [y, m, d] = dateIso.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + deltaDays);
  return getLocalDateIso(dt);
}

/**
 * Dynamically computes the user's REAL active streak from daily history.
 * Unlike a stored counter that stays stale after missing a day, if neither
 * today nor yesterday has any logged page, the streak immediately reports 0.
 */
export function computeEffectiveStreak(
  history: Record<string, WirdHistoryDay>,
  todayIso = getLocalDateIso()
): number {
  const hasDay = (iso: string) => {
    const entry = history[iso];
    return Boolean(entry && entry.pages.length > 0);
  };

  let cursor = todayIso;
  if (!hasDay(todayIso)) {
    const yesterday = shiftDateIso(todayIso, -1);
    if (!hasDay(yesterday)) return 0;
    cursor = yesterday;
  }

  let streak = 0;
  for (let i = 0; i < 366; i++) {
    if (!hasDay(cursor)) break;
    streak += 1;
    cursor = shiftDateIso(cursor, -1);
  }
  return streak;
}

const ARABIC_SHORT_DAYS = ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'] as const;

/** Builds the last 7 days (oldest -> today) for the compact weekly commitment strip. */
export function buildWeeklyHistory(
  history: Record<string, WirdHistoryDay>,
  currentGoal: number,
  todayIso = getLocalDateIso()
): WeeklyDayStatus[] {
  const out: WeeklyDayStatus[] = [];
  for (let i = 6; i >= 0; i--) {
    const iso = shiftDateIso(todayIso, -i);
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(y, (m || 1) - 1, d || 1);
    const dayIdx = dt.getDay();
    const rec = history[iso];
    const pagesCount = rec?.pages.length ?? 0;
    const goal = rec?.goal || currentGoal;
    out.push({
      date: iso,
      label: ARABIC_SHORT_DAYS[dayIdx] ?? '',
      pagesCount,
      goal,
      completed: pagesCount >= Math.max(1, goal),
      isToday: i === 0,
      hasActivity: pagesCount > 0,
    });
  }
  return out;
}

/** Keeps only the latest `maxDays` records to keep localStorage tiny forever. */
export function pruneHistory(
  history: Record<string, WirdHistoryDay>,
  maxDays = 90
): Record<string, WirdHistoryDay> {
  const keys = Object.keys(history).sort();
  if (keys.length <= maxDays) return history;
  const keep = keys.slice(keys.length - maxDays);
  const next: Record<string, WirdHistoryDay> = {};
  for (const k of keep) {
    next[k] = history[k];
  }
  return next;
}
