import { toArabicDigits } from './arabic';

export interface AyahTimingEntry {
  ayah: number;
  fromMs: number;
  toMs: number;
}

/**
 * Finds the exact millisecond slice for a given ayah inside a full-surah timing array.
 * Returns null if timings are missing or the ayah entry is invalid.
 */
export function findAyahSlice(
  timings: AyahTimingEntry[] | null | undefined,
  ayahNumber: number
): AyahTimingEntry | null {
  if (!timings || timings.length === 0) return null;
  const entry = timings.find((t) => t.ayah === ayahNumber);
  if (!entry) return null;
  if (!Number.isFinite(entry.fromMs) || !Number.isFinite(entry.toMs)) return null;
  if (entry.toMs <= entry.fromMs) return null;
  return entry;
}

/**
 * Determines whether the current playback position (in seconds) has reached
 * the end of an ayah millisecond slice, with a small configurable tolerance
 * to stop crisply without clipping into the next ayah.
 */
export function isAtSliceEnd(currentSeconds: number, endMs: number, toleranceMs = 40): boolean {
  if (!Number.isFinite(currentSeconds) || !Number.isFinite(endMs)) return false;
  return currentSeconds * 1000 >= endMs - toleranceMs;
}

/**
 * Parses Quran.com v4 chapter_recitations timestamps array into AyahTimingEntry[].
 */
export function parseQdcTimestamps(
  rawTimestamps: Array<{ verse_key?: string; timestamp_from?: number; timestamp_to?: number }> | undefined,
  surahNumber: number
): AyahTimingEntry[] {
  if (!Array.isArray(rawTimestamps)) return [];
  const prefix = `${surahNumber}:`;
  const result: AyahTimingEntry[] = [];
  for (const item of rawTimestamps) {
    if (!item.verse_key || !item.verse_key.startsWith(prefix)) continue;
    const ayah = parseInt(item.verse_key.slice(prefix.length), 10);
    const fromMs = Number(item.timestamp_from);
    const toMs = Number(item.timestamp_to);
    if (Number.isFinite(ayah) && ayah > 0 && Number.isFinite(fromMs) && Number.isFinite(toMs) && toMs > fromMs) {
      result.push({ ayah, fromMs, toMs });
    }
  }
  return result.sort((a, b) => a.ayah - b.ayah);
}

/**
 * Clamps a seek position (seconds) safely within either an ayah slice or a full track.
 * For slices, leaves a small tail margin so scrubbing to the far edge doesn't immediately snap to 0.
 */
export function clampSeekSeconds(
  requestedSeconds: number,
  durationSeconds: number,
  isSlice: boolean
): number {
  if (!Number.isFinite(requestedSeconds) || requestedSeconds <= 0) return 0;
  if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) return 0;
  const max = isSlice ? Math.max(0, durationSeconds - 0.12) : durationSeconds;
  return Math.max(0, Math.min(requestedSeconds, max));
}

/**
 * Computes the next ayah (wrapping across surahs 1..114).
 */
export function getNextAyahTarget(
  surah: number,
  ayah: number,
  currentSurahVerseCount: number
): { surah: number; ayah: number } {
  if (ayah < currentSurahVerseCount) {
    return { surah, ayah: ayah + 1 };
  }
  return { surah: surah >= 114 ? 1 : surah + 1, ayah: 1 };
}

/** Pause duration between sequential ayahs when auto-follow is enabled (3 seconds). */
export const AUTO_ADVANCE_AYAH_DELAY_MS = 3000;

/**
 * Returns the next ayah target for automatic sequential playback without wrapping past 114:end.
 */
export function getAutoAdvanceNextAyahTarget(
  surah: number,
  ayah: number,
  currentSurahVerseCount: number
): { surah: number; ayah: number } | null {
  if (ayah < currentSurahVerseCount) {
    return { surah, ayah: ayah + 1 };
  }
  if (surah >= 114) {
    return null;
  }
  return { surah: surah + 1, ayah: 1 };
}

/**
 * Determines whether single-ayah playback should wait 3 seconds and continue to the next ayah.
 * Explicitly excludes Hifz range repetition and Hifz memorization mode.
 */
export function shouldAutoAdvanceAyah(params: {
  isAyahPlayback: boolean;
  autoFollowEnabled: boolean;
  hifzRangeActive: boolean;
  hifzModeActive: boolean;
  repeatRemaining: number;
}): boolean {
  if (!params.isAyahPlayback) return false;
  if (!params.autoFollowEnabled) return false;
  if (params.hifzRangeActive || params.hifzModeActive) return false;
  if (params.repeatRemaining > 0) return false;
  return true;
}

/**
 * Computes the previous ayah (wrapping across surahs 1..114).
 */
export function getPreviousAyahTarget(
  surah: number,
  ayah: number,
  prevSurahVerseCount: number
): { surah: number; ayah: number } {
  if (ayah > 1) {
    return { surah, ayah: ayah - 1 };
  }
  const prevSurah = surah <= 1 ? 114 : surah - 1;
  return { surah: prevSurah, ayah: prevSurahVerseCount };
}

/**
 * Computes accurate offline ayah readiness for a downloaded surah.
 */
export type SurahOfflineAyahStatus = 'full-timings' | 'full-clips' | 'partial-clips' | 'surah-only';

export function getSurahOfflineAyahStatus(
  hasTimings: boolean,
  cachedAyahCount: number,
  totalVerseCount: number
): SurahOfflineAyahStatus {
  if (hasTimings) return 'full-timings';
  if (totalVerseCount > 0 && cachedAyahCount >= totalVerseCount) return 'full-clips';
  if (cachedAyahCount > 0) return 'partial-clips';
  return 'surah-only';
}

/**
 * Finds the currently recited ayah inside a sorted QDC timestamp array for a given millisecond offset.
 * Uses binary search for smooth real-time tracking during full-surah playback.
 */
export function findActiveAyahByTimeMs(
  timings: AyahTimingEntry[] | null | undefined,
  currentMs: number
): number | null {
  if (!timings || timings.length === 0 || !Number.isFinite(currentMs) || currentMs < 0) {
    return null;
  }
  let lo = 0;
  let hi = timings.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const entry = timings[mid];
    if (currentMs < entry.fromMs) {
      hi = mid - 1;
    } else if (currentMs >= entry.toMs) {
      lo = mid + 1;
    } else {
      return entry.ayah;
    }
  }
  // If playback sits in a tiny silence gap right after an ayah, keep that ayah softly highlighted
  if (hi >= 0 && currentMs >= timings[hi].fromMs && currentMs - timings[hi].toMs < 1500) {
    return timings[hi].ayah;
  }
  return null;
}

/**
 * Formats a remaining sleep timer countdown in seconds cleanly (MM:SS or H:MM:SS).
 */
export function formatRemainingSleepTimer(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(Number.isFinite(totalSeconds) ? totalSeconds : 0));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return hrs > 0 ? `${hrs}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}

/**
 * Detects AbortError across browsers and Node.
 */
export function isAbortError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  return (err as { name?: string }).name === 'AbortError';
}

/**
 * Formats a reciter's downloaded surah count in accurate, readable Arabic.
 */
export function formatDownloadedSurahsCount(count: number): string {
  const safe = Math.max(0, Math.floor(Number.isFinite(count) ? count : 0));
  if (safe === 0) return 'لا توجد تنزيلات';
  if (safe === 1) return 'سورة واحدة محمّلة';
  if (safe === 2) return 'سورتان محمّلتان';
  if (safe >= 3 && safe <= 10) return `${toArabicDigits(safe)} سور محمّلة`;
  return `${toArabicDigits(safe)} سورة محمّلة`;
}

/**
 * Formats a concise Arabic summary for reciters with local downloads.
 */
export function formatDownloadedRecitersSummary(totalSurahs: number, reciterCount: number): string {
  const s = Math.max(0, Math.floor(Number.isFinite(totalSurahs) ? totalSurahs : 0));
  const r = Math.max(0, Math.floor(Number.isFinite(reciterCount) ? reciterCount : 0));
  if (s === 0 || r === 0) return '';
  const reciterPart =
    r === 1
      ? 'قارئ واحد'
      : r === 2
      ? 'قارئين'
      : r <= 10
      ? `${toArabicDigits(r)} قراء`
      : `${toArabicDigits(r)} قارئاً`;
  return `${formatDownloadedSurahsCount(s)} لدى ${reciterPart}`;
}

export interface AudioBarContext {
  inReader: boolean;
  isHifzActive: boolean;
  hasHifzRange: boolean;
  readerChromeVisible: boolean;
}

/**
 * Determines whether the floating audio player should automatically collapse
 * into its non-blocking corner mini-pill so verses remain unobstructed.
 */
export function shouldAutoMinimizeAudioBar(ctx: AudioBarContext): boolean {
  if (!ctx.inReader) return false;
  if (ctx.isHifzActive || ctx.hasHifzRange) return true;
  if (!ctx.readerChromeVisible) return true;
  return false;
}

export interface MiniPlayerPos {
  x: number;
  y: number;
}

export interface MiniPlayerBounds {
  width: number;
  height: number;
  pillWidth: number;
  pillHeight: number;
  margin?: number;
  topSafe?: number;
  bottomSafe?: number;
}

/**
 * Clamps a floating mini audio player's top-left viewport coordinate so it
 * always stays completely visible inside the viewport safe bounds.
 */
export function clampMiniPlayerPos(pos: MiniPlayerPos, bounds: MiniPlayerBounds): MiniPlayerPos {
  const margin = bounds.margin ?? 8;
  const topSafe = bounds.topSafe ?? margin;
  const bottomSafe = bounds.bottomSafe ?? margin;
  const maxX = Math.max(margin, bounds.width - Math.max(0, bounds.pillWidth) - margin);
  const maxY = Math.max(topSafe, bounds.height - Math.max(0, bounds.pillHeight) - bottomSafe);
  const safeX = Number.isFinite(pos.x) ? pos.x : margin;
  const safeY = Number.isFinite(pos.y) ? pos.y : maxY;
  return {
    x: Math.round(Math.max(margin, Math.min(safeX, maxX))),
    y: Math.round(Math.max(topSafe, Math.min(safeY, maxY))),
  };
}

/**
 * Distinguishes an intentional drag from a tap/click using Euclidean distance.
 */
export function isDragGesture(
  startX: number,
  startY: number,
  currentX: number,
  currentY: number,
  thresholdPx = 6
): boolean {
  if (![startX, startY, currentX, currentY].every(Number.isFinite)) return false;
  return Math.hypot(currentX - startX, currentY - startY) >= thresholdPx;
}

/**
 * Safely parses a persisted mini player position from localStorage.
 */
export function parseStoredMiniPlayerPos(raw: string | null | undefined): MiniPlayerPos | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<MiniPlayerPos> | null;
    if (
      !parsed ||
      typeof parsed.x !== 'number' ||
      typeof parsed.y !== 'number' ||
      !Number.isFinite(parsed.x) ||
      !Number.isFinite(parsed.y)
    ) {
      return null;
    }
    return { x: parsed.x, y: parsed.y };
  } catch {
    return null;
  }
}
