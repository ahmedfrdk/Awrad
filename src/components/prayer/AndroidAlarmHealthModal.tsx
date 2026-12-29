import React, { useState } from 'react';
import {
  AlertTriangle,
  BatteryCharging,
  BellRing,
  CheckCircle2,
  Clock,
  Maximize2,
  Play,
  ShieldCheck,
  X,
} from 'lucide-react';
import { Modal } from '../Modal';
import {
  AndroidAlarmHealth,
  cancelAndroidTestAdhan,
  openAndroidBatterySettings,
  openAndroidExactAlarmSettings,
  openAndroidFullScreenIntentSettings,
  requestAndroidNotificationPermission,
  scheduleAndroidTestAdhan,
} from '../../services/nativeBridge';
import { toArabicDigits } from '../../utils/arabic';

interface AndroidAlarmHealthModalProps {
  open: boolean;
  onClose: () => void;
  health: AndroidAlarmHealth | null;
  onRefresh: () => void;
  onToast: (msg: string, isError?: boolean) => void;
}

export const AndroidAlarmHealthModal: React.FC<AndroidAlarmHealthModalProps> = ({
  open,
  onClose,
  health,
  onRefresh,
  onToast,
}) => {
  const [testScheduled, setTestScheduled] = useState(false);

  if (!health) return null;

  const items = [
    {
      key: 'notifications',
      title: 'إذن الإشعارات',
      description: 'مطلوب لإظهار الأذان وتذكيرات الأذكار والورد.',
      granted: health.notificationsGranted,
      icon: <BellRing className="w-5 h-5" />,
      actionLabel: 'تفعيل',
      onAction: () => {
        requestAndroidNotificationPermission();
        window.setTimeout(onRefresh, 600);
      },
    },
    {
      key: 'exact',
      title: 'المنبهات الدقيقة',
      description: 'يضمن انطلاق الأذان في الثانية المحددة حتى أثناء وضع السكون.',
      granted: health.exactAlarmsGranted,
      icon: <Clock className="w-5 h-5" />,
      actionLabel: 'فتح الإعدادات',
      onAction: openAndroidExactAlarmSettings,
    },
    {
      key: 'fullscreen',
      title: 'إشعار ملء الشاشة',
      description: 'يسمح بظهور شاشة إيقاف الأذان فوق شاشة القفل.',
      granted: health.fullScreenIntentGranted,
      icon: <Maximize2 className="w-5 h-5" />,
      actionLabel: 'فتح الإعدادات',
      onAction: openAndroidFullScreenIntentSettings,
    },
    {
      key: 'battery',
      title: 'العمل بدون قيود البطارية',
      description: 'يمنع النظام من إيقاف منبه الفجر والأذان في الخلفية.',
      granted: health.batteryOptimizationIgnored,
      icon: <BatteryCharging className="w-5 h-5" />,
      actionLabel: 'استثناء',
      onAction: openAndroidBatterySettings,
    },
  ];

  const handleScheduleTest = () => {
    if (testScheduled) {
      cancelAndroidTestAdhan();
      setTestScheduled(false);
      onToast('تم إلغاء اختبار الأذان');
      return;
    }
    const ok = scheduleAndroidTestAdhan(30);
    if (ok) {
      setTestScheduled(true);
      onToast('سيعمل اختبار الأذان بعد ٣٠ ثانية — يمكنك إغلاق الشاشة الآن');
      window.setTimeout(() => setTestScheduled(false), 31_000);
    } else {
      onToast('تعذر جدولة اختبار الأذان', true);
    }
  };

  return (
    <Modal open={open} onClose={onClose} maxWidthClass="max-w-lg">
      <div className="bg-[var(--surface)] text-[var(--ink)] flex flex-col max-h-[86vh]">
        <div className="px-6 py-4 border-b border-[var(--line)] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            {health.allHealthy ? (
              <ShieldCheck className="w-5 h-5 text-[var(--primary)]" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-[var(--brass)]" />
            )}
            <h3 className="font-amiri font-bold text-2xl">صحة المنبهات والصلاحيات</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5 overflow-y-auto flex-1">
          {/* Summary line */}
          <div
            className={`rounded-xl border px-4 py-3 text-sm ${
              health.allHealthy
                ? 'bg-[var(--primary-soft)] border-[var(--primary)]/20 text-[var(--primary)]'
                : 'bg-[var(--brass-soft)] border-[var(--brass)]/25 text-[var(--ink)]'
            }`}
          >
            {health.allHealthy
              ? 'جميع الصلاحيات مفعّلة — منبهات الأذان والتذكيرات جاهزة للعمل بدقة.'
              : `تحتاج ${toArabicDigits(health.issueCount)} ${
                  health.issueCount === 1 ? 'صلاحية' : 'صلاحيات'
                } إلى تفعيل لضمان عمل الأذان في وقته دون انقطاع.`}
          </div>

          {/* Live native scheduling status */}
          {(health.scheduledAlarmCount !== undefined || health.lastSyncError) && (
            <div
              className={`rounded-xl border px-4 py-3 text-xs space-y-1 ${
                health.lastSyncError
                  ? 'bg-red-500/10 border-red-500/30 text-red-700 dark:text-red-300'
                  : (health.scheduledAlarmCount ?? 0) > 0
                    ? 'bg-[var(--canvas)] border-[var(--line)] text-[var(--ink)]'
                    : 'bg-[var(--brass-soft)] border-[var(--brass)]/30 text-[var(--ink)]'
              }`}
            >
              <div className="font-bold flex items-center justify-between gap-2">
                <span>حالة جدولة المنبهات في النظام</span>
                {health.scheduledAlarmCount !== undefined && (
                  <span className="font-bold text-[var(--primary)]">
                    {toArabicDigits(health.scheduledAlarmCount)} منبه مجدول
                  </span>
                )}
              </div>
              {health.nextAlarmTriggerMillis && health.nextAlarmTriggerMillis > 0 ? (
                <div className="text-[var(--ink-muted)]">
                  المنبه القادم:{' '}
                  <span className="font-bold text-[var(--ink)]">
                    {health.nextAlarmTitle || 'تنبيه'}
                  </span>{' '}
                  —{' '}
                  {new Date(health.nextAlarmTriggerMillis).toLocaleString('ar-EG', {
                    weekday: 'short',
                    hour: 'numeric',
                    minute: '2-digit',
                    hour12: true,
                  })}
                  {health.lastSyncExact === false ? ' (توقيت تقريبي — فعّل المنبهات الدقيقة)' : ''}
                </div>
              ) : (health.scheduledAlarmCount ?? 0) === 0 ? (
                <div className="text-[var(--ink-muted)]">
                  لا توجد منبهات مجدولة حالياً — تأكد من تفعيل مفتاح التنبيهات وصلاحية المنبهات الدقيقة.
                </div>
              ) : null}
              {health.lastSyncError && (
                <div className="font-bold break-words">الخطأ: {health.lastSyncError}</div>
              )}
            </div>
          )}

          {/* 4 permission rows */}
          <div className="rounded-xl border border-[var(--line)] divide-y divide-[var(--line)] overflow-hidden">
            {items.map((item) => (
              <div
                key={item.key}
                className="p-4 flex items-start gap-3 bg-[var(--canvas)]"
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                    item.granted
                      ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                      : 'bg-[var(--brass-soft)] text-[var(--brass)]'
                  }`}
                >
                  {item.icon}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-sm text-[var(--ink)]">{item.title}</span>
                    {item.granted && (
                      <CheckCircle2 className="w-4 h-4 text-[var(--primary)] shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-[var(--ink-muted)] mt-0.5 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                {!item.granted && (
                  <button
                    type="button"
                    onClick={item.onAction}
                    className="h-9 px-3 rounded-lg bg-[var(--primary)] text-white dark:text-[#0B1210] text-xs font-bold shrink-0 hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
                  >
                    {item.actionLabel}
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Device manufacturer guidance */}
          {health.oemSteps.length > 0 && (
            <div className="rounded-xl border border-[var(--line)] bg-[var(--canvas)] p-4 space-y-2">
              <div className="font-bold text-sm text-[var(--ink)]">{health.oemBrandTitle}</div>
              <ol className="space-y-1.5 text-xs text-[var(--ink-muted)] leading-relaxed list-decimal pr-4">
                {health.oemSteps.map((step, idx) => (
                  <li key={idx}>{toArabicDigits(step)}</li>
                ))}
              </ol>
            </div>
          )}

          {/* Diagnostic 30s test alarm */}
          <button
            type="button"
            onClick={handleScheduleTest}
            className={`w-full h-11 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              testScheduled
                ? 'border border-red-500/40 text-red-600 dark:text-red-400 hover:bg-red-500/10'
                : 'border border-[var(--line)] bg-[var(--surface-muted)] hover:bg-[var(--primary-soft)] hover:text-[var(--primary)] text-[var(--ink)]'
            }`}
          >
            <Play className="w-4 h-4" />
            <span>
              {testScheduled ? 'إلغاء اختبار الأذان المجدول' : 'اختبار الأذان بعد ٣٠ ثانية'}
            </span>
          </button>
        </div>

        <div className="px-6 py-4 border-t border-[var(--line)] shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-full h-11 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] font-bold text-sm hover:opacity-90 transition-opacity cursor-pointer"
          >
            تم
          </button>
        </div>
      </div>
    </Modal>
  );
};
