export interface OnlineCategory {
  id: string;
  title: string;
  hadeethsCount: string;
  parentId: string | null;
}

export interface OnlineSearchResult {
  id: string;
  title: string;
  hadithText: string;
}

export interface OnlineWordMeaning {
  word: string;
  meaning: string;
}

export interface OnlineHadithDetail {
  id: string;
  title: string;
  hadeeth: string;
  attribution: string;
  grade: string;
  explanation: string;
  hints: string[];
  wordsMeanings: OnlineWordMeaning[];
  reference: string;
}

const API_BASE = 'https://hadeethenc.com/api/v1';

interface RawCategory {
  id: string;
  title: string;
  hadeeths_count?: string;
  parent_id?: string | null;
}

interface RawSearchItem {
  id: string;
  title: string;
  hadith_text?: string;
}

interface RawListResponse {
  data?: Array<{ id: string; title: string; translations?: string[] }>;
}

interface RawDetailResponse {
  id: string;
  title?: string;
  hadeeth?: string;
  attribution?: string;
  grade?: string;
  explanation?: string;
  hints?: string[];
  words_meanings?: Array<{ word?: string; meaning?: string }>;
  reference?: string;
}

const detailCache = new Map<string, OnlineHadithDetail>();
const searchCache = new Map<string, OnlineSearchResult[]>();
const categoryListCache = new Map<string, OnlineSearchResult[]>();
let rootsCache: OnlineCategory[] | null = null;

async function fetchJson<T>(
  url: string,
  timeoutMs = 12000,
  externalSignal?: AbortSignal
): Promise<T | null> {
  const controller = new AbortController();
  let timedOut = false;
  const onExternalAbort = () => controller.abort();

  if (externalSignal) {
    if (externalSignal.aborted) {
      throw new DOMException('Aborted', 'AbortError');
    }
    externalSignal.addEventListener('abort', onExternalAbort, { once: true });
  }

  const timer = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    const res = await fetch(url, { signal: controller.signal });
    if (res.status === 204) {
      return null;
    }
    if (!res.ok) {
      throw new Error(`تعذر الاتصال بموسوعة الأحاديث (كود ${res.status})`);
    }
    const text = await res.text();
    if (!text.trim()) {
      return null;
    }
    return JSON.parse(text) as T;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      if (externalSignal?.aborted && !timedOut) {
        throw err;
      }
      throw new Error('استغرق الاتصال وقتاً طويلاً. تحقق من جودة الإنترنت وحاول مجدداً.');
    }
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      throw new Error('لا يوجد اتصال بالإنترنت حالياً. يمكنك التصفح من «المكتبة المحلية» بدون إنترنت.');
    }
    if (err instanceof Error) throw err;
    throw new Error('حدث خطأ أثناء الاتصال بالخدمة.');
  } finally {
    window.clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}

export const hadithOnlineService = {
  async getRootCategories(): Promise<OnlineCategory[]> {
    if (rootsCache) return rootsCache;
    const raw = await fetchJson<RawCategory[]>(`${API_BASE}/categories/roots/?language=ar`);
    const list = (Array.isArray(raw) ? raw : []).map((c) => ({
      id: String(c.id),
      title: String(c.title || '').trim(),
      hadeethsCount: String(c.hadeeths_count || '0'),
      parentId: c.parent_id ? String(c.parent_id) : null,
    }));
    rootsCache = list;
    return list;
  },

  async searchHadiths(phrase: string, signal?: AbortSignal): Promise<OnlineSearchResult[]> {
    const q = phrase.trim();
    if (q.length < 3) return [];
    const cacheKey = q.toLowerCase();
    const cached = searchCache.get(cacheKey);
    if (cached) return cached;

    const url = `${API_BASE}/hadeeths/search/?phrase=${encodeURIComponent(q)}&language=ar`;
    const raw = await fetchJson<RawSearchItem[]>(url, 12000, signal);
    // Intentionally ignore raw HTML `hadith_text_highlights` for XSS safety;
    // the UI highlights matches cleanly using React spans via `splitHadithTextForHighlight`.
    const list = (Array.isArray(raw) ? raw : [])
      .filter((item) => item && item.id)
      .map((item) => ({
        id: String(item.id),
        title: String(item.title || '').trim(),
        hadithText: String(item.hadith_text || '').trim(),
      }));

    searchCache.set(cacheKey, list);
    return list;
  },

  async getHadithsByCategory(categoryId: string, perPage = 25): Promise<OnlineSearchResult[]> {
    const cacheKey = `${categoryId}:${perPage}`;
    const cached = categoryListCache.get(cacheKey);
    if (cached) return cached;

    const url = `${API_BASE}/hadeeths/list/?language=ar&category_id=${encodeURIComponent(categoryId)}&page=1&per_page=${perPage}`;
    const raw = await fetchJson<RawListResponse>(url);
    const items = Array.isArray(raw?.data) ? raw.data : [];
    const list = items.map((item) => ({
      id: String(item.id),
      title: String(item.title || '').trim(),
      hadithText: '',
    }));
    categoryListCache.set(cacheKey, list);
    return list;
  },

  async getHadithDetail(id: string): Promise<OnlineHadithDetail> {
    const cached = detailCache.get(id);
    if (cached) return cached;

    const url = `${API_BASE}/hadeeths/one/?id=${encodeURIComponent(id)}&language=ar`;
    const raw = await fetchJson<RawDetailResponse>(url);
    if (!raw) {
      throw new Error('لم يتم العثور على تفاصيل هذا الحديث');
    }
    const detail: OnlineHadithDetail = {
      id: String(raw.id || id),
      title: String(raw.title || '').trim(),
      hadeeth: String(raw.hadeeth || '').trim(),
      attribution: String(raw.attribution || '').trim(),
      grade: String(raw.grade || '').trim(),
      explanation: String(raw.explanation || '').trim(),
      hints: Array.isArray(raw.hints)
        ? raw.hints.map((h) => String(h || '').trim()).filter(Boolean)
        : [],
      wordsMeanings: Array.isArray(raw.words_meanings)
        ? raw.words_meanings
            .filter((w) => w && (w.word || w.meaning))
            .map((w) => ({
              word: String(w.word || '').trim(),
              meaning: String(w.meaning || '').trim(),
            }))
        : [],
      reference: String(raw.reference || '').trim(),
    };
    detailCache.set(id, detail);
    return detail;
  },
};
