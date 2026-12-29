export type TajweedRuleCode =
  | 'h'
  | 's'
  | 'l'
  | 'n'
  | 'p'
  | 'o'
  | 'm'
  | 'q'
  | 't'
  | 'g'
  | 'a'
  | 'u'
  | 'w'
  | 'c'
  | 'f'
  | 'i'
  | 'd';

export interface TajweedSegment {
  text: string;
  rule?: TajweedRuleCode;
}

export interface TajweedRuleMeta {
  code: TajweedRuleCode;
  label: string;
  lightColor: string;
  darkColor: string;
  group: 'ghunnah' | 'madd' | 'qalqalah' | 'tafkhim' | 'ikhfa' | 'idgham' | 'iqlab' | 'silent';
}

export const TAJWEED_LIGHT_PALETTE = {
  maddNecessary: '#D62839',
  maddObligatory: '#DF3A7E',
  maddPermissible: '#EA761A',
  maddNatural: '#C99A2E',
  ghunnah: '#189A4B',
  silent: '#8E97A2',
  tafkhim: '#1E68A8',
  qalqalah: '#1EA0DE',
} as const;

export const TAJWEED_DARK_PALETTE = {
  maddNecessary: '#FB7185',
  maddObligatory: '#F472B6',
  maddPermissible: '#FBBF24',
  maddNatural: '#FCD34D',
  ghunnah: '#4ADE80',
  silent: '#7D8590',
  tafkhim: '#60A5FA',
  qalqalah: '#38BDF8',
} as const;

export const TAJWEED_RULES: Record<TajweedRuleCode, TajweedRuleMeta> = {
  // Ghunnah & Ikhfa & Idgham with Ghunnah & Iqlab meem — luminous emerald green
  g: { code: 'g', label: 'غنّة حركتان', lightColor: TAJWEED_LIGHT_PALETTE.ghunnah, darkColor: TAJWEED_DARK_PALETTE.ghunnah, group: 'ghunnah' },
  a: { code: 'a', label: 'إدغام بغنّة', lightColor: TAJWEED_LIGHT_PALETTE.ghunnah, darkColor: TAJWEED_DARK_PALETTE.ghunnah, group: 'idgham' },
  w: { code: 'w', label: 'إدغام شفوي بغنّة', lightColor: TAJWEED_LIGHT_PALETTE.ghunnah, darkColor: TAJWEED_DARK_PALETTE.ghunnah, group: 'idgham' },
  f: { code: 'f', label: 'إخفاء حقيقي', lightColor: TAJWEED_LIGHT_PALETTE.ghunnah, darkColor: TAJWEED_DARK_PALETTE.ghunnah, group: 'ikhfa' },
  c: { code: 'c', label: 'إخفاء شفوي', lightColor: TAJWEED_LIGHT_PALETTE.ghunnah, darkColor: TAJWEED_DARK_PALETTE.ghunnah, group: 'ikhfa' },
  i: { code: 'i', label: 'إقلاب', lightColor: TAJWEED_LIGHT_PALETTE.ghunnah, darkColor: TAJWEED_DARK_PALETTE.ghunnah, group: 'iqlab' },
  // Madd rules — crimson (6), rose-magenta (4-5), bright orange (2/4/6), warm gold (2)
  m: { code: 'm', label: 'مدّ ٦ حركات لزوماً', lightColor: TAJWEED_LIGHT_PALETTE.maddNecessary, darkColor: TAJWEED_DARK_PALETTE.maddNecessary, group: 'madd' },
  o: { code: 'o', label: 'مدّ واجب ٤ أو ٥ حركات', lightColor: TAJWEED_LIGHT_PALETTE.maddObligatory, darkColor: TAJWEED_DARK_PALETTE.maddObligatory, group: 'madd' },
  p: { code: 'p', label: 'مدّ ٢ أو ٤ أو ٦ جوازاً', lightColor: TAJWEED_LIGHT_PALETTE.maddPermissible, darkColor: TAJWEED_DARK_PALETTE.maddPermissible, group: 'madd' },
  n: { code: 'n', label: 'مدّ حركتان', lightColor: TAJWEED_LIGHT_PALETTE.maddNatural, darkColor: TAJWEED_DARK_PALETTE.maddNatural, group: 'madd' },
  // Tafkhim (heavy letters خ ص ض غ ط ق ظ) — clear royal blue (clearly distinct from black ink & Qalqalah sky blue)
  t: { code: 't', label: 'تفخيم', lightColor: TAJWEED_LIGHT_PALETTE.tafkhim, darkColor: TAJWEED_DARK_PALETTE.tafkhim, group: 'tafkhim' },
  // Qalqalah (قطب جد ساكنة) — bright cerulean blue
  q: { code: 'q', label: 'قلقلة', lightColor: TAJWEED_LIGHT_PALETTE.qalqalah, darkColor: TAJWEED_DARK_PALETTE.qalqalah, group: 'qalqalah' },
  // Idgham without ghunnah & silent letters — light muted slate gray
  u: { code: 'u', label: 'إدغام بلا غنّة', lightColor: TAJWEED_LIGHT_PALETTE.silent, darkColor: TAJWEED_DARK_PALETTE.silent, group: 'idgham' },
  d: { code: 'd', label: 'إدغام متجانسين/متقاربين', lightColor: TAJWEED_LIGHT_PALETTE.silent, darkColor: TAJWEED_DARK_PALETTE.silent, group: 'idgham' },
  h: { code: 'h', label: 'همزة الوصل', lightColor: TAJWEED_LIGHT_PALETTE.silent, darkColor: TAJWEED_DARK_PALETTE.silent, group: 'silent' },
  l: { code: 'l', label: 'لام شمسية', lightColor: TAJWEED_LIGHT_PALETTE.silent, darkColor: TAJWEED_DARK_PALETTE.silent, group: 'silent' },
  s: { code: 's', label: 'حرف يُكتب ولا يُلفظ', lightColor: TAJWEED_LIGHT_PALETTE.silent, darkColor: TAJWEED_DARK_PALETTE.silent, group: 'silent' },
};

export const TAJWEED_LEGEND_GROUPS: Array<{
  label: string;
  shortLabel: string;
  lightColor: string;
  darkColor: string;
  description: string;
}> = [
  { label: 'مدّ ٦ حركات لزوماً', shortLabel: 'مدّ ٦ حركات لزوماً', lightColor: TAJWEED_LIGHT_PALETTE.maddNecessary, darkColor: TAJWEED_DARK_PALETTE.maddNecessary, description: 'المد اللازم الكلمي والحرفي ست حركات' },
  { label: 'مدّ واجب ٤ أو ٥ حركات', shortLabel: 'مدّ واجب ٤ أو ٥ حركات', lightColor: TAJWEED_LIGHT_PALETTE.maddObligatory, darkColor: TAJWEED_DARK_PALETTE.maddObligatory, description: 'المد المتصل الواجب عند التقاء حرف المد بالهمز' },
  { label: 'مدّ ٢ أو ٤ أو ٦ جوازاً', shortLabel: 'مدّ ٢ أو ٤ أو ٦ جوازاً', lightColor: TAJWEED_LIGHT_PALETTE.maddPermissible, darkColor: TAJWEED_DARK_PALETTE.maddPermissible, description: 'المد المنفصل والمد العارض للسكون' },
  { label: 'مدّ حركتان', shortLabel: 'مدّ حركتان', lightColor: TAJWEED_LIGHT_PALETTE.maddNatural, darkColor: TAJWEED_DARK_PALETTE.maddNatural, description: 'المد الطبيعي ومدّ الصلة الصغرى' },
  { label: 'إخفاء، ومواقع الغنّة (حركتان)', shortLabel: 'إخفاء، ومواقع الغنّة (حركتان)', lightColor: TAJWEED_LIGHT_PALETTE.ghunnah, darkColor: TAJWEED_DARK_PALETTE.ghunnah, description: 'النون والميم المشددتان، والإخفاء الحقيقي والشفوي، والإدغام بغنّة، وميم الإقلاب' },
  { label: 'إدغام، وما لا يُلفظ', shortLabel: 'إدغام، وما لا يُلفظ', lightColor: TAJWEED_LIGHT_PALETTE.silent, darkColor: TAJWEED_DARK_PALETTE.silent, description: 'همزة الوصل واللام الشمسية والحروف الساقطة لفظاً والإدغام بلا غنّة' },
  { label: 'تفخيم', shortLabel: 'تفخيم', lightColor: TAJWEED_LIGHT_PALETTE.tafkhim, darkColor: TAJWEED_DARK_PALETTE.tafkhim, description: 'حروف الاستعلاء والراء المفخّمة' },
  { label: 'قلقلة', shortLabel: 'قلقلة', lightColor: TAJWEED_LIGHT_PALETTE.qalqalah, darkColor: TAJWEED_DARK_PALETTE.qalqalah, description: 'حروف (ق ط ب ج د) حال سكونها' },
];

/** Exact 4-column × 2-row horizontal strip matching the official QCF V4 / Dar Al-Ma'rifah Tajweed Mushaf */
export const TAJWEED_LEGEND_COLUMNS: Array<{
  id: string;
  compactWidth: string;
  rows: Array<{ label: string; shortMobile: string; lightColor: string; darkColor: string }>;
}> = [
  {
    id: 'madd-long',
    compactWidth: '1.12fr',
    rows: [
      { label: 'مدّ ٦ حركات لزوماً', shortMobile: 'مدّ ٦ حركات لزوماً', lightColor: TAJWEED_LIGHT_PALETTE.maddNecessary, darkColor: TAJWEED_DARK_PALETTE.maddNecessary },
      { label: 'مدّ واجب ٤ أو ٥ حركات', shortMobile: 'مدّ واجب ٤ أو ٥', lightColor: TAJWEED_LIGHT_PALETTE.maddObligatory, darkColor: TAJWEED_DARK_PALETTE.maddObligatory },
    ],
  },
  {
    id: 'madd-short',
    compactWidth: '1.08fr',
    rows: [
      { label: 'مدّ ٢ أو ٤ أو ٦ جوازاً', shortMobile: 'مدّ ٢ أو ٤ أو ٦', lightColor: TAJWEED_LIGHT_PALETTE.maddPermissible, darkColor: TAJWEED_DARK_PALETTE.maddPermissible },
      { label: 'مدّ حركتان', shortMobile: 'مدّ حركتان', lightColor: TAJWEED_LIGHT_PALETTE.maddNatural, darkColor: TAJWEED_DARK_PALETTE.maddNatural },
    ],
  },
  {
    id: 'ghunnah-idgham',
    compactWidth: '1.38fr',
    rows: [
      { label: 'إخفاء، ومواقع الغنّة (حركتان)', shortMobile: 'إخفاء ومواقع الغنّة', lightColor: TAJWEED_LIGHT_PALETTE.ghunnah, darkColor: TAJWEED_DARK_PALETTE.ghunnah },
      { label: 'إدغام، وما لا يُلفظ', shortMobile: 'إدغام وما لا يُلفظ', lightColor: TAJWEED_LIGHT_PALETTE.silent, darkColor: TAJWEED_DARK_PALETTE.silent },
    ],
  },
  {
    id: 'tafkhim-qalqalah',
    compactWidth: '0.58fr',
    rows: [
      { label: 'تفخيم', shortMobile: 'تفخيم', lightColor: TAJWEED_LIGHT_PALETTE.tafkhim, darkColor: TAJWEED_DARK_PALETTE.tafkhim },
      { label: 'قلقلة', shortMobile: 'قلقلة', lightColor: TAJWEED_LIGHT_PALETTE.qalqalah, darkColor: TAJWEED_DARK_PALETTE.qalqalah },
    ],
  },
];

function isLeadingVowelMark(code: number): boolean {
  return (
    (code >= 0x064b && code <= 0x065f) ||
    code === 0x0670 ||
    (code >= 0x06df && code <= 0x06e4) ||
    code === 0x06e7 ||
    code === 0x06e8 ||
    (code >= 0x06ea && code <= 0x06ed)
  );
}

function isPureCombiningMarks(text: string): boolean {
  if (!text) return false;
  for (let i = 0; i < text.length; i += 1) {
    if (!isLeadingVowelMark(text.charCodeAt(i))) return false;
  }
  return true;
}

function isMaddRule(rule?: TajweedRuleCode): boolean {
  return rule === 'm' || rule === 'o' || rule === 'p' || rule === 'n';
}

function isArabicBaseLetter(code: number): boolean {
  return (
    (code >= 0x0621 && code <= 0x063a) ||
    (code >= 0x0641 && code <= 0x064a) ||
    code === 0x066e ||
    code === 0x066f ||
    code === 0x0671 ||
    code === 0x06d5
  );
}

function endsWithArabicChar(text: string): boolean {
  if (!text) return false;
  const code = text.charCodeAt(text.length - 1);
  return (
    (code >= 0x0621 && code <= 0x064a) ||
    (code >= 0x064b && code <= 0x065f) ||
    code === 0x0670 ||
    (code >= 0x066e && code <= 0x06d5) ||
    (code >= 0x06fa && code <= 0x06fc) ||
    code === 0x06ff
  );
}

/**
 * Strips stray invisible ZWNJ characters, collapses accidental double spaces,
 * and normalizes legacy Al-Quran Cloud / Dar Al-Ma'rifah codepoints:
 *  - U+0672 (ٲ wavy hamza alef) -> U+0670 (ٰ standard Quranic superscript dagger alef)
 *  - U+066E + U+0670 (ٮٰ) -> U+0649 + U+0670 (ىٰ standard alef maksura + dagger alef)
 * This prevents broken glyphs / dotted circles across Amiri Quran, Scheherazade New, and Noto Naskh.
 */
function normalizeTajweedChunk(text: string): string {
  return text
    .replace(/\u200C/g, '')
    .replace(/\u0672/g, '\u0670')
    .replace(/\u066E\u0670/g, '\u0649\u0670')
    .replace(/[ \u00A0]{2,}/g, ' ');
}

function isPauseMark(code: number): boolean {
  return code >= 0x06d6 && code <= 0x06dc;
}

function appendSegment(
  segments: TajweedSegment[],
  rawText: string,
  rule?: TajweedRuleCode
): void {
  const text = normalizeTajweedChunk(rawText);
  if (!text) return;
  appendPlainOrRuled(segments, text, rule);
}

function appendPlainOrRuled(
  segments: TajweedSegment[],
  rawText: string,
  rule?: TajweedRuleCode
): void {
  let text = rawText;
  if (!text) return;

  if (segments.length > 0 && rule !== segments[segments.length - 1].rule) {
    const prev = segments[segments.length - 1];

    // Special case: a natural madd run consisting ONLY of combining marks including dagger alef
    // (e.g. ذ[n[َٲ]]لِكُمْ, تَر[n[َٲ]]ضَيْتُم, بِأَمْو[n[َٲ]]لِكُم). Do NOT pull the preceding consonant
    // into the ochre/gold span (keeps consonants plain ink like the printed Dar Al-Ma'rifah Mushaf)
    // and do NOT swallow the dagger alef back into the plain segment.
    if (rule && isMaddRule(rule) && isPureCombiningMarks(text) && text.includes('\u0670')) {
      const last = segments[segments.length - 1];
      if (last && last.rule === rule) {
        last.text += text;
      } else {
        segments.push({ text, rule });
      }
      return;
    }

    // If any segment starts with leading combining marks (vowels, maddah ٓ, etc.),
    // attach those marks back onto the preceding Arabic character so no <span> ever starts with
    // an unattached combining mark (preventing dotted circles & keeping maddah colored with its letter).
    let split = 0;
    while (split < text.length && isLeadingVowelMark(text.charCodeAt(split))) {
      split += 1;
    }
    if (split > 0 && endsWithArabicChar(prev.text)) {
      prev.text += text.slice(0, split);
      text = text.slice(split);
      if (!text) return;
    }
  }

  // Coalesce adjacent segments sharing the same rule (or plain uncolored text)
  const last = segments[segments.length - 1];
  if (last && last.rule === rule) {
    last.text += text;
  } else {
    segments.push(rule ? { text, rule } : { text });
  }
}

/** Emphatic letters (حروف الاستعلاء — خص ضغط قظ), always heavy (مفخّمة) in Hafs 'an 'Asim */
const TAFKHIM_LETTERS = new Set(['خ', 'ص', 'ض', 'غ', 'ط', 'ق', 'ظ']);

interface GraphemeCluster {
  text: string;
  base: string;
}

/** Splits an Arabic string into base-character clusters keeping all combining marks glued to their base */
function splitGraphemeClusters(text: string): GraphemeCluster[] {
  const clusters: GraphemeCluster[] = [];
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const code = ch.charCodeAt(0);
    if (clusters.length > 0 && (isLeadingVowelMark(code) || isPauseMark(code))) {
      clusters[clusters.length - 1].text += ch;
    } else {
      clusters.push({ text: ch, base: ch });
    }
  }
  return clusters;
}

function pushCoalesced(out: TajweedSegment[], text: string, rule?: TajweedRuleCode): void {
  if (!text) return;
  const last = out[out.length - 1];
  if (last && last.rule === rule) {
    last.text += text;
  } else {
    out.push(rule ? { text, rule } : { text });
  }
}

function hasTanween(text: string): boolean {
  return text.includes('\u064B') || text.includes('\u064C') || text.includes('\u064D');
}

function isTanweenCarrier(base: string, prevText: string): boolean {
  return (base === 'ا' || base === 'ى' || base === 'ة') && hasTanween(prevText);
}

/**
 * Refines parsed API segments to match the authentic Dar Al-Ma'rifah Tajweed Mushaf rules:
 *  - `f` / `c` (Ikhfa): color ONLY the noon/tanween/meem green; leave the following trigger letter unruled.
 *  - `i` (Iqlab): silent/converted noon is gray (`s`), small meem `ۢ` is green (`g`), following `ب` is unruled.
 *  - `u` (Idgham without ghunnah): noon/tanween is gray (`u`); following `ل`/`ر` is unruled.
 *  - `a` / `w` (Idgham with ghunnah): noon/tanween/first-meem is gray (`u`); assimilated letter is green.
 *  - Plain unruled emphatic letters (خ ص ض غ ط ق ظ) receive deep navy Tafkhim (`t`).
 * Higher-priority rules (Qalqalah sky blue on قْ/طْ, silent, madd, ghunnah) are never overwritten.
 */
function refineTajweedSegments(rawSegments: TajweedSegment[]): TajweedSegment[] {
  const refined: TajweedSegment[] = [];

  for (const seg of rawSegments) {
    if (seg.rule === 'f' || seg.rule === 'c' || seg.rule === 'u') {
      const clusters = splitGraphemeClusters(seg.text);
      let letterCount = 0;
      let firstPart = '';
      let restPart = '';
      for (const cl of clusters) {
        const isSpace = /^\s+$/.test(cl.base);
        const isLetter = isArabicBaseLetter(cl.base.charCodeAt(0));
        if (letterCount === 0) {
          firstPart += cl.text;
          if (isLetter) letterCount = 1;
        } else if (restPart === '' && isLetter && isTanweenCarrier(cl.base, firstPart)) {
          firstPart += cl.text;
        } else {
          if (isSpace && restPart === '') {
            firstPart += cl.text;
          } else {
            restPart += cl.text;
            if (isLetter) letterCount += 1;
          }
        }
      }
      if (letterCount >= 2 && restPart) {
        pushCoalesced(refined, firstPart, seg.rule);
        // Process released trigger letter through tafkhim pass (e.g. ق in مِن قَبْلِكُمْ)
        pushWithTafkhim(refined, restPart);
        continue;
      }
      pushCoalesced(refined, seg.text, seg.rule);
      continue;
    }

    if (seg.rule === 'i') {
      // Iqlab: e.g. `ِنۢ ب` -> `ِن` gray (`s`), small meem `ۢ` green (`g`), `ب` plain
      const meemIdx = seg.text.indexOf('\u06E2');
      if (meemIdx >= 0) {
        const before = seg.text.slice(0, meemIdx);
        const after = seg.text.slice(meemIdx + 1);
        pushCoalesced(refined, before, 's');
        pushCoalesced(refined, '\u06E2', 'g');
        if (after) pushWithTafkhim(refined, after);
        continue;
      }
      // Fallback: keep noon/tanween green and release following `ب`
      const clusters = splitGraphemeClusters(seg.text);
      let seenLetter = false;
      let firstPart = '';
      let restPart = '';
      for (const cl of clusters) {
        const isLetter = isArabicBaseLetter(cl.base.charCodeAt(0));
        if (!seenLetter) {
          firstPart += cl.text;
          if (isLetter) seenLetter = true;
        } else {
          restPart += cl.text;
        }
      }
      pushCoalesced(refined, firstPart, 'g');
      if (restPart) pushWithTafkhim(refined, restPart);
      continue;
    }

    if (seg.rule === 'a' || seg.rule === 'w') {
      // Idgham with ghunnah: first letter (noon/tanween/meem) is gray (`u`); assimilated letter is green
      const clusters = splitGraphemeClusters(seg.text);
      let letterCount = 0;
      let firstPart = '';
      let secondPart = '';
      for (const cl of clusters) {
        const isLetter = isArabicBaseLetter(cl.base.charCodeAt(0));
        if (letterCount === 0) {
          firstPart += cl.text;
          if (isLetter) letterCount = 1;
        } else if (secondPart === '' && isLetter && isTanweenCarrier(cl.base, firstPart)) {
          firstPart += cl.text;
        } else if (/^\s+$/.test(cl.base) && secondPart === '') {
          firstPart += cl.text;
        } else {
          secondPart += cl.text;
          if (isLetter) letterCount += 1;
        }
      }
      if (letterCount >= 2 && secondPart) {
        pushCoalesced(refined, firstPart, 'u');
        pushCoalesced(refined, secondPart, seg.rule);
        continue;
      }
      pushCoalesced(refined, seg.text, seg.rule);
      continue;
    }

    if (!seg.rule) {
      pushWithTafkhim(refined, seg.text);
      continue;
    }

    pushCoalesced(refined, seg.text, seg.rule);
  }

  return separatePauseMarks(refined);
}

/** Ensures Quranic pause/stop marks (ۖ ۗ ۘ ۙ ۚ ۛ ۜ) always render in plain ink after rule refinement */
function separatePauseMarks(segments: TajweedSegment[]): TajweedSegment[] {
  const out: TajweedSegment[] = [];
  for (const seg of segments) {
    if (!seg.rule) {
      pushCoalesced(out, seg.text, undefined);
      continue;
    }
    let chunk = '';
    for (let k = 0; k < seg.text.length; k += 1) {
      const ch = seg.text[k];
      if (isPauseMark(ch.charCodeAt(0))) {
        if (chunk) {
          pushCoalesced(out, chunk, seg.rule);
          chunk = '';
        }
        pushCoalesced(out, ch, undefined);
      } else {
        chunk += ch;
      }
    }
    if (chunk) {
      pushCoalesced(out, chunk, seg.rule);
    }
  }
  return out;
}

function pushWithTafkhim(out: TajweedSegment[], text: string): void {
  const clusters = splitGraphemeClusters(text);
  for (const cl of clusters) {
    if (TAFKHIM_LETTERS.has(cl.base)) {
      pushCoalesced(out, cl.text, 't');
    } else {
      pushCoalesced(out, cl.text, undefined);
    }
  }
}

/**
 * Parses official Al-Quran Cloud `quran-tajweed` bracket markup including nested rules such as:
 *   `وَلْيَصْفَح[o[ُوٓ[s[اْ]‌ۗ]`
 *   `ذ[n[َٲ]لِكَ [h:11[ٱ]لْكِتَ[n[ـٰ]بُ لَا رَيْبَ‌ۛ فِيهِ‌ۛ هُ[u:12[دًى ل]ِّلْمُتَّق[p[ِي]نَ`
 * Strictly preserves every single Arabic character while stripping only markup brackets/ids and stray ZWNJs,
 * then refines colors to match the authentic 8-color Dar Al-Ma'rifah Tajweed Mushaf (including Tafkhim).
 */
export function parseTajweedText(raw: string): TajweedSegment[] {
  const segments: TajweedSegment[] = [];
  const ruleStack: Array<TajweedRuleCode | undefined> = [];
  let i = 0;
  let buffer = '';

  const flushBuffer = () => {
    if (buffer.length > 0) {
      const activeRule = ruleStack.length > 0 ? ruleStack[ruleStack.length - 1] : undefined;
      appendSegment(segments, buffer, activeRule);
      buffer = '';
    }
  };

  while (i < raw.length) {
    if (raw[i] === '[' && i + 1 < raw.length) {
      const codeChar = raw[i + 1];
      if (/[a-z]/.test(codeChar)) {
        // Skip optional `:digits` id before inner `[`
        let j = i + 2;
        if (raw[j] === ':') {
          j += 1;
          while (j < raw.length && /[0-9]/.test(raw[j])) j += 1;
        }
        if (raw[j] === '[') {
          flushBuffer();
          const rule = codeChar in TAJWEED_RULES ? (codeChar as TajweedRuleCode) : undefined;
          ruleStack.push(rule);
          i = j + 1;
          continue;
        }
      }
    }

    if (raw[i] === ']' && ruleStack.length > 0) {
      flushBuffer();
      ruleStack.pop();
      i += 1;
      continue;
    }

    buffer += raw[i];
    i += 1;
  }

  flushBuffer();
  return refineTajweedSegments(segments);
}

export function getTajweedColor(rule: TajweedRuleCode | undefined, isDark: boolean): string | undefined {
  if (!rule) return undefined;
  const meta = TAJWEED_RULES[rule];
  return isDark ? meta.darkColor : meta.lightColor;
}

export function stripTajweedMarkup(raw: string): string {
  return parseTajweedText(raw)
    .map((s) => s.text)
    .join('');
}
