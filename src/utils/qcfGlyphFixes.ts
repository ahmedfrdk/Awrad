/**
 * Verified upstream KFGQPC / Quran Foundation glyph fix definitions across all 604 pages:
 *
 * - QCF4 (Tajweed & Classic rosettes): All 3,076 hollow box, trapezoid, and oval artifact
 *   layers across 574 pages live exclusively on CPAL palette slot 14 (#000009 light / #fbffff dark).
 *   Setting slot 14 to transparent (`#00000000`) inside `@font-palette-values` eliminates all of
 *   them globally without losing any Tajweed color or requiring monochrome QCF2 fallbacks.
 *
 * - QCF2_V4_SPIKE_FIXES: 4 QCF2 tokens with extreme vertical spikes in Classic mode;
 *   QCF4 (with slot 14 hidden) renders them cleanly in Classic monochrome ink.
 */
export const QCF4_ARTIFACT_PALETTE_INDEX = 14;
export const QCF4_ARTIFACT_OVERRIDE = `${QCF4_ARTIFACT_PALETTE_INDEX} #00000000`;

const QCF2_V4_SPIKE_FIXES: Readonly<Record<number, ReadonlySet<string>>> = {
  // Page 3, Surah Al-Baqarah 2:14 (مَعَكُمْ): upward spike in QCF2
  3: new Set(['\uFCB6']),
  // Page 11, Surah Al-Baqarah 2:72 (فِيهَا صلى): upward spike in QCF2
  11: new Set(['\uFC72\uFC73']),
  // Page 55, Surah Aal-Imran 3:38 (ذُرِّيَّةً): downward spike in QCF2
  55: new Set(['\uFC4C']),
  // Page 101, Surah An-Nisa 4:147 (اللَّهُ): downward spike in QCF2
  101: new Set(['\uFCCA']),
};

export function hasQcfV2SpikeFix(pageNum: number): boolean {
  return QCF2_V4_SPIKE_FIXES[pageNum] !== undefined;
}

export function shouldUseV4GlyphForClassicToken(pageNum: number, code: string): boolean {
  const set = QCF2_V4_SPIKE_FIXES[pageNum];
  if (!set) return false;
  return set.has(code);
}
