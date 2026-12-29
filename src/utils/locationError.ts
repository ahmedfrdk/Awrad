import { AndroidLocationStatus, NativeLocationErrorCode } from '../services/nativeBridge';

export type LocationFeedbackAction =
  | 'open_gps_settings'
  | 'open_app_settings'
  | 'retry'
  | 'manual_search';

export interface LocationFeedback {
  code: NativeLocationErrorCode;
  title: string;
  description: string;
  action: LocationFeedbackAction;
  actionLabel: string;
}

export function buildLocationErrorFeedback(
  code: NativeLocationErrorCode,
  options: { isAndroid: boolean }
): LocationFeedback {
  switch (code) {
    case 'GPS_DISABLED':
      return {
        code,
        title: 'خدمة الموقع (GPS) مغلقة',
        description: 'يرجى تشغيل الموقع من إعدادات الهاتف ليتم ضبط مواقيت الصلاة بدقة حسب مدينتك.',
        action: options.isAndroid ? 'open_gps_settings' : 'retry',
        actionLabel: options.isAndroid ? 'تشغيل الموقع' : 'إعادة المحاولة',
      };
    case 'PERMISSION_DENIED_PERMANENT':
      return {
        code,
        title: 'إذن الموقع محظور',
        description:
          'تم رفض إذن الموقع سابقاً. يمكنك تفعيله من إعدادات التطبيق أو البحث عن مدينتك يدوياً.',
        action: options.isAndroid ? 'open_app_settings' : 'manual_search',
        actionLabel: options.isAndroid ? 'فتح إعدادات التطبيق' : 'البحث يدوياً',
      };
    case 'PERMISSION_DENIED':
      return {
        code,
        title: 'تم رفض إذن تحديد الموقع',
        description: options.isAndroid
          ? 'اسمح للتطبيق بالوصول إلى الموقع لحساب المواقيت تلقائياً، أو اختر مدينتك يدوياً.'
          : 'يمكنك السماح بإذن الموقع من شريط المتصفح وإعادة المحاولة، أو اختيار مدينتك يدوياً.',
        action: options.isAndroid ? 'open_app_settings' : 'manual_search',
        actionLabel: options.isAndroid ? 'فتح إعدادات التطبيق' : 'البحث يدوياً',
      };
    case 'TIMEOUT':
      return {
        code,
        title: 'انتهت مهلة تحديد الموقع',
        description:
          'استغرق الحصول على الإشارة وقتاً أطول من المعتاد. تأكد من قوة إشارة GPS أو ابحث عن مدينتك يدوياً.',
        action: 'retry',
        actionLabel: 'إعادة المحاولة',
      };
    case 'UNSUPPORTED':
      return {
        code,
        title: 'تحديد الموقع غير مدعوم',
        description: 'هذا المتصفح لا يدعم تحديد الموقع الجغرافي. يرجى اختيار مدينتك يدوياً.',
        action: 'manual_search',
        actionLabel: 'البحث عن مدينة',
      };
    case 'UNAVAILABLE':
    default:
      return {
        code: 'UNAVAILABLE',
        title: 'تعذر تحديد موقعك حالياً',
        description:
          'تحقق من تشغيل خدمة الموقع والاتصال بالشبكة، أو اختر مدينتك مباشرة من البحث اليدوي.',
        action: options.isAndroid ? 'open_gps_settings' : 'retry',
        actionLabel: options.isAndroid ? 'إعدادات الموقع' : 'إعادة المحاولة',
      };
  }
}

export function buildStatusWarningFeedback(
  status: AndroidLocationStatus | null
): LocationFeedback | null {
  if (!status || !status.isAndroid) return null;
  if (status.permissionGranted && !status.gpsEnabled) {
    return buildLocationErrorFeedback('GPS_DISABLED', { isAndroid: true });
  }
  return null;
}

export function mapBrowserGeolocationError(errCode: number): NativeLocationErrorCode {
  // Standard GeolocationPositionError codes: 1=PERMISSION_DENIED, 2=POSITION_UNAVAILABLE, 3=TIMEOUT
  if (errCode === 1) return 'PERMISSION_DENIED';
  if (errCode === 3) return 'TIMEOUT';
  return 'UNAVAILABLE';
}
