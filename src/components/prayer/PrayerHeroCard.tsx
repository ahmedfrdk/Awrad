import React from 'react';
import { MapPin, SlidersHorizontal } from 'lucide-react';
import { toArabicDigits } from '../../utils/arabic';

interface PrayerHeroCardProps {
  hijriDate: string;
  gregorianDate: string;
  cityLabel: string;
  nextPrayerName: string;
  nextPrayerTime: string;
  nextPrayerCountdown: string;
  isTomorrow: boolean;
  progressPercent: number;
  methodSummary: string;
  onChangeLocation: () => void;
  onOpenCalcSettings: () => void;
}

export const PrayerHeroCard: React.FC<PrayerHeroCardProps> = ({
  hijriDate,
  gregorianDate,
  cityLabel,
  nextPrayerName,
  nextPrayerTime,
  nextPrayerCountdown,
  isTomorrow,
  progressPercent,
  methodSummary,
  onChangeLocation,
  onOpenCalcSettings,
}) => {
  const clampedProgress = Math.max(0, Math.min(100, Math.round(progressPercent)));

  return (
    <section
      aria-label="ملخص الصلاة القادمة"
      className="relative overflow-hidden rounded-2xl border border-[#195347]/60 dark:border-[var(--line)] bg-gradient-to-bl from-[#0D463B] via-[#0A362E] to-[#07251F] text-[#FAF8F2]"
    >
      {/* Subtle architectural eight-point geometric motif */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute -left-10 -top-10 w-56 h-56 text-[#D9B96D]/[0.07]"
        viewBox="0 0 200 200"
        fill="none"
      >
        <rect x="42" y="42" width="116" height="116" rx="4" stroke="currentColor" strokeWidth="1.5" />
        <rect
          x="42"
          y="42"
          width="116"
          height="116"
          rx="4"
          transform="rotate(45 100 100)"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <circle cx="100" cy="100" r="36" stroke="currentColor" strokeWidth="1.2" />
      </svg>

      <div className="relative z-10 p-5 sm:p-6 flex flex-col gap-4 sm:gap-5">
        {/* Top row: Date & City */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="text-xs sm:text-sm text-[#E5E0D4]/90 leading-relaxed">
            <span className="font-bold text-[#FAF8F2]">{toArabicDigits(hijriDate)}</span>
            <span className="mx-2 opacity-50" aria-hidden="true">
              ·
            </span>
            <span>{toArabicDigits(gregorianDate)}</span>
          </div>

          <button
            type="button"
            onClick={onChangeLocation}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#E5ECE8] hover:text-[#D9B96D] transition-colors cursor-pointer"
          >
            <MapPin className="w-4 h-4 text-[#D9B96D] shrink-0" />
            <span className="underline underline-offset-4 decoration-white/25 hover:decoration-[#D9B96D]">
              {cityLabel}
            </span>
          </button>
        </div>

        {/* Main countdown anchor */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="text-xs text-[#D9B96D] font-bold tracking-wide">
              {isTomorrow ? 'الصلاة القادمة (غداً)' : 'الصلاة القادمة'}
            </div>
            <div className="mt-1 flex items-baseline gap-3.5 flex-wrap">
              <h2 className="font-amiri font-bold text-4xl sm:text-5xl text-white leading-none">
                {nextPrayerName}
              </h2>
              <span className="text-xl sm:text-2xl font-bold text-[#FAF6EE]/90 tabular-nums">
                {nextPrayerTime}
              </span>
            </div>
          </div>

          <div className="text-sm sm:text-base font-bold text-[#F0DFB3] tabular-nums">
            {toArabicDigits(nextPrayerCountdown)}
          </div>
        </div>

        {/* Hairline elapsed progress bar + quiet utility links */}
        <div className="space-y-3">
          <div
            className="h-1 w-full rounded-full bg-white/12 overflow-hidden"
            role="progressbar"
            aria-label="الوقت المنقضي نحو الصلاة القادمة"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={clampedProgress}
          >
            <div
              className="h-full rounded-full bg-[#D9B96D] transition-[width] duration-700"
              style={{ width: `${clampedProgress}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#D4E0DC]/85">
            <button
              type="button"
              onClick={onOpenCalcSettings}
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#D9B96D]" />
              <span>{methodSummary}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
