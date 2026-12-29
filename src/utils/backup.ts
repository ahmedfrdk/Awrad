export const BACKUP_FORMAT = 'awrad-backup-v1' as const;

/** Strict whitelist of user-data localStorage keys safe to export and restore. */
export const BACKUP_ALLOWED_KEYS = [
  'awrad_theme_mode',
  'notifications_enabled',
  'awrad_quran_bookmarks',
  'wird_highlights_v1',
  'awrad_wird_config_v2',
  'awrad_wird_page_v2',
  'awrad_wird_range_complete_v3',
  'awrad_wird_anchor_date_v2',
  'awrad_wird_anchor_page_v2',
  'awrad_wird_history_v2',
  'awrad_wird_completed_khatms_v2',
  'awrad_wird_daily_goal',
  'wird_last_page',
  'awrad_quran_paper_mode',
  'awrad_quran_font_id',
  'awrad_quran_font_size',
  'awrad_quran_tajweed_enabled',
  'awrad_quran_two_page_spread',
  'awrad_quran_keep_awake',
  'awrad_quran_auto_follow_audio',
  'awrad_audio_playback_rate',
  'last_reciter_id',
  'user_custom_azkar',
  'awrad_azkar_progress_v1',
  'awrad_tasbeeh_state_v1',
  'tasbeeh_vib',
  'awrad_azkar_font_size',
  'awrad_azkar_auto_scroll',
  'favorite_hadiths',
  'awrad_hadith_last_read_v1',
  'awrad_hadith_font_size',
  'awrad_hadith_show_isnad',
  'awrad_prayer_settings_v1',
  'awrad_hijri_offset',
  'awrad_prayer_location',
  'awrad_selected_adhan_sound',
  'awrad_selected_alarm_sound',
  'awrad_alerts',
] as const;

const ALLOWED_KEY_SET = new Set<string>(BACKUP_ALLOWED_KEYS);
const MAX_BACKUP_BYTES = 2 * 1024 * 1024; // 2 MB strict safety limit

export interface AwradBackupPayload {
  format: typeof BACKUP_FORMAT;
  exportedAt: string;
  data: Record<string, string>;
}

export interface BackupStats {
  bookmarksCount: number;
  notesCount: number;
  highlightsCount: number;
  historyDaysCount: number;
  wirdPage: number;
  completedKhatms: number;
  customAzkarCount: number;
  favoriteHadithsCount: number;
}

export type BackupParseResult =
  | { ok: true; payload: AwradBackupPayload; stats: BackupStats }
  | { ok: false; error: string };

export function computeBackupStats(data: Record<string, string>): BackupStats {
  const safeArrayLen = (raw: string | undefined): unknown[] => {
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const bookmarks = safeArrayLen(data.awrad_quran_bookmarks);
  const customAzkar = safeArrayLen(data.user_custom_azkar);
  const favoriteHadiths = safeArrayLen(data.favorite_hadiths);
  const annotations = safeArrayLen(data.wird_highlights_v1) as Array<{
    color?: number;
    note?: string;
  }>;

  let notesCount = 0;
  let highlightsCount = 0;
  for (const item of annotations) {
    if (item && typeof item === 'object') {
      if (typeof item.note === 'string' && item.note.trim().length > 0) notesCount += 1;
      if (typeof item.color === 'number' && item.color > 0) highlightsCount += 1;
    }
  }

  let historyDaysCount = 0;
  if (data.awrad_wird_history_v2) {
    try {
      const parsed = JSON.parse(data.awrad_wird_history_v2);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        historyDaysCount = Object.keys(parsed).length;
      }
    } catch {
      historyDaysCount = 0;
    }
  }

  const parsedPage = parseInt(data.awrad_wird_page_v2 || data.wird_last_page || '1', 10);
  const wirdPage = Number.isFinite(parsedPage) && parsedPage >= 1 && parsedPage <= 604 ? parsedPage : 1;
  const parsedKhatms = parseInt(data.awrad_wird_completed_khatms_v2 || '0', 10);
  const completedKhatms = Number.isFinite(parsedKhatms) && parsedKhatms >= 0 ? parsedKhatms : 0;

  return {
    bookmarksCount: bookmarks.length,
    notesCount,
    highlightsCount,
    historyDaysCount,
    wirdPage,
    completedKhatms,
    customAzkarCount: customAzkar.length,
    favoriteHadithsCount: favoriteHadiths.length,
  };
}

export function buildBackupPayload(
  source: Record<string, string | null>,
  exportedAt = new Date().toISOString()
): AwradBackupPayload {
  const data: Record<string, string> = {};
  for (const key of BACKUP_ALLOWED_KEYS) {
    const val = source[key];
    if (typeof val === 'string') {
      data[key] = val;
    }
  }
  return {
    format: BACKUP_FORMAT,
    exportedAt,
    data,
  };
}

export function parseAndValidateBackup(rawJson: string): BackupParseResult {
  if (typeof rawJson !== 'string' || rawJson.trim().length === 0) {
    return { ok: false, error: 'الملف فارغ أو غير صالح.' };
  }
  if (rawJson.length > MAX_BACKUP_BYTES) {
    return { ok: false, error: 'حجم الملف أكبر من المسموح به للنسخة الاحتياطية.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'تعذر قراءة الملف. تأكد أنه ملف نسخة احتياطية بصيغة JSON.' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'بنية ملف النسخة الاحتياطية غير صحيحة.' };
  }

  const obj = parsed as Record<string, unknown>;
  if (obj.format !== BACKUP_FORMAT) {
    return { ok: false, error: 'هذا الملف ليس نسخة احتياطية متوافقة من تطبيق أوراد.' };
  }

  if (!obj.data || typeof obj.data !== 'object' || Array.isArray(obj.data)) {
    return { ok: false, error: 'بيانات النسخة الاحتياطية مفقودة أو غير صالحة.' };
  }

  const cleanData: Record<string, string> = {};
  for (const [key, val] of Object.entries(obj.data as Record<string, unknown>)) {
    if (!ALLOWED_KEY_SET.has(key)) continue;
    if (typeof val !== 'string') continue;
    cleanData[key] = val;
  }

  if (Object.keys(cleanData).length === 0) {
    return { ok: false, error: 'لا توجد بيانات قابلة للاستعادة داخل هذا الملف.' };
  }

  const exportedAt =
    typeof obj.exportedAt === 'string' && obj.exportedAt.length <= 64
      ? obj.exportedAt
      : new Date().toISOString();

  return {
    ok: true,
    payload: {
      format: BACKUP_FORMAT,
      exportedAt,
      data: cleanData,
    },
    stats: computeBackupStats(cleanData),
  };
}
