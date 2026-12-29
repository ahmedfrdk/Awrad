import { AzkarCategory, AzkarItem } from '../types/models';
import { getNormalizedMatchRanges, normalizeArabic } from './arabic';

export interface ZikrSegment {
  type: 'body' | 'header';
  text: string;
}

/**
 * Splits a dhikr string containing `{header}` markers into typed segments.
 */
export function parseZikrSegments(rawText: string): ZikrSegment[] {
  const regex = /\{([\s\S]*?)\}/g;
  const parts: ZikrSegment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(rawText)) !== null) {
    if (match.index > lastIndex) {
      const body = rawText.slice(lastIndex, match.index).trim();
      if (body) parts.push({ type: 'body', text: body });
    }
    const header = (match[1] ?? '').trim();
    if (header) parts.push({ type: 'header', text: header });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < rawText.length) {
    const rest = rawText.slice(lastIndex).trim();
    if (rest) parts.push({ type: 'body', text: rest });
  }

  return parts;
}

/**
 * Strips literal `{` and `}` markers cleanly for clipboard copy, sharing, and image cards
 * without modifying the stored canonical source data.
 */
export function stripAzkarBraces(rawText: string): string {
  const segments = parseZikrSegments(rawText || '');
  if (segments.length === 0) return (rawText || '').replace(/[{}]/g, '').trim();
  const lines: string[] = [];
  for (const seg of segments) {
    if (seg.type === 'header') {
      lines.push(seg.text);
    } else {
      lines.push(seg.text);
    }
  }
  return lines.join('\n').trim();
}

/**
 * Formats an Azkar category item count using proper Arabic grammar
 * (e.g., دعاء واحد / ذكران / ٣ أذكار / ١١ ذكراً / ٣١ ذكراً).
 */
export function formatAzkarCountLabel(count: number, categoryTitle = ''): string {
  const toAr = (n: number) =>
    String(n).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
  const isDua = categoryTitle.includes('دعاء') || categoryTitle.includes('كفارة');
  if (count <= 0) return 'لا توجد أذكار';
  if (count === 1) return isDua ? 'دعاء واحد' : 'ذكر واحد';
  if (count === 2) return isDua ? 'دعاءان' : 'ذكران';
  if (count >= 3 && count <= 10) return `${toAr(count)} ${isDua ? 'أدعية' : 'أذكار'}`;
  return `${toAr(count)} ${isDua ? 'دعاءً' : 'ذكراً'}`;
}

/**
 * Returns local calendar date key `YYYY-MM-DD`.
 */
export function getTodayDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export interface StoredAzkarProgress {
  date: string;
  /** Remaining counts keyed by item index in the category. */
  counts: Record<number, number>;
}

export type AzkarProgressMap = Record<string, StoredAzkarProgress>;

export interface CategoryProgressSummary {
  countableTotal: number;
  completedCount: number;
  isCompleted: boolean;
  hasStarted: boolean;
}

export function buildInitialCounts(azkarList: AzkarItem[]): Record<number, number> {
  const map: Record<number, number> = {};
  azkarList.forEach((item, idx) => {
    map[idx] = Math.max(1, item.count || 1);
  });
  return map;
}

export function resolveCountsForToday(
  azkarList: AzkarItem[],
  entry: StoredAzkarProgress | undefined,
  todayKey: string
): Record<number, number> {
  const defaults = buildInitialCounts(azkarList);
  if (!entry || entry.date !== todayKey || !entry.counts) {
    return defaults;
  }
  const merged: Record<number, number> = {};
  azkarList.forEach((item, idx) => {
    const maxCount = Math.max(1, item.count || 1);
    const saved = entry.counts[idx];
    if (typeof saved === 'number' && Number.isFinite(saved)) {
      merged[idx] = Math.min(maxCount, Math.max(0, Math.floor(saved)));
    } else {
      merged[idx] = maxCount;
    }
  });
  return merged;
}

export function computeCategoryProgress(
  azkarList: AzkarItem[],
  counts: Record<number, number>
): CategoryProgressSummary {
  let countableTotal = 0;
  let completedCount = 0;
  let hasStarted = false;

  azkarList.forEach((item, idx) => {
    if (item.hideCounter) return;
    const initial = Math.max(1, item.count || 1);
    const remaining = typeof counts[idx] === 'number' ? counts[idx] : initial;
    countableTotal += 1;
    if (remaining <= 0) {
      completedCount += 1;
      hasStarted = true;
    } else if (remaining < initial) {
      hasStarted = true;
    }
  });

  return {
    countableTotal,
    completedCount,
    isCompleted: countableTotal > 0 && completedCount === countableTotal,
    hasStarted,
  };
}

/**
 * Filters Azkar categories by title or inner dhikr text (diacritics-insensitive).
 * Always preserves the Masbaha card when query is empty or matches "مسبحة/تسبيح".
 */
export function filterAzkarCategories(
  categories: AzkarCategory[],
  rawQuery: string
): AzkarCategory[] {
  const q = normalizeArabic(rawQuery).replace(/\s+/g, ' ');
  if (!q) return categories;

  return categories.filter((cat) => {
    if (normalizeArabic(cat.category).replace(/\s+/g, ' ').includes(q)) return true;
    if (cat.isTasbeeh && normalizeArabic('تسبيح عداد مسبحة').includes(q)) return true;
    return cat.array.some(
      (item) =>
        normalizeArabic(stripAzkarBraces(item.text || '')).replace(/\s+/g, ' ').includes(q) ||
        normalizeArabic(item.fadl || '').replace(/\s+/g, ' ').includes(q)
    );
  });
}

export interface AzkarSearchHit {
  categoryTitle: string;
  azkarList: AzkarItem[];
  itemIndex: number;
  item: AzkarItem;
  isCustom?: boolean;
  matchedIn: 'text' | 'fadl';
}

/**
 * Searches individual dhikrs across all non-Tasbeeh categories (diacritics-insensitive,
 * brace markers stripped, whitespace collapsed). Returns [] for queries shorter than 2 chars.
 */
export function searchAzkarItems(
  categories: AzkarCategory[],
  rawQuery: string
): AzkarSearchHit[] {
  const q = normalizeArabic(rawQuery).replace(/\s+/g, ' ');
  if (q.length < 2) return [];

  const hits: AzkarSearchHit[] = [];

  for (const cat of categories) {
    if (cat.isTasbeeh || !cat.array.length) continue;
    for (let itemIndex = 0; itemIndex < cat.array.length; itemIndex += 1) {
      const item = cat.array[itemIndex];
      const cleanText = stripAzkarBraces(item.text || '');
      const normText = normalizeArabic(cleanText).replace(/\s+/g, ' ');
      if (normText.includes(q)) {
        hits.push({
          categoryTitle: cat.category,
          azkarList: cat.array,
          itemIndex,
          item,
          isCustom: cat.isCustom,
          matchedIn: 'text',
        });
        continue;
      }

      const normFadl = normalizeArabic(item.fadl || '').replace(/\s+/g, ' ');
      if (normFadl.includes(q)) {
        hits.push({
          categoryTitle: cat.category,
          azkarList: cat.array,
          itemIndex,
          item,
          isCustom: cat.isCustom,
          matchedIn: 'fadl',
        });
      }
    }
  }

  return hits;
}

/**
 * Builds a clean single-block preview centered near the first query match when a dhikr is long.
 */
export function buildAzkarSnippet(
  cleanText: string,
  query: string,
  maxLeadChars = 120
): string {
  const singleLine = cleanText.replace(/\s*\n+\s*/g, ' ').replace(/\s+/g, ' ').trim();
  const ranges = getNormalizedMatchRanges(singleLine, query);
  if (ranges.length === 0) return singleLine;

  const [firstStart] = ranges[0];
  if (firstStart <= maxLeadChars) return singleLine;

  const targetStart = Math.max(0, firstStart - 45);
  const nextSpace = singleLine.indexOf(' ', targetStart);
  const sliceStart = nextSpace !== -1 && nextSpace < firstStart ? nextSpace + 1 : targetStart;
  return `… ${singleLine.slice(sliceStart).trim()}`;
}

// ---------- Digital Masbaha State & Helpers ----------

export interface TasbeehPreset {
  id: string;
  label: string;
  phrase: string;
  defaultTarget: number;
}

export const TASBEEH_TARGETS = [33, 99, 100, 0] as const;

export const TASBEEH_PRESETS: TasbeehPreset[] = [
  {
    id: 'subhanallah_wabihamdihi',
    label: 'سبحان الله وبحمده',
    phrase: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ',
    defaultTarget: 100,
  },
  {
    id: 'subhanallah',
    label: 'سبحان الله',
    phrase: 'سُبْحَانَ اللَّهِ',
    defaultTarget: 33,
  },
  {
    id: 'alhamdulillah',
    label: 'الحمد لله',
    phrase: 'الْحَمْدُ لِلَّهِ',
    defaultTarget: 33,
  },
  {
    id: 'allahuakbar',
    label: 'الله أكبر',
    phrase: 'اللَّهُ أَكْبَرُ',
    defaultTarget: 33,
  },
  {
    id: 'tahlil',
    label: 'لا إله إلا الله',
    phrase: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    defaultTarget: 100,
  },
  {
    id: 'istighfar',
    label: 'أستغفر الله',
    phrase: 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ',
    defaultTarget: 100,
  },
  {
    id: 'salawat',
    label: 'الصلاة على النبي ﷺ',
    phrase: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ',
    defaultTarget: 100,
  },
  {
    id: 'hawqala',
    label: 'لا حول ولا قوة إلا بالله',
    phrase: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
    defaultTarget: 33,
  },
];

export interface TasbeehState {
  selectedId: string;
  customPhrase: string;
  target: number;
  countsByPreset: Record<string, number>;
  lifetimeTotal: number;
  dailyDate: string;
  dailyTotal: number;
}

export function createDefaultTasbeehState(
  todayKey: string,
  legacyCount = 0
): TasbeehState {
  const safeLegacy = Number.isFinite(legacyCount) && legacyCount > 0 ? Math.floor(legacyCount) : 0;
  return {
    selectedId: TASBEEH_PRESETS[0].id,
    customPhrase: '',
    target: 33,
    countsByPreset: safeLegacy > 0 ? { [TASBEEH_PRESETS[0].id]: safeLegacy } : {},
    lifetimeTotal: safeLegacy,
    dailyDate: todayKey,
    dailyTotal: 0,
  };
}

export function normalizeTasbeehState(
  raw: unknown,
  todayKey: string,
  legacyCount = 0
): TasbeehState {
  const fallback = createDefaultTasbeehState(todayKey, legacyCount);
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return fallback;
  const obj = raw as Record<string, unknown>;

  const validIds = new Set([...TASBEEH_PRESETS.map((p) => p.id), 'custom']);
  const selectedId =
    typeof obj.selectedId === 'string' && validIds.has(obj.selectedId)
      ? obj.selectedId
      : fallback.selectedId;

  const customPhrase = typeof obj.customPhrase === 'string' ? obj.customPhrase.slice(0, 180) : '';
  const targetNum = typeof obj.target === 'number' && Number.isFinite(obj.target) ? Math.floor(obj.target) : 33;
  const target = (TASBEEH_TARGETS as readonly number[]).includes(targetNum) ? targetNum : 33;

  const countsByPreset: Record<string, number> = {};
  if (obj.countsByPreset && typeof obj.countsByPreset === 'object' && !Array.isArray(obj.countsByPreset)) {
    for (const [k, v] of Object.entries(obj.countsByPreset as Record<string, unknown>)) {
      if (typeof v === 'number' && Number.isFinite(v) && v >= 0) {
        countsByPreset[k] = Math.floor(v);
      }
    }
  }

  const lifetimeTotal =
    typeof obj.lifetimeTotal === 'number' && Number.isFinite(obj.lifetimeTotal) && obj.lifetimeTotal >= 0
      ? Math.floor(obj.lifetimeTotal)
      : Object.values(countsByPreset).reduce((sum, n) => sum + n, 0);

  const sameDay = obj.dailyDate === todayKey;
  const dailyTotal =
    sameDay && typeof obj.dailyTotal === 'number' && Number.isFinite(obj.dailyTotal) && obj.dailyTotal >= 0
      ? Math.floor(obj.dailyTotal)
      : 0;

  return {
    selectedId,
    customPhrase,
    target,
    countsByPreset,
    lifetimeTotal,
    dailyDate: todayKey,
    dailyTotal,
  };
}

export function recordTasbeehTap(
  state: TasbeehState,
  todayKey: string
): { nextState: TasbeehState; completedCycle: boolean; currentCount: number } {
  const prevCount = state.countsByPreset[state.selectedId] ?? 0;
  const nextCount = prevCount + 1;
  const sameDay = state.dailyDate === todayKey;
  const nextDaily = (sameDay ? state.dailyTotal : 0) + 1;
  const completedCycle = state.target > 0 && nextCount % state.target === 0;

  return {
    nextState: {
      ...state,
      countsByPreset: {
        ...state.countsByPreset,
        [state.selectedId]: nextCount,
      },
      lifetimeTotal: state.lifetimeTotal + 1,
      dailyDate: todayKey,
      dailyTotal: nextDaily,
    },
    completedCycle,
    currentCount: nextCount,
  };
}

export function resetCurrentTasbeeh(state: TasbeehState): TasbeehState {
  return {
    ...state,
    countsByPreset: {
      ...state.countsByPreset,
      [state.selectedId]: 0,
    },
  };
}

export interface DailyDhikrCandidate {
  categoryTitle: string;
  rawText: string;
  text: string;
  reference?: string;
  benefit?: string;
  targetCount: number;
  hideCounter?: boolean;
}

const QURANIC_HEADER_PATTERNS = [
  'ايه الكرسي',
  'سوره البقره',
  'سوره الاخلاص',
  'سوره الفلق',
  'سوره الناس',
  'سوره الكافرون',
  'بسم الله الرحمن الرحيم',
];

const QURANIC_START_PATTERNS = [
  'قل هو الله احد',
  'قل اعوذ برب الفلق',
  'قل اعوذ برب الناس',
  'قل يا ايها الكافرون',
  'الله لا اله الا هو الحي القيوم',
  'امن الرسول بما انزل',
];

/**
 * Detects Quranic surahs/verses included inside Hisn al-Muslim (e.g. Al-Ikhlas, Al-Falaq,
 * An-Nas, Ayat Al-Kursi, last two ayahs of Al-Baqarah) so the Daily Dhikr card displays
 * prophetic adhkar and supplications only.
 */
export function isQuranicAzkarEntry(rawText: string): boolean {
  const source = rawText || '';
  if (source.includes('﴿') || source.includes('﴾')) return true;

  const normalizedFull = normalizeArabic(source.replace(/[{}]/g, ' ')).replace(/\s+/g, ' ').trim();
  if (QURANIC_HEADER_PATTERNS.some((p) => normalizedFull.includes(p))) {
    return true;
  }

  const bodyOnly = stripAzkarBraces(source);
  const normalizedBody = normalizeArabic(bodyOnly).replace(/\s+/g, ' ').trim();
  return QURANIC_START_PATTERNS.some((p) => normalizedBody.startsWith(p));
}

export function buildDailyDhikrPool(
  categories: Array<{
    title: string;
    items: Array<{
      text: string;
      reference?: string;
      benefit?: string;
      targetCount?: number;
      hideCounter?: boolean;
    }>;
  }>,
  maxLength = 260
): DailyDhikrCandidate[] {
  const pool: DailyDhikrCandidate[] = [];
  const seen = new Set<string>();

  for (const cat of categories) {
    for (const item of cat.items) {
      const rawText = item.text || '';
      if (!rawText || rawText.length > maxLength) continue;
      if (isQuranicAzkarEntry(rawText)) continue;

      const cleaned = stripAzkarBraces(rawText);
      const dedupeKey = normalizeArabic(cleaned).replace(/[^a-z0-9\u0600-\u06ff]+/gi, ' ').trim();
      if (!dedupeKey || seen.has(dedupeKey)) continue;
      seen.add(dedupeKey);

      pool.push({
        categoryTitle: cat.title,
        rawText,
        text: cleaned,
        reference: item.reference,
        benefit: item.benefit,
        targetCount: typeof item.targetCount === 'number' && item.targetCount > 0 ? item.targetCount : 1,
        hideCounter: Boolean(item.hideCounter),
      });
    }
  }

  return pool;
}

