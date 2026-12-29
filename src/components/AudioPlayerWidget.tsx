import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDownToLine,
  ArrowUpToLine,
  ChevronDown,
  GripVertical,
  HardDrive,
  Loader2,
  Maximize2,
  Moon,
  Pause,
  Play,
  Repeat,
  RotateCw,
  SkipBack,
  SkipForward,
  Volume2,
  X,
} from 'lucide-react';
import { audioService, AudioStateSnapshot } from '../services/audioService';
import { getSurahNameArabic } from '../data/surahsData';
import { formatDuration, toArabicDigits } from '../utils/arabic';
import {
  clampMiniPlayerPos,
  formatRemainingSleepTimer,
  isDragGesture,
  MiniPlayerPos,
  parseStoredMiniPlayerPos,
  shouldAutoMinimizeAudioBar,
} from '../utils/audioTiming';

const PLAYBACK_RATES = [0.75, 1, 1.25, 1.5] as const;
const SLEEP_OPTIONS = [15, 30, 45, 60] as const;
const READER_PLAYER_HEIGHT_VAR = '--awrad-reader-player-h';
const MINI_POS_STORAGE_KEY = 'awrad_audio_mini_pos';

function loadStoredMiniPos(): MiniPlayerPos | null {
  try {
    return parseStoredMiniPlayerPos(window.localStorage.getItem(MINI_POS_STORAGE_KEY));
  } catch {
    return null;
  }
}

function saveStoredMiniPos(pos: MiniPlayerPos | null): void {
  try {
    if (pos) {
      window.localStorage.setItem(MINI_POS_STORAGE_KEY, JSON.stringify(pos));
    } else {
      window.localStorage.removeItem(MINI_POS_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota or privacy errors
  }
}

interface AudioPlayerWidgetProps {
  inReader?: boolean;
  readerChromeVisible?: boolean;
  isHifzActive?: boolean;
}

export const AudioPlayerWidget: React.FC<AudioPlayerWidgetProps> = ({
  inReader = false,
  readerChromeVisible = true,
  isHifzActive = false,
}) => {
  const [snap, setSnap] = useState<AudioStateSnapshot>(() => audioService.getSnapshot());
  const [sleepOpen, setSleepOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [miniAtTop, setMiniAtTop] = useState(false);
  const [miniPos, setMiniPos] = useState<MiniPlayerPos | null>(() =>
    typeof window !== 'undefined' ? loadStoredMiniPos() : null
  );
  const [isDragging, setIsDragging] = useState(false);
  const expandedRef = useRef<HTMLDivElement | null>(null);
  const miniRef = useRef<HTMLDivElement | null>(null);
  const prevAutoCollapseRef = useRef(false);
  const dragStateRef = useRef<{
    pointerId: number;
    startClientX: number;
    startClientY: number;
    originX: number;
    originY: number;
    moved: boolean;
    lastPos: MiniPlayerPos | null;
  } | null>(null);
  const suppressClickRef = useRef(false);

  useEffect(() => {
    return audioService.subscribe(() => {
      setSnap(audioService.getSnapshot());
    });
  }, []);

  const hasHifzRange = Boolean(snap.hifzRange);
  const autoCollapseSignal = shouldAutoMinimizeAudioBar({
    inReader,
    isHifzActive,
    hasHifzRange,
    readerChromeVisible,
  });

  // Reset minimized state when player closes cleanly
  useEffect(() => {
    if (!snap.showPlayer || snap.currentSurah === null) {
      setIsMinimized(false);
      setSleepOpen(false);
      setMiniAtTop(false);
      prevAutoCollapseRef.current = false;
    }
  }, [snap.showPlayer, snap.currentSurah]);

  // Automatically collapse into a non-blocking mini-pill when entering Hifz mode,
  // starting a Hifz loop, or hiding Mushaf chrome — while still allowing manual expand.
  useEffect(() => {
    if (!snap.showPlayer) {
      prevAutoCollapseRef.current = false;
      return;
    }
    if (autoCollapseSignal && !prevAutoCollapseRef.current) {
      setIsMinimized(true);
      setSleepOpen(false);
    }
    prevAutoCollapseRef.current = autoCollapseSignal;
  }, [autoCollapseSignal, snap.showPlayer]);

  // Expose live expanded bar height inside the Mushaf reader so the minimal bottom
  // page pill shifts cleanly above the audio controls with zero overlap.
  useEffect(() => {
    const root = document.documentElement;
    if (!inReader || !snap.showPlayer || snap.currentSurah === null || isMinimized) {
      root.style.setProperty(READER_PLAYER_HEIGHT_VAR, '0px');
      return;
    }
    const el = expandedRef.current;
    if (!el) {
      root.style.setProperty(READER_PLAYER_HEIGHT_VAR, '0px');
      return;
    }
    const update = () => {
      const h = Math.ceil(el.getBoundingClientRect().height);
      root.style.setProperty(READER_PLAYER_HEIGHT_VAR, `${h}px`);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.setProperty(READER_PLAYER_HEIGHT_VAR, '0px');
    };
  }, [inReader, snap.showPlayer, snap.currentSurah, isMinimized, sleepOpen, snap.error]);

  // Keep a custom-dragged mini-pill clamped inside the viewport after resize, rotation, or track width change
  const hasCustomMiniPos = miniPos !== null;
  useEffect(() => {
    if (!isMinimized || !hasCustomMiniPos || !snap.showPlayer || snap.currentSurah === null) return;
    const reclamp = () => {
      const el = miniRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      setMiniPos((prev) => {
        if (!prev) return prev;
        const clamped = clampMiniPlayerPos(prev, {
          width: window.innerWidth,
          height: window.innerHeight,
          pillWidth: rect.width,
          pillHeight: rect.height,
          margin: 8,
          topSafe: 8,
          bottomSafe: 8,
        });
        if (clamped.x === prev.x && clamped.y === prev.y) return prev;
        saveStoredMiniPos(clamped);
        return clamped;
      });
    };
    reclamp();
    window.addEventListener('resize', reclamp);
    return () => window.removeEventListener('resize', reclamp);
  }, [isMinimized, hasCustomMiniPos, snap.showPlayer, snap.currentSurah]);

  if (!snap.showPlayer || snap.currentSurah === null) {
    return null;
  }

  const surahName = getSurahNameArabic(snap.currentSurah);
  const hasDuration = snap.duration > 0 && Number.isFinite(snap.duration);
  const progressMax = hasDuration ? snap.duration : 1;
  const progressVal = Math.max(0, Math.min(snap.position, progressMax));
  const progressPct = hasDuration ? Math.min(100, Math.max(0, (progressVal / progressMax) * 100)) : 0;

  const repeatIndex =
    snap.isAyahPlayback && snap.repeatTarget > 1
      ? Math.max(1, snap.repeatTarget - snap.repeatRemaining)
      : null;

  const cycleRate = () => {
    const idx = PLAYBACK_RATES.indexOf(snap.playbackRate as (typeof PLAYBACK_RATES)[number]);
    const next = PLAYBACK_RATES[(idx + 1) % PLAYBACK_RATES.length];
    audioService.setPlaybackRate(next);
  };

  const togglePlay = () => {
    if (snap.isPlaying) {
      audioService.pause();
    } else {
      void audioService.resume();
    }
  };

  const handleMiniPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const el = miniRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    dragStateRef.current = {
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      originX: rect.left,
      originY: rect.top,
      moved: false,
      lastPos: { x: rect.left, y: rect.top },
    };
    suppressClickRef.current = false;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleMiniPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const el = miniRef.current;
    if (!el) return;
    if (!drag.moved && !isDragGesture(drag.startClientX, drag.startClientY, e.clientX, e.clientY)) {
      return;
    }
    if (!drag.moved) {
      drag.moved = true;
      setIsDragging(true);
    }
    const rect = el.getBoundingClientRect();
    const nextPos = clampMiniPlayerPos(
      {
        x: drag.originX + (e.clientX - drag.startClientX),
        y: drag.originY + (e.clientY - drag.startClientY),
      },
      {
        width: window.innerWidth,
        height: window.innerHeight,
        pillWidth: rect.width,
        pillHeight: rect.height,
        margin: 8,
        topSafe: 8,
        bottomSafe: 8,
      }
    );
    drag.lastPos = nextPos;
    setMiniPos(nextPos);
  };

  const finishMiniDrag = (e: React.PointerEvent<HTMLElement>) => {
    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (drag.moved && drag.lastPos) {
      suppressClickRef.current = true;
      saveStoredMiniPos(drag.lastPos);
      // Sync quick-snap direction hint to match upper vs lower half of viewport
      setMiniAtTop(drag.lastPos.y < window.innerHeight / 2);
      setTimeout(() => {
        suppressClickRef.current = false;
      }, 0);
    }
    dragStateRef.current = null;
    setIsDragging(false);
  };

  const handleTrackLabelClick = () => {
    if (suppressClickRef.current) return;
    setIsMinimized(false);
  };

  const handleSnapToggle = () => {
    const nextAtTop = !miniAtTop;
    setMiniAtTop(nextAtTop);
    setMiniPos(null);
    saveStoredMiniPos(null);
  };

  // Compact non-blocking draggable mini-pill
  if (isMinimized) {
    const ringRadius = 19;
    const ringCircumference = 2 * Math.PI * ringRadius;
    const ringOffset = ringCircumference * (1 - progressPct / 100);

    const miniPositionClass = miniPos
      ? ''
      : inReader
      ? miniAtTop
        ? readerChromeVisible
          ? 'top-[62px] left-3'
          : 'top-3 left-3'
        : readerChromeVisible
        ? 'bottom-[58px] left-3'
        : 'bottom-3 left-3'
      : 'bottom-[74px] lg:bottom-4 left-3 sm:left-4';

    const miniInlineStyle: React.CSSProperties | undefined = miniPos
      ? { left: `${miniPos.x}px`, top: `${miniPos.y}px` }
      : undefined;

    return (
      <div
        ref={miniRef}
        data-testid="audio-player-mini"
        data-custom-pos={miniPos ? 'true' : 'false'}
        role="region"
        aria-label="مشغل التلاوة المصغر"
        style={miniInlineStyle}
        className={`fixed ${miniPositionClass} z-[55] max-w-[calc(100vw-16px)] select-none ${
          isDragging ? 'transition-none scale-[1.03]' : 'transition-[top,bottom,left,transform,box-shadow] duration-200'
        }`}
      >
        <div
          className={`flex items-center gap-1 rounded-full border bg-[var(--surface)]/92 backdrop-blur-md px-1.5 py-1.5 ${
            isDragging
              ? 'border-[var(--primary)]/60 shadow-2xl'
              : 'border-[var(--line)] shadow-lg'
          }`}
        >
          {/* Dedicated drag handle */}
          <div
            data-testid="audio-player-drag-handle"
            role="button"
            tabIndex={0}
            aria-label="سحب لتحريك المشغل المصغر"
            title="اسحب لتحريك المشغل لأي موضع في الشاشة"
            onPointerDown={handleMiniPointerDown}
            onPointerMove={handleMiniPointerMove}
            onPointerUp={finishMiniDrag}
            onPointerCancel={finishMiniDrag}
            className={`w-6 h-8 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-muted)]/70 transition-colors shrink-0 touch-none ${
              isDragging ? 'cursor-grabbing text-[var(--primary)]' : 'cursor-grab'
            }`}
          >
            <GripVertical className="w-3.5 h-3.5" />
          </div>

          {/* Play / Pause with circular hairline progress */}
          <button
            type="button"
            onClick={togglePlay}
            aria-label={snap.isPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
            className="relative w-9 h-9 rounded-full flex items-center justify-center bg-[var(--primary)] text-white dark:text-[#0B1210] shrink-0 cursor-pointer hover:opacity-90 transition-opacity"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 42 42"
              className="pointer-events-none absolute -inset-[3px] w-[42px] h-[42px] -rotate-90"
            >
              <circle
                cx="21"
                cy="21"
                r={ringRadius}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="text-[var(--line)]"
              />
              <circle
                cx="21"
                cy="21"
                r={ringRadius}
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                className="text-[var(--brass)] transition-[stroke-dashoffset] duration-150"
              />
            </svg>
            {snap.isLoading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin relative z-10" />
            ) : snap.isPlaying ? (
              <Pause className="w-3.5 h-3.5 fill-current relative z-10" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current translate-x-[1px] relative z-10" />
            )}
          </button>

          {/* Compact Track Label (tap to expand, drag to move freely) */}
          <button
            type="button"
            onClick={handleTrackLabelClick}
            onPointerDown={handleMiniPointerDown}
            onPointerMove={handleMiniPointerMove}
            onPointerUp={finishMiniDrag}
            onPointerCancel={finishMiniDrag}
            aria-label="توسيع مشغل التلاوة"
            title="اضغط للتوسيع أو اسحب لتغيير الموضع"
            className={`flex flex-col items-start text-right min-w-0 max-w-[136px] sm:max-w-[180px] px-1.5 touch-none hover:opacity-80 transition-opacity ${
              isDragging ? 'cursor-grabbing' : 'cursor-pointer'
            }`}
          >
            <span className="font-tajawal font-bold text-xs text-[var(--ink)] truncate w-full leading-tight">
              {surahName}
              {snap.isAyahPlayback && snap.currentAyah !== null
                ? ` · ${toArabicDigits(snap.currentAyah)}`
                : ''}
            </span>
            <span className="font-tajawal text-[10px] text-[var(--ink-muted)] truncate w-full leading-tight">
              {snap.hifzRange
                ? `حفظ ${toArabicDigits(snap.hifzRange.startAyah)}–${toArabicDigits(snap.hifzRange.endAyah)}`
                : snap.currentReciter.name}
            </span>
          </button>

          {inReader && (
            <button
              type="button"
              onClick={handleSnapToggle}
              aria-label={miniAtTop ? 'نقل المشغل للأسفل' : 'نقل المشغل للأعلى'}
              title={miniAtTop ? 'تثبيت بالأسفل' : 'تثبيت بالأعلى'}
              className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-muted)] transition-colors cursor-pointer shrink-0"
            >
              {miniAtTop ? (
                <ArrowDownToLine className="w-3.5 h-3.5" />
              ) : (
                <ArrowUpToLine className="w-3.5 h-3.5" />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsMinimized(false)}
            aria-label="توسيع المشغل"
            title="توسيع المشغل"
            className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--primary)] hover:bg-[var(--primary-soft)] transition-colors cursor-pointer shrink-0"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => audioService.stop()}
            aria-label="إغلاق المشغل"
            title="إغلاق المشغل"
            className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-muted)] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={expandedRef}
      data-testid="audio-player-bar"
      className={`fixed ${
        inReader ? 'bottom-0' : 'bottom-16 lg:bottom-0'
      } left-0 right-0 z-[55] border-t border-[var(--line)] bg-[var(--surface)]/95 backdrop-blur-md shadow-[0_-6px_24px_-12px_rgba(11,79,67,0.18)]`}
      role="region"
      aria-label="مشغل التلاوة"
    >
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] sm:py-2.5 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-5">
        {/* Track Info Row */}
        <div className="flex items-center justify-between sm:justify-start gap-2.5 min-w-0 sm:w-64 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center shrink-0">
              <Volume2 className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="font-tajawal font-bold text-sm text-[var(--ink)] flex items-center gap-1.5 min-w-0">
                <span className="truncate">
                  سورة {surahName}
                  {snap.isAyahPlayback && snap.currentAyah !== null
                    ? ` · آية ${toArabicDigits(snap.currentAyah)}`
                    : ''}
                </span>
                {snap.isOfflineSource && (
                  <span
                    className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[var(--primary)] bg-[var(--primary-soft)] px-1.5 py-0.5 rounded shrink-0"
                    title="يعمل من التنزيلات المحلية دون إنترنت"
                  >
                    <HardDrive className="w-2.5 h-2.5" />
                    <span>محلي</span>
                  </span>
                )}
                {repeatIndex !== null && (
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[var(--brass)] bg-[var(--brass-soft)] px-1.5 py-0.5 rounded shrink-0 tabular-nums">
                    <Repeat className="w-2.5 h-2.5" />
                    <span>
                      {toArabicDigits(repeatIndex)}/{toArabicDigits(snap.repeatTarget)}
                    </span>
                  </span>
                )}
                {snap.hifzRange && (
                  <button
                    type="button"
                    onClick={() => audioService.stopHifzRange()}
                    title="إيقاف تكرار المقطع للحفظ"
                    className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[var(--primary)] bg-[var(--primary-soft)] px-1.5 py-0.5 rounded shrink-0 tabular-nums cursor-pointer"
                  >
                    <span>
                      حفظ {toArabicDigits(snap.hifzRange.startAyah)}–{toArabicDigits(snap.hifzRange.endAyah)}
                    </span>
                    <X className="w-2.5 h-2.5" />
                  </button>
                )}
              </div>
              <div className="font-tajawal text-xs text-[var(--ink-muted)] truncate flex items-center gap-1.5">
                <span className="truncate">{snap.currentReciter.name}</span>
                {snap.sleepTimerMode !== 'off' && (
                  <span className="text-[10px] font-bold text-[var(--brass)] tabular-nums shrink-0">
                    · {snap.sleepTimerMode === 'end-of-surah' ? 'نهاية السورة' : formatRemainingSleepTimer(snap.sleepTimerRemainingSec)}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex sm:hidden items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setSleepOpen((v) => !v)}
              aria-label="مؤقت النوم"
              className={`h-8 w-8 rounded-md border inline-flex items-center justify-center transition-colors cursor-pointer ${
                snap.sleepTimerMode !== 'off'
                  ? 'border-[var(--brass)] bg-[var(--brass-soft)] text-[var(--brass)]'
                  : 'border-[var(--line)] text-[var(--ink-muted)] hover:bg-[var(--surface-muted)]'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={cycleRate}
              aria-label={`سرعة التلاوة ${snap.playbackRate}×`}
              className="h-8 px-2 rounded-md border border-[var(--line)] text-[11px] font-bold tabular-nums text-[var(--ink)] hover:bg-[var(--surface-muted)] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span dir="ltr">{snap.playbackRate}×</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSleepOpen(false);
                setIsMinimized(true);
              }}
              aria-label="تصغير المشغل"
              title="تصغير المشغل"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-muted)] cursor-pointer"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => audioService.stop()}
              aria-label="إغلاق المشغل"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Transport & Progress */}
        <div className="flex-1 flex flex-col-reverse sm:flex-row sm:items-center gap-1.5 sm:gap-3 min-w-0">
          {/* Controls */}
          <div className="flex items-center justify-center gap-3 sm:gap-1 shrink-0">
            <button
              type="button"
              onClick={() => void audioService.playPrevious()}
              aria-label={snap.isAyahPlayback ? 'الآية السابقة' : 'السورة السابقة'}
              title={snap.isAyahPlayback ? 'الآية السابقة' : 'السورة السابقة'}
              className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink)] hover:bg-[var(--surface-muted)] transition-colors cursor-pointer"
            >
              <SkipForward className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={togglePlay}
              aria-label={snap.isPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
              className="w-10 h-10 rounded-full bg-[var(--primary)] text-white dark:text-[#0B1210] flex items-center justify-center hover:opacity-90 transition-opacity cursor-pointer shadow-xs"
            >
              {snap.isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : snap.isPlaying ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current translate-x-[1px]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => void audioService.playNext()}
              aria-label={snap.isAyahPlayback ? 'الآية التالية' : 'السورة التالية'}
              title={snap.isAyahPlayback ? 'الآية التالية' : 'السورة التالية'}
              className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink)] hover:bg-[var(--surface-muted)] transition-colors cursor-pointer"
            >
              <SkipBack className="w-4 h-4" />
            </button>
          </div>

          {/* Seek Bar (Full-width on mobile, inline on sm+) */}
          <div className="flex-1 flex items-center gap-2 min-w-0" dir="ltr">
            <span className="text-[11px] text-[var(--ink-muted)] tabular-nums min-w-[2.75rem] text-left shrink-0">
              {formatDuration(progressVal)}
            </span>
            <input
              type="range"
              min={0}
              max={progressMax}
              step={0.1}
              value={progressVal}
              disabled={!hasDuration}
              aria-label="موضع التلاوة"
              onChange={(e) => audioService.seek(Number(e.target.value))}
              style={{
                background: `linear-gradient(to right, var(--primary) ${progressPct}%, var(--line) ${progressPct}%)`,
              }}
              className="flex-1 h-1.5 rounded-full appearance-none accent-[var(--primary)] cursor-pointer disabled:opacity-50"
            />
            <span className="text-[11px] text-[var(--ink-muted)] tabular-nums min-w-[2.75rem] text-right shrink-0">
              {formatDuration(snap.duration)}
            </span>
          </div>
        </div>

        {/* Desktop Sleep Timer, Speed, Minimize & Close */}
        <div className="hidden sm:flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setSleepOpen((v) => !v)}
            aria-label="مؤقت النوم"
            title="مؤقت النوم"
            className={`h-8 px-2.5 rounded-md border text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
              snap.sleepTimerMode !== 'off'
                ? 'border-[var(--brass)] bg-[var(--brass-soft)] text-[var(--brass)]'
                : 'border-[var(--line)] text-[var(--ink-muted)] hover:bg-[var(--surface-muted)]'
            }`}
          >
            <Moon className="w-3.5 h-3.5" />
            {snap.sleepTimerMode !== 'off' && (
              <span className="tabular-nums">
                {snap.sleepTimerMode === 'end-of-surah'
                  ? 'نهاية السورة'
                  : formatRemainingSleepTimer(snap.sleepTimerRemainingSec)}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={cycleRate}
            aria-label={`سرعة التلاوة ${snap.playbackRate}×`}
            className="h-8 px-2.5 rounded-md border border-[var(--line)] text-xs font-semibold tabular-nums text-[var(--ink)] hover:bg-[var(--surface-muted)] transition-colors cursor-pointer whitespace-nowrap"
          >
            <span dir="ltr">{snap.playbackRate}×</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setSleepOpen(false);
              setIsMinimized(true);
            }}
            aria-label="تصغير المشغل"
            title="تصغير المشغل"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-muted)] transition-colors cursor-pointer"
          >
            <ChevronDown className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => audioService.stop()}
            aria-label="إغلاق المشغل"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-muted)] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Inline Sleep Timer Picker */}
      {sleepOpen && (
        <div className="border-t border-[var(--line)] bg-[var(--canvas)] px-3.5 sm:px-6 py-2.5">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--ink)]">
              <Moon className="w-3.5 h-3.5 text-[var(--brass)]" />
              <span>مؤقت إيقاف التلاوة</span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {SLEEP_OPTIONS.map((min) => (
                <button
                  key={min}
                  type="button"
                  onClick={() => {
                    audioService.setSleepTimerMinutes(min);
                    setSleepOpen(false);
                  }}
                  className="h-8 px-2.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] text-xs font-bold tabular-nums hover:border-[var(--primary)] hover:text-[var(--primary)] cursor-pointer"
                >
                  {toArabicDigits(min)} د
                </button>
              ))}
              {!snap.isAyahPlayback && (
                <button
                  type="button"
                  onClick={() => {
                    audioService.setSleepTimerEndOfSurah();
                    setSleepOpen(false);
                  }}
                  className={`h-8 px-2.5 rounded-lg border text-xs font-bold cursor-pointer ${
                    snap.sleepTimerMode === 'end-of-surah'
                      ? 'border-[var(--brass)] bg-[var(--brass-soft)] text-[var(--brass)]'
                      : 'border-[var(--line)] bg-[var(--surface)] hover:border-[var(--primary)]'
                  }`}
                >
                  نهاية السورة
                </button>
              )}
              {snap.sleepTimerMode !== 'off' && (
                <button
                  type="button"
                  onClick={() => {
                    audioService.clearSleepTimer();
                    setSleepOpen(false);
                  }}
                  className="h-8 px-2.5 rounded-lg text-xs font-bold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                >
                  إلغاء المؤقت
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {snap.error && (
        <div className="flex items-center justify-center gap-2.5 text-xs text-red-600 dark:text-red-400 pb-2.5 px-4">
          <span className="text-center leading-snug">{snap.error}</span>
          <button
            type="button"
            onClick={() => void audioService.retryCurrent()}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 font-bold hover:opacity-90 cursor-pointer shrink-0 whitespace-nowrap"
          >
            <RotateCw className="w-3 h-3" />
            <span>إعادة</span>
          </button>
        </div>
      )}
    </div>
  );
};
