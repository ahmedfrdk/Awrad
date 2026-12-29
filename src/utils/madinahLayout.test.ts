import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMadinahPageLayout,
  buildMadinahPageLayoutFromCompact,
  getQcfTajweedFontUrl,
  getQcfV2FontUrl,
  QdcRawVerse,
} from './madinahLayout';

test('Page 1 (Al-Fatihah) places Surah header without separate duplicate Basmala', () => {
  const sample: QdcRawVerse[] = [
    {
      verse_key: '1:1',
      words: [
        { char_type_name: 'word', code_v1: 'A', line_number: 2 },
        { char_type_name: 'end', code_v1: 'B', line_number: 2 },
      ],
    },
    {
      verse_key: '1:2',
      words: [{ char_type_name: 'word', code_v1: 'C', line_number: 3 }],
    },
  ];
  const layout = buildMadinahPageLayout(1, sample);
  assert.ok(layout);
  assert.equal(layout.isSpecialOpening, true);
  assert.equal(layout.fontFamily, 'QCF_P001');
  assert.equal(layout.rows[0].type, 'surah-header');
  assert.equal(layout.rows[0].surah, 1);
  assert.equal(layout.rows.some((r) => r.type === 'basmala'), false);
  assert.equal(layout.rows.filter((r) => r.type === 'text').length, 2);
});

test('Page 187 (Surah At-Tawbah) includes Surah header and omits Basmala', () => {
  const sample: QdcRawVerse[] = [
    {
      verse_key: '8:75',
      words: [{ char_type_name: 'word', code_v1: 'X', line_number: 1 }],
    },
    {
      verse_key: '9:1',
      words: [
        { char_type_name: 'word', code_v1: 'Y', line_number: 3 },
        { char_type_name: 'end', code_v1: 'Z', line_number: 3 },
      ],
    },
  ];
  const layout = buildMadinahPageLayout(187, sample);
  assert.ok(layout);
  const header = layout.rows.find((r) => r.type === 'surah-header');
  assert.ok(header);
  assert.equal(header.surah, 9);
  assert.equal(header.lineNumber, 2);
  assert.equal(layout.rows.some((r) => r.type === 'basmala'), false);
});

test('Page 604 (3 surahs) assigns exact header and Basmala slots for 112, 113, 114', () => {
  const sample: QdcRawVerse[] = [
    { verse_key: '112:1', words: [{ char_type_name: 'word', code_v1: '1', line_number: 3 }] },
    { verse_key: '112:4', words: [{ char_type_name: 'end', code_v1: '2', line_number: 4 }] },
    { verse_key: '113:1', words: [{ char_type_name: 'word', code_v1: '3', line_number: 7 }] },
    { verse_key: '113:3', words: [{ char_type_name: 'word', code_v1: '4', line_number: 8 }] },
    { verse_key: '113:5', words: [{ char_type_name: 'end', code_v1: '5', line_number: 9 }] },
    { verse_key: '114:1', words: [{ char_type_name: 'word', code_v1: '6', line_number: 12 }] },
    { verse_key: '114:3', words: [{ char_type_name: 'word', code_v1: '7', line_number: 13 }] },
    { verse_key: '114:5', words: [{ char_type_name: 'word', code_v1: '8', line_number: 14 }] },
    { verse_key: '114:6', words: [{ char_type_name: 'end', code_v1: '9', line_number: 15 }] },
  ];
  const layout = buildMadinahPageLayout(604, sample);
  assert.ok(layout);
  assert.equal(layout.totalLines, 15);
  assert.deepEqual(
    layout.rows.map((r) => r.type),
    [
      'surah-header',
      'basmala',
      'text',
      'text',
      'surah-header',
      'basmala',
      'text',
      'text',
      'text',
      'surah-header',
      'basmala',
      'text',
      'text',
      'text',
      'text',
    ]
  );
  const headers = layout.rows.filter((r) => r.type === 'surah-header');
  assert.deepEqual(
    headers.map((h) => h.surah),
    [112, 113, 114]
  );
});

test('Returns null on empty verse list', () => {
  assert.equal(buildMadinahPageLayout(1, []), null);
});

test('Edition v2 uses QCF2 font family and prefers code_v2 tokens', () => {
  const sample: QdcRawVerse[] = [
    {
      verse_key: '4:24',
      words: [
        { char_type_name: 'word', code_v1: 'OLD', code_v2: 'NEW_V2', line_number: 1 },
        { char_type_name: 'end', code_v1: 'OLD_E', code_v2: 'END_V2', line_number: 1 },
      ],
    },
  ];
  const layout = buildMadinahPageLayout(82, sample, 'v2');
  assert.ok(layout);
  assert.equal(layout.fontFamily, 'QCF2_P082');
  const firstRow = layout.rows[0];
  assert.equal(firstRow.type, 'text');
  if (firstRow.type === 'text') {
    assert.equal(firstRow.tokens[0].code, 'NEW_V2');
    assert.equal(firstRow.tokens[1].code, 'END_V2');
  }
});

test('QCF V2 and QCF V4 font URLs resolve locally under /mushaf', () => {
  assert.equal(getQcfV2FontUrl(82), '/mushaf/v2/p82.woff2');
  assert.equal(getQcfTajweedFontUrl(82), '/mushaf/v4/p82.woff2');
});

test('buildMadinahPageLayoutFromCompact reconstructs exact Surah header, Basmala, and ayah tokens', () => {
  const compact = {
    '3': [
      [112, 1, 'G1', 0] as [number, number, string, 0 | 1],
      [112, 1, 'G2', 1] as [number, number, string, 0 | 1],
    ],
    '4': [[112, 2, 'G3', 1] as [number, number, string, 0 | 1]],
  };
  const v2Layout = buildMadinahPageLayoutFromCompact(604, compact, 'v2');
  assert.ok(v2Layout);
  assert.equal(v2Layout.fontFamily, 'QCF2_P604');
  assert.deepEqual(
    v2Layout.rows.map((r) => r.type),
    ['surah-header', 'basmala', 'text', 'text']
  );
  const v4Layout = buildMadinahPageLayoutFromCompact(604, compact, 'v4');
  assert.ok(v4Layout);
  assert.equal(v4Layout.fontFamily, 'QCF4_P604');
});

test('public/mushaf/layouts-v2.json has zero misplaced words across all 604 pages and 6,236 ayahs', async () => {
  const fs = await import('node:fs');
  const data = JSON.parse(fs.readFileSync('public/mushaf/layouts-v2.json', 'utf8')) as Record<
    string,
    Record<string, Array<[number, number, string, 0 | 1]>>
  >;
  const endVerses = new Set<string>();
  let lastGlobalScore = -1;

  for (let p = 1; p <= 604; p++) {
    const pageObj = data[String(p)];
    assert.ok(pageObj, `Missing page ${p}`);
    const lineNums = Object.keys(pageObj)
      .map(Number)
      .sort((a, b) => a - b);
    let prevCode = -1;
    let prevScore = -1;
    let pageMin = Infinity;
    let pageMax = -1;

    for (const ln of lineNums) {
      for (const [s, a, code, isEnd] of pageObj[String(ln)]) {
        const score = s * 1000 + a;
        const cp = code.codePointAt(0) ?? -1;
        assert.ok(score >= prevScore, `Verse out of order on page ${p} line ${ln}`);
        assert.ok(cp > prevCode, `Glyph code out of order on page ${p} line ${ln}`);
        if (isEnd) endVerses.add(`${s}:${a}`);
        prevScore = score;
        prevCode = cp;
        pageMin = Math.min(pageMin, score);
        pageMax = Math.max(pageMax, score);
      }
    }
    assert.ok(pageMin >= lastGlobalScore, `Page ${p} jumped backward`);
    lastGlobalScore = Math.max(lastGlobalScore, pageMax);
  }

  assert.equal(endVerses.size, 6236);
  // Specifically assert page 564 ends at 68:16 and page 565 starts at 68:17, ends at 68:42
  const p564Last = data['564']['15'];
  const p565First = data['565']['1'];
  const p565Last = data['565']['15'];
  assert.equal(`${p564Last[p564Last.length - 1][0]}:${p564Last[p564Last.length - 1][1]}`, '68:16');
  assert.equal(`${p565First[0][0]}:${p565First[0][1]}`, '68:17');
  assert.equal(`${p565Last[0][0]}:${p565Last[0][1]}`, '68:42');
  assert.equal(`${p565Last[p565Last.length - 1][0]}:${p565Last[p565Last.length - 1][1]}`, '68:42');
});

test('public/mushaf/layouts-v4-overrides.json preserves exact token order and restores 15-line Tajweed pages', async () => {
  const fs = await import('node:fs');
  const base = JSON.parse(fs.readFileSync('public/mushaf/layouts-v2.json', 'utf8')) as Record<
    string,
    Record<string, Array<[number, number, string, 0 | 1]>>
  >;
  const overrides = JSON.parse(
    fs.readFileSync('public/mushaf/layouts-v4-overrides.json', 'utf8')
  ) as Record<string, Record<string, Array<[number, number, string, 0 | 1]>>>;

  const overridePages = Object.keys(overrides).map(Number).sort((a, b) => a - b);
  assert.ok(overridePages.length > 0, 'Expected non-empty V4 layout overrides');

  for (const p of overridePages) {
    assert.ok(p >= 1 && p <= 604, `Invalid page ${p}`);
    const basePage = base[String(p)];
    const ovPage = overrides[String(p)];
    assert.ok(basePage, `Base missing page ${p}`);

    const flatBase = Object.keys(basePage)
      .map(Number)
      .sort((a, b) => a - b)
      .flatMap((ln) => basePage[String(ln)]);
    const flatOv = Object.keys(ovPage)
      .map(Number)
      .sort((a, b) => a - b)
      .flatMap((ln) => ovPage[String(ln)]);

    assert.deepEqual(flatOv, flatBase, `Token mismatch on overridden page ${p}`);
  }

  // All 18 pages that previously lacked line 15 in V2 (no surah header) must now have 15 lines in V4
  const restored15Pages = [
    76, 207, 331, 341, 349, 366, 376, 414, 417, 445, 452, 498, 506, 525, 548, 555, 557, 584,
  ];
  for (const p of restored15Pages) {
    const merged = overrides[String(p)] ?? base[String(p)];
    assert.equal(Object.keys(merged).length, 15, `Page ${p} should have 15 lines in V4`);
  }

  // Verify merged V4 layout still contains all 6,236 unique ayah end markers
  const endVerses = new Set<string>();
  for (let p = 1; p <= 604; p++) {
    const merged = overrides[String(p)] ?? base[String(p)];
    for (const ln of Object.keys(merged)) {
      for (const [s, a, , isEnd] of merged[ln]) {
        if (isEnd) endVerses.add(`${s}:${a}`);
      }
    }
  }
  assert.equal(endVerses.size, 6236);
});
