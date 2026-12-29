import { AppRoute } from '../types/models';

export const ONBOARDING_STORAGE_KEY = 'awrad_onboarding_completed_v1';

export type OnboardingPhase = 'welcome' | 'tour';

export interface TourStep {
  id: string;
  /** CSS selector value matching `[data-tour="<anchor>"]` */
  anchor: string;
  /** Screen the user should be on while this step is highlighted */
  ensureRoute: AppRoute;
  /** Optional screen navigated to when the user taps the highlighted element or advances */
  navigateOnAction?: AppRoute;
  title: string;
  description: string;
  actionHint: string;
  /** Extra padding around the spotlight cutout in px */
  spotlightPadding?: number;
  /** Border radius of the spotlight cutout in px */
  spotlightRadius?: number;
}

export const TOUR_STEPS: TourStep[] = [
  {
    id: 'home-wird',
    anchor: 'home-wird',
    ensureRoute: { name: 'home' },
    title: 'وردك اليومي في مكان واحد',
    description:
      'من هنا تفتح مصحف المدينة مباشرة على صفحة وردك اليومي وتتابع تقدمك وسلسلة أيامك بكل سلاسة دون إنترنت.',
    actionHint: 'زر البدء السريع للقراءة',
    spotlightPadding: 6,
    spotlightRadius: 14,
  },
  {
    id: 'home-prayer',
    anchor: 'home-prayer',
    ensureRoute: { name: 'home' },
    title: 'الصلاة القادمة ومدينتك',
    description:
      'تعرض هذه البطاقة الوقت المتبقي للصلاة القادمة حسب مدينتك، وبضغطة واحدة تنتقل إلى جدول المواقيت الكامل والأذان.',
    actionHint: 'تفتح صفحة المواقيت والأذان',
    spotlightPadding: 6,
    spotlightRadius: 14,
  },
  {
    id: 'nav-quran',
    anchor: 'nav-quran',
    ensureRoute: { name: 'home' },
    navigateOnAction: { name: 'quran' },
    title: 'القرآن الكريم والتلاوة',
    description:
      'اضغط هنا لتصفح السور والأجزاء، والتبديل بين المصحف العادي ومصحف التجويد الملوّن، والاستماع للتلاوات مع التفسير والحفظ.',
    actionHint: 'اضغط على تبويب القرآن للانتقال',
    spotlightPadding: 4,
    spotlightRadius: 12,
  },
  {
    id: 'nav-azkar',
    anchor: 'nav-azkar',
    ensureRoute: { name: 'quran' },
    navigateOnAction: { name: 'azkar' },
    title: 'الأذكار اليومية والمسبحة',
    description:
      'اضغط هنا للوصول إلى أذكار الصباح والمساء والأدعية المأثورة بعدّاد ذكي، ومسبحة إلكترونية، ومشاركة البطاقات المصممة.',
    actionHint: 'اضغط على تبويب الأذكار للانتقال',
    spotlightPadding: 4,
    spotlightRadius: 12,
  },
  {
    id: 'nav-hadith',
    anchor: 'nav-hadith',
    ensureRoute: { name: 'azkar' },
    navigateOnAction: { name: 'hadith' },
    title: 'مكتبة الحديث النبوي',
    description:
      'اضغط هنا لتصفح كتب الحديث الموثقة والبحث فيها وحفظ المفضلة ومشاركة الأحاديث كبطاقات أنيقة أو نص.',
    actionHint: 'اضغط على تبويب الحديث للانتقال',
    spotlightPadding: 4,
    spotlightRadius: 12,
  },
  {
    id: 'nav-alerts',
    anchor: 'nav-alerts',
    ensureRoute: { name: 'hadith' },
    navigateOnAction: { name: 'alerts' },
    title: 'مواقيت الصلاة والأذان والقبلة',
    description:
      'اضغط هنا لضبط تنبيهات الأذان، والتذكير قبل الصلاة، واتجاه القبلة، وفحص أذونات الأندرويد لضمان عمل المنبه في وقته.',
    actionHint: 'اضغط على تبويب المواقيت للانتقال',
    spotlightPadding: 4,
    spotlightRadius: 12,
  },
  {
    id: 'nav-settings',
    anchor: 'nav-settings',
    ensureRoute: { name: 'home' },
    navigateOnAction: { name: 'settings' },
    title: 'الإعدادات والنسخ الاحتياطي',
    description:
      'من هنا تغيّر المظهر الليلي ولون ورق المصحف وتحتفظ بنسخة احتياطية من بياناتك، ويمكنك إعادة هذه الجولة التعريفية في أي وقت.',
    actionHint: 'اضغط لفتح الإعدادات أو إنهاء الجولة',
    spotlightPadding: 6,
    spotlightRadius: 20,
  },
];

export interface RectLike {
  top: number;
  left: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

export interface SpotlightPlacement {
  top: number;
  left: number;
  arrowPosition: 'top' | 'bottom';
}

export function shouldShowOnboarding(completedFlag: string | null | undefined): boolean {
  return completedFlag !== 'true';
}

export function computeSpotlightPlacement(
  targetRect: RectLike,
  viewportW: number,
  viewportH: number,
  tooltipW: number,
  tooltipH: number,
  margin = 16,
  gap = 14
): SpotlightPlacement {
  const safeW = Math.min(tooltipW, Math.max(240, viewportW - margin * 2));
  const targetCenterX = targetRect.left + targetRect.width / 2;
  const maxLeft = Math.max(margin, viewportW - safeW - margin);
  const left = Math.min(maxLeft, Math.max(margin, targetCenterX - safeW / 2));

  const spaceBelow = viewportH - targetRect.bottom - margin - gap;
  const spaceAbove = targetRect.top - margin - gap;

  const placeBelow = spaceBelow >= tooltipH || spaceBelow >= spaceAbove;
  if (placeBelow) {
    const rawTop = targetRect.bottom + gap;
    const maxTop = Math.max(margin, viewportH - tooltipH - margin);
    return {
      top: Math.min(maxTop, Math.max(margin, rawTop)),
      left,
      arrowPosition: 'top',
    };
  }

  const rawTop = targetRect.top - gap - tooltipH;
  return {
    top: Math.max(margin, rawTop),
    left,
    arrowPosition: 'bottom',
  };
}

export function clampCutoutRect(
  targetRect: RectLike,
  viewportW: number,
  viewportH: number,
  padding = 6
): { top: number; left: number; width: number; height: number } {
  const left = Math.max(4, targetRect.left - padding);
  const top = Math.max(4, targetRect.top - padding);
  const right = Math.min(viewportW - 4, targetRect.right + padding);
  const bottom = Math.min(viewportH - 4, targetRect.bottom + padding);
  return {
    top,
    left,
    width: Math.max(0, right - left),
    height: Math.max(0, bottom - top),
  };
}
