import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  BellOff,
  BookOpen,
  Check,
  ChevronLeft,
  Clock,
  Compass,
  Copy,
  Download,
  HandHeart,
  HardDrive,
  Info,
  Library,
  Mail,
  Monitor,
  Moon,
  Palette,
  Quote,
  RefreshCw,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  Upload,
  Volume2,
} from 'lucide-react';
import { AppBar } from '../components/AppBar';
import { Modal } from '../components/Modal';
import { AndroidAlarmHealthModal } from '../components/prayer/AndroidAlarmHealthModal';
import { WirdPlanModal } from '../components/quran/WirdPlanModal';
import { QURAN_PAPER_THEMES, useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import { AppRoute, QuranPaperMode, ThemeMode } from '../types/models';
import { audioService, downloadService, getReciterById } from '../services/audioService';
import { backupService } from '../services/backupService';
import {
  AndroidAlarmHealth,
  getAndroidAlarmHealth,
  isAndroidNative,
} from '../services/nativeBridge';
import { wirdService } from '../services/wirdService';
import { AwradBackupPayload, BackupStats } from '../utils/backup';
import { formatWirdPlanSummary } from '../utils/wirdPlan';
import { toArabicDigits } from '../utils/arabic';
import { PWAInstallButton } from '../components/PWAInstallButton';

interface SettingsScreenProps {
  onBack: () => void;
  onNavigate?: (route: AppRoute) => void;
}

const PAPER_MODES: QuranPaperMode[] = ['parchment', 'crisp', 'sepia', 'night'];
const CONTACT_EMAIL = 'xrsahm464@gmail.com';

export const SettingsScreen: React.FC<SettingsScreenProps> = ({ onBack, onNavigate }) => {
  const {
    themeMode,
    setThemeMode,
    notificationsEnabled,
    toggleNotifications,
    quranPaperMode,
    setQuranPaperMode,
    tajweedEnabled,
    setTajweedEnabled,
    keepScreenAwake,
    setKeepScreenAwake,
    autoFollowAudio,
    setAutoFollowAudio,
    wirdDailyGoal,
    setWirdDailyGoal,
    resetQuranSettings,
  } = useSettings();
  const { showToast } = useToast();

  const [showAbout, setShowAbout] = useState(false);
  const [showSources, setShowSources] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showContact, setShowContact] = useState(false);
  const [showWirdPlan, setShowWirdPlan] = useState(false);
  const [showResetWirdConfirm, setShowResetWirdConfirm] = useState(false);
  const [showAlarmHealth, setShowAlarmHealth] = useState(false);
  const [alarmHealth, setAlarmHealth] = useState<AndroidAlarmHealth | null>(() =>
    getAndroidAlarmHealth()
  );
  const [storageSummary, setStorageSummary] = useState<{
    totalSurahs: number;
    firstReciterId: string | null;
    estimatedUsageMb: number | null;
  }>({ totalSurahs: 0, firstReciterId: null, estimatedUsageMb: null });
  const [wirdTick, setWirdTick] = useState(0);
  const [message, setMessage] = useState('');
  const [pendingRestore, setPendingRestore] = useState<{
    payload: AwradBackupPayload;
    stats: BackupStats;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const runningInAndroid = isAndroidNative();
  const appVersion = runningInAndroid ? '3.0.0-alpha1' : '2.1.1';

  useEffect(() => {
    return wirdService.subscribe(() => setWirdTick((t) => t + 1));
  }, []);

  useEffect(() => {
    let active = true;
    const refreshStorage = () => {
      downloadService.getOfflineStorageSummary().then((summary) => {
        if (active) setStorageSummary(summary);
      });
    };
    refreshStorage();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!runningInAndroid) return;
    const refreshHealth = () => setAlarmHealth(getAndroidAlarmHealth());
    window.addEventListener('awrad:permissions-changed', refreshHealth);
    window.addEventListener('focus', refreshHealth);
    return () => {
      window.removeEventListener('awrad:permissions-changed', refreshHealth);
      window.removeEventListener('focus', refreshHealth);
    };
  }, [runningInAndroid]);

  useEffect(() => {
    const onBackupResult = (ev: Event) => {
      const detail = (ev as CustomEvent<{ saved?: boolean; cancelled?: boolean }>).detail;
      if (!detail || detail.cancelled) return;
      if (detail.saved) {
        showToast('تم حفظ النسخة الاحتياطية على جهازك');
      } else {
        showToast('تعذر حفظ النسخة الاحتياطية', true);
      }
    };
    window.addEventListener('awrad:backup-save-result', onBackupResult);
    return () => window.removeEventListener('awrad:backup-save-result', onBackupResult);
  }, [showToast]);

  const wirdConfig = useMemo(
    () => wirdService.getConfig(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [wirdTick, wirdDailyGoal]
  );
  const wirdRange = useMemo(
    () => wirdService.getTodayRange(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [wirdTick, wirdDailyGoal]
  );
  const backupStats = useMemo(
    () => backupService.getCurrentStats(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [wirdTick]
  );

  const handleExportBackup = () => {
    try {
      const result = backupService.exportToFile();
      if (result.viaNativePicker) {
        showToast('اختر مكان حفظ ملف النسخة الاحتياطية');
      } else {
        showToast(`تم حفظ النسخة الاحتياطية (${result.filename})`);
      }
    } catch {
      showToast('تعذر تصدير النسخة الاحتياطية', true);
    }
  };

  const handleImportFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast('حجم الملف أكبر من الحد المسموح (٢ ميجابايت)', true);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const result = backupService.parseFileText(text);
      if (!result.ok) {
        showToast(result.error, true);
        return;
      }
      setPendingRestore({ payload: result.payload, stats: result.stats });
    };
    reader.onerror = () => {
      showToast('تعذر قراءة الملف المختار', true);
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleConfirmRestore = () => {
    if (!pendingRestore) return;
    try {
      backupService.applyBackup(pendingRestore.payload);
      setPendingRestore(null);
      setWirdTick((t) => t + 1);
      showToast('تمت استعادة النسخة الاحتياطية بنجاح');
    } catch {
      showToast('تعذر تطبيق النسخة الاحتياطية', true);
    }
  };

  const handleShare = async () => {
    const text = 'تطبيق أوراد — رفيقك اليومي للقرآن الكريم، الحديث الشريف، الأذكار، ومواقيت الصلاة.';
    if (navigator.share) {
      try {
        await navigator.share({ title: 'أوراد', text });
        return;
      } catch {
        // user cancelled
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      showToast('تم نسخ رسالة المشاركة');
    } catch {
      showToast('تعذر مشاركة التطبيق', true);
    }
  };

  const handleSendContact = () => {
    const trimmed = message.trim();
    if (!trimmed) return;
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
      'رسالة تواصل من تطبيق أوراد'
    )}&body=${encodeURIComponent(trimmed)}`;
    setMessage('');
    setShowContact(false);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      showToast('تم نسخ البريد الإلكتروني');
    } catch {
      showToast('تعذر نسخ البريد الإلكتروني', true);
    }
  };

  const handleOpenDownloads = () => {
    const targetReciter = storageSummary.firstReciterId
      ? getReciterById(storageSummary.firstReciterId)
      : audioService.currentReciter;
    onNavigate?.({ name: 'downloaded-surahs', reciter: targetReciter });
  };

  return (
    <div className="min-h-screen bg-[var(--canvas)] text-[var(--ink)] pb-24 lg:pb-14">
      <div className="lg:hidden">
        <AppBar title="الإعدادات" onBack={onBack} />
      </div>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 space-y-6">
        <div className="hidden lg:block">
          <h1 className="font-amiri font-bold text-4xl">الإعدادات</h1>
          <p className="text-sm text-[var(--ink-muted)] mt-1">
            خصص المظهر، تجربة قراءة المصحف، هدف الورد اليومي، والتنبيهات.
          </p>
        </div>

        {/* Theme Mode */}
        <section className="space-y-2.5">
          <h2 className="text-xs font-bold text-[var(--primary)] pr-1">المظهر العام</h2>
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'light', label: 'نهاري', icon: Sun },
                  { id: 'dark', label: 'ليلي', icon: Moon },
                  { id: 'system', label: 'النظام', icon: Monitor },
                ] as Array<{ id: ThemeMode; label: string; icon: React.FC<{ className?: string }> }>
              ).map((item) => {
                const Icon = item.icon;
                const active = themeMode === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setThemeMode(item.id)}
                    className={`h-11 rounded-xl border text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                      active
                        ? 'border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)] font-bold'
                        : 'border-[var(--line)] text-[var(--ink-muted)] hover:bg-[var(--surface-muted)]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Quran Settings */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-bold text-[var(--primary)]">إعدادات المصحف</h2>
            <button
              type="button"
              onClick={() => {
                resetQuranSettings();
                showToast('تمت استعادة إعدادات المصحف الافتراضية');
              }}
              className="text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] inline-flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              الافتراضي
            </button>
          </div>

          <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] divide-y divide-[var(--line)]">
            <div className="p-4 sm:p-5 space-y-3">
              <div className="text-sm font-bold">لون ورق المصحف</div>
              <div className="grid grid-cols-4 gap-1.5 sm:gap-2.5">
                {PAPER_MODES.map((mode) => {
                  const t = QURAN_PAPER_THEMES[mode];
                  const active = quranPaperMode === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setQuranPaperMode(mode)}
                      className={`flex flex-col items-center gap-1.5 sm:gap-2 px-1 py-2.5 sm:p-2.5 rounded-xl border transition-all cursor-pointer ${
                        active
                          ? 'border-[var(--primary)] ring-1 ring-[var(--primary)]'
                          : 'border-[var(--line)] hover:bg-[var(--surface-muted)]'
                      }`}
                    >
                      <span
                        className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border flex items-center justify-center shrink-0"
                        style={{ backgroundColor: t.bg, borderColor: t.border }}
                      >
                        {active && (
                          <Check className={`w-4 h-4 ${t.isDark ? 'text-white' : 'text-[#0B4F43]'}`} />
                        )}
                      </span>
                      <span className="text-[11px] sm:text-xs font-medium text-center leading-tight">
                        {t.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-4 sm:p-5 space-y-3">
              <div className="flex items-center gap-2">
                <Palette className="w-4 h-4 text-[var(--brass)] shrink-0" />
                <div className="text-sm font-bold">نوع المصحف الافتراضي</div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTajweedEnabled(false)}
                  className={`h-11 rounded-xl border text-xs sm:text-sm font-medium cursor-pointer ${
                    !tajweedEnabled
                      ? 'border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)] font-bold'
                      : 'border-[var(--line)] text-[var(--ink-muted)]'
                  }`}
                >
                  المصحف العادي (افتراضي)
                </button>
                <button
                  type="button"
                  onClick={() => setTajweedEnabled(true)}
                  className={`h-11 rounded-xl border text-xs sm:text-sm font-medium cursor-pointer ${
                    tajweedEnabled
                      ? 'border-[#0E723B] bg-[#0E723B]/12 text-[#0E723B] dark:border-[#4ADE80]/60 dark:text-[#7CEAA4] font-bold'
                      : 'border-[var(--line)] text-[var(--ink-muted)]'
                  }`}
                >
                  مصحف التجويد الملوّن
                </button>
              </div>
            </div>

            <div className="p-4 sm:p-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <Sun className="w-4 h-4 text-[var(--primary)] shrink-0" />
                <div>
                  <div className="text-sm font-bold">إبقاء الشاشة مضاءة أثناء القراءة</div>
                  <div className="text-xs text-[var(--ink-muted)] mt-0.5">
                    يمنع إطفاء الشاشة تلقائياً عند فتح المصحف
                  </div>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={keepScreenAwake}
                aria-label="إبقاء الشاشة مضاءة أثناء القراءة"
                onClick={() => setKeepScreenAwake(!keepScreenAwake)}
                className={`relative w-12 h-7 rounded-full transition-colors shrink-0 cursor-pointer ${
                  keepScreenAwake ? 'bg-[var(--primary)]' : 'bg-[var(--line)]'
                }`}
              >
                <span
                  className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow transition-all ${
                    keepScreenAwake ? 'left-1' : 'right-1'
                  }`}
                />
              </button>
            </div>

            <div className="p-4 sm:p-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <Volume2 className="w-4 h-4 text-[var(--primary)] shrink-0" />
                <div>
                  <div className="text-sm font-bold">المتابعة التلقائية مع التلاوة</div>
                  <div className="text-xs text-[var(--ink-muted)] mt-0.5">
                    الانتقال للآية التالية بعد ٣ ثوانٍ وتقليب الصفحة تلقائياً (باستثناء وضع الحفظ)
                  </div>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={autoFollowAudio}
                aria-label="المتابعة التلقائية مع التلاوة"
                onClick={() => setAutoFollowAudio(!autoFollowAudio)}
                className={`relative w-12 h-7 rounded-full transition-colors shrink-0 cursor-pointer ${
                  autoFollowAudio ? 'bg-[var(--primary)]' : 'bg-[var(--line)]'
                }`}
              >
                <span
                  className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow transition-all ${
                    autoFollowAudio ? 'left-1' : 'right-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </section>

        {/* Daily Wird Plan */}
        <section className="space-y-2.5">
          <h2 className="text-xs font-bold text-[var(--primary)] pr-1">الورد اليومي والختمة</h2>
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] divide-y divide-[var(--line)]">
            <div className="p-4 sm:p-5 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-sm font-bold">
                    {toArabicDigits(
                      formatWirdPlanSummary(wirdConfig.mode, wirdConfig.value, wirdConfig.dailyGoalPages)
                    )}
                  </div>
                  <div className="text-xs text-[var(--ink-muted)] mt-1 tabular-nums">
                    ورد اليوم: ص {toArabicDigits(wirdRange.startPage)} - {toArabicDigits(wirdRange.endPage)} · ختمة كل{' '}
                    {toArabicDigits(
                      Math.ceil(
                        Math.max(1, wirdConfig.endPage - wirdConfig.startPage + 1) /
                          Math.max(1, wirdConfig.dailyGoalPages)
                      )
                    )}{' '}
                    يوم
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowWirdPlan(true)}
                  className="h-9 px-3.5 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] text-xs font-bold inline-flex items-center gap-1.5 hover:opacity-90 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>تخصيص الخطة</span>
                </button>
              </div>
              <div className="space-y-1.5">
                <input
                  type="range"
                  min={1}
                  max={120}
                  value={Math.max(1, Math.min(120, wirdDailyGoal))}
                  aria-label="هدف صفحات الورد اليومي"
                  onChange={(e) => setWirdDailyGoal(Number(e.target.value))}
                  className="w-full accent-[var(--primary)] cursor-pointer"
                />
                <div className="flex items-center justify-between text-[11px] text-[var(--ink-muted)] tabular-nums">
                  <span>{toArabicDigits(1)} صفحة</span>
                  <span>{toArabicDigits(60)} صفحة</span>
                  <span>{toArabicDigits(120)} صفحة</span>
                </div>
              </div>
            </div>

            <div className="p-4 sm:p-5 flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-bold">التسجيل التلقائي في الورد</div>
                <div className="text-xs text-[var(--ink-muted)] mt-0.5">
                  يُسجّل الصفحة التي عليها الدور فقط بعد ٤٠ ثانية من القراءة
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={wirdConfig.autoTrack}
                aria-label="التسجيل التلقائي في الورد"
                onClick={() => {
                  wirdService.saveConfig({ autoTrack: !wirdConfig.autoTrack });
                  showToast(
                    !wirdConfig.autoTrack
                      ? 'تم تفعيل التسجيل التلقائي للورد'
                      : 'تم إيقاف التسجيل التلقائي'
                  );
                }}
                className={`relative w-12 h-7 rounded-full transition-colors shrink-0 cursor-pointer ${
                  wirdConfig.autoTrack ? 'bg-[var(--primary)]' : 'bg-[var(--line)]'
                }`}
              >
                <span
                  className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow transition-all ${
                    wirdConfig.autoTrack ? 'left-1' : 'right-1'
                  }`}
                />
              </button>
            </div>

            <div className="px-4 sm:px-5 py-3 flex items-center justify-end">
              <button
                type="button"
                onClick={() => setShowResetWirdConfirm(true)}
                className="text-xs text-[var(--ink-muted)] hover:text-red-500 cursor-pointer"
              >
                تصفير عداد اليوم
              </button>
            </div>
          </div>
        </section>

        {/* Notifications */}
        <section className="space-y-2.5">
          <h2 className="text-xs font-bold text-[var(--primary)] pr-1">التنبيهات والإشعارات</h2>
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] overflow-hidden divide-y divide-[var(--line)]">
            <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className={notificationsEnabled ? 'text-[var(--primary)]' : 'text-[var(--ink-muted)]'}>
                  {notificationsEnabled ? <Bell className="w-5 h-5" /> : <BellOff className="w-5 h-5" />}
                </div>
                <div>
                  <div className="font-bold text-sm">تفعيل التنبيهات والأذان</div>
                  <div className="text-xs text-[var(--ink-muted)] mt-0.5">
                    إيقاف الإشعارات مؤقتاً مع الاحتفاظ بمواعيدك المحفوظة
                  </div>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={notificationsEnabled}
                aria-label="تفعيل التنبيهات والأذان"
                onClick={() => toggleNotifications(!notificationsEnabled)}
                className={`relative w-12 h-7 rounded-full transition-colors shrink-0 cursor-pointer ${
                  notificationsEnabled ? 'bg-[var(--primary)]' : 'bg-[var(--line)]'
                }`}
              >
                <span
                  className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow transition-all ${
                    notificationsEnabled ? 'left-1' : 'right-1'
                  }`}
                />
              </button>
            </div>

            {onNavigate && (
              <SettingsRow
                icon={<Clock className="w-4 h-4" />}
                title="إدارة المواقيت وصوت الأذان والتنبيهات"
                subtitle="اختيار المؤذن، طريقة الحساب، والتذكيرات المخصصة"
                onClick={() => onNavigate({ name: 'alerts' })}
              />
            )}

            {runningInAndroid && alarmHealth && (
              <SettingsRow
                icon={
                  <ShieldCheck
                    className={`w-4 h-4 ${
                      alarmHealth.allHealthy ? 'text-[var(--primary)]' : 'text-amber-600 dark:text-amber-400'
                    }`}
                  />
                }
                title="فحص أذونات الأذان والبطارية"
                subtitle={
                  alarmHealth.allHealthy
                    ? 'جميع الأذونات مفعّلة لضمان وصول الأذان في وقته'
                    : `يوجد ${toArabicDigits(alarmHealth.issueCount)} إعدادات يُنصح بتفعيلها لعمل الأذان في الخلفية`
                }
                onClick={() => {
                  setAlarmHealth(getAndroidAlarmHealth());
                  setShowAlarmHealth(true);
                }}
              />
            )}
          </div>
        </section>

        {/* Storage & Downloads */}
        {onNavigate && (
          <section className="space-y-2.5">
            <h2 className="text-xs font-bold text-[var(--primary)] pr-1">التخزين والتلاوات المحمّلة</h2>
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] overflow-hidden">
              <SettingsRow
                icon={<HardDrive className="w-4 h-4" />}
                title="إدارة التلاوات المحمّلة"
                subtitle={
                  storageSummary.totalSurahs > 0
                    ? `${toArabicDigits(storageSummary.totalSurahs)} سورة محفوظة بدون إنترنت${
                        storageSummary.estimatedUsageMb !== null
                          ? ` · المساحة المستخدمة ~${toArabicDigits(storageSummary.estimatedUsageMb.toFixed(1).replace('.', '٫'))} ميجابايت`
                          : ''
                      }`
                    : `لا توجد سور محمّلة حالياً${
                        storageSummary.estimatedUsageMb !== null
                          ? ` · بيانات التطبيق ~${toArabicDigits(storageSummary.estimatedUsageMb.toFixed(1).replace('.', '٫'))} ميجابايت`
                          : ''
                      }`
                }
                onClick={handleOpenDownloads}
              />
            </div>
          </section>
        )}

        {/* Local Backup & Restore */}
        <section className="space-y-2.5">
          <h2 className="text-xs font-bold text-[var(--primary)] pr-1">النسخ الاحتياطي والاستعادة</h2>
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-5 space-y-3.5">
            <div className="space-y-1">
              <div className="text-sm font-bold">بياناتك محفوظة محلياً على جهازك</div>
              <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                احفظ نسخة احتياطية من العلامات المرجعية، التظليلات والملاحظات، سجل الورد اليومي، الأحاديث المفضلة، الأذكار المخصصة، المسبحة، وتفضيلات القراءة بصيغة JSON لاستعادتها في أي وقت.
              </p>
            </div>
            <div className="grid grid-cols-4 gap-1.5 sm:gap-2 rounded-xl border border-[var(--line)] bg-[var(--canvas)] p-2.5 text-center">
              <div>
                <div className="font-bold text-sm tabular-nums text-[var(--primary)]">
                  {toArabicDigits(backupStats.bookmarksCount)}
                </div>
                <div className="text-[11px] text-[var(--ink-muted)]">علامات</div>
              </div>
              <div className="border-r border-[var(--line)]">
                <div className="font-bold text-sm tabular-nums text-[var(--primary)]">
                  {toArabicDigits(backupStats.notesCount)}
                </div>
                <div className="text-[11px] text-[var(--ink-muted)]">ملاحظات</div>
              </div>
              <div className="border-r border-[var(--line)]">
                <div className="font-bold text-sm tabular-nums text-[var(--primary)]">
                  {toArabicDigits(backupStats.historyDaysCount)}
                </div>
                <div className="text-[11px] text-[var(--ink-muted)]">أيام ورد</div>
              </div>
              <div className="border-r border-[var(--line)]">
                <div className="font-bold text-sm tabular-nums text-[var(--primary)]">
                  {toArabicDigits(backupStats.customAzkarCount)}
                </div>
                <div className="text-[11px] text-[var(--ink-muted)]">أذكار</div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleExportBackup}
                data-testid="backup-export-btn"
                className="h-10 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 hover:opacity-90 cursor-pointer"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>حفظ نسخة احتياطية</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                data-testid="backup-import-btn"
                className="h-10 rounded-xl border border-[var(--line)] bg-[var(--canvas)] text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[var(--surface-muted)] cursor-pointer"
              >
                <Upload className="w-4 h-4 shrink-0" />
                <span>استعادة نسخة</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleImportFileChange}
                className="hidden"
              />
            </div>
          </div>
        </section>

        {/* Support & Info */}
        <section className="space-y-2.5">
          <h2 className="text-xs font-bold text-[var(--primary)] pr-1">الدعم والمصادر</h2>
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] overflow-hidden divide-y divide-[var(--line)]">
            <PWAInstallButton variant="card" />
            <SettingsRow
              icon={<Library className="w-4 h-4" />}
              title="مصادر المحتوى المعتمدة"
              subtitle="القرآن، التفسير الميسر، الحديث، الأذكار، والصوتيات"
              onClick={() => setShowSources(true)}
            />
            <SettingsRow
              icon={<ShieldCheck className="w-4 h-4" />}
              title="سياسة الخصوصية والبيانات"
              subtitle="بياناتك محفوظة على جهازك دون إعلانات أو تتبّع"
              onClick={() => setShowPrivacy(true)}
            />
            <SettingsRow
              icon={<Share2 className="w-4 h-4" />}
              title="مشاركة التطبيق"
              subtitle="شارك الأجر مع من تحب"
              onClick={handleShare}
            />
            <SettingsRow
              icon={<Mail className="w-4 h-4" />}
              title="تواصل معنا"
              subtitle="للاقتراحات والملاحظات"
              onClick={() => setShowContact(true)}
            />
            <SettingsRow
              icon={<Compass className="w-4 h-4" />}
              title="إعادة الجولة التعريفية"
              subtitle="عرض مزايا التطبيق وإعادة ضبط الموقع"
              onClick={() => window.dispatchEvent(new CustomEvent('awrad:start-onboarding'))}
            />
            <SettingsRow
              icon={<Info className="w-4 h-4" />}
              title="عن تطبيق أوراد"
              subtitle={`الإصدار ${appVersion} · خالٍ من الإعلانات`}
              onClick={() => setShowAbout(true)}
            />
          </div>
        </section>
      </main>

      {/* About Dialog */}
      <Modal open={showAbout} onClose={() => setShowAbout(false)} maxWidthClass="max-w-sm">
        <div className="p-6 text-center space-y-4">
          <div className="space-y-1">
            <h3 className="font-amiri font-bold text-4xl text-[var(--primary)]">أوراد</h3>
            <div className="text-xs font-medium text-[var(--ink-muted)] tabular-nums" dir="ltr">
              v{appVersion}
            </div>
          </div>
          <p className="text-sm text-[var(--ink-muted)] leading-7">
            رفيقك اليومي للقرآن الكريم، التفسير الميسر، الحديث الشريف، الأذكار، ومواقيت الصلاة.
            مصمم بهدوء ودون إعلانات.
          </p>
          <button
            type="button"
            onClick={() => setShowAbout(false)}
            className="w-full h-10 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] font-bold text-sm cursor-pointer"
          >
            إغلاق
          </button>
        </div>
      </Modal>

      {/* Privacy Policy Dialog */}
      <Modal open={showPrivacy} onClose={() => setShowPrivacy(false)} maxWidthClass="max-w-md">
        <div className="p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[var(--primary)]" />
            <h3 className="font-bold text-lg">سياسة الخصوصية والبيانات</h3>
          </div>
          <div className="space-y-3 text-sm text-[var(--ink-muted)] leading-relaxed">
            <p>
              يُخزّن تطبيق أوراد جميع بياناتك (العلامات المرجعية، الملاحظات، سجل الورد، الأذكار
              المخصصة، وتفضيلات القراءة) محلياً على جهازك فقط، ولا يرسلها إلى أي خادم خارجي.
            </p>
            <p>
              لا يحتوي التطبيق على أي إعلانات أو أدوات تتبّع أو تحليلات للمستخدمين.
            </p>
            <p>
              يُستخدم إذن الموقع الجغرافي فقط عند طلبك لحساب مواقيت الصلاة واتجاه القبلة محلياً،
              كما يُستخدم الإنترنت فقط عند الاستماع للتلاوات أو تحميلها أو البحث في الحديث.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowPrivacy(false)}
            className="w-full h-10 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] font-bold text-sm cursor-pointer"
          >
            فهمت
          </button>
        </div>
      </Modal>

      {/* Content Sources Dialog */}
      <Modal open={showSources} onClose={() => setShowSources(false)} maxWidthClass="max-w-md">
        <div className="p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <Library className="w-5 h-5 text-[var(--primary)]" />
            <h3 className="font-bold text-lg">مصادر المحتوى المعتمدة</h3>
          </div>
          <div className="space-y-4 text-sm">
            <SourceRow
              icon={<BookOpen className="w-4 h-4" />}
              title="القرآن الكريم"
              subtitle="نص المصحف العثماني برواية حفص عن عاصم عبر مشروع Tanzil.net (رخصة CC BY 3.0)."
            />
            <SourceRow
              icon={<BookOpen className="w-4 h-4" />}
              title="التفسير الميسر"
              subtitle="إصدار مجمع الملك فهد لطباعة المصحف الشريف."
            />
            <SourceRow
              icon={<HandHeart className="w-4 h-4" />}
              title="الأذكار"
              subtitle="حصن المسلم للشيخ سعيد بن علي بن وهف القحطاني."
            />
            <SourceRow
              icon={<Quote className="w-4 h-4" />}
              title="الحديث الشريف"
              subtitle="أرشيف AhmedBaset/hadith-json وموسوعة Sunnah.com (الكتب المحلية)، وموسوعة الأحاديث النبوية HadeethEnc.com (البحث ودرجات الصحة والشروح)."
            />
            <SourceRow
              icon={<Info className="w-4 h-4" />}
              title="المصحف والتجويد والصوتيات والمواقيت"
              subtitle="المصحف العادي QCF V2 ومصحف التجويد QCF V4 مدمجان محلياً (مجمع الملك فهد / مؤسسة القرآن) · تلاوات mp3quran.net و everyayah.com · توقيت الآيات من Quran.com v4 API · حساب المواقيت عبر batoulapps/adhan."
            />
          </div>
          <button
            type="button"
            onClick={() => setShowSources(false)}
            className="w-full h-10 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] font-bold text-sm cursor-pointer"
          >
            إغلاق
          </button>
        </div>
      </Modal>

      {/* Contact Dialog */}
      <Modal open={showContact} onClose={() => setShowContact(false)} maxWidthClass="max-w-md">
        <div className="p-6 space-y-4">
          <h3 className="font-bold text-lg">تواصل معنا</h3>
          <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--canvas)]">
            <span className="text-xs font-medium text-[var(--ink-muted)] truncate" dir="ltr">
              {CONTACT_EMAIL}
            </span>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="h-7 px-2.5 rounded-lg text-xs font-bold text-[var(--primary)] hover:bg-[var(--primary-soft)] inline-flex items-center gap-1 cursor-pointer shrink-0"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>نسخ</span>
            </button>
          </div>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={4}
            placeholder="اكتب اقتراحك أو ملاحظتك هنا..."
            className="w-full p-3.5 rounded-xl border border-[var(--line)] bg-[var(--canvas)] text-sm focus:outline-none focus:border-[var(--primary)] resize-none"
          />
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowContact(false)}
              className="h-9 px-4 rounded-lg text-sm text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="button"
              onClick={handleSendContact}
              disabled={!message.trim()}
              className="h-9 px-5 rounded-lg bg-[var(--primary)] text-white dark:text-[#0B1210] text-sm font-bold disabled:opacity-40 cursor-pointer"
            >
              إرسال
            </button>
          </div>
        </div>
      </Modal>

      {/* Reset Today's Wird Confirmation */}
      <Modal
        open={showResetWirdConfirm}
        onClose={() => setShowResetWirdConfirm(false)}
        maxWidthClass="max-w-sm"
      >
        <div className="p-6 space-y-4">
          <h3 className="font-bold text-lg">تصفير عداد اليوم؟</h3>
          <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
            سيتم مسح عدد الصفحات المسجلة لليوم فقط دون التأثير على سجل الأيام السابقة أو إعدادات الورد.
          </p>
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                wirdService.resetTodayWird();
                setShowResetWirdConfirm(false);
                showToast('تم تصفير عداد صفحات اليوم');
              }}
              className="flex-1 h-10 rounded-xl bg-red-600 text-white text-sm font-bold cursor-pointer hover:bg-red-700"
            >
              تصفير العداد
            </button>
            <button
              type="button"
              onClick={() => setShowResetWirdConfirm(false)}
              className="h-10 px-4 rounded-xl border border-[var(--line)] text-sm font-medium text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer"
            >
              إلغاء
            </button>
          </div>
        </div>
      </Modal>

      <AndroidAlarmHealthModal
        open={showAlarmHealth}
        onClose={() => setShowAlarmHealth(false)}
        health={alarmHealth}
        onRefresh={() => setAlarmHealth(getAndroidAlarmHealth())}
        onToast={showToast}
      />
      <WirdPlanModal
        open={showWirdPlan}
        onClose={() => setShowWirdPlan(false)}
        onStartReading={(page) =>
          onNavigate?.({ name: 'quran-read', initialPage: page, isWirdMode: true })
        }
      />

      {/* Restore Confirmation Dialog */}
      <Modal
        open={Boolean(pendingRestore)}
        onClose={() => setPendingRestore(null)}
        maxWidthClass="max-w-sm"
      >
        {pendingRestore && (
          <div className="p-6 space-y-4">
            <div className="space-y-1">
              <h3 className="font-bold text-lg">تأكيد استعادة النسخة</h3>
              <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                سيتم استبدال بيانات القراءة الحالية بالمحتويات التالية:
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 rounded-xl border border-[var(--line)] bg-[var(--canvas)] p-3 text-xs">
              <div className="flex items-center justify-between px-1">
                <span className="text-[var(--ink-muted)]">العلامات</span>
                <span className="font-bold tabular-nums">{toArabicDigits(pendingRestore.stats.bookmarksCount)}</span>
              </div>
              <div className="flex items-center justify-between px-1">
                <span className="text-[var(--ink-muted)]">التظليلات</span>
                <span className="font-bold tabular-nums">{toArabicDigits(pendingRestore.stats.highlightsCount)}</span>
              </div>
              <div className="flex items-center justify-between px-1">
                <span className="text-[var(--ink-muted)]">الملاحظات</span>
                <span className="font-bold tabular-nums">{toArabicDigits(pendingRestore.stats.notesCount)}</span>
              </div>
              <div className="flex items-center justify-between px-1">
                <span className="text-[var(--ink-muted)]">أيام الورد</span>
                <span className="font-bold tabular-nums">{toArabicDigits(pendingRestore.stats.historyDaysCount)}</span>
              </div>
              {pendingRestore.stats.customAzkarCount > 0 && (
                <div className="col-span-2 flex items-center justify-between px-1 pt-1.5 border-t border-[var(--line)]">
                  <span className="text-[var(--ink-muted)]">مجموعات الأذكار المخصصة</span>
                  <span className="font-bold tabular-nums">{toArabicDigits(pendingRestore.stats.customAzkarCount)}</span>
                </div>
              )}
              {pendingRestore.stats.favoriteHadithsCount > 0 && (
                <div className="col-span-2 flex items-center justify-between px-1 pt-1.5 border-t border-[var(--line)]">
                  <span className="text-[var(--ink-muted)]">الأحاديث المفضلة</span>
                  <span className="font-bold tabular-nums">{toArabicDigits(pendingRestore.stats.favoriteHadithsCount)}</span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleConfirmRestore}
                className="flex-1 h-10 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] text-sm font-bold cursor-pointer hover:opacity-90"
              >
                تأكيد الاستعادة
              </button>
              <button
                type="button"
                onClick={() => setPendingRestore(null)}
                className="h-10 px-4 rounded-xl border border-[var(--line)] text-sm font-medium text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

const SettingsRow: React.FC<{
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  onClick: () => void;
}> = ({ icon, title, subtitle, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-right hover:bg-[var(--surface-muted)]/60 transition-colors cursor-pointer"
  >
    <div className="flex items-center gap-3.5 min-w-0">
      <div className="text-[var(--primary)] shrink-0">{icon}</div>
      <div className="min-w-0">
        <div className="font-medium text-sm">{title}</div>
        <div className="text-xs text-[var(--ink-muted)] leading-snug mt-0.5">{subtitle}</div>
      </div>
    </div>
    <ChevronLeft className="w-4 h-4 text-[var(--ink-muted)] shrink-0" />
  </button>
);

const SourceRow: React.FC<{
  icon: React.ReactNode;
  title: string;
  subtitle: string;
}> = ({ icon, title, subtitle }) => (
  <div className="flex items-start gap-3">
    <div className="text-[var(--primary)] mt-0.5 shrink-0">{icon}</div>
    <div>
      <div className="font-bold">{title}</div>
      <div className="text-xs text-[var(--ink-muted)] leading-6 mt-0.5">{subtitle}</div>
    </div>
  </div>
);
