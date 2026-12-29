import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  AUTO_ADVANCE_AYAH_DELAY_MS,
  clampMiniPlayerPos,
  clampSeekSeconds,
  findActiveAyahByTimeMs,
  findAyahSlice,
  formatDownloadedRecitersSummary,
  formatDownloadedSurahsCount,
  formatRemainingSleepTimer,
  getAutoAdvanceNextAyahTarget,
  getNextAyahTarget,
  getPreviousAyahTarget,
  getSurahOfflineAyahStatus,
  isAbortError,
  isAtSliceEnd,
  isDragGesture,
  parseQdcTimestamps,
  parseStoredMiniPlayerPos,
  shouldAutoAdvanceAyah,
  shouldAutoMinimizeAudioBar,
} from './audioTiming';

describe('audioTiming helpers', () => {
  const sample = [
    { ayah: 1, fromMs: 0, toMs: 4200 },
    { ayah: 2, fromMs: 4200, toMs: 9100 },
    { ayah: 3, fromMs: 9100, toMs: 12000 },
  ];

  it('finds a valid ayah slice', () => {
    const slice = findAyahSlice(sample, 2);
    assert.deepEqual(slice, { ayah: 2, fromMs: 4200, toMs: 9100 });
  });

  it('returns null for missing or invalid ayah slice', () => {
    assert.equal(findAyahSlice(sample, 99), null);
    assert.equal(findAyahSlice(null, 1), null);
    assert.equal(findAyahSlice([{ ayah: 1, fromMs: 5000, toMs: 5000 }], 1), null);
  });

  it('detects slice end accurately with tolerance', () => {
    assert.equal(isAtSliceEnd(4.1, 4200), false);
    assert.equal(isAtSliceEnd(4.17, 4200), true);
    assert.equal(isAtSliceEnd(4.25, 4200), true);
  });

  it('parses QDC v4 timestamps and filters to requested surah', () => {
    const parsed = parseQdcTimestamps(
      [
        { verse_key: '1:2', timestamp_from: 4200, timestamp_to: 9100 },
        { verse_key: '2:1', timestamp_from: 0, timestamp_to: 3000 },
        { verse_key: '1:1', timestamp_from: 0, timestamp_to: 4200 },
        { verse_key: '1:3', timestamp_from: 9100, timestamp_to: 9000 },
      ],
      1
    );
    assert.deepEqual(parsed, [
      { ayah: 1, fromMs: 0, toMs: 4200 },
      { ayah: 2, fromMs: 4200, toMs: 9100 },
    ]);
  });

  it('clamps seek position safely for full tracks and ayah slices', () => {
    assert.equal(clampSeekSeconds(-5, 100, false), 0);
    assert.equal(clampSeekSeconds(150, 100, false), 100);
    assert.equal(clampSeekSeconds(50, 0, false), 0);
    assert.equal(clampSeekSeconds(NaN, 100, false), 0);
    assert.ok(Math.abs(clampSeekSeconds(5, 5, true) - 4.88) < 1e-9);
    assert.equal(clampSeekSeconds(0.05, 0.08, true), 0);
  });

  it('wraps next and previous ayah targets across surahs 1..114', () => {
    assert.deepEqual(getNextAyahTarget(1, 3, 7), { surah: 1, ayah: 4 });
    assert.deepEqual(getNextAyahTarget(1, 7, 7), { surah: 2, ayah: 1 });
    assert.deepEqual(getNextAyahTarget(114, 6, 6), { surah: 1, ayah: 1 });

    assert.deepEqual(getPreviousAyahTarget(1, 3, 6), { surah: 1, ayah: 2 });
    assert.deepEqual(getPreviousAyahTarget(2, 1, 7), { surah: 1, ayah: 7 });
    assert.deepEqual(getPreviousAyahTarget(1, 1, 6), { surah: 114, ayah: 6 });
  });

  it('reports honest offline ayah readiness without mistaking 1 cached clip for full surah', () => {
    assert.equal(getSurahOfflineAyahStatus(true, 0, 286), 'full-timings');
    assert.equal(getSurahOfflineAyahStatus(false, 286, 286), 'full-clips');
    assert.equal(getSurahOfflineAyahStatus(false, 1, 286), 'partial-clips');
    assert.equal(getSurahOfflineAyahStatus(false, 0, 286), 'surah-only');
  });

  it('identifies AbortError safely', () => {
    const abortErr = new DOMException('Aborted', 'AbortError');
    assert.equal(isAbortError(abortErr), true);
    assert.equal(isAbortError(new Error('Network fail')), false);
    assert.equal(isAbortError(null), false);
  });

  it('tracks active ayah via binary search during full-surah playback', () => {
    assert.equal(findActiveAyahByTimeMs(sample, 0), 1);
    assert.equal(findActiveAyahByTimeMs(sample, 4199), 1);
    assert.equal(findActiveAyahByTimeMs(sample, 4200), 2);
    assert.equal(findActiveAyahByTimeMs(sample, 10500), 3);
    // Tiny pause gap keeps previous ayah highlighted
    assert.equal(findActiveAyahByTimeMs(sample, 12800), 3);
    assert.equal(findActiveAyahByTimeMs(sample, 15000), null);
    assert.equal(findActiveAyahByTimeMs([], 1000), null);
  });

  it('formats remaining sleep timer cleanly', () => {
    assert.equal(formatRemainingSleepTimer(0), '00:00');
    assert.equal(formatRemainingSleepTimer(65), '01:05');
    assert.equal(formatRemainingSleepTimer(3661), '1:01:01');
  });

  it('formats downloaded surah counts with accurate Arabic grammar', () => {
    assert.equal(formatDownloadedSurahsCount(0), 'لا توجد تنزيلات');
    assert.equal(formatDownloadedSurahsCount(1), 'سورة واحدة محمّلة');
    assert.equal(formatDownloadedSurahsCount(2), 'سورتان محمّلتان');
    assert.equal(formatDownloadedSurahsCount(3), '٣ سور محمّلة');
    assert.equal(formatDownloadedSurahsCount(10), '١٠ سور محمّلة');
    assert.equal(formatDownloadedSurahsCount(11), '١١ سورة محمّلة');
    assert.equal(formatDownloadedSurahsCount(114), '١١٤ سورة محمّلة');
  });

  it('formats overall reciter downloads summary accurately', () => {
    assert.equal(formatDownloadedRecitersSummary(0, 0), '');
    assert.equal(formatDownloadedRecitersSummary(1, 1), 'سورة واحدة محمّلة لدى قارئ واحد');
    assert.equal(formatDownloadedRecitersSummary(2, 2), 'سورتان محمّلتان لدى قارئين');
    assert.equal(formatDownloadedRecitersSummary(5, 3), '٥ سور محمّلة لدى ٣ قراء');
    assert.equal(formatDownloadedRecitersSummary(15, 11), '١٥ سورة محمّلة لدى ١١ قارئاً');
  });

  it('auto-minimizes the audio bar only inside the Mushaf when Hifz or hidden chrome is active', () => {
    assert.equal(
      shouldAutoMinimizeAudioBar({
        inReader: false,
        isHifzActive: true,
        hasHifzRange: true,
        readerChromeVisible: false,
      }),
      false
    );
    assert.equal(
      shouldAutoMinimizeAudioBar({
        inReader: true,
        isHifzActive: false,
        hasHifzRange: false,
        readerChromeVisible: true,
      }),
      false
    );
    assert.equal(
      shouldAutoMinimizeAudioBar({
        inReader: true,
        isHifzActive: true,
        hasHifzRange: false,
        readerChromeVisible: true,
      }),
      true
    );
    assert.equal(
      shouldAutoMinimizeAudioBar({
        inReader: true,
        isHifzActive: false,
        hasHifzRange: true,
        readerChromeVisible: true,
      }),
      true
    );
    assert.equal(
      shouldAutoMinimizeAudioBar({
        inReader: true,
        isHifzActive: false,
        hasHifzRange: false,
        readerChromeVisible: false,
      }),
      true
    );
  });

  it('clamps mini player coordinates cleanly inside viewport bounds', () => {
    const bounds = {
      width: 390,
      height: 844,
      pillWidth: 220,
      pillHeight: 50,
      margin: 8,
      topSafe: 12,
      bottomSafe: 16,
    };
    assert.deepEqual(clampMiniPlayerPos({ x: -40, y: -20 }, bounds), { x: 8, y: 12 });
    assert.deepEqual(clampMiniPlayerPos({ x: 350, y: 900 }, bounds), { x: 162, y: 778 });
    assert.deepEqual(clampMiniPlayerPos({ x: 80.4, y: 310.7 }, bounds), { x: 80, y: 311 });
    assert.deepEqual(clampMiniPlayerPos({ x: NaN, y: Infinity }, bounds), { x: 8, y: 778 });
  });

  it('distinguishes drag gestures from simple taps using threshold', () => {
    assert.equal(isDragGesture(100, 100, 102, 103), false);
    assert.equal(isDragGesture(100, 100, 106, 100), true);
    assert.equal(isDragGesture(100, 100, 104, 105), true);
    assert.equal(isDragGesture(100, 100, 101, 101, 10), false);
    assert.equal(isDragGesture(NaN, 100, 200, 200), false);
  });

  it('parses persisted mini player positions safely', () => {
    assert.deepEqual(parseStoredMiniPlayerPos('{"x":24,"y":180}'), { x: 24, y: 180 });
    assert.equal(parseStoredMiniPlayerPos(null), null);
    assert.equal(parseStoredMiniPlayerPos('invalid'), null);
    assert.equal(parseStoredMiniPlayerPos('{"x":"10","y":20}'), null);
    assert.equal(parseStoredMiniPlayerPos('{"x":10}'), null);
  });

  it('auto-advances sequential ayahs after 3 seconds and stops at 114:6', () => {
    assert.equal(AUTO_ADVANCE_AYAH_DELAY_MS, 3000);
    assert.deepEqual(getAutoAdvanceNextAyahTarget(2, 5, 286), { surah: 2, ayah: 6 });
    assert.deepEqual(getAutoAdvanceNextAyahTarget(1, 7, 7), { surah: 2, ayah: 1 });
    assert.equal(getAutoAdvanceNextAyahTarget(114, 6, 6), null);
  });

  it('excludes Hifz range, Hifz mode, repeats, surah playback, and disabled toggle from auto-advance', () => {
    assert.equal(
      shouldAutoAdvanceAyah({
        isAyahPlayback: true,
        autoFollowEnabled: true,
        hifzRangeActive: false,
        hifzModeActive: false,
        repeatRemaining: 0,
      }),
      true
    );
    assert.equal(
      shouldAutoAdvanceAyah({
        isAyahPlayback: true,
        autoFollowEnabled: false,
        hifzRangeActive: false,
        hifzModeActive: false,
        repeatRemaining: 0,
      }),
      false
    );
    assert.equal(
      shouldAutoAdvanceAyah({
        isAyahPlayback: true,
        autoFollowEnabled: true,
        hifzRangeActive: true,
        hifzModeActive: false,
        repeatRemaining: 0,
      }),
      false
    );
    assert.equal(
      shouldAutoAdvanceAyah({
        isAyahPlayback: true,
        autoFollowEnabled: true,
        hifzRangeActive: false,
        hifzModeActive: true,
        repeatRemaining: 0,
      }),
      false
    );
    assert.equal(
      shouldAutoAdvanceAyah({
        isAyahPlayback: true,
        autoFollowEnabled: true,
        hifzRangeActive: false,
        hifzModeActive: false,
        repeatRemaining: 2,
      }),
      false
    );
    assert.equal(
      shouldAutoAdvanceAyah({
        isAyahPlayback: false,
        autoFollowEnabled: true,
        hifzRangeActive: false,
        hifzModeActive: false,
        repeatRemaining: 0,
      }),
      false
    );
  });
});

