import {
  buildMadinahPageLayoutFromCompact,
  CompactPageLines,
  getQcfClassicPaletteName,
  getQcfFontFamily,
  getQcfFontUrl,
  getQcfTajweedFontFamily,
  getQcfTajweedFontUrl,
  getQcfTajweedPaletteName,
  getQcfV2FontFamily,
  getQcfV2FontUrl,
  MadinahEdition,
  MadinahPageLayout,
} from '../utils/madinahLayout';
import { TAJWEED_DARK_PALETTE, TAJWEED_LIGHT_PALETTE } from '../utils/tajweed';

const TOTAL_PAGES = 604;

export const LOCAL_FONT_CACHE_NAMES = {
  v2: 'qcf-v2-local-fonts-cache',
  v4: 'qcf-v4-local-fonts-cache',
} as const;

const layoutMemoryCache = new Map<string, MadinahPageLayout>();
const inFlightLoads = new Map<string, Promise<MadinahPageLayout | null>>();
const inFlightFonts = new Map<string, Promise<boolean>>();
const loadedFontFamilies = new Set<string>();
const registeredPalettes = new Set<string>();

let paletteStyleEl: HTMLStyleElement | null = null;
let allLayoutsPromise: Promise<Record<string, CompactPageLines> | null> | null = null;
let allLayoutsData: Record<string, CompactPageLines> | null = null;
let v4OverridesPromise: Promise<Record<string, CompactPageLines> | null> | null = null;
let v4OverridesData: Record<string, CompactPageLines> | null = null;

function cacheKey(pageNum: number, edition: MadinahEdition): string {
  return `${edition}_p${pageNum}`;
}

async function loadAllLocalLayouts(): Promise<Record<string, CompactPageLines> | null> {
  if (allLayoutsData) return allLayoutsData;
  if (allLayoutsPromise) return allLayoutsPromise;

  allLayoutsPromise = (async () => {
    try {
      const res = await fetch('/mushaf/layouts-v2.json');
      if (!res.ok) return null;
      const data = (await res.json()) as Record<string, CompactPageLines>;
      if (!data || typeof data !== 'object') return null;
      allLayoutsData = data;
      return data;
    } catch {
      return null;
    } finally {
      if (!allLayoutsData) {
        allLayoutsPromise = null;
      }
    }
  })();

  return allLayoutsPromise;
}

async function loadV4LayoutOverrides(): Promise<Record<string, CompactPageLines> | null> {
  if (v4OverridesData) return v4OverridesData;
  if (v4OverridesPromise) return v4OverridesPromise;

  v4OverridesPromise = (async () => {
    try {
      const res = await fetch('/mushaf/layouts-v4-overrides.json');
      if (!res.ok) return null;
      const data = (await res.json()) as Record<string, CompactPageLines>;
      if (!data || typeof data !== 'object') return null;
      v4OverridesData = data;
      return data;
    } catch {
      return null;
    } finally {
      if (!v4OverridesData) {
        v4OverridesPromise = null;
      }
    }
  })();

  return v4OverridesPromise;
}

function getLocalLayout(pageNum: number, edition: MadinahEdition): MadinahPageLayout | null {
  const key = cacheKey(pageNum, edition);
  const existing = layoutMemoryCache.get(key);
  if (existing) return existing;
  if (!allLayoutsData) return null;

  const compact =
    edition === 'v4'
      ? v4OverridesData?.[String(pageNum)] ?? allLayoutsData[String(pageNum)]
      : allLayoutsData[String(pageNum)];
  const built = buildMadinahPageLayoutFromCompact(pageNum, compact, edition);
  if (built) {
    layoutMemoryCache.set(key, built);
  }
  return built;
}

function ensureTajweedPalettes(pageNum: number, family: string): void {
  if (typeof document === 'undefined' || registeredPalettes.has(family)) return;
  if (!paletteStyleEl) {
    paletteStyleEl = document.createElement('style');
    paletteStyleEl.id = 'qcf-v4-tajweed-palettes';
    document.head.appendChild(paletteStyleEl);
  }
  const lightName = getQcfTajweedPaletteName(pageNum, false);
  const darkName = getQcfTajweedPaletteName(pageNum, true);
  const classicLightName = getQcfClassicPaletteName(pageNum, false);
  const classicDarkName = getQcfClassicPaletteName(pageNum, true);
  // Apply richer print-grade Dar Al-Ma'rifah Tajweed shades directly onto the
  // scholarly-verified QCF V4 CPAL slots while keeping ayah rosette slots (10–13) intact.
  // Slot 14 (#000009 / #fbffff) contains 3,076 upstream hollow box/trapezoid/oval artifact
  // layers across 574 pages; setting it to fully transparent removes all of them cleanly
  // while preserving 100% of authentic Tajweed colors without falling back to monochrome QCF2.
  const lightOverrides =
    `1 ${TAJWEED_LIGHT_PALETTE.silent},2 ${TAJWEED_LIGHT_PALETTE.silent},3 ${TAJWEED_LIGHT_PALETTE.maddNecessary},4 ${TAJWEED_LIGHT_PALETTE.maddPermissible},5 ${TAJWEED_LIGHT_PALETTE.maddNatural},6 ${TAJWEED_LIGHT_PALETTE.ghunnah},7 ${TAJWEED_LIGHT_PALETTE.tafkhim},8 ${TAJWEED_LIGHT_PALETTE.qalqalah},9 ${TAJWEED_LIGHT_PALETTE.maddObligatory},14 #00000000,15 ${TAJWEED_LIGHT_PALETTE.silent}`;
  const darkOverrides =
    `1 ${TAJWEED_DARK_PALETTE.silent},2 ${TAJWEED_DARK_PALETTE.silent},3 ${TAJWEED_DARK_PALETTE.maddNecessary},4 ${TAJWEED_DARK_PALETTE.maddPermissible},5 ${TAJWEED_DARK_PALETTE.maddNatural},6 ${TAJWEED_DARK_PALETTE.ghunnah},7 ${TAJWEED_DARK_PALETTE.tafkhim},8 ${TAJWEED_DARK_PALETTE.qalqalah},9 ${TAJWEED_DARK_PALETTE.maddObligatory},14 #00000000,15 ${TAJWEED_DARK_PALETTE.silent}`;
  // Classic heirloom Madinah monochrome ink + burnished gold/lapis rosettes (slot 14 hidden).
  const classicLightOverrides =
    '0 #15120E,1 #15120E,2 #15120E,3 #15120E,4 #15120E,5 #15120E,6 #15120E,7 #15120E,8 #15120E,9 #15120E,10 #1B3B5A,11 #B89143,12 #F6EED9,13 #5B4318,14 #00000000,15 #15120E';
  const classicDarkOverrides =
    '0 #EDF2EF,1 #EDF2EF,2 #EDF2EF,3 #EDF2EF,4 #EDF2EF,5 #EDF2EF,6 #EDF2EF,7 #EDF2EF,8 #EDF2EF,9 #EDF2EF,10 #6CC7B4,11 #B5954E,12 #18221F,13 #E6CB88,14 #00000000,15 #EDF2EF';
  paletteStyleEl.appendChild(
    document.createTextNode(
      `@font-palette-values ${lightName}{font-family:'${family}';base-palette:2;override-colors:${lightOverrides};}` +
        `@font-palette-values ${darkName}{font-family:'${family}';base-palette:1;override-colors:${darkOverrides};}` +
        `@font-palette-values ${classicLightName}{font-family:'${family}';base-palette:2;override-colors:${classicLightOverrides};}` +
        `@font-palette-values ${classicDarkName}{font-family:'${family}';base-palette:1;override-colors:${classicDarkOverrides};}`
    )
  );
  registeredPalettes.add(family);
}

async function ensureFontLoaded(pageNum: number, edition: MadinahEdition): Promise<boolean> {
  const family =
    edition === 'v4'
      ? getQcfTajweedFontFamily(pageNum)
      : edition === 'v2'
      ? getQcfV2FontFamily(pageNum)
      : getQcfFontFamily(pageNum);
  if (loadedFontFamilies.has(family)) {
    if (edition === 'v4') ensureTajweedPalettes(pageNum, family);
    return true;
  }

  if (typeof document === 'undefined' || typeof FontFace === 'undefined') {
    return false;
  }

  const existingFontTask = inFlightFonts.get(family);
  if (existingFontTask) return existingFontTask;

  const task = (async (): Promise<boolean> => {
    try {
      for (const ff of document.fonts) {
        if (ff.family.replace(/['"]/g, '') === family && ff.status === 'loaded') {
          loadedFontFamilies.add(family);
          if (edition === 'v4') ensureTajweedPalettes(pageNum, family);
          return true;
        }
      }

      const url =
        edition === 'v4'
          ? getQcfTajweedFontUrl(pageNum)
          : edition === 'v2'
          ? getQcfV2FontUrl(pageNum)
          : getQcfFontUrl(pageNum);
      const fontFace = new FontFace(family, `url("${url}") format("woff2")`, {
        display: 'block',
      });
      const loaded = await fontFace.load();
      document.fonts.add(loaded);
      loadedFontFamilies.add(family);
      if (edition === 'v4') ensureTajweedPalettes(pageNum, family);
      return true;
    } catch {
      return false;
    } finally {
      inFlightFonts.delete(family);
    }
  })();

  inFlightFonts.set(family, task);
  return task;
}

async function loadEditionPage(
  pageNum: number,
  edition: MadinahEdition
): Promise<MadinahPageLayout | null> {
  if (pageNum < 1 || pageNum > TOTAL_PAGES) return null;

  const key = cacheKey(pageNum, edition);
  const mem = layoutMemoryCache.get(key);
  if (mem && loadedFontFamilies.has(mem.fontFamily)) {
    if (edition === 'v4') ensureTajweedPalettes(pageNum, mem.fontFamily);
    return mem;
  }

  const existing = inFlightLoads.get(key);
  if (existing) return existing;

  const task = (async (): Promise<MadinahPageLayout | null> => {
    try {
      // Load the shared layout bundle, V4 reflow overrides (when rendering Tajweed), and font in parallel
      const [, , fontOk] = await Promise.all([
        loadAllLocalLayouts(),
        edition === 'v4' ? loadV4LayoutOverrides() : Promise.resolve(null),
        ensureFontLoaded(pageNum, edition),
      ]);
      if (!fontOk) return null;

      const layout = getLocalLayout(pageNum, edition);
      return layout;
    } catch {
      return null;
    } finally {
      inFlightLoads.delete(key);
    }
  })();

  inFlightLoads.set(key, task);
  return task;
}

/**
 * Loads locally bundled King Fahd Complex (KFGQPC) 15-line Madinah Mushaf page layouts
 * (`/mushaf/layouts.json`) and matching per-page vector fonts (`/mushaf/v2/` & `/mushaf/v4/`)
 * with zero external internet requests required:
 * - Standard Mushaf: QCF v2 (`code_v2` — refined 1421H/1423H edition)
 * - Tajweed Mushaf: QCF v4 COLRv1 (`code_v2` — scholarly-verified baked colors)
 */
export const madinahPageService = {
  getCached(pageNum: number): MadinahPageLayout | null {
    const layout = layoutMemoryCache.get(cacheKey(pageNum, 'v2'));
    if (!layout) return null;
    return loadedFontFamilies.has(layout.fontFamily) ? layout : null;
  },

  loadPage(pageNum: number): Promise<MadinahPageLayout | null> {
    return loadEditionPage(pageNum, 'v2');
  },

  getCachedTajweed(pageNum: number): MadinahPageLayout | null {
    const layout = layoutMemoryCache.get(cacheKey(pageNum, 'v4'));
    if (!layout) return null;
    if (loadedFontFamilies.has(layout.fontFamily)) {
      ensureTajweedPalettes(pageNum, layout.fontFamily);
      return layout;
    }
    return null;
  },

  loadTajweedPage(pageNum: number): Promise<MadinahPageLayout | null> {
    return loadEditionPage(pageNum, 'v4');
  },

  getCachedLayout(pageNum: number): MadinahPageLayout | null {
    return getLocalLayout(pageNum, 'v2');
  },

  async loadLayoutOnly(pageNum: number): Promise<MadinahPageLayout | null> {
    if (pageNum < 1 || pageNum > TOTAL_PAGES) return null;
    const mem = layoutMemoryCache.get(cacheKey(pageNum, 'v2'));
    if (mem) return mem;
    await loadAllLocalLayouts();
    return getLocalLayout(pageNum, 'v2');
  },

  prefetch(pages: number[]): void {
    for (const p of pages) {
      if (p < 1 || p > TOTAL_PAGES) continue;
      if (this.getCached(p)) continue;
      void this.loadPage(p);
    }
  },

  prefetchTajweed(pages: number[]): void {
    for (const p of pages) {
      if (p < 1 || p > TOTAL_PAGES) continue;
      if (this.getCachedTajweed(p)) continue;
      void this.loadTajweedPage(p);
    }
  },

  /**
   * Quietly preloads the shared Mushaf layout bundle, SurahNames header font,
   * and target + neighbor pages in BOTH Classic V2 and Tajweed V4 so opening
   * either Mushaf or switching between them happens instantaneously.
   */
  preloadAll(targetPage: number, preferredEdition: 'v2' | 'v4' = 'v4'): void {
    if (typeof window === 'undefined') return;
    const clamped = Math.max(1, Math.min(TOTAL_PAGES, targetPage));
    const neighbors = [clamped + 1, clamped - 1].filter(
      (p, idx, arr) => p >= 1 && p <= TOTAL_PAGES && p !== clamped && arr.indexOf(p) === idx
    );

    void document.fonts?.load?.("20px 'SurahNames'").catch(() => undefined);
    void loadAllLocalLayouts();
    void loadV4LayoutOverrides();

    // Warm only the active edition (plus current page V4 rosettes if Classic V2 is active)
    // so startup stays fast and memory-light on mobile devices.
    void loadEditionPage(clamped, preferredEdition);
    if (preferredEdition === 'v2') {
      void loadEditionPage(clamped, 'v4');
    }
    for (const p of neighbors) {
      void loadEditionPage(p, preferredEdition);
    }
  },

  /** Returns how many of the 604 local font files are stored in the browser Cache Storage. */
  async getOfflineCacheStatus(edition: 'v2' | 'v4'): Promise<{ cached: number; total: number }> {
    if (typeof caches === 'undefined') return { cached: 0, total: TOTAL_PAGES };
    try {
      const cache = await caches.open(LOCAL_FONT_CACHE_NAMES[edition]);
      const keys = await cache.keys();
      const prefix = `/mushaf/${edition}/p`;
      const count = keys.filter((req) => req.url.includes(prefix)).length;
      return { cached: Math.min(TOTAL_PAGES, count), total: TOTAL_PAGES };
    } catch {
      return { cached: 0, total: TOTAL_PAGES };
    }
  },

  /**
   * Saves all 604 locally bundled font files for an edition into browser Cache Storage
   * so the installed PWA renders every single page instantaneously even in Airplane Mode.
   */
  async cacheEditionOffline(
    edition: 'v2' | 'v4',
    onProgress?: (done: number, total: number) => void,
    signal?: AbortSignal
  ): Promise<number> {
    if (typeof caches === 'undefined') {
      throw new Error('المتصفح لا يدعم التخزين المحلي للصفحات');
    }

    // Ensure local layout bundle (and Tajweed V4 reflow overrides) are cached too
    await Promise.all([
      loadAllLocalLayouts(),
      edition === 'v4' ? loadV4LayoutOverrides() : Promise.resolve(null),
    ]);
    try {
      const layoutCache = await caches.open('mushaf-layouts-local-v2-cache');
      const existingLayout = await layoutCache.match('/mushaf/layouts-v2.json');
      if (!existingLayout) {
        await layoutCache.add('/mushaf/layouts-v2.json');
      }
      if (edition === 'v4') {
        const existingOverrides = await layoutCache.match('/mushaf/layouts-v4-overrides.json');
        if (!existingOverrides) {
          await layoutCache.add('/mushaf/layouts-v4-overrides.json');
        }
      }
    } catch {
      // Non-fatal
    }

    const cache = await caches.open(LOCAL_FONT_CACHE_NAMES[edition]);
    const getUrl = edition === 'v4' ? getQcfTajweedFontUrl : getQcfV2FontUrl;

    let done = 0;
    let nextPage = 1;
    const concurrency = 8;

    const worker = async () => {
      while (nextPage <= TOTAL_PAGES) {
        if (signal?.aborted) return;
        const p = nextPage++;
        const url = getUrl(p);
        try {
          const hit = await cache.match(url);
          if (!hit) {
            const res = await fetch(url, { signal });
            if (res.ok) {
              await cache.put(url, res);
            }
          }
        } catch {
          if (signal?.aborted) return;
        }
        done++;
        if (done === TOTAL_PAGES || done % 8 === 0) {
          onProgress?.(done, TOTAL_PAGES);
        }
      }
    };

    await Promise.all(Array.from({ length: concurrency }, () => worker()));
    return done;
  },
};
