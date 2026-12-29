import { AzkarCategory, AzkarItem } from '../types/models';
import {
  AzkarProgressMap,
  StoredAzkarProgress,
  getTodayDateKey,
  resolveCountsForToday,
} from '../utils/azkarUtils';
import { storageService } from './storageService';

async function loadAzkarStandard(filename: string): Promise<AzkarCategory | null> {
  try {
    const res = await fetch(`/azkar_data/${filename}`);
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('text/html')) return null;
    const data = await res.json();
    const content = (data.content ?? []) as Array<{
      zekr: string;
      repeat: number;
      bless?: string;
    }>;
    return {
      category: data.title ?? 'أذكار',
      array: content.map((item) => ({
        text: item.zekr,
        count: item.repeat ?? 1,
        fadl: item.bless ?? '',
      })),
    };
  } catch {
    return null;
  }
}

async function loadAzkarItems(filename: string, fallbackTitle: string): Promise<AzkarCategory | null> {
  try {
    const res = await fetch(`/azkar_data/${filename}`);
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('text/html')) return null;
    const data = await res.json();
    const items = (data.items ?? []) as Array<{
      text: string;
      repeat: number;
      note?: string;
    }>;
    return {
      category: data.category ?? fallbackTitle,
      array: items.map((item) => ({
        text: item.text,
        count: item.repeat ?? 1,
        fadl: item.note ?? '',
      })),
    };
  } catch {
    return null;
  }
}

async function loadWorryAzkar(): Promise<AzkarCategory | null> {
  try {
    const res = await fetch('/azkar_data/dua_alkarb-hazan.json');
    if (!res.ok) return null;
    const data = await res.json();
    const items = (data.items ?? []) as Array<{
      content: string;
      note?: string;
    }>;
    return {
      category: data.name ?? 'دعاء الهم و الكرب',
      array: items.map((item) => ({
        text: item.content,
        count: 1,
        fadl: item.note ?? '',
        hideCounter: true,
      })),
    };
  } catch {
    return null;
  }
}

async function loadSingleDua(filename: string, fallbackTitle: string): Promise<AzkarCategory | null> {
  try {
    const res = await fetch(`/azkar_data/${filename}`);
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('text/html')) return null;
    const data = await res.json();
    return {
      category: data.name ?? fallbackTitle,
      array: [
        {
          text: data.content ?? '',
          count: 1,
          fadl: data.note ?? '',
          hideCounter: true,
        },
      ],
    };
  } catch {
    return null;
  }
}

export const azkarService = {
  async getAzkarCategories(): Promise<AzkarCategory[]> {
    const [
      sabah,
      massa,
      postPrayer,
      wudu,
      adhan,
      mosque,
      home,
      sleep,
      waking,
      food,
      khala,
      clothes,
      salawat,
      ruqyah,
      quranicDuas,
      worry,
      kaffaratMajlis,
      rain,
      riding,
      travel,
      visitingSick,
      market,
      istikhara,
    ] = await Promise.all([
      loadAzkarStandard('azkar_sabah.json'),
      loadAzkarStandard('azkar_massa.json'),
      loadAzkarItems('azkar_after-prayer.json', 'أذكار بعد الصلاة'),
      loadAzkarItems('azkar_wudu.json', 'أذكار الوضوء'),
      loadAzkarItems('azkar_adhan.json', 'أذكار الأذان'),
      loadAzkarItems('azkar_masjed.json', 'أذكار المسجد'),
      loadAzkarItems('azkar_go&out-home.json', 'أذكار دخول وخروج المنزل'),
      loadAzkarItems('azkar_before-sleep.json', 'أذكار النوم'),
      loadAzkarItems('azkar_istquaz.json', 'أذكار الاستيقاظ'),
      loadAzkarItems('azkar_food.json', 'أذكار الطعام والشراب'),
      loadAzkarItems('azkar_khala.json', 'أذكار الخلاء'),
      loadAzkarItems('azkar_clothes.json', 'أذكار اللباس'),
      loadAzkarItems('azkar_salawat.json', 'الصلاة على النبي ﷺ'),
      loadAzkarItems('azkar_ruqyah.json', 'الرقية الشرعية'),
      loadAzkarItems('dua_quranic.json', 'أدعية قرآنية جامعة'),
      loadWorryAzkar(),
      loadSingleDua('dua_kaffarat_majlis.json', 'كفارة المجلس'),
      loadAzkarItems('dua_rain.json', 'أدعية المطر والرعد'),
      loadSingleDua('dua_riding.json', 'دعاء الركوب'),
      loadSingleDua('dua_safar.json', 'دعاء السفر'),
      loadAzkarItems('dua_visiting_sick.json', 'دعاء عيادة المريض'),
      loadSingleDua('dua_market.json', 'دعاء دخول السوق'),
      loadSingleDua('dua_al-astkhara.json', 'دعاء الاستخارة'),
    ]);

    const list: AzkarCategory[] = [];
    if (sabah) list.push(sabah);
    if (massa) list.push(massa);

    // Masbaha card injected right after Evening Azkar
    list.push({
      category: 'مسبحة',
      isTasbeeh: true,
      array: [],
    });

    const rest = [
      postPrayer,
      wudu,
      adhan,
      mosque,
      home,
      sleep,
      waking,
      food,
      khala,
      clothes,
      salawat,
      ruqyah,
      quranicDuas,
      worry,
      kaffaratMajlis,
      rain,
      riding,
      travel,
      visitingSick,
      market,
      istikhara,
    ];
    for (const cat of rest) {
      if (cat) list.push(cat);
    }

    return list;
  },

  getCustomAzkar(): AzkarCategory[] {
    try {
      const raw = localStorage.getItem(storageService.keys.CUSTOM_AZKAR);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as AzkarCategory[];
      if (!Array.isArray(parsed)) return [];
      return parsed.map((c) => ({ ...c, isCustom: true }));
    } catch {
      return [];
    }
  },

  saveCustomCategory(category: { category: string; array: AzkarItem[] }): void {
    const current = this.getCustomAzkar();
    current.push({ ...category, isCustom: true });
    localStorage.setItem(storageService.keys.CUSTOM_AZKAR, JSON.stringify(current));
  },

  updateCustomCategory(
    originalTitle: string,
    updated: { category: string; array: AzkarItem[] }
  ): void {
    const current = this.getCustomAzkar().map((item) =>
      item.category === originalTitle ? { ...updated, isCustom: true } : item
    );
    localStorage.setItem(storageService.keys.CUSTOM_AZKAR, JSON.stringify(current));
    if (originalTitle !== updated.category) {
      const map = this.getProgressMap();
      if (map[originalTitle]) {
        map[updated.category] = map[originalTitle];
        delete map[originalTitle];
        this.saveProgressMap(map);
      }
    }
  },

  removeCustomCategory(titleToDelete: string): void {
    const current = this.getCustomAzkar().filter(
      (item) => item.category !== titleToDelete
    );
    localStorage.setItem(storageService.keys.CUSTOM_AZKAR, JSON.stringify(current));
    const map = this.getProgressMap();
    if (map[titleToDelete]) {
      delete map[titleToDelete];
      this.saveProgressMap(map);
    }
  },

  getProgressMap(): AzkarProgressMap {
    try {
      const raw = localStorage.getItem(storageService.keys.AZKAR_PROGRESS);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? (parsed as AzkarProgressMap)
        : {};
    } catch {
      return {};
    }
  },

  saveProgressMap(map: AzkarProgressMap): void {
    try {
      localStorage.setItem(storageService.keys.AZKAR_PROGRESS, JSON.stringify(map));
    } catch {
      // ignore storage quota errors gracefully
    }
  },

  getCategoryCountsForToday(title: string, azkarList: AzkarItem[]): Record<number, number> {
    const todayKey = getTodayDateKey();
    const map = this.getProgressMap();
    return resolveCountsForToday(azkarList, map[title], todayKey);
  },

  saveCategoryCountsForToday(title: string, counts: Record<number, number>): void {
    const todayKey = getTodayDateKey();
    const map = this.getProgressMap();
    const entry: StoredAzkarProgress = {
      date: todayKey,
      counts,
    };
    map[title] = entry;
    this.saveProgressMap(map);
  },

  clearCategoryProgress(title: string): void {
    const map = this.getProgressMap();
    if (map[title]) {
      delete map[title];
      this.saveProgressMap(map);
    }
  },

  getAzkarFontSize(): number {
    const raw = parseInt(localStorage.getItem(storageService.keys.AZKAR_FONT_SIZE) || '24', 10);
    if (!Number.isFinite(raw)) return 24;
    return Math.min(38, Math.max(18, raw));
  },

  saveAzkarFontSize(size: number): void {
    const clamped = Math.min(38, Math.max(18, Math.round(size)));
    localStorage.setItem(storageService.keys.AZKAR_FONT_SIZE, String(clamped));
  },

  getAutoScroll(): boolean {
    const raw = localStorage.getItem(storageService.keys.AZKAR_AUTO_SCROLL);
    return raw === null ? true : raw === 'true';
  },

  saveAutoScroll(enabled: boolean): void {
    localStorage.setItem(storageService.keys.AZKAR_AUTO_SCROLL, String(enabled));
  },
};
