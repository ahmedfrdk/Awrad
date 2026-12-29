import { Reciter } from '../types/models';
import {
  getAyahAudioUrl,
  getFullSurahUrl,
  getReciterById,
  UNIFIED_RECITERS,
} from '../data/reciters';
import {
  AUTO_ADVANCE_AYAH_DELAY_MS,
  AyahTimingEntry,
  clampSeekSeconds,
  findActiveAyahByTimeMs,
  findAyahSlice,
  getAutoAdvanceNextAyahTarget,
  getNextAyahTarget,
  getPreviousAyahTarget,
  isAbortError,
  isAtSliceEnd,
  parseQdcTimestamps,
  shouldAutoAdvanceAyah,
} from '../utils/audioTiming';
import { advanceHifzCursor, clampHifzRange, HifzRangeSnapshot } from '../utils/hifz';
import { idbDelete, idbGet, idbGetAllKeys, idbSet, STORES, storageService } from './storageService';
import { getSurahById } from '../data/surahsData';
import {
  hasAndroidNativeAudio,
  pauseAndroidAudio,
  playAndroidAudioUrl,
  resumeAndroidAudio,
  seekAndroidAudio,
  setAndroidAudioSpeed,
  stopAndroidAudio,
} from './nativeBridge';

const KEY_PLAYBACK_RATE = 'awrad_audio_playback_rate';

function emitAudioToast(message: string) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('awrad:audio-toast', { detail: message }));
  }
}

/**
 * Both exports intentionally point to the EXACT SAME 29 verified reciters so that
 * every reciter available for individual ayah playback is also available for full surahs.
 */
export const AYAH_RECITERS: Reciter[] = UNIFIED_RECITERS;
export const SURAH_RECITERS: Reciter[] = UNIFIED_RECITERS;
export { UNIFIED_RECITERS, getReciterById };

export function getSurahAudioUrl(reciter: Reciter, surahNumber: number): string {
  return getFullSurahUrl(reciter, surahNumber);
}

function getSurahBlobKey(reciterId: string, surahNumber: number): string {
  return `surah_${surahNumber}_reciter_${reciterId}`;
}

function getTimingsKey(reciterId: string, surahNumber: number): string {
  return `timings_${surahNumber}_reciter_${reciterId}`;
}

function getAyahBlobKey(reciterId: string, surahNumber: number, ayahNumber: number): string {
  return `ayah_${surahNumber}_${ayahNumber}_reciter_${reciterId}`;
}

const MIN_VALID_AUDIO_BYTES = 1000;

const downloadListeners = new Set<() => void>();
function notifyDownloadListeners() {
  downloadListeners.forEach((cb) => cb());
}

async function fetchStreamWithProgress(
  url: string,
  onProgress?: (p: number) => void,
  signal?: AbortSignal
): Promise<Blob> {
  const res = await fetch(url, { signal });
  if (!res.ok) {
    throw new Error('تعذر تحميل الملف الصوتي');
  }
  const contentLength = parseInt(res.headers.get('content-length') || '0', 10);
  if (!res.body) {
    const blob = await res.blob();
    if (blob.size < MIN_VALID_AUDIO_BYTES) {
      throw new Error('الملف الصوتي غير صالح أو فارغ');
    }
    onProgress?.(1);
    return blob;
  }
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let received = 0;
  try {
    while (true) {
      if (signal?.aborted) {
        await reader.cancel().catch(() => undefined);
        throw new DOMException('Download aborted', 'AbortError');
      }
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      received += value.length;
      if (contentLength > 0) {
        onProgress?.(Math.min(0.99, received / contentLength));
      }
    }
  } catch (err) {
    if (signal?.aborted || isAbortError(err)) {
      await reader.cancel().catch(() => undefined);
      throw new DOMException('Download aborted', 'AbortError');
    }
    throw err;
  }
  const blob = new Blob(chunks as BlobPart[], { type: 'audio/mpeg' });
  if (blob.size < MIN_VALID_AUDIO_BYTES) {
    throw new Error('الملف الصوتي غير صالح أو فارغ');
  }
  return blob;
}

export const downloadService = {
  subscribe(listener: () => void): () => void {
    downloadListeners.add(listener);
    return () => downloadListeners.delete(listener);
  },

  async isSurahDownloaded(reciterId: string, surahNumber: number): Promise<boolean> {
    try {
      const blob = await idbGet<Blob>(STORES.AUDIO_BLOBS, getSurahBlobKey(reciterId, surahNumber));
      return Boolean(blob && blob.size >= MIN_VALID_AUDIO_BYTES);
    } catch {
      return false;
    }
  },

  async hasSurahTimings(reciterId: string, surahNumber: number): Promise<boolean> {
    try {
      const timings = await idbGet<AyahTimingEntry[]>(
        STORES.QURAN_CACHE,
        getTimingsKey(reciterId, surahNumber)
      );
      return Array.isArray(timings) && timings.length > 0;
    } catch {
      return false;
    }
  },

  async getAyahTimings(reciterId: string, surahNumber: number): Promise<AyahTimingEntry[] | null> {
    try {
      const timings = await idbGet<AyahTimingEntry[]>(
        STORES.QURAN_CACHE,
        getTimingsKey(reciterId, surahNumber)
      );
      return Array.isArray(timings) && timings.length > 0 ? timings : null;
    } catch {
      return null;
    }
  },

  async isAyahCached(reciterId: string, surahNumber: number, ayahNumber: number): Promise<boolean> {
    try {
      const blob = await idbGet<Blob>(
        STORES.AUDIO_BLOBS,
        getAyahBlobKey(reciterId, surahNumber, ayahNumber)
      );
      return Boolean(blob && blob.size >= MIN_VALID_AUDIO_BYTES);
    } catch {
      return false;
    }
  },

  async getCachedAyahCount(reciterId: string, surahNumber: number): Promise<number> {
    try {
      const keys = await idbGetAllKeys(STORES.AUDIO_BLOBS);
      const prefix = `ayah_${surahNumber}_`;
      const suffix = `_reciter_${reciterId}`;
      return keys.filter((k) => k.startsWith(prefix) && k.endsWith(suffix)).length;
    } catch {
      return 0;
    }
  },

  async isOfflineAyahReady(
    reciterId: string,
    surahNumber: number,
    ayahNumber: number
  ): Promise<'surah-slice' | 'ayah-clip' | null> {
    const [hasSurah, hasTimings] = await Promise.all([
      this.isSurahDownloaded(reciterId, surahNumber),
      this.hasSurahTimings(reciterId, surahNumber),
    ]);
    if (hasSurah && hasTimings) return 'surah-slice';
    const hasClip = await this.isAyahCached(reciterId, surahNumber, ayahNumber);
    if (hasClip) return 'ayah-clip';
    return null;
  },

  async getDownloadedSurahsForReciter(reciterId: string): Promise<number[]> {
    try {
      const keys = await idbGetAllKeys(STORES.AUDIO_BLOBS);
      const suffix = `_reciter_${reciterId}`;
      const ids: number[] = [];
      for (const k of keys) {
        if (k.startsWith('surah_') && k.endsWith(suffix)) {
          const match = k.match(/^surah_(\d+)_reciter_/);
          if (match) ids.push(parseInt(match[1], 10));
        }
      }
      return ids.sort((a, b) => a - b);
    } catch {
      return [];
    }
  },

  async getDownloadedSurahCount(reciterId: string): Promise<number> {
    const list = await this.getDownloadedSurahsForReciter(reciterId);
    return list.length;
  },

  /**
   * Downloads a full Surah for offline listening with optional AbortSignal cancellation.
   * - If the reciter has a verified QDC v4 ID, fetches the matching QDC audio + exact
   *   millisecond ayah timestamps so individual ayahs play offline from this exact download!
   * - Falls back cleanly to MP3Quran if QDC audio fails (never on user abort).
   */
  async downloadSurah(
    reciter: Reciter,
    surahNumber: number,
    onProgress?: (p: number) => void,
    signal?: AbortSignal
  ): Promise<{ hasExactTimings: boolean }> {
    let audioUrl = getFullSurahUrl(reciter, surahNumber);
    let timings: AyahTimingEntry[] = [];

    if (reciter.qdcId) {
      try {
        const metaRes = await fetch(
          `https://api.quran.com/api/v4/chapter_recitations/${reciter.qdcId}/${surahNumber}?segments=true`,
          { signal }
        );
        if (metaRes.ok) {
          const metaJson = (await metaRes.json()) as {
            audio_file?: {
              audio_url?: string;
              timestamps?: Array<{
                verse_key?: string;
                timestamp_from?: number;
                timestamp_to?: number;
              }>;
            };
          };
          const parsed = parseQdcTimestamps(metaJson?.audio_file?.timestamps, surahNumber);
          if (parsed.length > 0 && metaJson?.audio_file?.audio_url) {
            timings = parsed;
            audioUrl = metaJson.audio_file.audio_url;
          }
        }
      } catch (err) {
        if (signal?.aborted || isAbortError(err)) throw err;
        // Fallback to mp3quran full surah URL without fake timestamps
      }
    }

    let blob: Blob;
    try {
      blob = await fetchStreamWithProgress(audioUrl, onProgress, signal);
    } catch (err) {
      if (signal?.aborted || isAbortError(err)) throw err;
      // If QDC audio URL failed due to CORS/network, retry with mp3quran server (no mismatched timings)
      if (audioUrl !== getFullSurahUrl(reciter, surahNumber)) {
        timings = [];
        blob = await fetchStreamWithProgress(
          getFullSurahUrl(reciter, surahNumber),
          onProgress,
          signal
        );
      } else {
        throw new Error('تعذر تحميل السورة');
      }
    }

    if (signal?.aborted) {
      throw new DOMException('Download aborted', 'AbortError');
    }

    await idbSet(STORES.AUDIO_BLOBS, getSurahBlobKey(reciter.id, surahNumber), blob);
    if (timings.length > 0) {
      await idbSet(STORES.QURAN_CACHE, getTimingsKey(reciter.id, surahNumber), timings);
    } else {
      await idbDelete(STORES.QURAN_CACHE, getTimingsKey(reciter.id, surahNumber)).catch(() => undefined);
    }
    onProgress?.(1);
    notifyDownloadListeners();
    return { hasExactTimings: timings.length > 0 };
  },

  /**
   * Downloads individual ayah MP3 clips into IndexedDB for reciters without QDC timestamps
   * so users can genuinely listen to any ayah offline inside that surah.
   */
  async downloadSurahAyahsOffline(
    reciter: Reciter,
    surahNumber: number,
    ayahCount: number,
    onProgress?: (p: number) => void,
    signal?: AbortSignal
  ): Promise<void> {
    const concurrency = 4;
    let completed = 0;

    const queue: number[] = [];
    for (let a = 1; a <= ayahCount; a++) queue.push(a);

    const worker = async () => {
      while (queue.length > 0) {
        if (signal?.aborted) {
          throw new DOMException('Download aborted', 'AbortError');
        }
        const ayah = queue.shift();
        if (!ayah) break;
        const key = getAyahBlobKey(reciter.id, surahNumber, ayah);
        const existing = await idbGet<Blob>(STORES.AUDIO_BLOBS, key);
        if (!existing || existing.size < MIN_VALID_AUDIO_BYTES) {
          const url = getAyahAudioUrl(reciter, surahNumber, ayah);
          const res = await fetch(url, { signal });
          if (!res.ok) throw new Error(`تعذر تحميل الآية ${ayah}`);
          const blob = await res.blob();
          if (blob.size < MIN_VALID_AUDIO_BYTES) {
            throw new Error(`مقطع الآية ${ayah} غير صالح`);
          }
          if (signal?.aborted) {
            throw new DOMException('Download aborted', 'AbortError');
          }
          await idbSet(STORES.AUDIO_BLOBS, key, blob);
        }
        completed += 1;
        onProgress?.(completed / ayahCount);
      }
    };

    const workers = Array.from({ length: Math.min(concurrency, ayahCount) }, () => worker());
    await Promise.all(workers);
    notifyDownloadListeners();
  },

  async getSurahBlobUrl(reciterId: string, surahNumber: number): Promise<string | null> {
    try {
      const blob = await idbGet<Blob>(STORES.AUDIO_BLOBS, getSurahBlobKey(reciterId, surahNumber));
      if (!blob || blob.size < MIN_VALID_AUDIO_BYTES) return null;
      return URL.createObjectURL(blob);
    } catch {
      return null;
    }
  },

  async getAyahBlobUrl(
    reciterId: string,
    surahNumber: number,
    ayahNumber: number
  ): Promise<string | null> {
    try {
      const blob = await idbGet<Blob>(
        STORES.AUDIO_BLOBS,
        getAyahBlobKey(reciterId, surahNumber, ayahNumber)
      );
      if (!blob || blob.size < MIN_VALID_AUDIO_BYTES) return null;
      return URL.createObjectURL(blob);
    } catch {
      return null;
    }
  },

  async deleteSurah(reciterId: string, surahNumber: number): Promise<void> {
    await idbDelete(STORES.AUDIO_BLOBS, getSurahBlobKey(reciterId, surahNumber));
    await idbDelete(STORES.QURAN_CACHE, getTimingsKey(reciterId, surahNumber));
    try {
      const keys = await idbGetAllKeys(STORES.AUDIO_BLOBS);
      const prefix = `ayah_${surahNumber}_`;
      const suffix = `_reciter_${reciterId}`;
      await Promise.all(
        keys
          .filter((k) => k.startsWith(prefix) && k.endsWith(suffix))
          .map((k) => idbDelete(STORES.AUDIO_BLOBS, k))
      );
    } catch {
      // ignore cleanup errors
    }
    audioService.handleSurahDeleted(reciterId, surahNumber);
    notifyDownloadListeners();
  },

  async getOfflineStorageSummary(): Promise<{
    totalSurahs: number;
    firstReciterId: string | null;
    estimatedUsageMb: number | null;
  }> {
    let totalSurahs = 0;
    let firstReciterId: string | null = null;
    try {
      const keys = await idbGetAllKeys(STORES.AUDIO_BLOBS);
      for (const k of keys) {
        const match = k.match(/^surah_\d+_reciter_(.+)$/);
        if (match) {
          totalSurahs += 1;
          if (!firstReciterId) firstReciterId = match[1];
        }
      }
    } catch {
      // ignore IndexedDB read errors
    }
    let estimatedUsageMb: number | null = null;
    if (typeof navigator !== 'undefined' && navigator.storage?.estimate) {
      try {
        const est = await navigator.storage.estimate();
        if (typeof est.usage === 'number' && est.usage > 0) {
          estimatedUsageMb = Math.max(0.1, est.usage / (1024 * 1024));
        }
      } catch {
        // ignore storage estimate errors
      }
    }
    return { totalSurahs, firstReciterId, estimatedUsageMb };
  },
};

export type SleepTimerMode = 'off' | 'duration' | 'end-of-surah';

export interface AudioStateSnapshot {
  currentReciter: Reciter;
  currentSurah: number | null;
  currentAyah: number | null;
  /** Currently recited ayah (works for single-ayah playback AND timed full-surah playback) */
  activeAyah: number | null;
  isAyahPlayback: boolean;
  isPlaying: boolean;
  isLoading: boolean;
  isOfflineSource: boolean;
  offlineSourceKind: 'surah-slice' | 'ayah-clip' | 'surah-full' | null;
  position: number;
  duration: number;
  playbackRate: number;
  repeatTarget: number;
  repeatRemaining: number;
  sleepTimerMode: SleepTimerMode;
  sleepTimerRemainingSec: number;
  hifzRange: HifzRangeSnapshot | null;
  showPlayer: boolean;
  error: string | null;
}

class AudioService {
  private audio: HTMLAudioElement;
  private listeners = new Set<() => void>();
  private currentObjectUrl: string | null = null;
  private playlist: number[] = [];
  private playlistReciterId: string | null = null;
  private currentIndex = -1;
  private sliceStartMs: number | null = null;
  private sliceEndMs: number | null = null;
  private sliceIntervalId: number | null = null;
  private sleepIntervalId: number | null = null;
  private sleepEndAtMs: number | null = null;
  private surahTimings: AyahTimingEntry[] | null = null;
  private activeTimedAyah: number | null = null;
  private requestId = 0;
  private loadedReciterId: string | null = null;
  private needsReload = false;
  private autoFollowAyahEnabled = true;
  private hifzModeSuppressed = false;
  private autoAdvanceTimerId: number | null = null;
  private usingNativeAudio = false;
  private lastMediaSessionKey = '';

  public currentReciter: Reciter;
  public currentSurah: number | null = null;
  public currentAyah: number | null = null;
  public isAyahPlayback = false;
  public isPlaying = false;
  public isLoading = false;
  public isOfflineSource = false;
  public offlineSourceKind: 'surah-slice' | 'ayah-clip' | 'surah-full' | null = null;
  public position = 0;
  public duration = 0;
  public playbackRate = 1;
  public repeatTarget = 1;
  public repeatRemaining = 0;
  public sleepTimerMode: SleepTimerMode = 'off';
  public sleepTimerRemainingSec = 0;
  public hifzRange: HifzRangeSnapshot | null = null;
  public showPlayer = false;
  public error: string | null = null;

  constructor() {
    this.audio = new Audio();
    this.audio.preload = 'auto';
    const savedId = storageService.getLastReciterId();
    this.currentReciter = getReciterById(savedId);
    try {
      const savedRate = parseFloat(localStorage.getItem(KEY_PLAYBACK_RATE) || '1');
      if (Number.isFinite(savedRate) && savedRate >= 0.75 && savedRate <= 1.75) {
        this.playbackRate = savedRate;
      }
    } catch {
      // ignore storage errors
    }
    try {
      const savedAutoFollow = localStorage.getItem('awrad_quran_auto_follow_audio');
      this.autoFollowAyahEnabled = savedAutoFollow === null ? true : savedAutoFollow === 'true';
    } catch {
      this.autoFollowAyahEnabled = true;
    }

    this.audio.addEventListener('timeupdate', () => {
      if (this.usingNativeAudio || !this.showPlayer) return;
      if (this.sliceEndMs !== null && this.sliceStartMs !== null) {
        this.checkSliceBoundary();
        this.position = Math.max(0, (this.audio.currentTime || 0) - this.sliceStartMs / 1000);
        this.duration = Math.max(0, (this.sliceEndMs - this.sliceStartMs) / 1000);
      } else {
        this.position = this.audio.currentTime || 0;
        if (!this.isAyahPlayback && this.surahTimings && this.surahTimings.length > 0) {
          this.activeTimedAyah = findActiveAyahByTimeMs(
            this.surahTimings,
            this.position * 1000
          );
        }
      }
      this.syncWebMediaSessionPosition();
      this.notify();
    });
    this.audio.addEventListener('durationchange', () => {
      if (!this.usingNativeAudio && this.sliceEndMs === null && this.showPlayer) {
        this.duration = Number.isFinite(this.audio.duration) ? this.audio.duration : 0;
        this.syncWebMediaSessionPosition();
        this.notify();
      }
    });
    this.audio.addEventListener('loadedmetadata', () => {
      this.audio.playbackRate = this.playbackRate;
      if (!this.usingNativeAudio && this.sliceEndMs === null && this.showPlayer) {
        this.duration = Number.isFinite(this.audio.duration) ? this.audio.duration : this.duration;
        this.syncWebMediaSessionPosition();
        this.notify();
      }
    });
    this.audio.addEventListener('play', () => {
      if (this.usingNativeAudio) return;
      this.audio.playbackRate = this.playbackRate;
      this.isPlaying = true;
      this.isLoading = false;
      this.error = null;
      if (this.sliceEndMs !== null) {
        this.startSliceMonitor();
      }
      this.syncWebMediaSession();
      this.notify();
    });
    this.audio.addEventListener('playing', () => {
      if (this.usingNativeAudio) return;
      this.audio.playbackRate = this.playbackRate;
      this.isPlaying = true;
      this.isLoading = false;
      this.error = null;
      this.syncWebMediaSession();
      this.notify();
    });
    this.audio.addEventListener('pause', () => {
      if (this.usingNativeAudio) return;
      this.clearSliceMonitor();
      this.isPlaying = false;
      this.isLoading = false;
      this.syncWebMediaSession();
      this.notify();
    });
    this.audio.addEventListener('waiting', () => {
      if (this.usingNativeAudio) return;
      if (this.isPlaying || this.showPlayer) {
        this.isLoading = true;
        this.notify();
      }
    });
    this.audio.addEventListener('canplay', () => {
      if (this.usingNativeAudio) return;
      this.isLoading = false;
      this.notify();
    });
    this.audio.addEventListener('ended', () => {
      if (this.usingNativeAudio) return;
      this.clearSliceMonitor();
      this.isPlaying = false;
      this.isLoading = false;
      this.handlePlaybackEnded();
    });
    this.audio.addEventListener('error', () => {
      // Ignore synthetic error events emitted when clearing src on stop/switch
      if (this.usingNativeAudio || !this.showPlayer || !this.audio.getAttribute('src')) return;
      this.clearSliceMonitor();
      this.isPlaying = false;
      this.isLoading = false;
      this.error = 'تعذر تشغيل الملف الصوتي. تحقق من الاتصال بالإنترنت.';
      this.syncWebMediaSession();
      this.notify();
    });

    this.setupNativeAudioListeners();
    this.setupWebMediaSession();
  }

  private getCurrentMediaTitle(): string {
    if (this.currentSurah === null) return 'أوراد';
    const surahMeta = getSurahById(this.currentSurah);
    const surahLabel = surahMeta ? `سورة ${surahMeta.arabicName}` : `سورة ${this.currentSurah}`;
    if (this.isAyahPlayback && this.currentAyah !== null) {
      return `${surahLabel} • الآية ${this.currentAyah}`;
    }
    return surahLabel;
  }

  private deactivateNativeAudio() {
    if (this.usingNativeAudio) {
      this.usingNativeAudio = false;
      stopAndroidAudio();
    }
  }

  private handlePlaybackEnded() {
    if (this.isAyahPlayback && this.repeatRemaining > 0) {
      this.repeatRemaining -= 1;
      this.position = 0;
      if (this.usingNativeAudio) {
        seekAndroidAudio(0);
        resumeAndroidAudio();
        this.isPlaying = true;
      } else {
        this.audio.currentTime = this.sliceStartMs !== null ? this.sliceStartMs / 1000 : 0;
        this.audio.playbackRate = this.playbackRate;
        this.audio.play().catch((err) => {
          if (isAbortError(err)) return;
          this.error = 'تعذر إعادة تشغيل الآية.';
          this.notify();
        });
      }
      this.notify();
      return;
    }
    if (
      this.isAyahPlayback &&
      this.hifzRange &&
      this.currentSurah === this.hifzRange.surah &&
      this.currentAyah !== null
    ) {
      this.advanceHifzPlayback();
      return;
    }
    if (!this.isAyahPlayback && this.sleepTimerMode === 'end-of-surah') {
      this.clearSleepTimer();
      this.position = 0;
      emitAudioToast('تم إيقاف التلاوة عند نهاية السورة حسب مؤقت النوم');
      this.syncWebMediaSession();
      this.notify();
      return;
    }
    if (!this.isAyahPlayback && this.playlist.length > 0 && this.currentIndex !== -1) {
      void this.playNext();
    } else {
      this.position = 0;
      this.syncWebMediaSession();
      this.notify();
      this.scheduleNextAyahAfterDelay();
    }
  }

  private setupNativeAudioListeners() {
    if (typeof window === 'undefined') return;

    window.addEventListener('awrad:native-audio-state', (ev: Event) => {
      if (!this.usingNativeAudio || !this.showPlayer) return;
      const detail = (ev as CustomEvent<{
        isPlaying?: boolean;
        isBuffering?: boolean;
        ended?: boolean;
        positionMs?: number;
        durationMs?: number;
        error?: string;
      }>).detail;
      if (!detail) return;

      if (typeof detail.positionMs === 'number' && Number.isFinite(detail.positionMs)) {
        this.position = Math.max(0, detail.positionMs / 1000);
        if (!this.isAyahPlayback && this.surahTimings && this.surahTimings.length > 0) {
          this.activeTimedAyah = findActiveAyahByTimeMs(this.surahTimings, detail.positionMs);
        }
      }
      if (typeof detail.durationMs === 'number' && Number.isFinite(detail.durationMs) && detail.durationMs > 0) {
        this.duration = detail.durationMs / 1000;
      }

      if (detail.error) {
        this.isPlaying = false;
        this.isLoading = false;
        this.error = detail.error;
        this.notify();
        return;
      }

      if (detail.ended) {
        this.isPlaying = false;
        this.isLoading = false;
        this.handlePlaybackEnded();
        return;
      }

      this.isPlaying = Boolean(detail.isPlaying);
      this.isLoading = Boolean(detail.isBuffering);
      if (this.isPlaying) {
        this.error = null;
      }
      this.notify();
    });

    window.addEventListener('awrad:native-audio-command', (ev: Event) => {
      const action = (ev as CustomEvent<{ action?: string }>).detail?.action;
      if (action === 'next') {
        void this.playNext();
      } else if (action === 'previous') {
        void this.playPrevious();
      }
    });
  }

  private setupWebMediaSession() {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    const ms = navigator.mediaSession;
    const safeHandle = (action: MediaSessionAction, handler: MediaSessionActionHandler) => {
      try {
        ms.setActionHandler(action, handler);
      } catch {
        // unsupported action in this browser
      }
    };
    safeHandle('play', () => {
      if (this.usingNativeAudio) return;
      void this.resume();
    });
    safeHandle('pause', () => {
      if (this.usingNativeAudio) return;
      this.pause();
    });
    safeHandle('previoustrack', () => {
      if (this.usingNativeAudio) return;
      void this.playPrevious();
    });
    safeHandle('nexttrack', () => {
      if (this.usingNativeAudio) return;
      void this.playNext();
    });
    safeHandle('seekto', (details) => {
      if (this.usingNativeAudio || typeof details.seekTime !== 'number') return;
      this.seek(details.seekTime);
    });
  }

  private syncWebMediaSession() {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    if (this.usingNativeAudio) return;
    const ms = navigator.mediaSession;
    if (!this.showPlayer || this.currentSurah === null) {
      ms.playbackState = 'none';
      if (this.lastMediaSessionKey) {
        this.lastMediaSessionKey = '';
        try {
          ms.metadata = null;
        } catch {
          // ignore
        }
      }
      return;
    }

    const title = this.getCurrentMediaTitle();
    const artist = this.currentReciter.name || 'أوراد';
    const key = `${title}|${artist}`;
    if (key !== this.lastMediaSessionKey && typeof MediaMetadata !== 'undefined') {
      this.lastMediaSessionKey = key;
      try {
        ms.metadata = new MediaMetadata({
          title,
          artist,
          album: 'أوراد - القرآن الكريم',
          artwork: [{ src: '/icon.png', sizes: '512x512', type: 'image/png' }],
        });
      } catch {
        // ignore metadata errors
      }
    }
    ms.playbackState = this.isPlaying ? 'playing' : 'paused';
    this.syncWebMediaSessionPosition();
  }

  private syncWebMediaSessionPosition() {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    if (this.usingNativeAudio || !this.showPlayer) return;
    const ms = navigator.mediaSession;
    if (typeof ms.setPositionState !== 'function') return;
    if (Number.isFinite(this.duration) && this.duration > 0) {
      try {
        ms.setPositionState({
          duration: this.duration,
          playbackRate: this.playbackRate,
          position: Math.max(0, Math.min(this.position, this.duration)),
        });
      } catch {
        // ignore invalid position state errors
      }
    }
  }

  private clearSliceMonitor() {
    if (this.sliceIntervalId !== null) {
      window.clearInterval(this.sliceIntervalId);
      this.sliceIntervalId = null;
    }
  }

  private clearSliceBounds() {
    this.clearSliceMonitor();
    this.sliceStartMs = null;
    this.sliceEndMs = null;
  }

  private startSliceMonitor() {
    this.clearSliceMonitor();
    this.sliceIntervalId = window.setInterval(() => this.checkSliceBoundary(), 50);
  }

  private checkSliceBoundary() {
    if (this.sliceEndMs === null || this.sliceStartMs === null) return;
    if (!isAtSliceEnd(this.audio.currentTime, this.sliceEndMs)) return;

    if (this.repeatRemaining > 0) {
      this.repeatRemaining -= 1;
      this.position = 0;
      this.audio.currentTime = this.sliceStartMs / 1000;
      if (this.audio.paused) {
        this.audio.play().catch(() => undefined);
      }
      this.notify();
    } else if (this.hifzRange && this.currentSurah === this.hifzRange.surah && this.currentAyah !== null) {
      this.clearSliceMonitor();
      this.advanceHifzPlayback();
    } else {
      this.clearSliceMonitor();
      this.audio.pause();
      this.audio.currentTime = this.sliceStartMs / 1000;
      this.isPlaying = false;
      this.position = 0;
      this.notify();
      this.scheduleNextAyahAfterDelay();
    }
  }

  private clearAutoAdvanceTimer() {
    if (this.autoAdvanceTimerId !== null) {
      window.clearTimeout(this.autoAdvanceTimerId);
      this.autoAdvanceTimerId = null;
    }
  }

  private scheduleNextAyahAfterDelay() {
    this.clearAutoAdvanceTimer();
    const canAdvance = shouldAutoAdvanceAyah({
      isAyahPlayback: this.isAyahPlayback,
      autoFollowEnabled: this.autoFollowAyahEnabled,
      hifzRangeActive: this.hifzRange !== null,
      hifzModeActive: this.hifzModeSuppressed,
      repeatRemaining: this.repeatRemaining,
    });
    if (!canAdvance || this.currentSurah === null || this.currentAyah === null) return;

    const surahMeta = getSurahById(this.currentSurah);
    const target = getAutoAdvanceNextAyahTarget(
      this.currentSurah,
      this.currentAyah,
      surahMeta.verseCount
    );
    if (!target) return;

    const scheduledRequestId = this.requestId;
    this.autoAdvanceTimerId = window.setTimeout(() => {
      this.autoAdvanceTimerId = null;
      if (scheduledRequestId !== this.requestId) return;
      const stillAllowed = shouldAutoAdvanceAyah({
        isAyahPlayback: this.isAyahPlayback,
        autoFollowEnabled: this.autoFollowAyahEnabled,
        hifzRangeActive: this.hifzRange !== null,
        hifzModeActive: this.hifzModeSuppressed,
        repeatRemaining: this.repeatRemaining,
      });
      if (!stillAllowed) return;
      void this.playAyah(target.surah, target.ayah, this.repeatTarget).catch(() => undefined);
    }, AUTO_ADVANCE_AYAH_DELAY_MS);
  }

  setAutoFollowAyahEnabled(enabled: boolean) {
    this.autoFollowAyahEnabled = Boolean(enabled);
    if (!this.autoFollowAyahEnabled) {
      this.clearAutoAdvanceTimer();
    }
  }

  setHifzModeSuppressed(active: boolean) {
    this.hifzModeSuppressed = Boolean(active);
    if (this.hifzModeSuppressed) {
      this.clearAutoAdvanceTimer();
    }
  }

  private advanceHifzPlayback() {
    if (!this.hifzRange || this.currentAyah === null) return;
    const step = advanceHifzCursor(this.hifzRange, this.currentAyah, this.hifzRange.currentLoop);
    if (step.done) {
      this.hifzRange = null;
      this.isPlaying = false;
      this.position = 0;
      emitAudioToast('أتممت دورات تكرار المقطع للحفظ');
      this.notify();
      return;
    }
    this.hifzRange = { ...this.hifzRange, currentLoop: step.nextLoop };
    void this.playAyah(this.hifzRange.surah, step.nextAyah, this.hifzRange.repeatsPerAyah, true).catch(
      () => undefined
    );
  }

  private notify() {
    this.listeners.forEach((cb) => cb());
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  getSnapshot(): AudioStateSnapshot {
    return {
      currentReciter: this.currentReciter,
      currentSurah: this.currentSurah,
      currentAyah: this.currentAyah,
      activeAyah: this.isAyahPlayback ? this.currentAyah : this.activeTimedAyah,
      isAyahPlayback: this.isAyahPlayback,
      isPlaying: this.isPlaying,
      isLoading: this.isLoading,
      isOfflineSource: this.isOfflineSource,
      offlineSourceKind: this.offlineSourceKind,
      position: this.position,
      duration: this.duration,
      playbackRate: this.playbackRate,
      repeatTarget: this.repeatTarget,
      repeatRemaining: this.repeatRemaining,
      sleepTimerMode: this.sleepTimerMode,
      sleepTimerRemainingSec: this.sleepTimerRemainingSec,
      hifzRange: this.hifzRange,
      showPlayer: this.showPlayer,
      error: this.error,
    };
  }

  private revokeObjectUrl() {
    if (this.currentObjectUrl) {
      URL.revokeObjectURL(this.currentObjectUrl);
      this.currentObjectUrl = null;
    }
  }

  /**
   * Switches active reciter. If the player is currently active on a surah/ayah:
   * - While playing, cleanly reloads and continues with the newly selected reciter so the UI
   *   label never disagrees with the voice being heard.
   * - While paused, marks the loaded source stale so pressing Play loads the new reciter.
   */
  changeReciter(reciter: Reciter, skipAutoPlay = false) {
    const changed = this.currentReciter.id !== reciter.id;
    this.currentReciter = reciter;
    storageService.saveLastReciterId(reciter.id);

    if (changed && this.playlistReciterId !== reciter.id) {
      this.playlist = [];
      this.playlistReciterId = null;
      this.currentIndex = -1;
    }

    if (!skipAutoPlay && changed && this.showPlayer && this.currentSurah !== null) {
      if (this.isPlaying || this.isLoading) {
        if (this.isAyahPlayback && this.currentAyah !== null) {
          void this.playAyah(this.currentSurah, this.currentAyah, this.repeatTarget).catch(() => undefined);
        } else {
          void this.playSurah(this.currentSurah).catch(() => undefined);
        }
        return;
      }
      this.needsReload = true;
      this.isOfflineSource = false;
      this.offlineSourceKind = null;
      this.error = null;
      this.position = 0;
      this.duration = 0;
    }
    this.notify();
  }

  /**
   * Cleans up playlist or active offline playback when a downloaded surah is deleted.
   */
  handleSurahDeleted(reciterId: string, surahNumber: number) {
    if (this.playlistReciterId === reciterId && this.playlist.length > 0) {
      const idx = this.playlist.indexOf(surahNumber);
      if (idx !== -1) {
        this.playlist.splice(idx, 1);
        if (this.playlist.length === 0) {
          this.currentIndex = -1;
          this.playlistReciterId = null;
        } else if (idx < this.currentIndex) {
          this.currentIndex -= 1;
        } else if (idx === this.currentIndex) {
          this.currentIndex = Math.min(this.currentIndex, this.playlist.length - 1);
        }
      }
    }

    if (
      this.currentReciter.id === reciterId &&
      this.currentSurah === surahNumber &&
      this.isOfflineSource
    ) {
      this.stop();
    }
  }

  setPlaybackRate(rate: number) {
    const safe = Math.max(0.75, Math.min(1.75, rate));
    this.playbackRate = safe;
    this.audio.playbackRate = safe;
    if (this.usingNativeAudio) {
      setAndroidAudioSpeed(safe);
    }
    this.syncWebMediaSessionPosition();
    try {
      localStorage.setItem(KEY_PLAYBACK_RATE, String(safe));
    } catch {
      // ignore storage errors
    }
    this.notify();
  }

  setSleepTimerMinutes(minutes: number) {
    this.clearSleepTimerInterval();
    const safeMin = Math.max(1, Math.min(180, Math.round(minutes)));
    this.sleepTimerMode = 'duration';
    this.sleepEndAtMs = Date.now() + safeMin * 60 * 1000;
    this.sleepTimerRemainingSec = safeMin * 60;
    this.sleepIntervalId = window.setInterval(() => {
      if (this.sleepEndAtMs === null) return;
      const rem = Math.max(0, Math.ceil((this.sleepEndAtMs - Date.now()) / 1000));
      this.sleepTimerRemainingSec = rem;
      if (rem <= 0) {
        this.clearSleepTimer();
        this.pause();
        emitAudioToast('تم إيقاف التلاوة تلقائياً حسب مؤقت النوم');
        return;
      }
      this.notify();
    }, 1000);
    this.notify();
  }

  setSleepTimerEndOfSurah() {
    this.clearSleepTimerInterval();
    this.sleepTimerMode = 'end-of-surah';
    this.sleepEndAtMs = null;
    this.sleepTimerRemainingSec = 0;
    this.notify();
  }

  clearSleepTimer() {
    this.clearSleepTimerInterval();
    this.sleepTimerMode = 'off';
    this.sleepEndAtMs = null;
    this.sleepTimerRemainingSec = 0;
    this.notify();
  }

  private clearSleepTimerInterval() {
    if (this.sleepIntervalId !== null) {
      window.clearInterval(this.sleepIntervalId);
      this.sleepIntervalId = null;
    }
  }

  async startHifzRange(
    surah: number,
    startAyah: number,
    endAyah: number,
    repeatsPerAyah = 2,
    rangeLoops = 3
  ): Promise<void> {
    const surahMeta = getSurahById(surah);
    const clamped = clampHifzRange(startAyah, endAyah, surahMeta.verseCount);
    this.clearAutoAdvanceTimer();
    this.hifzRange = {
      surah,
      startAyah: clamped.startAyah,
      endAyah: clamped.endAyah,
      repeatsPerAyah: Math.max(1, Math.min(10, Math.round(repeatsPerAyah))),
      rangeLoops: Math.max(0, Math.min(50, Math.round(rangeLoops))),
      currentLoop: 1,
    };
    this.notify();
    await this.playAyah(surah, clamped.startAyah, this.hifzRange.repeatsPerAyah, true);
  }

  stopHifzRange() {
    if (!this.hifzRange) return;
    this.hifzRange = null;
    this.notify();
  }

  private async loadSurahTimingsForFollow(
    reciter: Reciter,
    surahNumber: number,
    myId: number
  ): Promise<void> {
    const cached = await downloadService.getAyahTimings(reciter.id, surahNumber);
    if (myId !== this.requestId) return;
    if (cached && cached.length > 0) {
      this.surahTimings = cached;
      this.activeTimedAyah = findActiveAyahByTimeMs(cached, this.position * 1000);
      this.notify();
      return;
    }
    if (!reciter.qdcId) return;
    try {
      const res = await fetch(
        `https://api.quran.com/api/v4/chapter_recitations/${reciter.qdcId}/${surahNumber}?segments=true`
      );
      if (!res.ok || myId !== this.requestId) return;
      const json = (await res.json()) as {
        audio_file?: {
          timestamps?: Array<{ verse_key?: string; timestamp_from?: number; timestamp_to?: number }>;
        };
      };
      const parsed = parseQdcTimestamps(json.audio_file?.timestamps, surahNumber);
      if (parsed.length === 0 || myId !== this.requestId) return;
      this.surahTimings = parsed;
      await idbSet(STORES.QURAN_CACHE, getTimingsKey(reciter.id, surahNumber), parsed).catch(
        () => undefined
      );
      this.activeTimedAyah = findActiveAyahByTimeMs(parsed, this.position * 1000);
      this.notify();
    } catch {
      // Offline or rate-limited; surah playback still continues normally without auto-follow
    }
  }

  /**
   * Plays a single ayah with offline-first priority and monotonic race protection:
   * 1. Exact millisecond slice from the downloaded full-surah MP3 (when QDC timings exist)
   * 2. Locally cached individual ayah MP3 blob (downloaded or auto-cached on previous listen)
   * 3. Online EveryAyah stream (with best-effort background caching for offline replay)
   */
  async playAyah(
    surah: number,
    ayah: number,
    repeatCount = 1,
    keepHifzRange = false
  ): Promise<void> {
    const myId = ++this.requestId;
    this.clearAutoAdvanceTimer();
    if (!keepHifzRange) {
      this.hifzRange = null;
    }
    this.surahTimings = null;
    this.activeTimedAyah = null;
    this.clearSliceBounds();
    this.audio.pause();
    if (this.usingNativeAudio) {
      pauseAndroidAudio();
    }
    this.revokeObjectUrl();

    this.currentSurah = surah;
    this.currentAyah = ayah;
    this.isAyahPlayback = true;
    this.showPlayer = true;
    this.isLoading = true;
    this.isPlaying = false;
    this.isOfflineSource = false;
    this.offlineSourceKind = null;
    this.needsReload = false;
    this.error = null;
    this.position = 0;
    this.duration = 0;
    this.repeatTarget = Math.max(1, Math.min(10, repeatCount));
    this.repeatRemaining = this.repeatTarget - 1;
    const reciter = this.currentReciter;
    this.loadedReciterId = reciter.id;
    this.notify();

    // Priority 1: Full-surah local download with verified QDC ayah timestamps
    const [surahBlobUrl, timings] = await Promise.all([
      downloadService.getSurahBlobUrl(reciter.id, surah),
      downloadService.getAyahTimings(reciter.id, surah),
    ]);
    if (myId !== this.requestId) {
      if (surahBlobUrl) URL.revokeObjectURL(surahBlobUrl);
      return;
    }

    const slice = findAyahSlice(timings, ayah);

    if (surahBlobUrl && slice) {
      this.deactivateNativeAudio();
      this.currentObjectUrl = surahBlobUrl;
      this.sliceStartMs = slice.fromMs;
      this.sliceEndMs = slice.toMs;
      this.duration = Math.max(0, (slice.toMs - slice.fromMs) / 1000);
      this.isOfflineSource = true;
      this.offlineSourceKind = 'surah-slice';
      this.audio.src = surahBlobUrl;
      this.audio.playbackRate = this.playbackRate;

      await new Promise<void>((resolve) => {
        const onReady = () => {
          this.audio.removeEventListener('loadedmetadata', onReady);
          this.audio.removeEventListener('error', onReady);
          resolve();
        };
        if (this.audio.readyState >= 1) resolve();
        else {
          this.audio.addEventListener('loadedmetadata', onReady, { once: true });
          this.audio.addEventListener('error', onReady, { once: true });
        }
      });

      if (myId !== this.requestId) return;

      try {
        this.audio.currentTime = slice.fromMs / 1000;
        this.audio.playbackRate = this.playbackRate;
        this.startSliceMonitor();
        await this.audio.play();
        if (myId === this.requestId) this.notify();
        return;
      } catch (err) {
        if (myId !== this.requestId || isAbortError(err)) return;
        this.clearSliceBounds();
        this.revokeObjectUrl();
      }
    } else if (surahBlobUrl) {
      URL.revokeObjectURL(surahBlobUrl);
    }

    // Priority 2: Individual cached ayah MP3 clip in IndexedDB
    const ayahBlobUrl = await downloadService.getAyahBlobUrl(reciter.id, surah, ayah);
    if (myId !== this.requestId) {
      if (ayahBlobUrl) URL.revokeObjectURL(ayahBlobUrl);
      return;
    }

    if (ayahBlobUrl) {
      this.deactivateNativeAudio();
      this.currentObjectUrl = ayahBlobUrl;
      this.isOfflineSource = true;
      this.offlineSourceKind = 'ayah-clip';
      this.audio.src = ayahBlobUrl;
      this.audio.playbackRate = this.playbackRate;
      this.notify();
      try {
        await this.audio.play();
        return;
      } catch (err) {
        if (myId !== this.requestId || isAbortError(err)) return;
        this.revokeObjectUrl();
        this.isOfflineSource = false;
        this.offlineSourceKind = null;
      }
    }

    // Priority 3: Stream online from EveryAyah using the exact same unified reciter
    const url = getAyahAudioUrl(reciter, surah, ayah);
    this.isOfflineSource = false;
    this.offlineSourceKind = null;

    if (hasAndroidNativeAudio() && url.startsWith('https://')) {
      this.audio.pause();
      this.audio.removeAttribute('src');
      this.usingNativeAudio = true;
      const started = playAndroidAudioUrl(
        url,
        this.getCurrentMediaTitle(),
        reciter.name,
        this.playbackRate,
        0
      );
      if (started) {
        this.notify();
        void this.cacheAyahInBackground(reciter.id, surah, ayah, url);
        return;
      }
      this.usingNativeAudio = false;
    } else {
      this.deactivateNativeAudio();
    }

    this.audio.src = url;
    this.audio.playbackRate = this.playbackRate;
    this.notify();
    try {
      await this.audio.play();
      if (myId !== this.requestId) return;
      void this.cacheAyahInBackground(reciter.id, surah, ayah, url);
    } catch (err) {
      if (myId !== this.requestId || isAbortError(err)) return;
      this.isLoading = false;
      this.isPlaying = false;
      this.error =
        'تعذر تشغيل الآية. إذا كنت غير متصل بالإنترنت فقم بتحميل السورة أو مقاطع آياتها مسبقاً.';
      this.syncWebMediaSession();
      this.notify();
      throw new Error(this.error);
    }
  }

  private async cacheAyahInBackground(
    reciterId: string,
    surah: number,
    ayah: number,
    url: string
  ): Promise<void> {
    try {
      const key = getAyahBlobKey(reciterId, surah, ayah);
      const exists = await idbGet<Blob>(STORES.AUDIO_BLOBS, key);
      if (exists && exists.size >= MIN_VALID_AUDIO_BYTES) return;
      const res = await fetch(url);
      if (!res.ok) return;
      const blob = await res.blob();
      if (blob.size < MIN_VALID_AUDIO_BYTES) return;
      await idbSet(STORES.AUDIO_BLOBS, key, blob);
    } catch {
      // Non-fatal background caching failure
    }
  }

  async playSurah(surahNumber: number, isPlaylist = false): Promise<void> {
    const myId = ++this.requestId;
    this.clearAutoAdvanceTimer();
    if (!isPlaylist) {
      this.playlist = [];
      this.playlistReciterId = null;
      this.currentIndex = -1;
    }
    this.hifzRange = null;
    this.surahTimings = null;
    this.activeTimedAyah = null;
    this.clearSliceBounds();
    this.audio.pause();
    if (this.usingNativeAudio) {
      pauseAndroidAudio();
    }
    this.revokeObjectUrl();
    this.isAyahPlayback = false;
    this.currentSurah = surahNumber;
    this.currentAyah = null;
    this.showPlayer = true;
    this.isLoading = true;
    this.isPlaying = false;
    this.isOfflineSource = false;
    this.offlineSourceKind = null;
    this.needsReload = false;
    this.error = null;
    this.position = 0;
    this.duration = 0;
    const reciter = this.currentReciter;
    this.loadedReciterId = reciter.id;
    this.notify();

    void this.loadSurahTimingsForFollow(reciter, surahNumber, myId);

    const localBlobUrl = await downloadService.getSurahBlobUrl(reciter.id, surahNumber);
    if (myId !== this.requestId) {
      if (localBlobUrl) URL.revokeObjectURL(localBlobUrl);
      return;
    }

    if (localBlobUrl) {
      this.deactivateNativeAudio();
      this.currentObjectUrl = localBlobUrl;
      this.isOfflineSource = true;
      this.offlineSourceKind = 'surah-full';
      this.audio.src = localBlobUrl;
    } else {
      const onlineUrl = getSurahAudioUrl(reciter, surahNumber);
      if (hasAndroidNativeAudio() && onlineUrl.startsWith('https://')) {
        this.audio.pause();
        this.audio.removeAttribute('src');
        this.usingNativeAudio = true;
        const started = playAndroidAudioUrl(
          onlineUrl,
          this.getCurrentMediaTitle(),
          reciter.name,
          this.playbackRate,
          0
        );
        if (started) {
          this.notify();
          return;
        }
        this.usingNativeAudio = false;
      } else {
        this.deactivateNativeAudio();
      }
      this.audio.src = onlineUrl;
    }
    this.audio.playbackRate = this.playbackRate;

    try {
      await this.audio.play();
    } catch (err) {
      if (myId !== this.requestId || isAbortError(err)) return;
      this.isLoading = false;
      this.isPlaying = false;
      this.error = 'تعذر تشغيل الملف الصوتي. تحقق من الاتصال بالإنترنت.';
      this.syncWebMediaSession();
      this.notify();
      throw new Error(this.error);
    }
  }

  async playDownloadedPlaylist(reciter: Reciter, surahIds: number[], initialIndex: number) {
    this.playlist = [...surahIds];
    this.playlistReciterId = reciter.id;
    this.currentIndex = Math.max(0, Math.min(initialIndex, surahIds.length - 1));
    if (this.currentReciter.id !== reciter.id) {
      this.currentReciter = reciter;
      storageService.saveLastReciterId(reciter.id);
    }
    await this.playSurah(this.playlist[this.currentIndex], true);
  }

  async playNext() {
    if (this.isAyahPlayback && this.currentSurah !== null && this.currentAyah !== null) {
      const surahMeta = getSurahById(this.currentSurah);
      const target = getNextAyahTarget(this.currentSurah, this.currentAyah, surahMeta.verseCount);
      await this.playAyah(target.surah, target.ayah, this.repeatTarget).catch(() => undefined);
      return;
    }
    if (this.playlist.length > 0 && this.playlistReciterId === this.currentReciter.id) {
      this.currentIndex = (this.currentIndex + 1) % this.playlist.length;
      await this.playSurah(this.playlist[this.currentIndex], true).catch(() => undefined);
    } else if (this.currentSurah !== null) {
      const nextId = this.currentSurah >= 114 ? 1 : this.currentSurah + 1;
      await this.playSurah(nextId).catch(() => undefined);
    }
  }

  async playPrevious() {
    if (this.isAyahPlayback && this.currentSurah !== null && this.currentAyah !== null) {
      const prevSurah = this.currentSurah <= 1 ? 114 : this.currentSurah - 1;
      const prevMeta = getSurahById(prevSurah);
      const target = getPreviousAyahTarget(this.currentSurah, this.currentAyah, prevMeta.verseCount);
      await this.playAyah(target.surah, target.ayah, this.repeatTarget).catch(() => undefined);
      return;
    }
    if (this.playlist.length > 0 && this.playlistReciterId === this.currentReciter.id) {
      this.currentIndex = (this.currentIndex - 1 + this.playlist.length) % this.playlist.length;
      await this.playSurah(this.playlist[this.currentIndex], true).catch(() => undefined);
    } else if (this.currentSurah !== null) {
      const prevId = this.currentSurah <= 1 ? 114 : this.currentSurah - 1;
      await this.playSurah(prevId).catch(() => undefined);
    }
  }

  pause() {
    this.clearAutoAdvanceTimer();
    this.clearSliceMonitor();
    if (this.usingNativeAudio) {
      pauseAndroidAudio();
      this.isPlaying = false;
      this.isLoading = false;
      this.notify();
      return;
    }
    this.audio.pause();
  }

  async retryCurrent() {
    if (this.currentSurah === null) return;
    if (this.isAyahPlayback && this.currentAyah !== null) {
      await this.playAyah(this.currentSurah, this.currentAyah, this.repeatTarget).catch(() => undefined);
    } else {
      await this.playSurah(this.currentSurah, this.playlist.length > 0).catch(() => undefined);
    }
  }

  async resume() {
    if (this.currentSurah === null) return;
    this.clearAutoAdvanceTimer();
    if (
      this.needsReload ||
      this.error ||
      this.loadedReciterId !== this.currentReciter.id ||
      (!this.usingNativeAudio && !this.audio.getAttribute('src'))
    ) {
      await this.retryCurrent();
      return;
    }

    if (this.usingNativeAudio) {
      this.error = null;
      this.isLoading = true;
      resumeAndroidAudio();
      this.notify();
      return;
    }

    try {
      this.error = null;
      if (this.sliceEndMs !== null && this.sliceStartMs !== null) {
        if (isAtSliceEnd(this.audio.currentTime, this.sliceEndMs)) {
          this.audio.currentTime = this.sliceStartMs / 1000;
          this.position = 0;
          if (this.repeatTarget > 1 && this.repeatRemaining === 0) {
            this.repeatRemaining = this.repeatTarget - 1;
          }
        }
        this.startSliceMonitor();
      }
      this.audio.playbackRate = this.playbackRate;
      await this.audio.play();
    } catch (err) {
      if (isAbortError(err)) return;
      this.isLoading = false;
      this.isPlaying = false;
      this.error = 'تعذر استئناف التلاوة. اضغط لإعادة المحاولة.';
      this.syncWebMediaSession();
      this.notify();
    }
  }

  seek(seconds: number) {
    this.clearAutoAdvanceTimer();
    const isSlice = this.sliceStartMs !== null && this.sliceEndMs !== null;
    const maxDuration = isSlice
      ? Math.max(0, (this.sliceEndMs! - this.sliceStartMs!) / 1000)
      : this.duration;
    const clamped = clampSeekSeconds(seconds, maxDuration, isSlice);

    if (this.usingNativeAudio) {
      seekAndroidAudio(Math.round(clamped * 1000));
    } else if (isSlice) {
      this.audio.currentTime = this.sliceStartMs! / 1000 + clamped;
    } else {
      this.audio.currentTime = clamped;
    }
    this.position = clamped;
    this.syncWebMediaSessionPosition();
    this.notify();
  }

  stop() {
    this.requestId += 1;
    this.clearAutoAdvanceTimer();
    this.clearSliceBounds();
    this.clearSleepTimerInterval();
    this.sleepTimerMode = 'off';
    this.sleepEndAtMs = null;
    this.sleepTimerRemainingSec = 0;
    this.hifzRange = null;
    this.surahTimings = null;
    this.activeTimedAyah = null;
    this.deactivateNativeAudio();
    this.audio.pause();
    this.audio.removeAttribute('src');
    this.audio.load();
    this.revokeObjectUrl();
    this.currentSurah = null;
    this.currentAyah = null;
    this.loadedReciterId = null;
    this.needsReload = false;
    this.playlist = [];
    this.playlistReciterId = null;
    this.currentIndex = -1;
    this.isAyahPlayback = false;
    this.isOfflineSource = false;
    this.offlineSourceKind = null;
    this.showPlayer = false;
    this.isPlaying = false;
    this.isLoading = false;
    this.position = 0;
    this.duration = 0;
    this.error = null;
    this.syncWebMediaSession();
    this.notify();
  }
}

export const audioService = new AudioService();
