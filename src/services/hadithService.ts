import {
  BookMeta,
  FavoriteHadith,
  Hadith,
  HadithBook,
  HadithChapter,
} from '../types/models';
import { normalizeArabic } from '../utils/arabic';
import { getHadithOfDayIndex } from '../utils/hadithUtils';
import { idbDelete, idbGet, idbSet, STORES, storageService } from './storageService';

export interface HadithLastRead {
  bookId: string;
  bookTitle: string;
  chapterId: number;
  chapterTitle: string;
  hadithNumber: number;
  updatedAt: number;
}

export interface HadithSearchHit {
  hadith: Hadith;
  bookId: string;
  bookTitle: string;
  chapterId: number;
  chapterTitle: string;
  chapter: HadithChapter;
}

export interface HadithOfDayItem {
  hadith: Hadith;
  bookId: string;
  bookTitle: string;
  chapterId: number;
  chapterTitle: string;
  chapter: HadithChapter;
}

export const HADITH_BOOKS: BookMeta[] = [
  {
    id: 'nawawi40',
    title: 'الأربعون النووية',
    author: 'الإمام يحيى بن شرف النووي',
    approxCount: 42,
    filename: 'nawawi40.json',
    downloadUrl:
      'https://raw.githubusercontent.com/AhmedBaset/hadith-json/refs/heads/main/db/by_book/forties/nawawi40.json',
    isAsset: true,
    assetPath: '/data/nawawi40.json',
  },
  {
    id: 'qudsi40',
    title: 'الأربعون القدسية',
    author: 'جمع الأحاديث القدسية الصحيحة',
    approxCount: 40,
    filename: 'qudsi40.json',
    downloadUrl:
      'https://raw.githubusercontent.com/AhmedBaset/hadith-json/refs/heads/main/db/by_book/forties/qudsi40.json',
    isAsset: false,
  },
  {
    id: 'riyad',
    title: 'رياض الصالحين',
    author: 'الإمام يحيى بن شرف النووي',
    approxCount: 1896,
    filename: 'riyad_assalihin.json',
    downloadUrl:
      'https://raw.githubusercontent.com/AhmedBaset/hadith-json/refs/heads/main/db/by_book/other_books/riyad_assalihin.json',
    isAsset: false,
  },
  {
    id: 'bukhari',
    title: 'صحيح البخاري',
    author: 'الإمام محمد بن إسماعيل البخاري',
    approxCount: 7277,
    filename: 'bukhari.json',
    downloadUrl:
      'https://raw.githubusercontent.com/AhmedBaset/hadith-json/refs/heads/main/db/by_book/the_9_books/bukhari.json',
    isAsset: false,
  },
  {
    id: 'muslim',
    title: 'صحيح مسلم',
    author: 'الإمام مسلم بن الحجاج القشيري',
    approxCount: 7459,
    filename: 'muslim.json',
    downloadUrl:
      'https://raw.githubusercontent.com/AhmedBaset/hadith-json/refs/heads/main/db/by_book/the_9_books/muslim.json',
    isAsset: false,
  },
  {
    id: 'abudawud',
    title: 'سنن أبي داود',
    author: 'الإمام سليمان بن الأشعث السجستاني',
    approxCount: 5274,
    filename: 'abudawud.json',
    downloadUrl:
      'https://raw.githubusercontent.com/AhmedBaset/hadith-json/refs/heads/main/db/by_book/the_9_books/abudawud.json',
    isAsset: false,
  },
  {
    id: 'tirmidhi',
    title: 'جامع الترمذي',
    author: 'الإمام محمد بن عيسى الترمذي',
    approxCount: 3956,
    filename: 'tirmidhi.json',
    downloadUrl:
      'https://raw.githubusercontent.com/AhmedBaset/hadith-json/refs/heads/main/db/by_book/the_9_books/tirmidhi.json',
    isAsset: false,
  },
  {
    id: 'nasai',
    title: 'سنن النسائي',
    author: 'الإمام أحمد بن شعيب النسائي',
    approxCount: 5758,
    filename: 'nasai.json',
    downloadUrl:
      'https://raw.githubusercontent.com/AhmedBaset/hadith-json/refs/heads/main/db/by_book/the_9_books/nasai.json',
    isAsset: false,
  },
  {
    id: 'ibnmajah',
    title: 'سنن ابن ماجه',
    author: 'الإمام محمد بن يزيد ابن ماجه',
    approxCount: 4341,
    filename: 'ibnmajah.json',
    downloadUrl:
      'https://raw.githubusercontent.com/AhmedBaset/hadith-json/refs/heads/main/db/by_book/the_9_books/ibnmajah.json',
    isAsset: false,
  },
  {
    id: 'malik',
    title: 'موطأ مالك',
    author: 'الإمام مالك بن أنس',
    approxCount: 1858,
    filename: 'malik.json',
    downloadUrl:
      'https://raw.githubusercontent.com/AhmedBaset/hadith-json/refs/heads/main/db/by_book/the_9_books/malik.json',
    isAsset: false,
  },
  {
    id: 'darimi',
    title: 'سنن الدارمي',
    author: 'الإمام عبد الله بن عبد الرحمن الدارمي',
    approxCount: 3503,
    filename: 'darimi.json',
    downloadUrl:
      'https://raw.githubusercontent.com/AhmedBaset/hadith-json/refs/heads/main/db/by_book/the_9_books/darimi.json',
    isAsset: false,
  },
  {
    id: 'ahmed',
    title: 'مسند أحمد',
    author: 'الإمام أحمد بن حنبل',
    approxCount: 27647,
    filename: 'ahmed.json',
    downloadUrl:
      'https://raw.githubusercontent.com/AhmedBaset/hadith-json/refs/heads/main/db/by_book/the_9_books/ahmed.json',
    isAsset: false,
  },
];

interface RawHadithJson {
  metadata?: { arabic?: { title?: string } };
  chapters?: Array<{ id: number; arabic: string }>;
  hadiths?: Array<{
    id?: number;
    idInBook?: number;
    chapterId?: number;
    bookId?: number;
    arabic: string;
  }>;
}

export function parseHadithBook(jsonString: string, bookId: number, fallbackTitle = 'كتاب'): HadithBook {
  const rootMap = JSON.parse(jsonString) as RawHadithJson;
  const bookTitle = rootMap.metadata?.arabic?.title ?? fallbackTitle;

  const chapterMap = new Map<number, HadithChapter>();
  if (rootMap.chapters) {
    for (const ch of rootMap.chapters) {
      chapterMap.set(ch.id, {
        id: ch.id ?? 0,
        title: ch.arabic,
        hadiths: [],
      });
    }
  }

  if (rootMap.hadiths) {
    for (const h of rootMap.hadiths) {
      const hadith: Hadith = {
        id: h.id ?? 0,
        number: h.idInBook ?? h.id ?? 0,
        chapterId: h.chapterId ?? 0,
        bookId: h.bookId ?? 0,
        text: h.arabic,
        narrator: null,
      };
      let chapter = chapterMap.get(hadith.chapterId);
      if (!chapter) {
        chapter = { id: hadith.chapterId, title: 'أحاديث الكتاب', hadiths: [] };
        chapterMap.set(hadith.chapterId, chapter);
      }
      chapter.hadiths.push(hadith);
    }
  }

  const sortedChapters = Array.from(chapterMap.values()).sort((a, b) => a.id - b.id);
  return { id: bookId, title: bookTitle, chapters: sortedChapters };
}

const parsedBookCache = new Map<string, HadithBook>();
const rawAssetCache = new Map<string, string>();
const bookIdNumericMap = new Map<string, number>(HADITH_BOOKS.map((b, idx) => [b.id, idx + 1]));

export function getBookMetaById(bookId: string): BookMeta | undefined {
  return HADITH_BOOKS.find((b) => b.id === bookId);
}

export const hadithDownloadManager = {
  books: HADITH_BOOKS,

  async isBookAvailable(book: BookMeta): Promise<boolean> {
    if (book.isAsset && book.assetPath) {
      return true;
    }
    const content = await idbGet<string>(STORES.HADITH_BOOKS, book.id);
    return Boolean(content);
  },

  async getActiveBooks(): Promise<BookMeta[]> {
    const active: BookMeta[] = [];
    for (const book of HADITH_BOOKS) {
      if (await this.isBookAvailable(book)) {
        active.push(book);
      }
    }
    return active;
  },

  async getBookContent(book: BookMeta): Promise<string> {
    if (book.isAsset && book.assetPath) {
      const cachedRaw = rawAssetCache.get(book.id);
      if (cachedRaw) return cachedRaw;
      const res = await fetch(book.assetPath);
      if (!res.ok) {
        throw new Error('تعذر قراءة الكتاب المدمج محلياً.');
      }
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('text/html')) {
        throw new Error('تعذر العثور على ملف الكتاب المدمج.');
      }
      const text = await res.text();
      rawAssetCache.set(book.id, text);
      return text;
    }

    const content = await idbGet<string>(STORES.HADITH_BOOKS, book.id);
    if (!content) {
      throw new Error('الكتاب غير محمل. يرجى تحميله أولاً.');
    }
    return content;
  },

  async loadParsedBook(book: BookMeta): Promise<HadithBook> {
    const cached = parsedBookCache.get(book.id);
    if (cached) return cached;
    const raw = await this.getBookContent(book);
    const numId = bookIdNumericMap.get(book.id) ?? 1;
    const parsed = parseHadithBook(raw, numId, book.title);
    parsedBookCache.set(book.id, parsed);
    return parsed;
  },

  async deleteBook(bookId: string): Promise<void> {
    const meta = getBookMetaById(bookId);
    if (meta?.isAsset) {
      return;
    }
    parsedBookCache.delete(bookId);
    await idbDelete(STORES.HADITH_BOOKS, bookId);
  },

  async getFileSize(url: string): Promise<string> {
    try {
      const res = await fetch(url, { method: 'HEAD' });
      const len = res.headers.get('content-length');
      if (len) {
        const bytes = parseInt(len, 10);
        if (bytes > 0) {
          return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
        }
      }
      return '';
    } catch {
      return '';
    }
  },

  async downloadBookWithProgress(
    book: BookMeta,
    onProgress: (progress: number) => void
  ): Promise<void> {
    const res = await fetch(book.downloadUrl);
    if (!res.ok) {
      throw new Error(`فشل التحميل: الخادم لا يستجيب (كود ${res.status})`);
    }
    const contentLength = parseInt(res.headers.get('content-length') || '0', 10);
    if (!res.body) {
      const text = await res.text();
      await idbSet(STORES.HADITH_BOOKS, book.id, text);
      parsedBookCache.delete(book.id);
      onProgress(1);
      return;
    }

    const reader = res.body.getReader();
    const chunks: Uint8Array[] = [];
    let received = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      received += value.length;
      if (contentLength > 0) {
        onProgress(received / contentLength);
      }
    }

    const blob = new Blob(chunks as BlobPart[], { type: 'application/json' });
    const text = await blob.text();
    try {
      const parsed = JSON.parse(text) as RawHadithJson;
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.hadiths)) {
        throw new Error('بيانات الكتاب المحمّل غير مكتملة.');
      }
    } catch {
      throw new Error('ملف الكتاب المحمّل تالف أو غير صالح. حاول إعادة التحميل.');
    }
    await idbSet(STORES.HADITH_BOOKS, book.id, text);
    parsedBookCache.delete(book.id);
    onProgress(1);
  },

  async getHadithOfDay(): Promise<HadithOfDayItem | null> {
    const starterMeta = getBookMetaById('nawawi40');
    if (!starterMeta) return null;
    try {
      const book = await this.loadParsedBook(starterMeta);
      const flat: Array<{ hadith: Hadith; chapter: HadithChapter }> = [];
      for (const ch of book.chapters) {
        for (const h of ch.hadiths) {
          flat.push({ hadith: h, chapter: ch });
        }
      }
      if (flat.length === 0) return null;
      const idx = getHadithOfDayIndex(flat.length);
      const picked = flat[idx];
      return {
        hadith: picked.hadith,
        bookId: starterMeta.id,
        bookTitle: book.title || starterMeta.title,
        chapterId: picked.chapter.id,
        chapterTitle: picked.chapter.title,
        chapter: picked.chapter,
      };
    } catch {
      return null;
    }
  },

  async searchDownloadedBooks(
    query: string,
    bookIdFilter?: string
  ): Promise<HadithSearchHit[]> {
    const q = normalizeArabic(query).replace(/\s+/g, ' ');
    if (!q) return [];
    const results: HadithSearchHit[] = [];
    const active = await this.getActiveBooks();
    const targets = bookIdFilter && bookIdFilter !== 'all'
      ? active.filter((b) => b.id === bookIdFilter)
      : active;

    for (const meta of targets) {
      try {
        const book = await this.loadParsedBook(meta);
        for (const ch of book.chapters) {
          for (const h of ch.hadiths) {
            if (normalizeArabic(h.text).replace(/\s+/g, ' ').includes(q)) {
              results.push({
                hadith: h,
                bookId: meta.id,
                bookTitle: book.title || meta.title,
                chapterId: ch.id,
                chapterTitle: ch.title,
                chapter: ch,
              });
              if (results.length >= 100) return results;
            }
          }
        }
      } catch {
        // skip corrupted entry
      }
    }
    return results;
  },
};

export const hadithPrefsStorage = {
  getLastRead(): HadithLastRead | null {
    try {
      const raw = localStorage.getItem(storageService.keys.HADITH_LAST_READ);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Partial<HadithLastRead>;
      if (
        typeof parsed.bookId !== 'string' ||
        typeof parsed.chapterId !== 'number' ||
        typeof parsed.hadithNumber !== 'number'
      ) {
        return null;
      }
      return {
        bookId: parsed.bookId,
        bookTitle: String(parsed.bookTitle || ''),
        chapterId: parsed.chapterId,
        chapterTitle: String(parsed.chapterTitle || ''),
        hadithNumber: parsed.hadithNumber,
        updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
      };
    } catch {
      return null;
    }
  },

  saveLastRead(entry: Omit<HadithLastRead, 'updatedAt'>): void {
    try {
      localStorage.setItem(
        storageService.keys.HADITH_LAST_READ,
        JSON.stringify({ ...entry, updatedAt: Date.now() })
      );
    } catch {
      // ignore quota error
    }
  },

  getFontSize(): number {
    try {
      const raw = localStorage.getItem(storageService.keys.HADITH_FONT_SIZE);
      const val = raw ? parseInt(raw, 10) : 20;
      if (!Number.isFinite(val)) return 20;
      return Math.min(30, Math.max(16, val));
    } catch {
      return 20;
    }
  },

  saveFontSize(size: number): void {
    const clamped = Math.min(30, Math.max(16, Math.round(size)));
    try {
      localStorage.setItem(storageService.keys.HADITH_FONT_SIZE, String(clamped));
    } catch {
      // ignore
    }
  },

  getShowIsnadDefault(): boolean {
    try {
      return localStorage.getItem(storageService.keys.HADITH_SHOW_ISNAD) === 'true';
    } catch {
      return false;
    }
  },

  saveShowIsnadDefault(show: boolean): void {
    try {
      localStorage.setItem(storageService.keys.HADITH_SHOW_ISNAD, String(show));
    } catch {
      // ignore
    }
  },
};

export const favoriteHadithStorage = {
  getFavorites(): FavoriteHadith[] {
    try {
      const raw = localStorage.getItem(storageService.keys.FAVORITE_HADITHS);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as FavoriteHadith[]) : [];
    } catch {
      return [];
    }
  },

  isFavorite(text: string): boolean {
    return this.getFavorites().some((item) => item.text === text);
  },

  toggleFavorite(item: FavoriteHadith): boolean {
    const list = this.getFavorites();
    const index = list.findIndex((i) => i.text === item.text);
    let added = false;
    if (index >= 0) {
      list.splice(index, 1);
    } else {
      list.push(item);
      added = true;
    }
    localStorage.setItem(storageService.keys.FAVORITE_HADITHS, JSON.stringify(list));
    return added;
  },
};
