import React from 'react';
import {
  AlertTriangle,
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  Loader2,
  LocateFixed,
  MapPin,
  MapPinOff,
  Minus,
  Music,
  PlayCircle,
  Plus,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  StopCircle,
  Trash2,
  X,
} from 'lucide-react';
import { Modal } from '../Modal';
import { WorldCity } from '../../data/worldCities';
import { prayerService } from '../../services/prayerService';
import { AlertItem } from '../../types/models';
import { toArabicDigits } from '../../utils/arabic';
import { LocationFeedback } from '../../utils/locationError';
import {
  ALL_DAYS,
  CALCULATION_METHOD_OPTIONS,
  MADHAB_OPTIONS,
  PRAYER_KEYS,
  PRAYER_LABELS_AR,
  PRE_ADHAN_OFFSET_OPTIONS,
  WEEKDAY_OPTIONS,
  AsrMadhabId,
  PrayerCalculationMethodId,
  PrayerSettings,
  clampMinuteOffset,
  isSunriseKey,
} from '../../utils/prayerLogic';

export const ADHAN_SOUNDS = [
  { name: 'نصر الدين طوبار', subtitle: 'أذان الفجر • ٤:٤٨ د', id: 'adhan_1' },
  { name: 'مشاري بن راشد العفاسي', subtitle: 'أذان عام • ٤:١٧ د', id: 'adhan_2' },
  { name: 'محمد رفعت', subtitle: 'قيثارة السماء • ٤:٢٠ د', id: 'adhan_3' },
  { name: 'الأذان المكي', subtitle: 'الحرم المكي • ٤:٠٨ د', id: 'adhan_4' },
  { name: 'عبدالباسط عبدالصمد', subtitle: 'أذان القاهرة • ٣:٢١ د', id: 'adhan_5' },
] as const;

export const ALERT_CONTENTS = [
  'القرآن',
  'ورد القرآن',
  'أذكار الصباح',
  'أذكار المساء',
  'أذكار',
  'أحاديث',
  'عام',
] as const;

/* ---------------- 1. Settings Hub Modal ---------------- */
interface SettingsHubModalProps {
  open: boolean;
  onClose: () => void;
  cityLabel: string;
  methodSummary: string;
  hijriOffset: number;
  selectedSoundId: string;
  alarmHealthSubtitle?: string | null;
  onOpenLocation: () => void;
  onOpenCalc: () => void;
  onOpenHijri: () => void;
  onOpenSound: () => void;
  onOpenAlarmHealth?: () => void;
}

export const SettingsHubModal: React.FC<SettingsHubModalProps> = ({
  open,
  onClose,
  cityLabel,
  methodSummary,
  hijriOffset,
  selectedSoundId,
  alarmHealthSubtitle,
  onOpenLocation,
  onOpenCalc,
  onOpenHijri,
  onOpenSound,
  onOpenAlarmHealth,
}) => {
  const soundLabel = ADHAN_SOUNDS.find((s) => s.id === selectedSoundId)?.name ?? 'نصر الدين طوبار';
  const formatHijriOffsetLabel = (days: number): string => {
    if (days === 0) return 'تلقائي';
    const abs = Math.abs(days);
    const prefix = days > 0 ? 'تقديم' : 'تأخير';
    if (abs === 1) return `${prefix} يوم`;
    if (abs === 2) return `${prefix} يومين`;
    return `${prefix} ${toArabicDigits(abs)} أيام`;
  };
  const hijriLabel = formatHijriOffsetLabel(hijriOffset);

  const items = [
    {
      icon: <MapPin className="w-5 h-5" />,
      title: 'الموقع والمدينة',
      subtitle: cityLabel,
      onClick: onOpenLocation,
    },
    {
      icon: <SlidersHorizontal className="w-5 h-5" />,
      title: 'طريقة الحساب والمذهب',
      subtitle: methodSummary,
      onClick: onOpenCalc,
    },
    {
      icon: <CalendarDays className="w-5 h-5" />,
      title: 'تعديل التاريخ الهجري',
      subtitle: hijriLabel,
      onClick: onOpenHijri,
    },
    {
      icon: <Music className="w-5 h-5" />,
      title: 'صوت الأذان',
      subtitle: soundLabel,
      onClick: onOpenSound,
    },
    ...(onOpenAlarmHealth
      ? [
          {
            icon: <ShieldCheck className="w-5 h-5" />,
            title: 'صحة المنبهات والصلاحيات',
            subtitle: alarmHealthSubtitle ?? 'فحص الإشعارات والبطارية واختبار الأذان',
            onClick: onOpenAlarmHealth,
          },
        ]
      : []),
  ];

  return (
    <Modal open={open} onClose={onClose}>
      <div className="bg-[var(--surface)] text-[var(--ink)]">
        <div className="px-6 py-4 border-b border-[var(--line)] flex items-center justify-between">
          <h3 className="font-amiri font-bold text-2xl">إعدادات المواقيت</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="divide-y divide-[var(--line)]">
          {items.map((item) => (
            <button
              key={item.title}
              type="button"
              onClick={item.onClick}
              className="w-full px-6 py-4 flex items-center gap-3.5 text-right hover:bg-[var(--surface-muted)]/60 transition-colors cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center shrink-0">
                {item.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-bold text-sm text-[var(--ink)]">{item.title}</div>
                <div className="text-xs text-[var(--ink-muted)] truncate mt-0.5 tabular-nums">
                  {item.subtitle}
                </div>
              </div>
              <ChevronLeft className="w-4 h-4 text-[var(--ink-muted)] shrink-0" />
            </button>
          ))}
        </div>
      </div>
    </Modal>
  );
};

/* ---------------- 2. Location Sheet ---------------- */
interface LocationSheetProps {
  open: boolean;
  onClose: () => void;
  disableBackdropClose: boolean;
  onUseCurrentLocation: () => void;
  onOpenCitySearch: () => void;
  isDetecting?: boolean;
  feedback?: LocationFeedback | null;
  onFeedbackAction?: (feedback: LocationFeedback) => void;
}

export const LocationSheet: React.FC<LocationSheetProps> = ({
  open,
  onClose,
  disableBackdropClose,
  onUseCurrentLocation,
  onOpenCitySearch,
  isDetecting = false,
  feedback = null,
  onFeedbackAction,
}) => (
  <Modal
    open={open}
    onClose={onClose}
    alignBottom
    disableBackdropClose={disableBackdropClose || isDetecting}
  >
    <div className="bg-[var(--surface)] text-[var(--ink)] p-6 text-center">
      <div className="w-10 h-1 bg-[var(--line)] rounded-full mx-auto mb-6" />
      <div className="w-16 h-16 rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center mx-auto mb-4">
        <MapPin className="w-8 h-8" />
      </div>
      <h3 className="font-amiri font-bold text-2xl">تحديد الموقع</h3>
      <p className="text-sm text-[var(--ink-muted)] mt-1.5 mb-5">
        لحساب مواقيت الصلاة واتجاه القبلة بدقة حسب مدينتك
      </p>

      {feedback && (
        <div
          role="alert"
          className="mb-4 rounded-2xl border border-[var(--brass)]/35 bg-[var(--brass-soft)] p-3.5 text-right"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[var(--brass)] shrink-0" />
            <div className="text-sm font-bold text-[var(--ink)]">{feedback.title}</div>
          </div>
          <p className="text-xs text-[var(--ink-muted)] mt-1.5 leading-relaxed">
            {feedback.description}
          </p>
          {onFeedbackAction && (
            <button
              type="button"
              onClick={() => onFeedbackAction(feedback)}
              className="mt-3 h-9 px-4 rounded-lg bg-[var(--primary)] text-white dark:text-[#0B1210] text-xs font-bold hover:opacity-90 transition-opacity cursor-pointer"
            >
              {feedback.actionLabel}
            </button>
          )}
        </div>
      )}

      <div className="space-y-3">
        <button
          type="button"
          onClick={onUseCurrentLocation}
          disabled={isDetecting}
          className="w-full h-12 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] font-bold text-sm inline-flex items-center justify-center gap-2 hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-65 disabled:cursor-not-allowed"
        >
          {isDetecting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>جاري تحديد موقعك...</span>
            </>
          ) : (
            <>
              <LocateFixed className="w-5 h-5" />
              <span>استخدم موقعي الحالي</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onOpenCitySearch}
          disabled={isDetecting}
          className="w-full h-12 rounded-xl border border-[var(--line)] bg-[var(--canvas)] hover:bg-[var(--surface-muted)] text-[var(--ink)] font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <Search className="w-5 h-5 text-[var(--primary)]" />
          <span>بحث عن مدينة يدوياً</span>
        </button>
      </div>
    </div>
  </Modal>
);

/* ---------------- 3. City Search Sheet ---------------- */
interface CitySearchSheetProps {
  open: boolean;
  onClose: () => void;
  query: string;
  onQueryChange: (q: string) => void;
  cities: WorldCity[];
  currentCityLabel: string;
  onSelectCity: (city: WorldCity) => void;
}

export const CitySearchSheet: React.FC<CitySearchSheetProps> = ({
  open,
  onClose,
  query,
  onQueryChange,
  cities,
  currentCityLabel,
  onSelectCity,
}) => (
  <Modal open={open} onClose={onClose} alignBottom maxWidthClass="max-w-lg">
    <div className="bg-[var(--surface)] text-[var(--ink)] flex flex-col max-h-[82vh]">
      <div className="p-4 pb-3 border-b border-[var(--line)]">
        <div className="w-10 h-1 bg-[var(--line)] rounded-full mx-auto mb-3" />
        <div className="flex items-center justify-between mb-3">
          <div className="w-9" />
          <h3 className="font-amiri font-bold text-2xl">بحث عن مدينة</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-[var(--ink-muted)] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="اكتب اسم المدينة أو الدولة..."
            className="w-full h-11 bg-[var(--canvas)] border border-[var(--line)] rounded-xl pr-10 pl-9 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/35"
          />
          {query && (
            <button
              type="button"
              onClick={() => onQueryChange('')}
              aria-label="مسح البحث"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {cities.length === 0 ? (
          <div className="py-16 text-center text-[var(--ink-muted)]">
            <MapPinOff className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p className="text-sm font-bold text-[var(--ink)]">لم يتم العثور على نتائج</p>
            <p className="text-xs mt-1">جرّب كتابة اسم المدينة بالعربية أو الإنجليزية.</p>
          </div>
        ) : (
          <ul className="divide-y divide-[var(--line)]">
            {cities.map((c, idx) => {
              const display = `${c.city}، ${c.country}`;
              const isCurrent = display === currentCityLabel;
              return (
                <li key={`${c.isoCode}-${c.cityEn}-${idx}`}>
                  <button
                    type="button"
                    onClick={() => onSelectCity(c)}
                    className={`w-full flex items-center gap-3 py-3.5 px-5 text-right transition-colors cursor-pointer ${
                      isCurrent
                        ? 'bg-[var(--primary-soft)]'
                        : 'hover:bg-[var(--surface-muted)]/60'
                    }`}
                  >
                    <div className="w-9 h-9 rounded-xl bg-[var(--surface-muted)] text-[var(--primary)] flex items-center justify-center shrink-0">
                      <Building2 className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-sm text-[var(--ink)] truncate">{c.city}</div>
                      <div className="text-xs text-[var(--ink-muted)] truncate mt-0.5">
                        {c.country} · {c.cityEn}
                      </div>
                    </div>
                    {isCurrent ? (
                      <CheckCircle2 className="w-5 h-5 text-[var(--primary)] shrink-0" />
                    ) : (
                      <ChevronLeft className="w-4 h-4 text-[var(--ink-muted)] shrink-0" />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  </Modal>
);

/* ---------------- 4. Calculation Settings Modal ---------------- */
interface CalculationSettingsModalProps {
  open: boolean;
  onClose: () => void;
  draft: PrayerSettings;
  onChange: React.Dispatch<React.SetStateAction<PrayerSettings>>;
  onSave: () => void;
}

export const CalculationSettingsModal: React.FC<CalculationSettingsModalProps> = ({
  open,
  onClose,
  draft,
  onChange,
  onSave,
}) => (
  <Modal open={open} onClose={onClose} maxWidthClass="max-w-lg">
    <div className="bg-[var(--surface)] text-[var(--ink)] flex flex-col max-h-[85vh]">
      <div className="px-6 py-4 border-b border-[var(--line)] flex items-center justify-between shrink-0">
        <h3 className="font-amiri font-bold text-2xl">طريقة الحساب والمذهب</h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق"
          className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-6 space-y-5 overflow-y-auto flex-1">
        <div>
          <label
            htmlFor="prayer-method-select"
            className="block font-bold text-sm text-[var(--ink)] mb-2"
          >
            طريقة حساب المواقيت
          </label>
          <div className="relative">
            <select
              id="prayer-method-select"
              value={draft.method}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  method: e.target.value as PrayerCalculationMethodId,
                }))
              }
              className="w-full h-11 appearance-none pr-3.5 pl-10 rounded-xl border border-[var(--line)] bg-[var(--canvas)] text-[var(--ink)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/35 cursor-pointer"
            >
              {CALCULATION_METHOD_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-[var(--ink-muted)] pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        <div>
          <label
            htmlFor="prayer-madhab-select"
            className="block font-bold text-sm text-[var(--ink)] mb-2"
          >
            المذهب الفقهي (وقت العصر)
          </label>
          <div className="relative">
            <select
              id="prayer-madhab-select"
              value={draft.madhab}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  madhab: e.target.value as AsrMadhabId,
                }))
              }
              className="w-full h-11 appearance-none pr-3.5 pl-10 rounded-xl border border-[var(--line)] bg-[var(--canvas)] text-[var(--ink)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/35 cursor-pointer"
            >
              {MADHAB_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-[var(--ink-muted)] pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        <div>
          <div className="font-bold text-sm text-[var(--ink)] mb-2.5">
            تعديل الدقائق لكل صلاة (اختياري)
          </div>
          <div className="rounded-xl border border-[var(--line)] divide-y divide-[var(--line)] overflow-hidden">
            {PRAYER_KEYS.map((key) => {
              const val = draft.offsets[key] ?? 0;
              return (
                <div
                  key={key}
                  className="px-3.5 py-2.5 flex items-center justify-between bg-[var(--canvas)]"
                >
                  <span className="font-medium text-sm text-[var(--ink)]">
                    {PRAYER_LABELS_AR[key]}
                  </span>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      aria-label={`إنقاص دقيقة من ${PRAYER_LABELS_AR[key]}`}
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          offsets: {
                            ...prev.offsets,
                            [key]: clampMinuteOffset((prev.offsets[key] ?? 0) - 1),
                          },
                        }))
                      }
                      className="w-8 h-8 rounded-lg border border-[var(--line)] bg-[var(--surface)] hover:bg-[var(--surface-muted)] flex items-center justify-center text-[var(--ink)] cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="min-w-[52px] text-center font-bold text-sm tabular-nums text-[var(--ink)]">
                      <span dir="ltr">
                        {val > 0 ? `+${toArabicDigits(val)}` : toArabicDigits(val)}
                      </span>{' '}
                      د
                    </span>
                    <button
                      type="button"
                      aria-label={`زيادة دقيقة إلى ${PRAYER_LABELS_AR[key]}`}
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          offsets: {
                            ...prev.offsets,
                            [key]: clampMinuteOffset((prev.offsets[key] ?? 0) + 1),
                          },
                        }))
                      }
                      className="w-8 h-8 rounded-lg border border-[var(--line)] bg-[var(--surface)] hover:bg-[var(--surface-muted)] flex items-center justify-center text-[var(--ink)] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="px-6 py-4 border-t border-[var(--line)] flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onClose}
          className="flex-1 h-11 rounded-xl border border-[var(--line)] font-bold text-sm text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] transition-colors cursor-pointer"
        >
          إلغاء
        </button>
        <button
          type="button"
          onClick={onSave}
          className="flex-1 h-11 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] font-bold text-sm hover:opacity-90 transition-opacity cursor-pointer"
        >
          حفظ الإعدادات
        </button>
      </div>
    </div>
  </Modal>
);

/* ---------------- 5. Hijri Offset Modal ---------------- */
interface HijriAdjustmentModalProps {
  open: boolean;
  onClose: () => void;
  offset: number;
  onDelta: (delta: number) => void;
}

export const HijriAdjustmentModal: React.FC<HijriAdjustmentModalProps> = ({
  open,
  onClose,
  offset,
  onDelta,
}) => (
  <Modal open={open} onClose={onClose}>
    <div className="bg-[var(--surface)] text-[var(--ink)] p-6 text-center">
      <h3 className="font-amiri font-bold text-2xl">تعديل التاريخ الهجري</h3>
      <p className="text-sm text-[var(--ink-muted)] mt-1.5 mb-6 leading-relaxed">
        عدّل الأيام للمطابقة مع الرؤية الشرعية، وسينعكس ذلك في الرئيسية والمواقيت.
      </p>

      <div className="flex items-center justify-center gap-6 mb-6">
        <button
          type="button"
          onClick={() => onDelta(-1)}
          disabled={offset <= -3}
          aria-label="إنقاص يوم"
          className="w-11 h-11 rounded-xl border border-[var(--line)] bg-[var(--canvas)] hover:bg-[var(--surface-muted)] disabled:opacity-35 flex items-center justify-center text-[var(--primary)] cursor-pointer disabled:cursor-not-allowed transition-colors"
        >
          <Minus className="w-5 h-5" />
        </button>

        <span
          className="text-3xl font-bold tabular-nums min-w-[64px] text-[var(--ink)]"
          dir="ltr"
        >
          {offset > 0 ? `+${toArabicDigits(offset)}` : toArabicDigits(offset)}
        </span>

        <button
          type="button"
          onClick={() => onDelta(1)}
          disabled={offset >= 3}
          aria-label="زيادة يوم"
          className="w-11 h-11 rounded-xl border border-[var(--line)] bg-[var(--canvas)] hover:bg-[var(--surface-muted)] disabled:opacity-35 flex items-center justify-center text-[var(--primary)] cursor-pointer disabled:cursor-not-allowed transition-colors"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      <div className="rounded-xl bg-[var(--primary-soft)] border border-[var(--primary)]/15 px-4 py-3.5 mb-6">
        <div className="text-xs text-[var(--ink-muted)] mb-1">التاريخ الهجري المعدّل</div>
        <div className="font-amiri font-bold text-xl text-[var(--primary)]">
          {toArabicDigits(prayerService.getHijriDate(offset))}
        </div>
      </div>

      <button
        type="button"
        onClick={onClose}
        className="w-full h-11 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] font-bold text-sm hover:opacity-90 transition-opacity cursor-pointer"
      >
        تم
      </button>
    </div>
  </Modal>
);

/* ---------------- 6. Sound Selection Modal ---------------- */
interface SoundSelectionModalProps {
  open: boolean;
  onClose: () => void;
  selectedSound: string;
  playingSound: string | null;
  onSelectSound: (id: string) => void;
  onPreviewSound: (id: string) => void;
  onSave: () => void;
}

export const SoundSelectionModal: React.FC<SoundSelectionModalProps> = ({
  open,
  onClose,
  selectedSound,
  playingSound,
  onSelectSound,
  onPreviewSound,
  onSave,
}) => (
  <Modal open={open} onClose={onClose}>
    <div className="bg-[var(--surface)] text-[var(--ink)]">
      <div className="px-6 py-4 border-b border-[var(--line)] flex items-center justify-between">
        <h3 className="font-amiri font-bold text-2xl">صوت الأذان</h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق"
          className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-4 space-y-1.5">
        {ADHAN_SOUNDS.map((sound) => {
          const isSelected = selectedSound === sound.id;
          const isPlaying = playingSound === sound.id;
          return (
            <div
              key={sound.id}
              onClick={() => onSelectSound(sound.id)}
              className={`flex items-center gap-3 px-3.5 py-3 rounded-xl cursor-pointer transition-colors ${
                isSelected
                  ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                  : 'hover:bg-[var(--surface-muted)] text-[var(--ink)]'
              }`}
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onPreviewSound(sound.id);
                }}
                aria-label={isPlaying ? 'إيقاف المعاينة' : `معاينة ${sound.name}`}
                className="text-[var(--primary)] hover:opacity-80 transition-opacity cursor-pointer shrink-0"
              >
                {isPlaying ? (
                  <StopCircle className="w-7 h-7" />
                ) : (
                  <PlayCircle className="w-7 h-7" />
                )}
              </button>
              <div className="flex-1 min-w-0">
                <div className="font-bold text-sm truncate">{sound.name}</div>
                <div className="text-[11px] text-[var(--ink-muted)] mt-0.5 tabular-nums">
                  {sound.subtitle}
                </div>
              </div>
              {isSelected && <CheckCircle2 className="w-5 h-5 text-[var(--primary)] shrink-0" />}
            </div>
          );
        })}
      </div>

      <div className="px-6 py-4 border-t border-[var(--line)] flex items-center gap-3">
        <button
          type="button"
          onClick={onClose}
          className="flex-1 h-11 rounded-xl border border-[var(--line)] font-bold text-sm text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] transition-colors cursor-pointer"
        >
          إلغاء
        </button>
        <button
          type="button"
          onClick={onSave}
          className="flex-1 h-11 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] font-bold text-sm hover:opacity-90 transition-opacity cursor-pointer"
        >
          حفظ الصوت
        </button>
      </div>
    </div>
  </Modal>
);

/* ---------------- 7. Add / Edit Alert Modal ---------------- */
interface AlertEditorModalProps {
  open: boolean;
  onClose: () => void;
  editingAlert: AlertItem | null;
  isEditingPrayerAlert: boolean;
  isEditingWirdReminder: boolean;
  alertContentIdx: number;
  onContentIdxChange: (idx: number) => void;
  alertCustomTitle: string;
  onCustomTitleChange: (val: string) => void;
  alertSilent: boolean;
  onToggleSilent: () => void;
  alertTimeValue: string;
  onTimeValueChange: (val: string) => void;
  alertRepeat: boolean;
  onToggleRepeat: () => void;
  alertDays: number[];
  onToggleDay: (day: number) => void;
  onSelectAllDays: () => void;
  alertOffsetMinutes: number;
  onOffsetMinutesChange: (mins: number) => void;
  onSave: () => void;
}

export const AlertEditorModal: React.FC<AlertEditorModalProps> = ({
  open,
  onClose,
  editingAlert,
  isEditingPrayerAlert,
  isEditingWirdReminder,
  alertContentIdx,
  onContentIdxChange,
  alertCustomTitle,
  onCustomTitleChange,
  alertSilent,
  onToggleSilent,
  alertTimeValue,
  onTimeValueChange,
  alertRepeat,
  onToggleRepeat,
  alertDays,
  onToggleDay,
  onSelectAllDays,
  alertOffsetMinutes,
  onOffsetMinutesChange,
  onSave,
}) => (
  <Modal open={open} onClose={onClose} maxWidthClass="max-w-lg">
    <div className="bg-[var(--surface)] text-[var(--ink)] flex flex-col max-h-[86vh]">
      <div className="px-6 py-4 border-b border-[var(--line)] flex items-center justify-between shrink-0">
        <h3 className="font-amiri font-bold text-2xl">
          {editingAlert ? `تعديل ${editingAlert.title}` : 'إضافة تنبيه جديد'}
        </h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق"
          className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-6 space-y-5 overflow-y-auto flex-1">
        {isEditingPrayerAlert ? (
          <div>
            <p className="font-bold text-sm text-[var(--ink)] mb-2.5">
              وقت التنبيه بالنسبة إلى {editingAlert?.title}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {PRE_ADHAN_OFFSET_OPTIONS.map((mins) => {
                const active = alertOffsetMinutes === mins;
                const label =
                  mins === 0
                    ? isSunriseKey(editingAlert?.relativePrayer)
                      ? 'عند الشروق'
                      : 'مع الأذان'
                    : `قبل بـ ${toArabicDigits(mins)} د`;
                return (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => onOffsetMinutesChange(mins)}
                    className={`h-10 px-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--primary)] text-white dark:text-[#0B1210]'
                        : 'bg-[var(--canvas)] border border-[var(--line)] text-[var(--ink)] hover:bg-[var(--surface-muted)]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
            {alertOffsetMinutes > 0 && !isSunriseKey(editingAlert?.relativePrayer) && (
              <p className="text-xs text-[var(--ink-muted)] mt-2.5 leading-relaxed">
                يعمل التنبيه قبل الأذان كتذكير هادئ بدون فتح شاشة الأذان الكاملة.
              </p>
            )}
          </div>
        ) : (
          <>
            {!isEditingWirdReminder && (
              <>
                <div>
                  <label
                    htmlFor="alert-custom-title"
                    className="block font-bold text-sm text-[var(--ink)] mb-2"
                  >
                    عنوان مخصص <span className="text-xs font-normal text-[var(--ink-muted)]">(اختياري)</span>
                  </label>
                  <input
                    id="alert-custom-title"
                    type="text"
                    maxLength={60}
                    value={alertCustomTitle}
                    onChange={(e) => onCustomTitleChange(e.target.value)}
                    placeholder="مثل: صيام الإثنين، سورة الكهف، صلاة الضحى"
                    className="w-full h-11 px-3.5 rounded-xl bg-[var(--canvas)] border border-[var(--line)] text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/35"
                  />
                </div>

                <div>
                  <p className="font-bold text-sm text-[var(--ink)] mb-2.5">
                    اختر القسم الذي سيُفتح عند الضغط على التنبيه
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {ALERT_CONTENTS.map((label, idx) => {
                      const active = alertContentIdx === idx;
                      const isGeneral = label === 'عام';
                      return (
                        <button
                          key={label}
                          type="button"
                          onClick={() => onContentIdxChange(idx)}
                          className={`h-10 px-3 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                            isGeneral ? 'col-span-2 sm:col-span-3' : ''
                          } ${
                            active
                              ? 'bg-[var(--primary)] text-white dark:text-[#0B1210]'
                              : 'bg-[var(--canvas)] border border-[var(--line)] text-[var(--ink)] hover:bg-[var(--surface-muted)]'
                          }`}
                        >
                          {isGeneral ? 'عام (يفتح الرئيسية)' : label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            <div>
              <label
                htmlFor="alert-time-input"
                className="block font-bold text-sm text-[var(--ink)] mb-2"
              >
                وقت التنبيه
              </label>
              <input
                id="alert-time-input"
                type="time"
                value={alertTimeValue}
                onChange={(e) => onTimeValueChange(e.target.value)}
                dir="ltr"
                className="w-full py-3.5 px-4 rounded-xl bg-[var(--canvas)] border border-[var(--line)] text-center text-2xl font-bold text-[var(--ink)] tabular-nums focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/35"
              />
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between px-4 py-3.5 rounded-xl bg-[var(--canvas)] border border-[var(--line)]">
                <span className="font-bold text-sm text-[var(--ink)]">تكرار التنبيه</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={alertRepeat}
                  aria-label="تكرار التنبيه"
                  onClick={onToggleRepeat}
                  className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer ${
                    alertRepeat ? 'bg-[var(--primary)]' : 'bg-[var(--line)]'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 w-5 h-5 rounded-full bg-[var(--surface)] shadow-sm transition-all ${
                      alertRepeat ? 'left-0.5' : 'right-0.5'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between px-4 py-3.5 rounded-xl bg-[var(--canvas)] border border-[var(--line)]">
                <div>
                  <div className="font-bold text-sm text-[var(--ink)]">إشعار هادئ بدون صوت</div>
                  <div className="text-[11px] text-[var(--ink-muted)] mt-0.5">
                    يظهر التنبيه بصمت دون نغمة أو اهتزاز
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={alertSilent}
                  aria-label="إشعار هادئ بدون صوت"
                  onClick={onToggleSilent}
                  className={`relative w-11 h-6 rounded-full transition-colors shrink-0 cursor-pointer ${
                    alertSilent ? 'bg-[var(--primary)]' : 'bg-[var(--line)]'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 w-5 h-5 rounded-full bg-[var(--surface)] shadow-sm transition-all ${
                      alertSilent ? 'left-0.5' : 'right-0.5'
                    }`}
                  />
                </button>
              </div>
            </div>
          </>
        )}

        {(isEditingPrayerAlert || alertRepeat) && (
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span className="font-bold text-sm text-[var(--ink)]">أيام التكرار</span>
              {alertDays.length < ALL_DAYS.length && (
                <button
                  type="button"
                  onClick={onSelectAllDays}
                  className="text-xs font-bold text-[var(--primary)] hover:underline cursor-pointer"
                >
                  تحديد كل الأيام
                </button>
              )}
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {WEEKDAY_OPTIONS.map((w) => {
                const selected = alertDays.includes(w.day);
                return (
                  <button
                    key={w.day}
                    type="button"
                    onClick={() => onToggleDay(w.day)}
                    aria-label={w.label}
                    aria-pressed={selected}
                    className={`py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[var(--primary)] text-white dark:text-[#0B1210]'
                        : 'bg-[var(--canvas)] border border-[var(--line)] text-[var(--ink-muted)] hover:bg-[var(--surface-muted)]'
                    }`}
                  >
                    <span className="hidden sm:inline">{w.label}</span>
                    <span className="sm:hidden">{w.short}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="px-6 py-4 border-t border-[var(--line)] flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onClose}
          className="flex-1 h-11 rounded-xl border border-[var(--line)] font-bold text-sm text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] transition-colors cursor-pointer"
        >
          إلغاء
        </button>
        <button
          type="button"
          onClick={onSave}
          className="flex-1 h-11 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] font-bold text-sm hover:opacity-90 transition-opacity cursor-pointer"
        >
          حفظ التنبيه
        </button>
      </div>
    </div>
  </Modal>
);

/* ---------------- 8. Delete Confirmation Modal ---------------- */
interface DeleteAlertModalProps {
  alert: AlertItem | null;
  onCancel: () => void;
  onConfirm: () => void;
}

export const DeleteAlertModal: React.FC<DeleteAlertModalProps> = ({
  alert,
  onCancel,
  onConfirm,
}) => (
  <Modal open={alert !== null} onClose={onCancel} maxWidthClass="max-w-sm">
    <div
      role="alertdialog"
      aria-labelledby="delete-alert-title"
      aria-describedby="delete-alert-desc"
      className="bg-[var(--surface)] text-[var(--ink)] p-6 text-center"
    >
      <div className="w-12 h-12 rounded-2xl bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto mb-4">
        <AlertTriangle className="w-6 h-6" />
      </div>
      <h3 id="delete-alert-title" className="font-amiri font-bold text-2xl">
        حذف التنبيه
      </h3>
      <p
        id="delete-alert-desc"
        className="text-sm text-[var(--ink-muted)] mt-2 mb-6 leading-relaxed"
      >
        هل تريد بالتأكيد حذف تنبيه <strong className="text-[var(--ink)]">{alert?.title}</strong>؟
      </p>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 h-11 rounded-xl border border-[var(--line)] font-bold text-sm text-[var(--ink)] hover:bg-[var(--surface-muted)] transition-colors cursor-pointer"
        >
          إلغاء
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="flex-1 h-11 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
          <span>حذف</span>
        </button>
      </div>
    </div>
  </Modal>
);
