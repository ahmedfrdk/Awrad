import React from 'react';
import { Bell, BellRing, SlidersHorizontal } from 'lucide-react';
import { AlertItem } from '../../types/models';
import { toArabicDigits } from '../../utils/arabic';
import { PrayerKey, isSunriseKey } from '../../utils/prayerLogic';

export interface PrayerRowData {
  key: PrayerKey;
  name: string;
  timeFormatted: string;
  isNext: boolean;
  isPassed: boolean;
  icon: React.ReactNode;
  alert: AlertItem | null;
}

interface PrayerScheduleCardProps {
  rows: PrayerRowData[];
  onTogglePrayerAlert: (prayerKey: PrayerKey) => void;
  onEditPrayerAlert: (prayerKey: PrayerKey) => void;
}

export const PrayerScheduleCard: React.FC<PrayerScheduleCardProps> = ({
  rows,
  onTogglePrayerAlert,
  onEditPrayerAlert,
}) => {
  return (
    <section
      aria-label="جدول مواقيت اليوم"
      className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] overflow-hidden"
    >
      <div className="px-5 py-3.5 border-b border-[var(--line)] flex items-center justify-between gap-2">
        <h2 className="font-amiri font-bold text-xl text-[var(--ink)]">مواقيت اليوم</h2>
        <span className="hidden sm:inline text-xs text-[var(--ink-muted)]">
          اضغط على الجرس لتفعيل أو إيقاف المنبه
        </span>
      </div>

      <div className="divide-y divide-[var(--line)]">
        {rows.map((row) => {
          const isSunrise = isSunriseKey(row.key);
          const isAlertActive = Boolean(row.alert?.isActive);
          const offsetMin = row.alert?.offsetMinutes ?? 0;

          let sublabel: string | null = null;
          if (row.isNext) {
            sublabel = isSunrise ? 'الوقت القادم' : 'الصلاة القادمة';
          } else if (isAlertActive) {
            sublabel = isSunrise
              ? offsetMin > 0
                ? `قبل الشروق بـ ${toArabicDigits(offsetMin)} د`
                : 'تنبيه صامت'
              : offsetMin > 0
                ? `قبل الأذان بـ ${toArabicDigits(offsetMin)} د`
                : 'منبه أذان يومي';
          } else if (isSunrise) {
            sublabel = 'بدون أذان';
          }

          return (
            <div
              key={row.key}
              className={`px-4 sm:px-5 py-3 min-h-[58px] flex items-center gap-3 sm:gap-4 transition-colors ${
                row.isNext
                  ? 'bg-[var(--primary-soft)]'
                  : 'hover:bg-[var(--surface-muted)]/60'
              }`}
            >
              {/* Quiet icon */}
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                  row.isNext
                    ? 'bg-[var(--primary)] text-white dark:text-[#0B1210]'
                    : row.isPassed
                      ? 'bg-[var(--surface-muted)] text-[var(--ink-muted)]/70'
                      : 'bg-[var(--surface-muted)] text-[var(--primary)]'
                }`}
              >
                {row.icon}
              </div>

              {/* Name + sublabel */}
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2">
                  <span
                    className={`font-bold text-base truncate ${
                      row.isNext
                        ? 'text-[var(--primary)]'
                        : row.isPassed
                          ? 'text-[var(--ink-muted)]'
                          : 'text-[var(--ink)]'
                    }`}
                  >
                    {row.name}
                  </span>
                </div>
                {sublabel && (
                  <div
                    className={`text-xs mt-0.5 truncate ${
                      row.isNext
                        ? 'text-[var(--brass)] font-bold'
                        : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    {sublabel}
                  </div>
                )}
              </div>

              {/* Exact formatted time */}
              <div
                className={`text-base sm:text-lg font-bold tabular-nums shrink-0 ${
                  row.isNext
                    ? 'text-[var(--primary)]'
                    : row.isPassed
                      ? 'text-[var(--ink-muted)]'
                      : 'text-[var(--ink)]'
                }`}
              >
                {row.timeFormatted}
              </div>

              {/* Controls: fixed width keeps all 6 times aligned in one crisp column */}
              <div className="flex items-center justify-end gap-1 shrink-0 w-[80px]">
                {row.alert && (
                  <button
                    type="button"
                    onClick={() => onEditPrayerAlert(row.key)}
                    aria-label={`تخصيص تنبيه ${row.name}`}
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)] transition-colors cursor-pointer"
                  >
                    <SlidersHorizontal className="w-4 h-4" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onTogglePrayerAlert(row.key)}
                  aria-pressed={isAlertActive}
                  aria-label={
                    isAlertActive
                      ? isSunrise
                        ? 'إيقاف تنبيه وقت الشروق'
                        : `إيقاف تنبيه ${row.name}`
                      : isSunrise
                        ? 'تفعيل تنبيه وقت الشروق'
                        : `تفعيل تنبيه ${row.name}`
                  }
                  className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                    isAlertActive
                      ? 'bg-[var(--brass-soft)] text-[var(--brass)] hover:opacity-90'
                      : 'text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {isAlertActive ? (
                    <BellRing className="w-5 h-5" />
                  ) : (
                    <Bell className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
