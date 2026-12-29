import React from 'react';
import { Check } from 'lucide-react';
import { WeeklyDayStatus } from '../../utils/wirdPlan';
import { toArabicDigits } from '../../utils/arabic';

interface WeeklyWirdStripProps {
  days: WeeklyDayStatus[];
  compact?: boolean;
}

/** Compact, serene 7-day commitment indicator matching Awrad emerald & brass palette. */
export const WeeklyWirdStrip: React.FC<WeeklyWirdStripProps> = ({ days, compact = false }) => {
  return (
    <div
      className={`grid grid-cols-7 ${compact ? 'gap-1.5' : 'gap-2'}`}
      aria-label="سجل التزام الأيام السبعة الماضية"
    >
      {days.map((day) => {
        const title = day.completed
          ? `${day.date}: مكتمل (${toArabicDigits(day.pagesCount)} / ${toArabicDigits(day.goal)})`
          : day.hasActivity
          ? `${day.date}: ${toArabicDigits(day.pagesCount)} / ${toArabicDigits(day.goal)} صفحة`
          : `${day.date}: لم يُسجّل`;

        return (
          <div key={day.date} className="flex flex-col items-center gap-1" title={title}>
            <div
              className={`rounded-full flex items-center justify-center border transition-colors ${
                compact ? 'w-7 h-7' : 'w-8 h-8'
              } ${
                day.completed
                  ? 'bg-[var(--primary)] border-[var(--primary)] text-white dark:text-[#0B1210]'
                  : day.hasActivity
                  ? 'bg-[var(--brass-soft)] border-[var(--brass)]/60 text-[var(--brass)]'
                  : day.isToday
                  ? 'bg-[var(--canvas)] border-[var(--primary)]/70 border-dashed text-[var(--primary)]'
                  : 'bg-[var(--canvas)] border-[var(--line)] text-[var(--ink-muted)]'
              }`}
            >
              {day.completed ? (
                <Check className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} strokeWidth={2.8} />
              ) : day.hasActivity ? (
                <span className="text-[10px] font-bold tabular-nums leading-none">
                  {toArabicDigits(day.pagesCount)}
                </span>
              ) : (
                <span
                  className={`rounded-full ${
                    day.isToday ? 'w-1.5 h-1.5 bg-[var(--primary)]/50' : 'w-1.5 h-1.5 bg-[var(--line)]'
                  }`}
                />
              )}
            </div>
            <span
              className={`text-[10px] leading-none ${
                day.isToday
                  ? 'font-bold text-[var(--primary)]'
                  : 'text-[var(--ink-muted)]'
              }`}
            >
              {day.isToday ? 'اليوم' : day.label}
            </span>
          </div>
        );
      })}
    </div>
  );
};
