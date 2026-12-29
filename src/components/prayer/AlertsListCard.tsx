import React, { useMemo, useState } from 'react';
import {
  AlarmClock,
  Bell,
  BellOff,
  BellRing,
  BookOpen,
  Moon,
  Plus,
  Sun,
  Trash2,
} from 'lucide-react';
import { AlertItem } from '../../types/models';
import { toArabicDigits } from '../../utils/arabic';

type AlertFilter = 'all' | 'custom' | 'prayer';

interface AlertsListCardProps {
  alerts: AlertItem[];
  onAddAlert: () => void;
  onEditAlert: (alert: AlertItem) => void;
  onToggleAlert: (alert: AlertItem, isActive: boolean) => void;
  onRequestDeleteAlert: (alert: AlertItem) => void;
  onTestReminder?: () => void;
}

function getAlertIcon(alert: AlertItem) {
  if (alert.isPrayerBased && alert.isAlarm) return <AlarmClock className="w-[18px] h-[18px]" />;
  if (!alert.isPrayerBased && alert.silent) return <BellOff className="w-[18px] h-[18px]" />;
  if (alert.title.includes('الصباح') || alert.title.includes('الشروق') || alert.payload === 'أذكار الصباح') {
    return <Sun className="w-[18px] h-[18px]" />;
  }
  if (alert.title.includes('المساء') || alert.payload === 'أذكار المساء') {
    return <Moon className="w-[18px] h-[18px]" />;
  }
  if (
    alert.title.includes('القرآن') ||
    alert.title.includes('سورة') ||
    alert.title.includes('ورد') ||
    alert.payload === 'القرآن' ||
    alert.payload === 'ورد القرآن'
  ) {
    return <BookOpen className="w-[18px] h-[18px]" />;
  }
  return <BellRing className="w-[18px] h-[18px]" />;
}

export const AlertsListCard: React.FC<AlertsListCardProps> = ({
  alerts,
  onAddAlert,
  onEditAlert,
  onToggleAlert,
  onRequestDeleteAlert,
  onTestReminder,
}) => {
  const [filter, setFilter] = useState<AlertFilter>('all');

  const counts = useMemo(() => {
    const prayerCount = alerts.filter((a) => a.isPrayerBased).length;
    const customCount = alerts.length - prayerCount;
    return { all: alerts.length, custom: customCount, prayer: prayerCount };
  }, [alerts]);

  const filtered = useMemo(() => {
    if (filter === 'prayer') return alerts.filter((a) => a.isPrayerBased);
    if (filter === 'custom') return alerts.filter((a) => !a.isPrayerBased);
    return alerts;
  }, [alerts, filter]);

  return (
    <section
      aria-label="تنبيهاتي"
      className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] overflow-hidden flex flex-col"
    >
      <div className="px-5 py-4 border-b border-[var(--line)] space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-amiri font-bold text-xl text-[var(--ink)] leading-snug">
              التنبيهات والتذكيرات
            </h2>
            <p className="text-xs text-[var(--ink-muted)] tabular-nums mt-0.5">
              {toArabicDigits(alerts.length)}{' '}
              {alerts.length === 1 ? 'تنبيه محفوظ' : alerts.length === 2 ? 'تنبيهان محفوظان' : 'تنبيهات محفوظة'}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {onTestReminder && (
              <button
                type="button"
                onClick={onTestReminder}
                className="h-9 px-2.5 rounded-xl border border-[var(--line)] bg-[var(--canvas)] hover:bg-[var(--surface-muted)] text-[var(--ink-muted)] hover:text-[var(--ink)] text-xs font-bold inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Bell className="w-3.5 h-3.5" />
                <span>تجربة</span>
              </button>
            )}
            <button
              type="button"
              onClick={onAddAlert}
              className="h-9 px-3 rounded-xl border border-[var(--line)] bg-[var(--canvas)] hover:bg-[var(--surface-muted)] text-[var(--primary)] text-xs font-bold inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>جديد</span>
            </button>
          </div>
        </div>

        {/* Clean segmented filter tabs */}
        {alerts.length > 0 && (
          <div
            role="tablist"
            aria-label="تصفية التنبيهات"
            className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[var(--surface-muted)]"
          >
            {(
              [
                { id: 'all', label: `الكل (${toArabicDigits(counts.all)})` },
                { id: 'prayer', label: `الصلوات (${toArabicDigits(counts.prayer)})` },
                { id: 'custom', label: `مخصصة (${toArabicDigits(counts.custom)})` },
              ] as const
            ).map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.id)}
                  className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                    active
                      ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="px-6 py-12 text-center text-[var(--ink-muted)] flex-1 flex flex-col items-center justify-center">
          <div className="w-12 h-12 rounded-2xl bg-[var(--surface-muted)] flex items-center justify-center mb-3 text-[var(--ink-muted)]/70">
            <Bell className="w-6 h-6" />
          </div>
          <p className="text-sm font-bold text-[var(--ink)]">
            {alerts.length === 0
              ? 'لا توجد تنبيهات محفوظة حالياً'
              : 'لا توجد تنبيهات في هذا التصنيف'}
          </p>
          <p className="text-xs text-[var(--ink-muted)] mt-1 max-w-[240px] leading-relaxed">
            {alerts.length === 0
              ? 'فعّل منبه أي صلاة من جدول المواقيت أو أضف تذكيراً يومياً مخصصاً.'
              : 'يمكنك التبديل إلى «الكل» أو إضافة تنبيه جديد.'}
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[var(--line)]">
          {filtered.map((alert) => (
            <div
              key={alert.id}
              className="px-4 sm:px-5 py-3.5 flex items-center gap-3 hover:bg-[var(--surface-muted)]/45 transition-colors"
            >
              {/* Main tappable edit area */}
              <button
                type="button"
                onClick={() => onEditAlert(alert)}
                className="flex-1 min-w-0 flex items-center gap-3 text-right cursor-pointer"
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                    alert.isActive
                      ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                      : 'bg-[var(--surface-muted)] text-[var(--ink-muted)]'
                  }`}
                >
                  {getAlertIcon(alert)}
                </div>

                <div className="flex-1 min-w-0">
                  <div
                    className={`font-bold text-sm truncate ${
                      alert.isActive ? 'text-[var(--ink)]' : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    {alert.title}
                  </div>
                  <div className="text-xs text-[var(--ink-muted)] truncate mt-0.5 tabular-nums">
                    {toArabicDigits(alert.timeDisplay)}
                    {!alert.isPrayerBased && alert.silent ? ' • هادئ' : ''}
                  </div>
                </div>
              </button>

              {/* Toggle switch */}
              <button
                type="button"
                role="switch"
                aria-checked={alert.isActive}
                aria-label={`تبديل ${alert.title}`}
                onClick={() => onToggleAlert(alert, !alert.isActive)}
                className={`relative w-11 h-6 rounded-full transition-colors shrink-0 cursor-pointer ${
                  alert.isActive ? 'bg-[var(--primary)]' : 'bg-[var(--line)]'
                }`}
              >
                <span
                  className={`absolute top-0.5 w-5 h-5 rounded-full bg-[var(--surface)] shadow-sm transition-all ${
                    alert.isActive ? 'left-0.5' : 'right-0.5'
                  }`}
                />
              </button>

              {/* Visually separated delete button */}
              <button
                type="button"
                onClick={() => onRequestDeleteAlert(alert)}
                aria-label={`حذف ${alert.title}`}
                className="mr-1 w-9 h-9 rounded-lg flex items-center justify-center text-[var(--ink-muted)] hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 transition-colors shrink-0 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
