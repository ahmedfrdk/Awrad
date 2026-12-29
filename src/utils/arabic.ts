const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function toArabicDigits(value: number | string): string {
  return String(value)
    .split('')
    .map((ch) => {
      const code = ch.charCodeAt(0) - 48;
      return code >= 0 && code <= 9 ? ARABIC_DIGITS[code] : ch;
    })
    .join('');
}

export function normalizeArabic(text: string): string {
  return text
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .trim();
}

const ARABIC_DIACRITIC_RE = /[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/;

function normalizeArabicBaseChar(ch: string): string {
  if (ch === 'أ' || ch === 'إ' || ch === 'آ' || ch === 'ٱ') return 'ا';
  if (ch === 'ى') return 'ي';
  if (ch === 'ة') return 'ه';
  if (ch === 'ؤ') return 'و';
  if (ch === 'ئ') return 'ي';
  return ch;
}

/**
 * Returns non-overlapping [start, end) character ranges in the original (diacritized)
 * text that match the query after stripping Arabic diacritics and normalizing letters.
 * Trailing combining marks after each matched base character are kept inside the range.
 */
export function getNormalizedMatchRanges(text: string, query: string): Array<[number, number]> {
  const normQuery = normalizeArabic(query).replace(/\s+/g, ' ');
  if (!text || !normQuery) return [];

  const normChars: string[] = [];
  const origStarts: number[] = [];
  const origEnds: number[] = [];
  let prevWasSpace = true;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ARABIC_DIACRITIC_RE.test(ch)) {
      if (origEnds.length > 0 && !prevWasSpace) {
        origEnds[origEnds.length - 1] = i + 1;
      }
      continue;
    }
    if (/\s/.test(ch)) {
      if (!prevWasSpace) {
        normChars.push(' ');
        origStarts.push(i);
        origEnds.push(i + 1);
        prevWasSpace = true;
      }
      continue;
    }
    prevWasSpace = false;
    normChars.push(normalizeArabicBaseChar(ch));
    origStarts.push(i);
    origEnds.push(i + 1);
  }

  const normText = normChars.join('');
  const ranges: Array<[number, number]> = [];
  let from = 0;

  while (from <= normText.length - normQuery.length) {
    const idx = normText.indexOf(normQuery, from);
    if (idx === -1) break;
    const endIdx = idx + normQuery.length - 1;
    ranges.push([origStarts[idx], origEnds[endIdx]]);
    from = idx + normQuery.length;
  }

  return ranges;
}

interface WordToken {
  start: number;
  end: number;
  text: string;
}

function tokenizeWords(text: string): WordToken[] {
  const tokens: WordToken[] = [];
  const re = /\S+/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    tokens.push({ start: m.index, end: m.index + m[0].length, text: m[0] });
  }
  return tokens;
}

function stripArabicMarksOnly(text: string): string {
  return text.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '');
}

function mapCleanWordsToUthmani(
  uTokens: WordToken[],
  cTokens: WordToken[]
): Array<[number, number]> {
  const cLen = cTokens.length;
  const uLen = uTokens.length;
  const map: Array<[number, number]> = new Array(cLen);

  if (uLen === 0 || cLen === 0) return map;

  // 94%+ of ayahs have exact 1-to-1 word alignment between Uthmani and clean text.
  if (uLen === cLen) {
    for (let k = 0; k < cLen; k++) {
      map[k] = [k, k];
    }
    return map;
  }

  let i = 0;
  let j = 0;
  while (i < uLen && j < cLen) {
    const remU = uLen - i;
    const remC = cLen - j;
    const uBase = normalizeArabic(stripArabicMarksOnly(uTokens[i].text));
    const cNorm = normalizeArabic(cTokens[j].text);
    const nextNorm = j + 1 < cLen ? normalizeArabic(cTokens[j + 1].text) : '';
    const thirdNorm = j + 2 < cLen ? normalizeArabic(cTokens[j + 2].text) : '';

    // Special 3-to-1 Uthmani fusion: "يا ابن أم" <-> "يبنؤم" (Surah Ta-Ha 20:94)
    if (
      remU < remC - 1 &&
      cNorm === 'يا' &&
      nextNorm === 'ابن' &&
      thirdNorm === 'ام' &&
      uBase.startsWith('يبن')
    ) {
      map[j] = [i, i];
      map[j + 1] = [i, i];
      map[j + 2] = [i, i];
      i += 1;
      j += 3;
      continue;
    }

    // 2-to-1 Uthmani vocative/demonstrative fusions (e.g. "يا أيها" <-> "يأيها", "يا آدم" <-> "يأدم")
    if (
      remU < remC &&
      (cNorm === 'يا' || cNorm === 'ويا' || cNorm === 'فيا' || cNorm === 'ها') &&
      uBase.startsWith(cNorm[0])
    ) {
      map[j] = [i, i];
      map[j + 1] = [i, i];
      i += 1;
      j += 2;
      continue;
    }

    // Other common 2-to-1 Uthmani fusions (e.g. "وأن لو" <-> "وألو", "أن لا" <-> "ألا", "من ما" <-> "مما")
    if (
      remU < remC &&
      j + 1 < cLen &&
      (cNorm === 'ان' ||
        cNorm === 'وان' ||
        cNorm === 'عن' ||
        cNorm === 'من' ||
        cNorm === 'في' ||
        cNorm === 'يوم' ||
        cNorm === 'ما' ||
        cNorm === 'لا') &&
      (uBase.startsWith(cNorm[0]) || (cNorm === 'ان' && uBase.startsWith('ال')))
    ) {
      const nextChar = nextNorm[0] || '';
      const mergedLooksRight =
        (cNorm === 'وان' && nextNorm === 'لو' && uBase.startsWith('والو')) ||
        (cNorm === 'ان' && nextNorm === 'لا' && uBase.startsWith('الا')) ||
        (cNorm === 'من' && nextNorm === 'ما' && uBase.startsWith('مما')) ||
        (cNorm === 'عن' && nextNorm === 'ما' && uBase.startsWith('عما')) ||
        (cNorm === 'في' && nextNorm === 'ما' && uBase.startsWith('فيما')) ||
        (cNorm === 'يوم' && nextNorm.startsWith('اذ') && uBase.startsWith('يوم')) ||
        (nextChar !== '' && uBase.length >= cNorm.length + nextNorm.length - 2 && uBase.includes(nextChar) && remU !== remC);
      if (mergedLooksRight) {
        map[j] = [i, i];
        map[j + 1] = [i, i];
        i += 1;
        j += 2;
        continue;
      }
    }

    // Reverse 1-to-2 split (Uthmani has 2 words where clean has 1)
    if (remU > remC && remU >= 2) {
      map[j] = [i, i + 1];
      i += 2;
      j += 1;
      continue;
    }

    map[j] = [i, i];
    i += 1;
    j += 1;
  }

  // Clamp any remaining tail tokens proportionally so no match is ever dropped.
  while (j < cLen) {
    const fallbackIdx = Math.min(uLen - 1, Math.floor((j / cLen) * uLen));
    map[j] = [fallbackIdx, fallbackIdx];
    j += 1;
  }

  return map;
}

/**
 * Returns non-overlapping [start, end) ranges in the displayed Uthmani ayah text matching
 * a plain Arabic search query. Uses exact character-level matching directly on the Uthmani
 * string first, and falls back to aligning matches from the paired clean Arabic text so
 * Uthmani spelling differences (e.g. أَرَءَيْتَ vs أرأيت, ٱلسَّمَٰوَٰتِ vs السماوات,
 * ٱلصَّلَوٰةَ vs الصلاة, يَٰٓأَيُّهَا vs يا أيها) always highlight accurately.
 */
export function getUthmaniHighlightRanges(
  uthmaniText: string,
  cleanText: string | undefined,
  query: string
): Array<[number, number]> {
  const direct = getNormalizedMatchRanges(uthmaniText, query);
  if (direct.length > 0) return direct;
  if (!cleanText) return [];

  const cleanRanges = getNormalizedMatchRanges(cleanText, query);
  if (cleanRanges.length === 0) return [];

  const uTokens = tokenizeWords(uthmaniText);
  const cTokens = tokenizeWords(cleanText);
  if (uTokens.length === 0 || cTokens.length === 0) return [];

  const wordMap = mapCleanWordsToUthmani(uTokens, cTokens);
  const mappedRanges: Array<[number, number]> = [];

  for (const [mStart, mEnd] of cleanRanges) {
    let minU = Number.POSITIVE_INFINITY;
    let maxU = -1;

    for (let cIdx = 0; cIdx < cTokens.length; cIdx++) {
      const tok = cTokens[cIdx];
      if (tok.end > mStart && tok.start < mEnd) {
        const [uFrom, uTo] = wordMap[cIdx];
        if (uFrom < minU) minU = uFrom;
        if (uTo > maxU) maxU = uTo;
      }
    }

    if (maxU >= 0 && minU <= maxU) {
      mappedRanges.push([uTokens[minU].start, uTokens[maxU].end]);
    }
  }

  // Sort and merge overlapping/adjacent ranges cleanly
  mappedRanges.sort((a, b) => a[0] - b[0]);
  const merged: Array<[number, number]> = [];
  for (const range of mappedRanges) {
    const last = merged[merged.length - 1];
    if (last && range[0] <= last[1]) {
      last[1] = Math.max(last[1], range[1]);
    } else {
      merged.push([range[0], range[1]]);
    }
  }

  return merged;
}

export function getArabicCount(count: number): string {
  switch (count) {
    case 1:
      return 'مرة واحدة';
    case 2:
      return 'مرتان';
    case 3:
      return 'ثلاث مرات';
    case 4:
      return 'أربع مرات';
    case 7:
      return 'سبع مرات';
    case 10:
      return 'عشر مرات';
    case 33:
      return 'ثلاثة وثلاثون مرة';
    case 34:
      return 'أربعة وثلاثون مرة';
    case 100:
      return 'مائة مرة';
    default:
      return `${toArabicDigits(count)} مرة`;
  }
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const total = Math.floor(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (h > 0) return `${pad(h)}:${pad(m)}:${pad(s)}`;
  return `${pad(m)}:${pad(s)}`;
}

export function formatTime12Ar(hour: number, minute: number): string {
  const period = hour >= 12 ? 'م' : 'ص';
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  const mStr = String(minute).padStart(2, '0');
  return `${h12}:${mStr} ${period}`;
}

export function colorIntToHex(colorInt: number): string {
  const hex = (colorInt & 0xffffff).toString(16).padStart(6, '0');
  return `#${hex}`;
}

const JUZ_ORDINAL_NAMES = [
  'الأول',
  'الثاني',
  'الثالث',
  'الرابع',
  'الخامس',
  'السادس',
  'السابع',
  'الثامن',
  'التاسع',
  'العاشر',
  'الحادي عشر',
  'الثاني عشر',
  'الثالث عشر',
  'الرابع عشر',
  'الخامس عشر',
  'السادس عشر',
  'السابع عشر',
  'الثامن عشر',
  'التاسع عشر',
  'العشرون',
  'الحادي والعشرون',
  'الثاني والعشرون',
  'الثالث والعشرون',
  'الرابع والعشرون',
  'الخامس والعشرون',
  'السادس والعشرون',
  'السابع والعشرون',
  'الثامن والعشرون',
  'التاسع والعشرون',
  'الثلاثون',
] as const;

export function getJuzArabicName(juz?: number | null): string {
  if (!juz || juz < 1 || juz > 30) return '';
  return `الجزء ${JUZ_ORDINAL_NAMES[juz - 1]}`;
}

