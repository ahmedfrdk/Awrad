import { AlertItem, HighlightModel, QuranBookmark } from '../types/models';
import { getLocalDateIso, TOTAL_QURAN_PAGES } from '../utils/quranLogic';
import { formatTime12Ar } from '../utils/arabic';
import {
  addUniquePage,
  buildWeeklyHistory,
  canLogWirdPageInOrder,
  clampPage,
  computeEffectiveStreak,
  computeTodayWirdRange,
  DEFAULT_AUTO_TRACK_DELAY_SEC,
  DEFAULT_WIRD_CONFIG,
  normalizeKhatmRange,
  pruneHistory,
  reconcileWirdTurnPage,
  resolveDailyGoalPages,
  TodayWirdRange,
  WeeklyDayStatus,
  WirdConfig,
  WirdHistoryDay,
} from '../utils/wirdPlan';
import { storageService } from './storageService';

const KEY_BOOKMARKS = 'awrad_quran_bookmarks';
const KEY_WIRD_READ_TODAY = 'awrad_wird_pages_today';
const KEY_WIRD_READ_DATE = 'awrad_wird_read_date';
const KEY_WIRD_STREAK = 'awrad_wird_streak';

// v2 smart Wird keys (migrated gracefully from legacy keys without losing progress)
const KEY_WIRD_CONFIG = 'awrad_wird_config_v2';
const KEY_WIRD_PAGE = 'awrad_wird_page_v2';
const KEY_WIRD_RANGE_COMPLETE = 'awrad_wird_range_complete_v3';
const KEY_WIRD_ANCHOR_DATE = 'awrad_wird_anchor_date_v2';
const KEY_WIRD_ANCHOR_PAGE = 'awrad_wird_anchor_page_v2';
const KEY_WIRD_HISTORY = 'awrad_wird_history_v2';
const KEY_WIRD_COMPLETED_KHATMS = 'awrad_wird_completed_khatms_v2';
const KEY_SETTINGS_GOAL_LEGACY = 'awrad_wird_daily_goal';
export const WIRD_REMINDER_ALERT_ID = 'awrad_daily_wird_reminder';

export const HIGHLIGHT_SWATCHES = [
  { name: 'ذهبي', value: 0xd9b96d },
  { name: 'زمردي', value: 0x3b9d86 },
  { name: 'سماوي', value: 0x5b9bd5 },
  { name: 'وردي هادئ', value: 0xc97b84 },
] as const;

type Listener = () => void;
const listeners = new Set<Listener>();

function emit(): void {
  listeners.forEach((fn) => {
    try {
      fn();
    } catch {
      // keep other subscribers firing
    }
  });
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function readConfig(): WirdConfig {
  const saved = readJson<Partial<WirdConfig> | null>(KEY_WIRD_CONFIG, null);
  if (saved && saved.mode && typeof saved.value === 'number') {
    const { startPage, endPage } = normalizeKhatmRange(
      typeof saved.startPage === 'number' ? saved.startPage : 1,
      typeof saved.endPage === 'number' ? saved.endPage : TOTAL_QURAN_PAGES
    );
    const totalRangePages = endPage - startPage + 1;
    const dailyGoalPages = resolveDailyGoalPages(saved.mode, saved.value, totalRangePages);
    // Seamlessly upgrade legacy 10s auto-track default to 40s
    const autoTrackDelaySec =
      typeof saved.autoTrackDelaySec === 'number' && saved.autoTrackDelaySec >= 20
        ? Math.min(300, Math.round(saved.autoTrackDelaySec))
        : DEFAULT_AUTO_TRACK_DELAY_SEC;

    return {
      ...DEFAULT_WIRD_CONFIG,
      ...saved,
      startPage,
      endPage,
      dailyGoalPages,
      autoTrackDelaySec,
    };
  }
  const legacyGoalRaw = localStorage.getItem(KEY_SETTINGS_GOAL_LEGACY);
  const legacyGoal = legacyGoalRaw ? parseInt(legacyGoalRaw, 10) : DEFAULT_WIRD_CONFIG.dailyGoalPages;
  const safeGoal = Number.isFinite(legacyGoal) ? Math.max(1, Math.min(40, legacyGoal)) : DEFAULT_WIRD_CONFIG.dailyGoalPages;
  return {
    ...DEFAULT_WIRD_CONFIG,
    mode: 'pages',
    value: safeGoal,
    dailyGoalPages: safeGoal,
    autoTrackDelaySec: DEFAULT_AUTO_TRACK_DELAY_SEC,
  };
}

function isRangeCompleteFlag(): boolean {
  return localStorage.getItem(KEY_WIRD_RANGE_COMPLETE) === '1';
}

function setRangeCompleteFlag(complete: boolean): void {
  if (complete) {
    localStorage.setItem(KEY_WIRD_RANGE_COMPLETE, '1');
  } else {
    localStorage.removeItem(KEY_WIRD_RANGE_COMPLETE);
  }
}

function readRawWirdPage(cfg: WirdConfig): number {
  const v2 = localStorage.getItem(KEY_WIRD_PAGE);
  if (v2) {
    const num = parseInt(v2, 10);
    if (Number.isFinite(num) && num >= 1 && num <= TOTAL_QURAN_PAGES) {
      return Math.max(cfg.startPage, Math.min(cfg.endPage, num));
    }
  }
  // Migrate legacy last-page ONCE and persist it to KEY_WIRD_PAGE so subsequent
  // free browsing via saveBrowsePage() can never drift the Wird turn pointer.
  const legacy = localStorage.getItem(storageService.keys.WIRD_LAST_PAGE);
  if (legacy) {
    const num = parseInt(legacy, 10);
    if (Number.isFinite(num) && num >= 1 && num <= TOTAL_QURAN_PAGES) {
      const clamped = Math.max(cfg.startPage, Math.min(cfg.endPage, num));
      localStorage.setItem(KEY_WIRD_PAGE, String(clamped));
      return clamped;
    }
  }
  localStorage.setItem(KEY_WIRD_PAGE, String(cfg.startPage));
  return cfg.startPage;
}

function readHistoryRaw(): Record<string, WirdHistoryDay> {
  return readJson<Record<string, WirdHistoryDay>>(KEY_WIRD_HISTORY, {});
}

function getReconciledWirdState(): {
  cfg: WirdConfig;
  nextExpectedPage: number;
  isComplete: boolean;
  todayPages: number[];
} {
  const cfg = readConfig();
  const today = getLocalDateIso();
  const history = readHistoryRaw();
  const todayPages = history[today]?.pages ?? [];
  const rawTurn = readRawWirdPage(cfg);
  const rawComplete = isRangeCompleteFlag();
  const reconciled = reconcileWirdTurnPage(
    rawTurn,
    cfg.startPage,
    cfg.endPage,
    todayPages,
    rawComplete
  );
  // Self-heal persisted storage immediately if a stuck pointer was detected
  if (reconciled.healed) {
    localStorage.setItem(KEY_WIRD_PAGE, String(reconciled.nextExpectedPage));
    setRangeCompleteFlag(reconciled.isComplete);
  }
  return {
    cfg,
    nextExpectedPage: reconciled.nextExpectedPage,
    isComplete: reconciled.isComplete,
    todayPages,
  };
}

function getWirdPageInternal(): number {
  return getReconciledWirdState().nextExpectedPage;
}

function readHistory(): Record<string, WirdHistoryDay> {
  const map = readHistoryRaw();
  const today = getLocalDateIso();
  if (!map[today]) {
    const legacyDate = localStorage.getItem(KEY_WIRD_READ_DATE);
    const legacyCount = parseInt(localStorage.getItem(KEY_WIRD_READ_TODAY) || '0', 10);
    if (legacyDate === today && Number.isFinite(legacyCount) && legacyCount > 0) {
      const cfg = readConfig();
      const start = readRawWirdPage(cfg);
      const pages: number[] = [];
      // Legacy records tracked pages finished *before* the current turn pointer.
      // Never include `start` itself, or we would deadlock the turn pointer.
      for (let i = 0; i < Math.min(legacyCount, 60); i++) {
        const candidate = start - legacyCount + i;
        if (candidate >= cfg.startPage && candidate < start) {
          pages.push(clampPage(candidate));
        }
      }
      map[today] = {
        date: today,
        pages: Array.from(new Set(pages)).sort((a, b) => a - b),
        goal: cfg.dailyGoalPages,
        completed: pages.length >= cfg.dailyGoalPages,
      };
      localStorage.setItem(KEY_WIRD_HISTORY, JSON.stringify(pruneHistory(map)));
    }
  }
  return map;
}

function writeHistory(history: Record<string, WirdHistoryDay>): void {
  localStorage.setItem(KEY_WIRD_HISTORY, JSON.stringify(pruneHistory(history)));
}

function ensureTodayAnchorPage(): number {
  const cfg = readConfig();
  const today = getLocalDateIso();
  const savedDate = localStorage.getItem(KEY_WIRD_ANCHOR_DATE);
  const savedPage = parseInt(localStorage.getItem(KEY_WIRD_ANCHOR_PAGE) || '', 10);
  if (
    savedDate === today &&
    Number.isFinite(savedPage) &&
    savedPage >= cfg.startPage &&
    savedPage <= cfg.endPage
  ) {
    return savedPage;
  }
  const current = getWirdPageInternal();
  localStorage.setItem(KEY_WIRD_ANCHOR_DATE, today);
  localStorage.setItem(KEY_WIRD_ANCHOR_PAGE, String(current));
  return current;
}

function syncReminderAlert(config: WirdConfig): void {
  const alerts = storageService.loadAlerts().filter((a) => a.id !== WIRD_REMINDER_ALERT_ID);
  if (config.reminderEnabled) {
    const days =
      Array.isArray(config.reminderDays) && config.reminderDays.length > 0
        ? Array.from(new Set(config.reminderDays.filter((d) => d >= 0 && d <= 6))).sort((a, b) => a - b)
        : [0, 1, 2, 3, 4, 5, 6];
    const reminder: AlertItem = {
      id: WIRD_REMINDER_ALERT_ID,
      title: 'تذكير بالورد اليومي',
      timeDisplay: formatTime12Ar(config.reminderHour, config.reminderMinute),
      hour: config.reminderHour,
      minute: config.reminderMinute,
      days,
      isActive: true,
      isPrayerBased: false,
      isAlarm: false,
      triggerDateTime: null,
      offsetMinutes: 0,
      payload: 'ورد القرآن',
      silent: Boolean(config.reminderSilent),
    };
    alerts.unshift(reminder);
  }
  storageService.saveAlerts(alerts);
}

export interface MarkPageReadResult {
  added: boolean;
  reason?: 'already-read' | 'out-of-order' | 'khatm-complete';
  expectedPage: number;
  count: number;
  goal: number;
  justCompletedGoal: boolean;
  justCompletedKhatm: boolean;
  nextPage: number;
}

export const wirdService = {
  subscribe(listener: Listener): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  /** Next exact page whose turn it is inside the active Khatm range [startPage, endPage] */
  getWirdPage(): number {
    return getWirdPageInternal();
  },

  /** Alias for readability: the exact page expected next in sequential order */
  getNextExpectedPage(): number {
    return getWirdPageInternal();
  },

  isKhatmComplete(): boolean {
    return getReconciledWirdState().isComplete;
  },

  canLogPage(page: number): boolean {
    const { cfg, nextExpectedPage, isComplete, todayPages } = getReconciledWirdState();
    return canLogWirdPageInOrder(
      page,
      nextExpectedPage,
      cfg.startPage,
      cfg.endPage,
      todayPages,
      isComplete
    );
  },

  /** Explicitly moves the Khatm pointer (only allowed inside active range; clears complete flag) */
  saveWirdPage(page: number): void {
    const cfg = readConfig();
    const safe = Math.max(cfg.startPage, Math.min(cfg.endPage, clampPage(page)));
    localStorage.setItem(KEY_WIRD_PAGE, String(safe));
    localStorage.setItem(storageService.keys.WIRD_LAST_PAGE, String(safe));
    setRangeCompleteFlag(false);
    emit();
  },

  /** Free browsing last-viewed page (kept strictly independent from Wird turn pointer) */
  getLastPage(): number | null {
    const raw = localStorage.getItem(storageService.keys.WIRD_LAST_PAGE);
    if (!raw) return null;
    const num = parseInt(raw, 10);
    return Number.isFinite(num) && num >= 1 && num <= TOTAL_QURAN_PAGES ? num : null;
  },

  saveBrowsePage(page: number): void {
    const safe = clampPage(page);
    localStorage.setItem(storageService.keys.WIRD_LAST_PAGE, String(safe));
  },

  savePage(page: number): void {
    this.saveBrowsePage(page);
  },

  getConfig(): WirdConfig {
    return readConfig();
  },

  saveConfig(partial: Partial<WirdConfig>): WirdConfig {
    const prev = readConfig();
    const mode = partial.mode ?? prev.mode;
    const value = partial.value ?? prev.value;
    const { startPage, endPage } = normalizeKhatmRange(
      partial.startPage ?? prev.startPage,
      partial.endPage ?? prev.endPage
    );
    const totalRangePages = endPage - startPage + 1;
    const dailyGoalPages = resolveDailyGoalPages(mode, value, totalRangePages);
    const startChanged = startPage !== prev.startPage;
    const endChanged = endPage !== prev.endPage;
    const autoTrackDelaySec =
      typeof partial.autoTrackDelaySec === 'number'
        ? Math.max(20, Math.min(300, Math.round(partial.autoTrackDelaySec)))
        : prev.autoTrackDelaySec || DEFAULT_AUTO_TRACK_DELAY_SEC;

    const prevTurnRaw = readRawWirdPage(prev);
    const prevComplete = isRangeCompleteFlag();

    const next: WirdConfig = {
      ...prev,
      ...partial,
      mode,
      value,
      startPage,
      endPage,
      dailyGoalPages,
      autoTrackDelaySec,
    };
    localStorage.setItem(KEY_WIRD_CONFIG, JSON.stringify(next));
    localStorage.setItem(KEY_SETTINGS_GOAL_LEGACY, String(dailyGoalPages));

    const today = getLocalDateIso();
    const history = readHistory();

    if (startChanged) {
      // Starting a Khatm from a different startPage starts cleanly at startPage
      // and clears today's active pages so a previously-logged page at the new
      // startPage (e.g. page 77) can never deadlock the turn pointer.
      localStorage.setItem(KEY_WIRD_PAGE, String(startPage));
      localStorage.setItem(KEY_WIRD_ANCHOR_DATE, today);
      localStorage.setItem(KEY_WIRD_ANCHOR_PAGE, String(startPage));
      setRangeCompleteFlag(false);
      history[today] = {
        date: today,
        pages: [],
        goal: dailyGoalPages,
        completed: false,
      };
      writeHistory(history);
      localStorage.setItem(KEY_WIRD_READ_DATE, today);
      localStorage.setItem(KEY_WIRD_READ_TODAY, '0');
      localStorage.setItem(KEY_WIRD_STREAK, String(computeEffectiveStreak(history, today)));
    } else if (endChanged) {
      // Only endPage changed: keep progress intact, clamp turn pointer into [startPage, endPage],
      // and clear/set completion accurately.
      const filteredPages = (history[today]?.pages ?? []).filter(
        (p) => p >= startPage && p <= endPage
      );
      if (prevTurnRaw > endPage) {
        localStorage.setItem(KEY_WIRD_PAGE, String(endPage));
        setRangeCompleteFlag(true);
      } else if (prevComplete && endPage > prev.endPage) {
        // Extended the end beyond a previously completed range -> turn resumes at prev.endPage + 1
        const resumePage = Math.min(endPage, prev.endPage + 1);
        localStorage.setItem(KEY_WIRD_PAGE, String(resumePage));
        setRangeCompleteFlag(false);
      } else {
        const clampedTurn = Math.max(startPage, Math.min(endPage, prevTurnRaw));
        const rec = reconcileWirdTurnPage(clampedTurn, startPage, endPage, filteredPages, prevComplete && endPage === prev.endPage);
        localStorage.setItem(KEY_WIRD_PAGE, String(rec.nextExpectedPage));
        setRangeCompleteFlag(rec.isComplete);
      }
      const anchor = Math.max(startPage, Math.min(endPage, ensureTodayAnchorPage()));
      localStorage.setItem(KEY_WIRD_ANCHOR_DATE, today);
      localStorage.setItem(KEY_WIRD_ANCHOR_PAGE, String(anchor));
      if (history[today]) {
        const effectiveGoal = Math.max(1, Math.min(dailyGoalPages, endPage - anchor + 1));
        history[today] = {
          date: today,
          pages: filteredPages,
          goal: dailyGoalPages,
          completed: filteredPages.length >= effectiveGoal,
        };
        writeHistory(history);
        localStorage.setItem(KEY_WIRD_READ_DATE, today);
        localStorage.setItem(KEY_WIRD_READ_TODAY, String(filteredPages.length));
        localStorage.setItem(KEY_WIRD_STREAK, String(computeEffectiveStreak(history, today)));
      }
    } else if (history[today]) {
      const anchor = ensureTodayAnchorPage();
      const rangePages = history[today].pages.filter((p) => p >= startPage && p <= endPage);
      const effectiveGoal = Math.max(1, Math.min(dailyGoalPages, endPage - anchor + 1));
      history[today] = {
        ...history[today],
        goal: dailyGoalPages,
        completed: rangePages.length >= effectiveGoal,
      };
      writeHistory(history);
    }

    if (
      partial.reminderEnabled !== undefined ||
      partial.reminderHour !== undefined ||
      partial.reminderMinute !== undefined ||
      partial.reminderDays !== undefined ||
      partial.reminderSilent !== undefined
    ) {
      syncReminderAlert(next);
    }

    emit();
    return next;
  },

  /** Syncs reminder toggle/time/days/silent edits made in the Alerts screen back to Wird config without recursing into storage alerts. */
  setReminderFromAlerts(
    enabled: boolean,
    hour?: number,
    minute?: number,
    days?: number[],
    silent?: boolean
  ): WirdConfig {
    const prev = readConfig();
    const safeDays =
      Array.isArray(days)
        ? Array.from(new Set(days.filter((d) => d >= 0 && d <= 6))).sort((a, b) => a - b)
        : prev.reminderDays;
    const next: WirdConfig = {
      ...prev,
      reminderEnabled: enabled,
      reminderHour:
        typeof hour === 'number' && Number.isFinite(hour)
          ? Math.max(0, Math.min(23, Math.round(hour)))
          : prev.reminderHour,
      reminderMinute:
        typeof minute === 'number' && Number.isFinite(minute)
          ? Math.max(0, Math.min(59, Math.round(minute)))
          : prev.reminderMinute,
      reminderDays: safeDays,
      reminderSilent: typeof silent === 'boolean' ? silent : prev.reminderSilent,
    };
    localStorage.setItem(KEY_WIRD_CONFIG, JSON.stringify(next));
    emit();
    return next;
  },

  getTodayPages(): number[] {
    const today = getLocalDateIso();
    const history = readHistory();
    return history[today]?.pages ?? [];
  },

  isPageReadToday(page: number): boolean {
    return this.getTodayPages().includes(clampPage(page));
  },

  getPagesReadToday(): number {
    const cfg = readConfig();
    return this.getTodayPages().filter((p) => p >= cfg.startPage && p <= cfg.endPage).length;
  },

  isTodayGoalMet(): boolean {
    return this.getTodayRange().isGoalMet;
  },

  getTodayRange(): TodayWirdRange {
    const { cfg, isComplete, todayPages } = getReconciledWirdState();
    const anchor = ensureTodayAnchorPage();
    return computeTodayWirdRange(
      anchor,
      cfg.dailyGoalPages,
      todayPages,
      cfg.endPage,
      cfg.startPage,
      isComplete
    );
  },

  getHistory(): Record<string, WirdHistoryDay> {
    return readHistory();
  },

  getWeeklySummary(): WeeklyDayStatus[] {
    const cfg = readConfig();
    return buildWeeklyHistory(readHistory(), cfg.dailyGoalPages);
  },

  getStreakDays(): number {
    return computeEffectiveStreak(readHistory());
  },

  getCompletedKhatms(): number {
    const n = parseInt(localStorage.getItem(KEY_WIRD_COMPLETED_KHATMS) || '0', 10);
    return Number.isFinite(n) && n >= 0 ? n : 0;
  },

  /**
   * Records ONLY the exact next page in turn inside the active Khatm range [startPage, endPage].
   * Advances the turn pointer by +1 on completion, or marks the Khatm complete at `endPage`.
   */
  markPageRead(page: number, advanceWirdPos = true): MarkPageReadResult {
    const safePage = clampPage(page);
    const today = getLocalDateIso();
    const { cfg, nextExpectedPage: expectedPage, isComplete } = getReconciledWirdState();
    const goal = Math.max(1, cfg.dailyGoalPages);
    const history = readHistory();
    const existing = history[today] ?? { date: today, pages: [], goal, completed: false };
    const anchor = ensureTodayAnchorPage();
    const maxTodayGoal = Math.max(1, Math.min(goal, cfg.endPage - anchor + 1));

    if (isComplete) {
      return {
        added: false,
        reason: 'khatm-complete',
        expectedPage: cfg.endPage,
        count: existing.pages.filter((p) => p >= cfg.startPage && p <= cfg.endPage).length,
        goal: maxTodayGoal,
        justCompletedGoal: false,
        justCompletedKhatm: false,
        nextPage: cfg.endPage,
      };
    }

    if (existing.pages.includes(safePage)) {
      return {
        added: false,
        reason: 'already-read',
        expectedPage,
        count: existing.pages.filter((p) => p >= cfg.startPage && p <= cfg.endPage).length,
        goal: maxTodayGoal,
        justCompletedGoal: false,
        justCompletedKhatm: false,
        nextPage: expectedPage,
      };
    }

    if (!canLogWirdPageInOrder(safePage, expectedPage, cfg.startPage, cfg.endPage, existing.pages, false)) {
      return {
        added: false,
        reason: 'out-of-order',
        expectedPage,
        count: existing.pages.filter((p) => p >= cfg.startPage && p <= cfg.endPage).length,
        goal: maxTodayGoal,
        justCompletedGoal: false,
        justCompletedKhatm: false,
        nextPage: expectedPage,
      };
    }

    const prevCount = existing.pages.filter((p) => p >= cfg.startPage && p <= cfg.endPage).length;
    const { pages, added } = addUniquePage(existing.pages, safePage);
    const rangeCount = pages.filter((p) => p >= cfg.startPage && p <= cfg.endPage).length;
    const completed = rangeCount >= maxTodayGoal;
    const justCompletedGoal = added && prevCount < maxTodayGoal && completed;
    const justCompletedKhatm = added && safePage >= cfg.endPage;

    if (added) {
      history[today] = { date: today, pages, goal, completed };
      writeHistory(history);
      localStorage.setItem(KEY_WIRD_READ_DATE, today);
      localStorage.setItem(KEY_WIRD_READ_TODAY, String(rangeCount));
      localStorage.setItem(KEY_WIRD_STREAK, String(computeEffectiveStreak(history, today)));
    }

    let nextTurnPage = expectedPage;
    if (advanceWirdPos) {
      if (safePage >= cfg.endPage) {
        nextTurnPage = cfg.endPage;
        localStorage.setItem(KEY_WIRD_PAGE, String(cfg.endPage));
        setRangeCompleteFlag(true);
      } else {
        nextTurnPage = safePage + 1;
        localStorage.setItem(KEY_WIRD_PAGE, String(nextTurnPage));
        setRangeCompleteFlag(false);
      }
    }

    emit();

    return {
      added,
      expectedPage: nextTurnPage,
      count: rangeCount,
      goal: maxTodayGoal,
      justCompletedGoal,
      justCompletedKhatm,
      nextPage: nextTurnPage,
    };
  },

  /** Convenience quick-log button (e.g. from Home card): logs the exact next page in turn */
  logNextUnreadPage(): MarkPageReadResult {
    return this.markPageRead(getWirdPageInternal(), true);
  },

  /** Legacy-compatible wrapper */
  logPageRead(page?: number): number {
    if (page !== undefined) {
      return this.markPageRead(page, true).count;
    }
    return this.logNextUnreadPage().count;
  },

  /** Removes the most recently read (highest) page from today's count and rewinds the turn pointer cleanly */
  undoLastPageRead(): { removedPage: number | null; count: number } {
    const today = getLocalDateIso();
    const history = readHistory();
    const entry = history[today];
    if (!entry || entry.pages.length === 0) {
      return { removedPage: null, count: 0 };
    }
    const cfg = readConfig();
    const nextPages = [...entry.pages];
    // Prefer undoing the highest page inside the active range [startPage, endPage]
    let removeIdx = -1;
    for (let i = nextPages.length - 1; i >= 0; i--) {
      if (nextPages[i] >= cfg.startPage && nextPages[i] <= cfg.endPage) {
        removeIdx = i;
        break;
      }
    }
    if (removeIdx < 0) {
      removeIdx = nextPages.length - 1;
    }
    const [removedPage = null] = nextPages.splice(removeIdx, 1);

    const rangePages = nextPages.filter((p) => p >= cfg.startPage && p <= cfg.endPage);
    if (removedPage !== null && removedPage >= cfg.startPage && removedPage <= cfg.endPage) {
      localStorage.setItem(KEY_WIRD_PAGE, String(removedPage));
      setRangeCompleteFlag(false);
      const anchor = ensureTodayAnchorPage();
      if (anchor > removedPage) {
        localStorage.setItem(KEY_WIRD_ANCHOR_DATE, today);
        localStorage.setItem(KEY_WIRD_ANCHOR_PAGE, String(removedPage));
      }
    }

    const updatedAnchor = ensureTodayAnchorPage();
    const effectiveGoal = Math.max(1, Math.min(cfg.dailyGoalPages, cfg.endPage - updatedAnchor + 1));

    history[today] = {
      ...entry,
      pages: nextPages,
      goal: cfg.dailyGoalPages,
      completed: rangePages.length >= effectiveGoal,
    };
    writeHistory(history);
    localStorage.setItem(KEY_WIRD_READ_DATE, today);
    localStorage.setItem(KEY_WIRD_READ_TODAY, String(rangePages.length));
    localStorage.setItem(KEY_WIRD_STREAK, String(computeEffectiveStreak(history, today)));
    emit();
    return { removedPage, count: rangePages.length };
  },

  resetTodayWird(): void {
    const today = getLocalDateIso();
    const history = readHistory();
    const cfg = readConfig();
    history[today] = { date: today, pages: [], goal: cfg.dailyGoalPages, completed: false };
    writeHistory(history);
    localStorage.setItem(KEY_WIRD_READ_TODAY, '0');
    localStorage.setItem(KEY_WIRD_READ_DATE, today);
    localStorage.setItem(KEY_WIRD_STREAK, String(computeEffectiveStreak(history, today)));
    localStorage.setItem(KEY_WIRD_ANCHOR_DATE, today);
    localStorage.setItem(KEY_WIRD_ANCHOR_PAGE, String(readRawWirdPage(cfg)));
    emit();
  },

  startNewKhatm(incrementCompleted = true): number {
    const cfg = readConfig();
    const prev = this.getCompletedKhatms();
    const nextCompleted = incrementCompleted ? prev + 1 : prev;
    if (incrementCompleted) {
      localStorage.setItem(KEY_WIRD_COMPLETED_KHATMS, String(nextCompleted));
    }
    const today = getLocalDateIso();
    const resetPage = cfg.startPage;
    localStorage.setItem(KEY_WIRD_PAGE, String(resetPage));
    localStorage.setItem(storageService.keys.WIRD_LAST_PAGE, String(resetPage));
    localStorage.setItem(KEY_WIRD_ANCHOR_DATE, today);
    localStorage.setItem(KEY_WIRD_ANCHOR_PAGE, String(resetPage));
    setRangeCompleteFlag(false);
    const history = readHistory();
    history[today] = { date: today, pages: [], goal: cfg.dailyGoalPages, completed: false };
    writeHistory(history);
    localStorage.setItem(KEY_WIRD_READ_TODAY, '0');
    localStorage.setItem(KEY_WIRD_READ_DATE, today);
    localStorage.setItem(KEY_WIRD_STREAK, String(computeEffectiveStreak(history, today)));
    emit();
    return nextCompleted;
  },

  resetWird(): void {
    this.startNewKhatm(false);
  },

  getBookmarks(): QuranBookmark[] {
    try {
      const raw = localStorage.getItem(KEY_BOOKMARKS);
      if (!raw) return [];
      return JSON.parse(raw) as QuranBookmark[];
    } catch {
      return [];
    }
  },

  isBookmarked(page: number): boolean {
    return this.getBookmarks().some((b) => b.page === page);
  },

  toggleBookmark(bm: Omit<QuranBookmark, 'createdAt'>): boolean {
    const list = this.getBookmarks();
    const idx = list.findIndex((b) => b.page === bm.page);
    if (idx >= 0) {
      list.splice(idx, 1);
      localStorage.setItem(KEY_BOOKMARKS, JSON.stringify(list));
      return false;
    }
    list.unshift({ ...bm, createdAt: new Date().toISOString() });
    localStorage.setItem(KEY_BOOKMARKS, JSON.stringify(list));
    return true;
  },

  removeBookmark(page: number): void {
    const list = this.getBookmarks().filter((b) => b.page !== page);
    localStorage.setItem(KEY_BOOKMARKS, JSON.stringify(list));
  },

  getAllHighlights(): HighlightModel[] {
    try {
      const raw = localStorage.getItem(storageService.keys.WIRD_HIGHLIGHTS);
      if (!raw) return [];
      return JSON.parse(raw) as HighlightModel[];
    } catch {
      return [];
    }
  },

  saveHighlight(highlight: HighlightModel): void {
    const list = this.getAllHighlights().filter((h) => h.id !== highlight.id);
    list.unshift(highlight);
    localStorage.setItem(storageService.keys.WIRD_HIGHLIGHTS, JSON.stringify(list));
  },

  getHighlights(surahId: number, ayahId: number): HighlightModel[] {
    return this.getAllHighlights().filter(
      (h) => h.surahId === surahId && h.ayahId === ayahId
    );
  },

  removeHighlight(id: string): void {
    const list = this.getAllHighlights().filter((h) => h.id !== id);
    localStorage.setItem(storageService.keys.WIRD_HIGHLIGHTS, JSON.stringify(list));
  },
};
