import { getNormalizedMatchRanges, normalizeArabic, toArabicDigits } from './arabic';

export interface SplitHadithResult {
  /** Extracted chain of narration (null when absent or unsafe to split). */
  isnad: string | null;
  /** Primary hadith body text (always preserved verbatim if split is ambiguous). */
  matn: string;
  /** Short companion narrator label when cleanly detected (e.g. رضي الله عنه clause). */
  narrator: string | null;
}

const ISNAD_START_RE = /^\s*(و?حَدَّثَنَا|و?حَدَّثَنِي|و?أَخْبَرَنَا|و?أَخْبَرَنِي|و?حَدَّثَني|و?أَنبَأَنَا|عَنْ)\b/;
const ISNAD_START_PLAIN_RE = /^\s*(و?حدثنا|و?حدثني|و?اخبرنا|و?اخبرني|و?انبانا|عن)\s+/;

/**
 * Strips invisible bidi control characters (`\u200F`, `\u200E`, `\u202A-\u202E`)
 * around quotation marks while preserving every Arabic letter and diacritic.
 */
export function cleanHadithDisplayWhitespace(text: string): string {
  return (text || '')
    .replace(/[\u200E\u200F\u202A-\u202E\u2066-\u2069]/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function buildDiacriticIndexMap(text: string): { norm: string; rawEnd: number[] } {
  // Build a stripped string (no tashkeel/tatweel) alongside raw character end indices
  const tashkeelRe = /[\u064B-\u065F\u0670\u0640]/;
  let norm = '';
  const rawEnd: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (tashkeelRe.test(ch)) continue;
    // Normalize alif variants & alif maqsura for reliable matching
    if (ch === 'أ' || ch === 'إ' || ch === 'آ') norm += 'ا';
    else if (ch === 'ى') norm += 'ي';
    else norm += ch;
    rawEnd.push(i + 1);
  }
  return { norm, rawEnd };
}

/**
 * Attempts to extract a concise companion attribution from an Isnad prefix
 * (e.g., "عَنْ أَبِي مُوسَى ـ رضى الله عنه ـ" -> "أَبِي مُوسَى").
 */
function extractNarratorFromPrefix(prefix: string): string | null {
  const { norm, rawEnd } = buildDiacriticIndexMap(prefix);
  const re = /(?:^|\s)(?:عن|سمعت|ان)\s+([^\n،«"]{2,82}?)\s*(?:ـ|-|,|،)?\s*رضي\s+الله\s+عن(?:هما|هم|هن|ها|ه)/;
  const m = re.exec(norm);
  if (!m || typeof m.index !== 'number' || !m[1]) return null;

  const openerLen = m[0].indexOf(m[1]);
  const normStart = m.index + openerLen;
  const normEnd = normStart + m[1].length;
  const rawStartIdx = normStart > 0 ? rawEnd[normStart - 1] : 0;
  let rawEndIdx = rawEnd[normEnd - 1] ?? prefix.length;
  // Include any combining diacritic immediately attached to the final letter
  while (rawEndIdx < prefix.length && /[\u064B-\u065F\u0670]/.test(prefix[rawEndIdx])) {
    rawEndIdx += 1;
  }

  const candidate = prefix
    .slice(rawStartIdx, rawEndIdx)
    .replace(/\s*(?:ـ|-|،|,)\s*$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (candidate.length < 2 || candidate.length > 82) return null;
  return candidate;
}

/**
 * Conservatively separates the Isnad (chain of narration) from the Matn (hadith body)
 * without ever modifying or dropping words from the Prophet's ﷺ speech.
 */
export function splitHadithIsnad(rawText: string): SplitHadithResult {
  const cleaned = cleanHadithDisplayWhitespace(rawText);
  if (!cleaned) return { isnad: null, matn: '', narrator: null };

  const normStart = normalizeArabic(cleaned.slice(0, 60));
  const hasOpener = ISNAD_START_RE.test(cleaned) || ISNAD_START_PLAIN_RE.test(normStart);
  if (!hasOpener) {
    return { isnad: null, matn: cleaned, narrator: null };
  }

  const { norm, rawEnd } = buildDiacriticIndexMap(cleaned);

  // Explicit opening quote index in cleaned text
  const quoteMatch = cleaned.match(/["«“]/);
  const quoteIdx = quoteMatch && typeof quoteMatch.index === 'number' ? quoteMatch.index : -1;

  // Case A: Companion attribution (`رضي الله عنه [على المنبر،] قالت/قال[:]`) — longest alternatives first!
  const companionSpeechRe =
    /رضي\s+الله\s+عن(?:هما|هم|هن|ها|ه)\s*(?:ـ|-|،|,)?\s*(?:ايضا\s+|علي المنبر،?\s*)?(?:قالت|قال|يقول|انها|انه)\s*/;
  const companionMatch = companionSpeechRe.exec(norm);

  if (companionMatch && typeof companionMatch.index === 'number') {
    const endNormIdx = companionMatch.index + companionMatch[0].length;
    let endOfCompanionClause = rawEnd[endNormIdx - 1] ?? cleaned.length;
    // Advance cleanly past any trailing combining marks, colons, commas, or whitespace
    while (
      endOfCompanionClause < cleaned.length &&
      /[\u064B-\u065F\u0670:،,\s]/.test(cleaned[endOfCompanionClause])
    ) {
      endOfCompanionClause += 1;
    }
    const prefixBeforeClause = cleaned.slice(0, endOfCompanionClause).trim();
    const restAfterClause = cleaned.slice(endOfCompanionClause).trim();

    // If `سمعت رسول الله ... يقول : "..."` or `قال: رسول الله ... "..."` immediately follows,
    // move that intro into Isnad so Matn starts cleanly at the quotation mark.
    const restNorm = normalizeArabic(restAfterClause.slice(0, 85));
    const isDirectPropheticIntro =
      /^(سمعت|قال)\s*:?\s*(رسول الله|النبي)/.test(restNorm) && quoteIdx > endOfCompanionClause;

    const splitIdx = isDirectPropheticIntro ? quoteIdx : endOfCompanionClause;
    const isnadCandidate = cleaned.slice(0, splitIdx).replace(/\s*[:،]\s*$/, (m) => m.trim()).trim();
    const matnCandidate = cleaned.slice(splitIdx).trim();

    if (
      isnadCandidate.length >= 16 &&
      matnCandidate.length >= 15 &&
      splitIdx <= Math.floor(cleaned.length * 0.78)
    ) {
      return {
        isnad: isnadCandidate,
        matn: matnCandidate,
        narrator: extractNarratorFromPrefix(prefixBeforeClause),
      };
    }
  }

  // Case B: Fallback split right before the first clear quotation mark when preceded by an Isnad
  if (quoteIdx >= 20 && quoteIdx <= Math.floor(cleaned.length * 0.78)) {
    const isnadCandidate = cleaned.slice(0, quoteIdx).trim();
    const matnCandidate = cleaned.slice(quoteIdx).trim();
    const normIsnad = normalizeArabic(isnadCandidate);
    if (
      matnCandidate.length >= 15 &&
      /(صلى الله عليه وسلم|رسول الله|النبي|قال|يقول|عن )/.test(normIsnad)
    ) {
      return {
        isnad: isnadCandidate,
        matn: matnCandidate,
        narrator: extractNarratorFromPrefix(isnadCandidate),
      };
    }
  }

  return {
    isnad: null,
    matn: cleaned,
    narrator: extractNarratorFromPrefix(cleaned),
  };
}

/**
 * Formats a Hadith count with accurate Arabic grammar and Arabic-Indic numerals.
 */
export function formatHadithCountLabel(count: number): string {
  if (!Number.isFinite(count) || count <= 0) return 'لا توجد أحاديث';
  const n = Math.floor(count);
  if (n === 1) return 'حديث واحد';
  if (n === 2) return 'حديثان';
  if (n >= 3 && n <= 10) return `${toArabicDigits(n)} أحاديث`;
  const lastTwo = n % 100;
  if (lastTwo >= 11 && lastTwo <= 99) return `${toArabicDigits(n)} حديثاً`;
  return `${toArabicDigits(n)} حديث`;
}

/**
 * Deterministic daily hadith picker keyed by local calendar date.
 */
export function getHadithOfDayIndex(total: number, date: Date = new Date()): number {
  if (!Number.isFinite(total) || total <= 0) return 0;
  const startOfYear = new Date(date.getFullYear(), 0, 0);
  const diffDays = Math.floor((date.getTime() - startOfYear.getTime()) / (1000 * 60 * 60 * 24));
  return Math.abs(diffDays + date.getFullYear()) % total;
}

/**
 * Consistent formatter for copying and sharing Hadiths with attribution & number.
 */
export function formatHadithForShare(params: {
  text: string;
  narrator?: string | null;
  number?: number;
  source: string;
}): string {
  const cleanText = cleanHadithDisplayWhitespace(params.text);
  const parts: string[] = [];
  if (params.narrator?.trim()) {
    parts.push(`عن ${params.narrator.trim()}`);
  }
  parts.push(cleanText);
  const footerParts: string[] = [params.source];
  if (params.number !== undefined && params.number > 0) {
    footerParts.push(`رقم ${toArabicDigits(params.number)}`);
  }
  parts.push(`[${footerParts.join(' · ')}]`);
  return parts.join('\n\n');
}

export interface TextHighlightSegment {
  text: string;
  highlighted: boolean;
}

/**
 * Safely splits text into plain and highlighted segments (no raw HTML injection).
 */
export function splitByHighlightQuery(text: string, query: string): TextHighlightSegment[] {
  if (!text) return [];
  const ranges = getNormalizedMatchRanges(text, query);
  if (ranges.length === 0) return [{ text, highlighted: false }];

  const segments: TextHighlightSegment[] = [];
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

function isWordStartBoundary(text: string, index: number): boolean {
  if (index <= 0) return true;
  return ARABIC_WORD_BOUNDARY_BEFORE_RE.test(text[index - 1]);
}

function mergeRanges(ranges: Array<[number, number]>): Array<[number, number]> {
  if (ranges.length <= 1) return ranges;
  const sorted = [...ranges].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const merged: Array<[number, number]> = [];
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

/**
 * Returns non-overlapping [start, end) ranges in `text` matching `query`.
 * Prefers exact contiguous normalized phrase matches (including prefixes as the user types).
 * When no contiguous phrase match exists for a multi-word query, falls back to matching
 * individual query words (using start-of-word boundaries for short 2-char words like "لا"/"من"
 * so they never highlight inside unrelated words such as "الإسلام").
 */
export function getHadithHighlightRanges(text: string, query: string): Array<[number, number]> {
  if (!text) return [];
  const trimmed = query.trim();
  if (!trimmed) return [];

  const exact = getNormalizedMatchRanges(text, trimmed);
  if (exact.length > 0) return exact;

  const rawTokens = trimmed
    .split(/\s+/)
    .map((t) => t.replace(/^[«»"'“”.,،:؛()\-–—!?؟]+|[«»"'“”.,،:؛()\-–—!?؟]+$/g, ''))
    .filter((t) => normalizeArabic(t).length >= 2);

  if (rawTokens.length <= 1) return [];

  const seen = new Set<string>();
  const collected: Array<[number, number]> = [];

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

/**
 * Safely splits Hadith text into plain and highlighted segments using smart phrase/token matching.
 */
export function splitHadithTextForHighlight(text: string, query: string): TextHighlightSegment[] {
  if (!text) return [];
  const ranges = getHadithHighlightRanges(text, query);
  if (ranges.length === 0) return [{ text, highlighted: false }];

  const segments: TextHighlightSegment[] = [];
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

/**
 * Returns a readable excerpt centered around the first match when a Hadith is longer than `maxLen`,
 * so highlighted search text is always visible inside the result card without blind truncation.
 */
export function buildHadithSnippet(text: string, query: string, maxLen = 240): string {
  const clean = cleanHadithDisplayWhitespace(text);
  if (!clean || clean.length <= maxLen) return clean;

  const ranges = getHadithHighlightRanges(clean, query);
  if (ranges.length === 0) {
    const cut = clean.lastIndexOf(' ', maxLen);
    return `${clean.slice(0, cut > maxLen * 0.6 ? cut : maxLen).trim()}…`;
  }

  const [matchStart, matchEnd] = ranges[0];
  if (matchEnd <= Math.floor(maxLen * 0.72)) {
    const cut = clean.lastIndexOf(' ', maxLen);
    return `${clean.slice(0, cut > maxLen * 0.6 ? cut : maxLen).trim()}…`;
  }

  let start = Math.max(0, matchStart - 64);
  if (start > 0) {
    const prevSpace = clean.lastIndexOf(' ', start);
    if (prevSpace > 0 && start - prevSpace < 24) {
      start = prevSpace + 1;
    } else {
      const nextSpace = clean.indexOf(' ', start);
      if (nextSpace > 0 && nextSpace < matchStart) {
        start = nextSpace + 1;
      }
    }
  }

  let end = Math.min(clean.length, start + maxLen);
  if (end < clean.length) {
    const lastSpace = clean.lastIndexOf(' ', end);
    if (lastSpace > matchEnd && lastSpace > start + maxLen * 0.6) {
      end = lastSpace;
    } else if (end < matchEnd) {
      end = Math.min(clean.length, matchEnd + 40);
    }
  }

  const prefix = start > 0 ? '…' : '';
  const suffix = end < clean.length ? '…' : '';
  return `${prefix}${clean.slice(start, end).trim()}${suffix}`;
}

/**
 * Re-ranks online Hadith search results so exact normalized phrase matches (including mid-typing
 * prefixes like "انما الا" -> "إنما الأعمال") appear first, preserving API order on ties.
 */
export function rankOnlineHadithResults<T extends { title: string; hadithText: string }>(
  items: T[],
  query: string
): T[] {
  const normQuery = normalizeArabic(query).replace(/\s+/g, ' ').trim();
  if (!normQuery || items.length <= 1) return items;

  const queryTokens = normQuery.split(' ').filter((t) => t.length >= 2);

  return items
    .map((item, idx) => {
      const normText = normalizeArabic(item.hadithText || '').replace(/\s+/g, ' ');
      const normTitle = normalizeArabic(item.title || '').replace(/\s+/g, ' ');
      let score = 0;

      if (normText.includes(normQuery)) {
        score += 1000;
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
    })
    .sort((a, b) => b.score - a.score || a.idx - b.idx)
    .map((entry) => entry.item);
}

