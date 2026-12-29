import { AlertItem, SavedLocation } from '../types/models';
import {
  DEFAULT_PRAYER_SETTINGS,
  PrayerSettings,
  clampHijriOffset,
  sanitizePrayerSettings,
} from '../utils/prayerLogic';

const KEYS = {
  ALERTS: 'awrad_alerts',
  HIJRI_OFFSET: 'awrad_hijri_offset',
  PRAYER_SETTINGS: 'awrad_prayer_settings_v1',
  ADHAN_SOUND: 'awrad_selected_adhan_sound',
  ALARM_SOUND: 'awrad_selected_alarm_sound',
  NOTIFICATIONS_ENABLED: 'notifications_enabled',
  QURAN_FONT_SIZE: 'quran_font_size',
  QURAN_BG_INDEX: 'quran_bg_index',
  LAST_RECITER_ID: 'last_reciter_id',
  TASBEEH_COUNT: 'tasbeeh_count',
  TASBEEH_VIB: 'tasbeeh_vib',
  TASBEEH_STATE: 'awrad_tasbeeh_state_v1',
  AZKAR_PROGRESS: 'awrad_azkar_progress_v1',
  AZKAR_FONT_SIZE: 'awrad_azkar_font_size',
  AZKAR_AUTO_SCROLL: 'awrad_azkar_auto_scroll',
  LOCATION: 'awrad_prayer_location',
  WIRD_LAST_PAGE: 'wird_last_page',
  WIRD_HIGHLIGHTS: 'wird_highlights_v1',
  CUSTOM_AZKAR: 'user_custom_azkar',
  FAVORITE_HADITHS: 'favorite_hadiths',
  HADITH_LAST_READ: 'awrad_hadith_last_read_v1',
  HADITH_FONT_SIZE: 'awrad_hadith_font_size',
  HADITH_SHOW_ISNAD: 'awrad_hadith_show_isnad',
  AYAH_HINT_SHOWN: 'hint_ayah_long_press_shown',
  ONBOARDING_COMPLETED: 'awrad_onboarding_completed_v1',
} as const;

function emitWindowEvent(name: string): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(name));
  }
}

export const storageService = {
  keys: KEYS,

  loadAlerts(): AlertItem[] {
    try {
      const raw = localStorage.getItem(KEYS.ALERTS);
      if (!raw) return [];
      return JSON.parse(raw) as AlertItem[];
    } catch {
      return [];
    }
  },

  saveAlerts(alerts: AlertItem[]): void {
    localStorage.setItem(KEYS.ALERTS, JSON.stringify(alerts));
    emitWindowEvent('awrad:alerts-changed');
    emitWindowEvent('awrad:prayer-sync-needed');
  },

  getHijriOffset(): number {
    try {
      const val = localStorage.getItem(KEYS.HIJRI_OFFSET);
      return val ? clampHijriOffset(parseInt(val, 10) || 0) : 0;
    } catch {
      return 0;
    }
  },

  saveHijriOffset(offset: number): void {
    const safe = clampHijriOffset(offset);
    localStorage.setItem(KEYS.HIJRI_OFFSET, String(safe));
    emitWindowEvent('awrad:hijri-offset-changed');
    emitWindowEvent('awrad:prayer-sync-needed');
  },

  getPrayerSettings(): PrayerSettings {
    try {
      const raw = localStorage.getItem(KEYS.PRAYER_SETTINGS);
      if (!raw) return { ...DEFAULT_PRAYER_SETTINGS, offsets: { ...DEFAULT_PRAYER_SETTINGS.offsets } };
      return sanitizePrayerSettings(JSON.parse(raw) as Partial<PrayerSettings>);
    } catch {
      return { ...DEFAULT_PRAYER_SETTINGS, offsets: { ...DEFAULT_PRAYER_SETTINGS.offsets } };
    }
  },

  savePrayerSettings(settings: PrayerSettings): PrayerSettings {
    const safe = sanitizePrayerSettings(settings);
    localStorage.setItem(KEYS.PRAYER_SETTINGS, JSON.stringify(safe));
    emitWindowEvent('awrad:prayer-settings-changed');
    emitWindowEvent('awrad:prayer-sync-needed');
    return safe;
  },

  getSelectedAdhanSound(): string {
    return localStorage.getItem(KEYS.ADHAN_SOUND) || 'adhan_1';
  },

  saveSelectedAdhanSound(sound: string): void {
    localStorage.setItem(KEYS.ADHAN_SOUND, sound);
    emitWindowEvent('awrad:prayer-sync-needed');
  },

  getSelectedAlarmSound(): string {
    return localStorage.getItem(KEYS.ALARM_SOUND) || 'adhan_1';
  },

  saveSelectedAlarmSound(sound: string): void {
    localStorage.setItem(KEYS.ALARM_SOUND, sound);
  },

  getLocation(): SavedLocation | null {
    try {
      const raw = localStorage.getItem(KEYS.LOCATION);
      if (!raw) return null;
      return JSON.parse(raw) as SavedLocation;
    } catch {
      return null;
    }
  },

  saveLocation(location: SavedLocation): void {
    localStorage.setItem(KEYS.LOCATION, JSON.stringify(location));
    emitWindowEvent('awrad:prayer-settings-changed');
    emitWindowEvent('awrad:prayer-sync-needed');
  },

  getLastReciterId(): string | null {
    return localStorage.getItem(KEYS.LAST_RECITER_ID);
  },

  saveLastReciterId(id: string): void {
    localStorage.setItem(KEYS.LAST_RECITER_ID, id);
  },

  getTasbeehCount(): number {
    return parseInt(localStorage.getItem(KEYS.TASBEEH_COUNT) || '0', 10) || 0;
  },

  saveTasbeehCount(count: number): void {
    localStorage.setItem(KEYS.TASBEEH_COUNT, String(count));
  },

  getTasbeehVib(): boolean {
    const raw = localStorage.getItem(KEYS.TASBEEH_VIB);
    return raw === null ? true : raw === 'true';
  },

  saveTasbeehVib(enabled: boolean): void {
    localStorage.setItem(KEYS.TASBEEH_VIB, String(enabled));
  },

  isOnboardingCompleted(): boolean {
    try {
      return localStorage.getItem(KEYS.ONBOARDING_COMPLETED) === 'true';
    } catch {
      return false;
    }
  },

  setOnboardingCompleted(completed: boolean): void {
    try {
      localStorage.setItem(KEYS.ONBOARDING_COMPLETED, completed ? 'true' : 'false');
    } catch {
      // ignore storage quota errors
    }
  },
};

// Lightweight IndexedDB helper for caching large data (Hadith books, Quran pages/audio)
const DB_NAME = 'awrad_offline_db';
const DB_VERSION = 1;

export const STORES = {
  HADITH_BOOKS: 'hadith_books',
  AUDIO_BLOBS: 'audio_blobs',
  QURAN_CACHE: 'quran_cache',
} as const;

let dbPromise: Promise<IDBDatabase> | null = null;

export function openAwradDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORES.HADITH_BOOKS)) {
        db.createObjectStore(STORES.HADITH_BOOKS);
      }
      if (!db.objectStoreNames.contains(STORES.AUDIO_BLOBS)) {
        db.createObjectStore(STORES.AUDIO_BLOBS);
      }
      if (!db.objectStoreNames.contains(STORES.QURAN_CACHE)) {
        db.createObjectStore(STORES.QURAN_CACHE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return dbPromise;
}

export async function idbGet<T>(storeName: string, key: string): Promise<T | undefined> {
  const db = await openAwradDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.get(key);
    req.onsuccess = () => resolve(req.result as T | undefined);
    req.onerror = () => reject(req.error);
  });
}

export async function idbSet<T>(storeName: string, key: string, value: T): Promise<void> {
  const db = await openAwradDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const req = store.put(value, key);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

export async function idbDelete(storeName: string, key: string): Promise<void> {
  const db = await openAwradDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const req = store.delete(key);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

export async function idbGetAllKeys(storeName: string): Promise<string[]> {
  const db = await openAwradDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.getAllKeys();
    req.onsuccess = () => resolve((req.result as string[]).map(String));
    req.onerror = () => reject(req.error);
  });
}
