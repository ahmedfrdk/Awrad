import { t as toArabicDigits, N as normalizeArabic, h as getNormalizedMatchRanges, y as storageService, a0 as idbSet, a1 as STORES, a2 as idbDelete, a3 as idbGet } from "./index-B2Vfc3ls.js";
const ISNAD_START_RE = /^\s*(و?حَدَّثَنَا|و?حَدَّثَنِي|و?أَخْبَرَنَا|و?أَخْبَرَنِي|و?حَدَّثَني|و?أَنبَأَنَا|عَنْ)\b/;
const ISNAD_START_PLAIN_RE = /^\s*(و?حدثنا|و?حدثني|و?اخبرنا|و?اخبرني|و?انبانا|عن)\s+/;
function cleanHadithDisplayWhitespace(text) {
  return (text || "").replace(/[\u200E\u200F\u202A-\u202E\u2066-\u2069]/g, "").replace(/\s{2,}/g, " ").trim();
}
function buildDiacriticIndexMap(text) {
  const tashkeelRe = /[\u064B-\u065F\u0670\u0640]/;
  let norm = "";
  const rawEnd = [];
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (tashkeelRe.test(ch)) continue;
    if (ch === "أ" || ch === "إ" || ch === "آ") norm += "ا";
    else if (ch === "ى") norm += "ي";
    else norm += ch;
    rawEnd.push(i + 1);
  }
  return { norm, rawEnd };
}
function extractNarratorFromPrefix(prefix) {
  const { norm, rawEnd } = buildDiacriticIndexMap(prefix);
  const re = /(?:^|\s)(?:عن|سمعت|ان)\s+([^\n،«"]{2,82}?)\s*(?:ـ|-|,|،)?\s*رضي\s+الله\s+عن(?:هما|هم|هن|ها|ه)/;
  const m = re.exec(norm);
  if (!m || typeof m.index !== "number" || !m[1]) return null;
  const openerLen = m[0].indexOf(m[1]);
  const normStart = m.index + openerLen;
  const normEnd = normStart + m[1].length;
  const rawStartIdx = normStart > 0 ? rawEnd[normStart - 1] : 0;
  let rawEndIdx = rawEnd[normEnd - 1] ?? prefix.length;
  while (rawEndIdx < prefix.length && /[\u064B-\u065F\u0670]/.test(prefix[rawEndIdx])) {
    rawEndIdx += 1;
  }
  const candidate = prefix.slice(rawStartIdx, rawEndIdx).replace(/\s*(?:ـ|-|،|,)\s*$/g, "").replace(/\s+/g, " ").trim();
  if (candidate.length < 2 || candidate.length > 82) return null;
  return candidate;
}
function splitHadithIsnad(rawText) {
  const cleaned = cleanHadithDisplayWhitespace(rawText);
  if (!cleaned) return { isnad: null, matn: "", narrator: null };
  const normStart = normalizeArabic(cleaned.slice(0, 60));
  const hasOpener = ISNAD_START_RE.test(cleaned) || ISNAD_START_PLAIN_RE.test(normStart);
  if (!hasOpener) {
    return { isnad: null, matn: cleaned, narrator: null };
  }
  const { norm, rawEnd } = buildDiacriticIndexMap(cleaned);
  const quoteMatch = cleaned.match(/["«“]/);
  const quoteIdx = quoteMatch && typeof quoteMatch.index === "number" ? quoteMatch.index : -1;
  const companionSpeechRe = /رضي\s+الله\s+عن(?:هما|هم|هن|ها|ه)\s*(?:ـ|-|،|,)?\s*(?:ايضا\s+|علي المنبر،?\s*)?(?:قالت|قال|يقول|انها|انه)\s*/;
  const companionMatch = companionSpeechRe.exec(norm);
  if (companionMatch && typeof companionMatch.index === "number") {
    const endNormIdx = companionMatch.index + companionMatch[0].length;
    let endOfCompanionClause = rawEnd[endNormIdx - 1] ?? cleaned.length;
    while (endOfCompanionClause < cleaned.length && /[\u064B-\u065F\u0670:،,\s]/.test(cleaned[endOfCompanionClause])) {
      endOfCompanionClause += 1;
    }
    const prefixBeforeClause = cleaned.slice(0, endOfCompanionClause).trim();
    const restAfterClause = cleaned.slice(endOfCompanionClause).trim();
    const restNorm = normalizeArabic(restAfterClause.slice(0, 85));
    const isDirectPropheticIntro = /^(سمعت|قال)\s*:?\s*(رسول الله|النبي)/.test(restNorm) && quoteIdx > endOfCompanionClause;
    const splitIdx = isDirectPropheticIntro ? quoteIdx : endOfCompanionClause;
    const isnadCandidate = cleaned.slice(0, splitIdx).replace(/\s*[:،]\s*$/, (m) => m.trim()).trim();
    const matnCandidate = cleaned.slice(splitIdx).trim();
    if (isnadCandidate.length >= 16 && matnCandidate.length >= 15 && splitIdx <= Math.floor(cleaned.length * 0.78)) {
      return {
        isnad: isnadCandidate,
        matn: matnCandidate,
        narrator: extractNarratorFromPrefix(prefixBeforeClause)
      };
    }
  }
  if (quoteIdx >= 20 && quoteIdx <= Math.floor(cleaned.length * 0.78)) {
    const isnadCandidate = cleaned.slice(0, quoteIdx).trim();
    const matnCandidate = cleaned.slice(quoteIdx).trim();
    const normIsnad = normalizeArabic(isnadCandidate);
    if (matnCandidate.length >= 15 && /(صلى الله عليه وسلم|رسول الله|النبي|قال|يقول|عن )/.test(normIsnad)) {
      return {
        isnad: isnadCandidate,
        matn: matnCandidate,
        narrator: extractNarratorFromPrefix(isnadCandidate)
      };
    }
  }
  return {
    isnad: null,
    matn: cleaned,
    narrator: extractNarratorFromPrefix(cleaned)
  };
}
function formatHadithCountLabel(count) {
  if (!Number.isFinite(count) || count <= 0) return "لا توجد أحاديث";
  const n = Math.floor(count);
  if (n === 1) return "حديث واحد";
  if (n === 2) return "حديثان";
  if (n >= 3 && n <= 10) return `${toArabicDigits(n)} أحاديث`;
  const lastTwo = n % 100;
  if (lastTwo >= 11 && lastTwo <= 99) return `${toArabicDigits(n)} حديثاً`;
  return `${toArabicDigits(n)} حديث`;
}
function getHadithOfDayIndex(total, date = /* @__PURE__ */ new Date()) {
  if (!Number.isFinite(total) || total <= 0) return 0;
  const startOfYear = new Date(date.getFullYear(), 0, 0);
  const diffDays = Math.floor((date.getTime() - startOfYear.getTime()) / (1e3 * 60 * 60 * 24));
  return Math.abs(diffDays + date.getFullYear()) % total;
}
function formatHadithForShare(params) {
  var _a;
  const cleanText = cleanHadithDisplayWhitespace(params.text);
  const parts = [];
  if ((_a = params.narrator) == null ? void 0 : _a.trim()) {
    parts.push(`عن ${params.narrator.trim()}`);
  }
  parts.push(cleanText);
  const footerParts = [params.source];
  if (params.number !== void 0 && params.number > 0) {
    footerParts.push(`رقم ${toArabicDigits(params.number)}`);
  }
  parts.push(`[${footerParts.join(" · ")}]`);
  return parts.join("\n\n");
}
function splitByHighlightQuery(text, query) {
  if (!text) return [];
  const ranges = getNormalizedMatchRanges(text, query);
  if (ranges.length === 0) return [{ text, highlighted: false }];
  const segments = [];
  let cursor = 0;
  for (const [start, end] of ranges) {
    if (start > cursor) {
      segments.push({ text: text.slice(cursor, start), highlighted: false });
    }
    segments.push({ text: text.slice(start, end), highlighted: true });
    cursor = end;
  }
  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), highlighted: false });
  }
  return segments;
}
const ARABIC_WORD_BOUNDARY_BEFORE_RE = /[\s«»"'“”.,،:؛()\-–—!?؟]/;
function isWordStartBoundary(text, index) {
  if (index <= 0) return true;
  return ARABIC_WORD_BOUNDARY_BEFORE_RE.test(text[index - 1]);
}
function mergeRanges(ranges) {
  if (ranges.length <= 1) return ranges;
  const sorted = [...ranges].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const merged = [];
  for (const [start, end] of sorted) {
    const last = merged[merged.length - 1];
    if (last && start <= last[1]) {
      last[1] = Math.max(last[1], end);
    } else {
      merged.push([start, end]);
    }
  }
  return merged;
}
function getHadithHighlightRanges(text, query) {
  if (!text) return [];
  const trimmed = query.trim();
  if (!trimmed) return [];
  const exact = getNormalizedMatchRanges(text, trimmed);
  if (exact.length > 0) return exact;
  const rawTokens = trimmed.split(/\s+/).map((t) => t.replace(/^[«»"'“”.,،:؛()\-–—!?؟]+|[«»"'“”.,،:؛()\-–—!?؟]+$/g, "")).filter((t) => normalizeArabic(t).length >= 2);
  if (rawTokens.length <= 1) return [];
  const seen = /* @__PURE__ */ new Set();
  const collected = [];
  for (const token of rawTokens) {
    const normTok = normalizeArabic(token);
    if (!normTok || seen.has(normTok)) continue;
    seen.add(normTok);
    const tokenRanges = getNormalizedMatchRanges(text, token);
    for (const range of tokenRanges) {
      if (normTok.length <= 2 && !isWordStartBoundary(text, range[0])) {
        continue;
      }
      collected.push(range);
    }
  }
  return mergeRanges(collected);
}
function splitHadithTextForHighlight(text, query) {
  if (!text) return [];
  const ranges = getHadithHighlightRanges(text, query);
  if (ranges.length === 0) return [{ text, highlighted: false }];
  const segments = [];
  let cursor = 0;
  for (const [start, end] of ranges) {
    if (start > cursor) {
      segments.push({ text: text.slice(cursor, start), highlighted: false });
    }
    segments.push({ text: text.slice(start, end), highlighted: true });
    cursor = end;
  }
  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), highlighted: false });
  }
  return segments;
}
function buildHadithSnippet(text, query, maxLen = 240) {
  const clean = cleanHadithDisplayWhitespace(text);
  if (!clean || clean.length <= maxLen) return clean;
  const ranges = getHadithHighlightRanges(clean, query);
  if (ranges.length === 0) {
    const cut = clean.lastIndexOf(" ", maxLen);
    return `${clean.slice(0, cut > maxLen * 0.6 ? cut : maxLen).trim()}…`;
  }
  const [matchStart, matchEnd] = ranges[0];
  if (matchEnd <= Math.floor(maxLen * 0.72)) {
    const cut = clean.lastIndexOf(" ", maxLen);
    return `${clean.slice(0, cut > maxLen * 0.6 ? cut : maxLen).trim()}…`;
  }
  let start = Math.max(0, matchStart - 64);
  if (start > 0) {
    const prevSpace = clean.lastIndexOf(" ", start);
    if (prevSpace > 0 && start - prevSpace < 24) {
      start = prevSpace + 1;
    } else {
      const nextSpace = clean.indexOf(" ", start);
      if (nextSpace > 0 && nextSpace < matchStart) {
        start = nextSpace + 1;
      }
    }
  }
  let end = Math.min(clean.length, start + maxLen);
  if (end < clean.length) {
    const lastSpace = clean.lastIndexOf(" ", end);
    if (lastSpace > matchEnd && lastSpace > start + maxLen * 0.6) {
      end = lastSpace;
    } else if (end < matchEnd) {
      end = Math.min(clean.length, matchEnd + 40);
    }
  }
  const prefix = start > 0 ? "…" : "";
  const suffix = end < clean.length ? "…" : "";
  return `${prefix}${clean.slice(start, end).trim()}${suffix}`;
}
function rankOnlineHadithResults(items, query) {
  const normQuery = normalizeArabic(query).replace(/\s+/g, " ").trim();
  if (!normQuery || items.length <= 1) return items;
  const queryTokens = normQuery.split(" ").filter((t) => t.length >= 2);
  return items.map((item, idx) => {
    const normText = normalizeArabic(item.hadithText || "").replace(/\s+/g, " ");
    const normTitle = normalizeArabic(item.title || "").replace(/\s+/g, " ");
    let score = 0;
    if (normText.includes(normQuery)) {
      score += 1e3;
    }
    if (normTitle.includes(normQuery)) {
      score += 600;
    }
    if (score === 0 && queryTokens.length > 0) {
      let matched = 0;
      for (const tok of queryTokens) {
        if (normText.includes(tok) || normTitle.includes(tok)) {
          matched += 1;
        }
      }
      score += matched * 50;
    }
    return { item, idx, score };
  }).sort((a, b) => b.score - a.score || a.idx - b.idx).map((entry) => entry.item);
}
const HADITH_BOOKS = [
  {
    id: "nawawi40",
    title: "الأربعون النووية",
    author: "الإمام يحيى بن شرف النووي",
    approxCount: 42,
    filename: "nawawi40.json",
    downloadUrl: "https://raw.githubusercontent.com/AhmedBaset/hadith-json/refs/heads/main/db/by_book/forties/nawawi40.json",
    isAsset: true,
    assetPath: "/data/nawawi40.json"
  },
  {
    id: "qudsi40",
    title: "الأربعون القدسية",
    author: "جمع الأحاديث القدسية الصحيحة",
    approxCount: 40,
    filename: "qudsi40.json",
    downloadUrl: "https://raw.githubusercontent.com/AhmedBaset/hadith-json/refs/heads/main/db/by_book/forties/qudsi40.json",
    isAsset: false
  },
  {
    id: "riyad",
    title: "رياض الصالحين",
    author: "الإمام يحيى بن شرف النووي",
    approxCount: 1896,
    filename: "riyad_assalihin.json",
    downloadUrl: "https://raw.githubusercontent.com/AhmedBaset/hadith-json/refs/heads/main/db/by_book/other_books/riyad_assalihin.json",
    isAsset: false
  },
  {
    id: "bukhari",
    title: "صحيح البخاري",
    author: "الإمام محمد بن إسماعيل البخاري",
    approxCount: 7277,
    filename: "bukhari.json",
    downloadUrl: "https://raw.githubusercontent.com/AhmedBaset/hadith-json/refs/heads/main/db/by_book/the_9_books/bukhari.json",
    isAsset: false
  },
  {
    id: "muslim",
    title: "صحيح مسلم",
    author: "الإمام مسلم بن الحجاج القشيري",
    approxCount: 7459,
    filename: "muslim.json",
    downloadUrl: "https://raw.githubusercontent.com/AhmedBaset/hadith-json/refs/heads/main/db/by_book/the_9_books/muslim.json",
    isAsset: false
  },
  {
    id: "abudawud",
    title: "سنن أبي داود",
    author: "الإمام سليمان بن الأشعث السجستاني",
    approxCount: 5274,
    filename: "abudawud.json",
    downloadUrl: "https://raw.githubusercontent.com/AhmedBaset/hadith-json/refs/heads/main/db/by_book/the_9_books/abudawud.json",
    isAsset: false
  },
  {
    id: "tirmidhi",
    title: "جامع الترمذي",
    author: "الإمام محمد بن عيسى الترمذي",
    approxCount: 3956,
    filename: "tirmidhi.json",
    downloadUrl: "https://raw.githubusercontent.com/AhmedBaset/hadith-json/refs/heads/main/db/by_book/the_9_books/tirmidhi.json",
    isAsset: false
  },
  {
    id: "nasai",
    title: "سنن النسائي",
    author: "الإمام أحمد بن شعيب النسائي",
    approxCount: 5758,
    filename: "nasai.json",
    downloadUrl: "https://raw.githubusercontent.com/AhmedBaset/hadith-json/refs/heads/main/db/by_book/the_9_books/nasai.json",
    isAsset: false
  },
  {
    id: "ibnmajah",
    title: "سنن ابن ماجه",
    author: "الإمام محمد بن يزيد ابن ماجه",
    approxCount: 4341,
    filename: "ibnmajah.json",
    downloadUrl: "https://raw.githubusercontent.com/AhmedBaset/hadith-json/refs/heads/main/db/by_book/the_9_books/ibnmajah.json",
    isAsset: false
  },
  {
    id: "malik",
    title: "موطأ مالك",
    author: "الإمام مالك بن أنس",
    approxCount: 1858,
    filename: "malik.json",
    downloadUrl: "https://raw.githubusercontent.com/AhmedBaset/hadith-json/refs/heads/main/db/by_book/the_9_books/malik.json",
    isAsset: false
  },
  {
    id: "darimi",
    title: "سنن الدارمي",
    author: "الإمام عبد الله بن عبد الرحمن الدارمي",
    approxCount: 3503,
    filename: "darimi.json",
    downloadUrl: "https://raw.githubusercontent.com/AhmedBaset/hadith-json/refs/heads/main/db/by_book/the_9_books/darimi.json",
    isAsset: false
  },
  {
    id: "ahmed",
    title: "مسند أحمد",
    author: "الإمام أحمد بن حنبل",
    approxCount: 27647,
    filename: "ahmed.json",
    downloadUrl: "https://raw.githubusercontent.com/AhmedBaset/hadith-json/refs/heads/main/db/by_book/the_9_books/ahmed.json",
    isAsset: false
  }
];
function parseHadithBook(jsonString, bookId, fallbackTitle = "كتاب") {
  var _a, _b;
  const rootMap = JSON.parse(jsonString);
  const bookTitle = ((_b = (_a = rootMap.metadata) == null ? void 0 : _a.arabic) == null ? void 0 : _b.title) ?? fallbackTitle;
  const chapterMap = /* @__PURE__ */ new Map();
  if (rootMap.chapters) {
    for (const ch of rootMap.chapters) {
      chapterMap.set(ch.id, {
        id: ch.id ?? 0,
        title: ch.arabic,
        hadiths: []
      });
    }
  }
  if (rootMap.hadiths) {
    for (const h of rootMap.hadiths) {
      const hadith = {
        id: h.id ?? 0,
        number: h.idInBook ?? h.id ?? 0,
        chapterId: h.chapterId ?? 0,
        bookId: h.bookId ?? 0,
        text: h.arabic,
        narrator: null
      };
      let chapter = chapterMap.get(hadith.chapterId);
      if (!chapter) {
        chapter = { id: hadith.chapterId, title: "أحاديث الكتاب", hadiths: [] };
        chapterMap.set(hadith.chapterId, chapter);
      }
      chapter.hadiths.push(hadith);
    }
  }
  const sortedChapters = Array.from(chapterMap.values()).sort((a, b) => a.id - b.id);
  return { id: bookId, title: bookTitle, chapters: sortedChapters };
}
const parsedBookCache = /* @__PURE__ */ new Map();
const rawAssetCache = /* @__PURE__ */ new Map();
const bookIdNumericMap = new Map(HADITH_BOOKS.map((b, idx) => [b.id, idx + 1]));
function getBookMetaById(bookId) {
  return HADITH_BOOKS.find((b) => b.id === bookId);
}
const hadithDownloadManager = {
  books: HADITH_BOOKS,
  async isBookAvailable(book) {
    if (book.isAsset && book.assetPath) {
      return true;
    }
    const content = await idbGet(STORES.HADITH_BOOKS, book.id);
    return Boolean(content);
  },
  async getActiveBooks() {
    const active = [];
    for (const book of HADITH_BOOKS) {
      if (await this.isBookAvailable(book)) {
        active.push(book);
      }
    }
    return active;
  },
  async getBookContent(book) {
    if (book.isAsset && book.assetPath) {
      const cachedRaw = rawAssetCache.get(book.id);
      if (cachedRaw) return cachedRaw;
      const res = await fetch(book.assetPath);
      if (!res.ok) {
        throw new Error("تعذر قراءة الكتاب المدمج محلياً.");
      }
      const contentType = res.headers.get("content-type") || "";
      if (contentType.includes("text/html")) {
        throw new Error("تعذر العثور على ملف الكتاب المدمج.");
      }
      const text = await res.text();
      rawAssetCache.set(book.id, text);
      return text;
    }
    const content = await idbGet(STORES.HADITH_BOOKS, book.id);
    if (!content) {
      throw new Error("الكتاب غير محمل. يرجى تحميله أولاً.");
    }
    return content;
  },
  async loadParsedBook(book) {
    const cached = parsedBookCache.get(book.id);
    if (cached) return cached;
    const raw = await this.getBookContent(book);
    const numId = bookIdNumericMap.get(book.id) ?? 1;
    const parsed = parseHadithBook(raw, numId, book.title);
    parsedBookCache.set(book.id, parsed);
    return parsed;
  },
  async deleteBook(bookId) {
    const meta = getBookMetaById(bookId);
    if (meta == null ? void 0 : meta.isAsset) {
      return;
    }
    parsedBookCache.delete(bookId);
    await idbDelete(STORES.HADITH_BOOKS, bookId);
  },
  async getFileSize(url) {
    try {
      const res = await fetch(url, { method: "HEAD" });
      const len = res.headers.get("content-length");
      if (len) {
        const bytes = parseInt(len, 10);
        if (bytes > 0) {
          return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
        }
      }
      return "";
    } catch {
      return "";
    }
  },
  async downloadBookWithProgress(book, onProgress) {
    const res = await fetch(book.downloadUrl);
    if (!res.ok) {
      throw new Error(`فشل التحميل: الخادم لا يستجيب (كود ${res.status})`);
    }
    const contentLength = parseInt(res.headers.get("content-length") || "0", 10);
    if (!res.body) {
      const text2 = await res.text();
      await idbSet(STORES.HADITH_BOOKS, book.id, text2);
      parsedBookCache.delete(book.id);
      onProgress(1);
      return;
    }
    const reader = res.body.getReader();
    const chunks = [];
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
    const blob = new Blob(chunks, { type: "application/json" });
    const text = await blob.text();
    try {
      const parsed = JSON.parse(text);
      if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.hadiths)) {
        throw new Error("بيانات الكتاب المحمّل غير مكتملة.");
      }
    } catch {
      throw new Error("ملف الكتاب المحمّل تالف أو غير صالح. حاول إعادة التحميل.");
    }
    await idbSet(STORES.HADITH_BOOKS, book.id, text);
    parsedBookCache.delete(book.id);
    onProgress(1);
  },
  async getHadithOfDay() {
    const starterMeta = getBookMetaById("nawawi40");
    if (!starterMeta) return null;
    try {
      const book = await this.loadParsedBook(starterMeta);
      const flat = [];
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
        chapter: picked.chapter
      };
    } catch {
      return null;
    }
  },
  async searchDownloadedBooks(query, bookIdFilter) {
    const q = normalizeArabic(query).replace(/\s+/g, " ");
    if (!q) return [];
    const results = [];
    const active = await this.getActiveBooks();
    const targets = bookIdFilter && bookIdFilter !== "all" ? active.filter((b) => b.id === bookIdFilter) : active;
    for (const meta of targets) {
      try {
        const book = await this.loadParsedBook(meta);
        for (const ch of book.chapters) {
          for (const h of ch.hadiths) {
            if (normalizeArabic(h.text).replace(/\s+/g, " ").includes(q)) {
              results.push({
                hadith: h,
                bookId: meta.id,
                bookTitle: book.title || meta.title,
                chapterId: ch.id,
                chapterTitle: ch.title,
                chapter: ch
              });
              if (results.length >= 100) return results;
            }
          }
        }
      } catch {
      }
    }
    return results;
  }
};
const hadithPrefsStorage = {
  getLastRead() {
    try {
      const raw = localStorage.getItem(storageService.keys.HADITH_LAST_READ);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (typeof parsed.bookId !== "string" || typeof parsed.chapterId !== "number" || typeof parsed.hadithNumber !== "number") {
        return null;
      }
      return {
        bookId: parsed.bookId,
        bookTitle: String(parsed.bookTitle || ""),
        chapterId: parsed.chapterId,
        chapterTitle: String(parsed.chapterTitle || ""),
        hadithNumber: parsed.hadithNumber,
        updatedAt: typeof parsed.updatedAt === "number" ? parsed.updatedAt : Date.now()
      };
    } catch {
      return null;
    }
  },
  saveLastRead(entry) {
    try {
      localStorage.setItem(
        storageService.keys.HADITH_LAST_READ,
        JSON.stringify({ ...entry, updatedAt: Date.now() })
      );
    } catch {
    }
  },
  getFontSize() {
    try {
      const raw = localStorage.getItem(storageService.keys.HADITH_FONT_SIZE);
      const val = raw ? parseInt(raw, 10) : 20;
      if (!Number.isFinite(val)) return 20;
      return Math.min(30, Math.max(16, val));
    } catch {
      return 20;
    }
  },
  saveFontSize(size) {
    const clamped = Math.min(30, Math.max(16, Math.round(size)));
    try {
      localStorage.setItem(storageService.keys.HADITH_FONT_SIZE, String(clamped));
    } catch {
    }
  },
  getShowIsnadDefault() {
    try {
      return localStorage.getItem(storageService.keys.HADITH_SHOW_ISNAD) === "true";
    } catch {
      return false;
    }
  },
  saveShowIsnadDefault(show) {
    try {
      localStorage.setItem(storageService.keys.HADITH_SHOW_ISNAD, String(show));
    } catch {
    }
  }
};
const favoriteHadithStorage = {
  getFavorites() {
    try {
      const raw = localStorage.getItem(storageService.keys.FAVORITE_HADITHS);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },
  isFavorite(text) {
    return this.getFavorites().some((item) => item.text === text);
  },
  toggleFavorite(item) {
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
  }
};
export {
  hadithDownloadManager as a,
  favoriteHadithStorage as b,
  splitHadithIsnad as c,
  formatHadithForShare as d,
  buildHadithSnippet as e,
  formatHadithCountLabel as f,
  getBookMetaById as g,
  hadithPrefsStorage as h,
  splitHadithTextForHighlight as i,
  cleanHadithDisplayWhitespace as j,
  rankOnlineHadithResults as r,
  splitByHighlightQuery as s
};
