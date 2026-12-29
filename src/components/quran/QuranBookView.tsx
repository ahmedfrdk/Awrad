import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Columns2,
  EyeOff,
  List,
  Palette,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Square,
  StickyNote,
} from 'lucide-react';
import { HighlightModel, PageSegment, QuranAyah } from '../../types/models';
import { getSurahById } from '../../data/surahsData';
import { IslamicFrame } from '../IslamicFrame';
import { colorIntToHex, getJuzArabicName, toArabicDigits } from '../../utils/arabic';
import { shouldHideAyahInHifz } from '../../utils/hifz';
import { classifyAyahAnnotations } from '../../utils/quranAnnotations';
import { TAJWEED_DARK_PALETTE, TAJWEED_LIGHT_PALETTE, TajweedSegment } from '../../utils/tajweed';
import {
  getQcfClassicPaletteName,
  getQcfTajweedFontFamily,
  getQcfTajweedPaletteName,
  MadinahPageLayout,
} from '../../utils/madinahLayout';
import { shouldUseV4GlyphForClassicToken } from '../../utils/qcfGlyphFixes';
import {
  clampZoomOffset,
  computePinchTransform,
  computeWheelZoomTransform,
  getTouchDistance,
  getTouchMidpoint,
  MAX_ZOOM,
  MIN_ZOOM,
  Point2D,
  RectSize,
  shouldSnapResetZoom,
} from '../../utils/zoomMath';
import { buildTajweedMadinahRows } from '../../utils/tajweedLayout';
import { AyahMarker } from './AyahMarker';
import { BasmalaCalligraphy } from './BasmalaCalligraphy';
import { QuranTajweedText } from './QuranTajweedText';
import { TajweedLegendStrip } from './TajweedLegendStrip';

/** Builds a crisp offline-safe repeating emerald & gold geometric diamond border for the Tajweed edition */
function buildOrnateBorderBg(isDark: boolean): string {
  const bg = isDark ? '%230F3A25' : '%230E723B';
  const gold = isDark ? '%23D9B96D' : '%23D4AF37';
  const teal = isDark ? '%23236B58' : '%23269984';
  const cream = isDark ? '%2318231D' : '%23FFFDF6';
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 16 16'><rect width='16' height='16' fill='${bg}'/><path d='M8 1 L15 8 L8 15 L1 8 Z' fill='${gold}'/><path d='M8 3.2 L12.8 8 L8 12.8 L3.2 8 Z' fill='${teal}'/><path d='M8 5.6 L10.4 8 L8 10.4 L5.6 8 Z' fill='${cream}'/><circle cx='0' cy='0' r='1.6' fill='${gold}'/><circle cx='16' cy='0' r='1.6' fill='${gold}'/><circle cx='0' cy='16' r='1.6' fill='${gold}'/><circle cx='16' cy='16' r='1.6' fill='${gold}'/></svg>`;
  return `url("data:image/svg+xml,${svg}")`;
}

/** Builds a serene heirloom royal lapis-blue & antique gold braided border for the classic Madinah Mushaf */
function buildClassicBorderBg(isDark: boolean): string {
  const lapis = isDark ? '%230E2438' : '%231B3B5A';
  const gold = isDark ? '%23D9B96D' : '%23B89242';
  const slate = isDark ? '%231A3E5E' : '%232A557D';
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 14 14'><rect width='14' height='14' fill='${lapis}'/><rect x='0.5' y='0.5' width='13' height='13' fill='none' stroke='${gold}' stroke-width='0.55' opacity='0.55'/><path d='M7 1.4 L12.6 7 L7 12.6 L1.4 7 Z' fill='none' stroke='${gold}' stroke-width='1.05'/><path d='M7 3.6 L10.4 7 L7 10.4 L3.6 7 Z' fill='${slate}' stroke='${gold}' stroke-width='0.5'/><circle cx='7' cy='7' r='1.2' fill='${gold}'/></svg>`;
  return `url("data:image/svg+xml,${svg}")`;
}

/** Serene ornamental loading indicator matching the active Mushaf frame (shown while a fast-flipped page loads) */
const MushafPageLoader: React.FC<{
  pageNum: number;
  variant: 'classic' | 'tajweed';
  isDark: boolean;
  textColor: string;
  mutedColor: string;
}> = ({ pageNum, variant, isDark, textColor, mutedColor }) => {
  const accent = variant === 'tajweed' ? (isDark ? '#D9B96D' : '#0E723B') : isDark ? '#D9B96D' : '#9A7B3E';
  const secondary =
    variant === 'tajweed' ? (isDark ? '#4ADE80' : '#C9A23D') : isDark ? '#6CC7B4' : '#1B3B5A';
  const trackColor = isDark ? 'rgba(217,185,109,0.16)' : 'rgba(154,123,62,0.16)';

  return (
    <div
      data-mushaf-loader="true"
      aria-live="polite"
      aria-label={`جارٍ تحميل الصفحة ${toArabicDigits(pageNum)}`}
      className="flex-1 w-full h-full flex flex-col items-center justify-center gap-4 select-none px-4"
    >
      <div className="relative flex items-center justify-center w-20 h-20">
        {/* Soft rotating outer ring */}
        <svg
          aria-hidden="true"
          viewBox="0 0 80 80"
          className="absolute inset-0 w-full h-full animate-spin"
          style={{ animationDuration: '2.6s' }}
        >
          <circle
            cx="40"
            cy="40"
            r="35"
            fill="none"
            stroke={trackColor}
            strokeWidth="2"
          />
          <path
            d="M40 5 A35 35 0 0 1 75 40"
            fill="none"
            stroke={accent}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>

        {/* Stationary delicate 8-point Islamic star medallion */}
        <svg
          aria-hidden="true"
          viewBox="0 0 48 48"
          className="w-11 h-11 opacity-90 animate-pulse"
          style={{ animationDuration: '1.8s' }}
        >
          <rect
            x="11"
            y="11"
            width="26"
            height="26"
            rx="1.5"
            fill="none"
            stroke={accent}
            strokeWidth="1.5"
          />
          <rect
            x="11"
            y="11"
            width="26"
            height="26"
            rx="1.5"
            fill="none"
            stroke={secondary}
            strokeWidth="1.35"
            transform="rotate(45 24 24)"
          />
          <circle cx="24" cy="24" r="3" fill={accent} opacity="0.85" />
        </svg>
      </div>

      <div className="flex flex-col items-center gap-1 text-center">
        <span
          className="font-amiri text-[17px] sm:text-[18px] font-bold leading-none tabular-nums"
          style={{ color: textColor }}
        >
          صفحة {toArabicDigits(pageNum)}
        </span>
        <span className="text-[11px] font-medium" style={{ color: mutedColor }}>
          جارٍ تجهيز الصفحة…
        </span>
      </div>
    </div>
  );
};

interface MushafSheetProps {
  pageNum: number;
  segments: PageSegment[];
  madinahLayout: MadinahPageLayout | null;
  fontClassName: string;
  baseLineHeight: number;
  paper: {
    bg: string;
    text: string;
    muted: string;
    border: string;
    frame: string;
    isDark: boolean;
  };
  selectedAyahKey: string | null;
  focusedAyahKey?: string | null;
  playingAyahKey: string | null;
  highlightsByAyah: Map<string, HighlightModel[]>;
  tajweedEnabled: boolean;
  tajweedLayout?: MadinahPageLayout | null;
  tajweedMap?: Map<string, TajweedSegment[]>;
  onSelectAyah: (ayah: QuranAyah) => void;
  onOpenNotePreview?: (ayah: QuranAyah) => void;
  spineSide?: 'left' | 'right' | null;
  isBookmarked?: boolean;
  onOpenTajweedLegend?: () => void;
  onToggleToolbar?: () => void;
  suppressTapRef?: React.MutableRefObject<boolean>;
  cancelLongPressRef?: React.MutableRefObject<(() => void) | null>;
  isLayoutFailed?: boolean;
  hifzHideEnabled?: boolean;
  hifzRevealedKeys?: ReadonlySet<string>;
  onRevealAyah?: (key: string) => void;
}

const LONG_PRESS_MS = 420;
const PRESS_MOVE_CANCEL_PX = 10;
const EMPTY_REVEALED_SET: ReadonlySet<string> = new Set();

/**
 * Single printed Madinah Mushaf page sheet.
 * - Primary mode (Classic QCF V2 & Tajweed QCF V4): renders the exact official
 *   King Fahd Complex 15-line printed page with per-page vector calligraphy & baked rosettes.
 * - Uncached offline fallback: seamlessly fits bundled offline text inside
 *   the exact same ornate double-ruled parchment frame with zero vertical scrolling.
 */
const MushafSheet: React.FC<MushafSheetProps> = React.memo(({
  pageNum,
  segments,
  madinahLayout,
  fontClassName,
  baseLineHeight,
  paper,
  selectedAyahKey,
  focusedAyahKey = null,
  playingAyahKey,
  highlightsByAyah,
  tajweedEnabled,
  tajweedLayout = null,
  tajweedMap,
  onSelectAyah,
  onOpenNotePreview,
  spineSide = null,
  isBookmarked = false,
  onOpenTajweedLegend,
  onToggleToolbar,
  suppressTapRef,
  cancelLongPressRef,
  isLayoutFailed = false,
  hifzHideEnabled = false,
  hifzRevealedKeys = EMPTY_REVEALED_SET,
  onRevealAyah,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [fitFontSize, setFitFontSize] = useState<number>(22);
  const [fitLineHeight, setFitLineHeight] = useState<number>(baseLineHeight);
  const [qcfFontSize, setQcfFontSize] = useState<number>(22);
  const [pressedAyahKey, setPressedAyahKey] = useState<string | null>(null);

  const longPressTimerRef = useRef<number | null>(null);
  const pressOriginRef = useRef<{ x: number; y: number } | null>(null);
  const longPressFiredRef = useRef<boolean>(false);

  const clearLongPress = useCallback(() => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    pressOriginRef.current = null;
    setPressedAyahKey(null);
  }, []);

  useEffect(() => {
    if (cancelLongPressRef) {
      cancelLongPressRef.current = clearLongPress;
    }
    return () => {
      clearLongPress();
      if (cancelLongPressRef && cancelLongPressRef.current === clearLongPress) {
        cancelLongPressRef.current = null;
      }
    };
  }, [cancelLongPressRef, clearLongPress]);

  const markLongPressFired = useCallback(() => {
    longPressFiredRef.current = true;
    window.setTimeout(() => {
      longPressFiredRef.current = false;
    }, 350);
  }, []);

  const getAyahGestureProps = useCallback(
    (ayahObj: QuranAyah | undefined, key: string) => ({
      onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
        if (!ayahObj) return;
        // Right-click is handled by onContextMenu on desktop
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        clearLongPress();
        pressOriginRef.current = { x: e.clientX, y: e.clientY };
        setPressedAyahKey(key);
        longPressTimerRef.current = window.setTimeout(() => {
          longPressTimerRef.current = null;
          pressOriginRef.current = null;
          setPressedAyahKey(null);
          markLongPressFired();
          try {
            navigator.vibrate?.(18);
          } catch {
            // ignore unsupported vibration API
          }
          onSelectAyah(ayahObj);
        }, LONG_PRESS_MS);
      },
      onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
        const origin = pressOriginRef.current;
        if (!origin) return;
        if (
          Math.abs(e.clientX - origin.x) > PRESS_MOVE_CANCEL_PX ||
          Math.abs(e.clientY - origin.y) > PRESS_MOVE_CANCEL_PX
        ) {
          clearLongPress();
        }
      },
      onPointerUp: clearLongPress,
      onPointerCancel: clearLongPress,
      onPointerLeave: clearLongPress,
      onContextMenu: (e: React.MouseEvent<HTMLElement>) => {
        e.preventDefault();
        if (!ayahObj) return;
        if (longPressFiredRef.current) return;
        clearLongPress();
        markLongPressFired();
        onSelectAyah(ayahObj);
      },
      onClick: (e: React.MouseEvent<HTMLElement>) => {
        if (!hifzHideEnabled || !onRevealAyah) return;
        if (shouldHideAyahInHifz(hifzHideEnabled, hifzRevealedKeys, key)) {
          e.stopPropagation();
          e.preventDefault();
          clearLongPress();
          onRevealAyah(key);
        }
      },
    }),
    [clearLongPress, markLongPressFired, onSelectAyah, hifzHideEnabled, hifzRevealedKeys, onRevealAyah]
  );

  // Fast lookup map so tapping any QCF glyph selects the exact QuranAyah object
  const ayahLookup = useMemo(() => {
    const map = new Map<string, QuranAyah>();
    for (const seg of segments) {
      for (const a of seg.ayahs) {
        map.set(`${a.surahNumber}_${a.numberInSurah}`, a);
      }
    }
    return map;
  }, [segments]);

  const useClassicHybrid = !tajweedEnabled && madinahLayout !== null && tajweedLayout !== null;
  const useClassicQcf4 = !tajweedEnabled && tajweedLayout !== null;
  const classicQcfLayout = useClassicHybrid ? madinahLayout : tajweedLayout ?? madinahLayout;
  const useQcfExact = !tajweedEnabled && classicQcfLayout !== null;
  const useQcfTajweedExact = tajweedEnabled && tajweedLayout !== null;
  const activeQcfLayout = useQcfTajweedExact ? tajweedLayout : classicQcfLayout;

  const tajweedRows = useMemo(() => {
    if (!tajweedEnabled || useQcfTajweedExact || !madinahLayout || !tajweedMap || tajweedMap.size === 0) {
      return null;
    }
    return buildTajweedMadinahRows(madinahLayout, tajweedMap);
  }, [tajweedEnabled, useQcfTajweedExact, madinahLayout, tajweedMap]);

  const useTajweedExactLines =
    tajweedEnabled && !useQcfTajweedExact && tajweedRows !== null && tajweedRows.length > 0;

  const firstAyah = segments[0]?.ayahs[0];
  const juzNum = firstAyah?.juz;
  const hizbQuarter = firstAyah?.hizbQuarter;
  const hizbNum = hizbQuarter ? Math.ceil(hizbQuarter / 4) : null;
  const primarySurah = segments[0] ? getSurahById(segments[0].surah) : null;
  const isFatihah = pageNum === 1;
  const isBaqarahStart = pageNum === 2;

  const computeFitQcf = useCallback(() => {
    const container = containerRef.current;
    const content = contentRef.current;
    if (!container || !content || !activeQcfLayout) return;

    const cs = getComputedStyle(container);
    const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
    const padY = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
    // Reserve minimal side margin matching a real printed Mushaf frame
    const sideSafety = container.clientWidth < 500 ? 0 : 6;
    const availW = container.clientWidth - padX - sideSafety;
    const availH = container.clientHeight - padY - 2;
    if (availW <= 40 || availH <= 40) return;

    const textRows = content.querySelectorAll<HTMLElement>('[data-qcf-line="true"]');
    const basmalaRows = content.querySelectorAll<HTMLElement>('[data-qcf-basmala="true"]');
    const rowCount = Math.max(activeQcfLayout.rows.length, activeQcfLayout.isSpecialOpening ? 10 : 15);
    const hasSpecialRows = activeQcfLayout.rows.some(
      (r) => r.type === 'surah-header' || r.type === 'basmala'
    );
    const heightFactor = activeQcfLayout.isSpecialOpening
      ? 1.62
      : hasSpecialRows
      ? 1.66
      : 1.44;
    const maxByHeight = availH / (rowCount * heightFactor);

    let lo = 10;
    let hi = Math.min(44, Math.max(14, maxByHeight * 1.15));
    let best = lo;

    const applyQcfSize = (sz: number) => {
      content.style.fontSize = `${sz}px`;
      const maxBasmalaH = activeQcfLayout.isSpecialOpening ? 48 : 38;
      const basmalaH = Math.max(24, Math.min(maxBasmalaH, sz * 1.62));
      basmalaRows.forEach((b) => {
        const inner = b.firstElementChild as HTMLElement | null;
        if (inner) {
          inner.style.height = `${basmalaH}px`;
        }
      });
    };

    const measureWidest = () => {
      let widest = 0;
      textRows.forEach((row) => {
        const tokens = row.querySelectorAll<HTMLElement>(':scope > span');
        let lineW = row.scrollWidth;
        if (tokens.length > 0) {
          let minL = Infinity;
          let maxR = -Infinity;
          tokens.forEach((t) => {
            const r = t.getBoundingClientRect();
            if (r.width > 0) {
              if (r.left < minL) minL = r.left;
              if (r.right > maxR) maxR = r.right;
            }
          });
          if (maxR > minL) {
            lineW = Math.max(lineW, maxR - minL);
          }
        }
        if (lineW > widest) widest = lineW;
      });
      return widest;
    };

    // Measure intrinsic content height and token widths (ignoring justify-between stretching)
    const prevHeight = content.style.height;
    content.style.height = 'auto';
    textRows.forEach((row) => {
      row.style.width = 'fit-content';
      row.style.justifyContent = 'center';
    });

    for (let i = 0; i < 12; i++) {
      const mid = (lo + hi) / 2;
      applyQcfSize(mid);
      const fitsWidth = measureWidest() <= availW;
      const fitsHeight = content.scrollHeight <= availH;
      if (fitsWidth && fitsHeight) {
        best = mid;
        lo = mid;
      } else {
        hi = mid;
      }
    }

    let finalSize = Math.floor(best * 10) / 10;
    applyQcfSize(finalSize);
    while ((content.scrollHeight > availH || measureWidest() > availW) && finalSize > 10) {
      finalSize = Math.round((finalSize - 0.3) * 10) / 10;
      applyQcfSize(finalSize);
    }
    content.style.height = prevHeight;

    // On real printed Madinah Mushaf pages (both Classic QCF V2 and Tajweed QCF V4),
    // every interior body line justifies flush edge-to-edge even when a wide neighbor line
    // scales the page down below 80% width (e.g. p336 L5, p331 L7, p387 L14), while
    // opening pages and genuine short surah-closing lines stay centered.
    textRows.forEach((row) => {
      if (activeQcfLayout.isSpecialOpening) {
        row.style.width = 'fit-content';
        row.style.justifyContent = 'center';
        return;
      }
      const tokens = row.querySelectorAll<HTMLElement>(':scope > span');
      let naturalW = row.scrollWidth;
      if (tokens.length > 0) {
        let minL = Infinity;
        let maxR = -Infinity;
        tokens.forEach((t) => {
          const r = t.getBoundingClientRect();
          if (r.width > 0) {
            if (r.left < minL) minL = r.left;
            if (r.right > maxR) maxR = r.right;
          }
        });
        if (maxR > minL) naturalW = Math.max(naturalW, maxR - minL);
      }
      const isBeforeSurahHeader =
        row.nextElementSibling?.hasAttribute('data-qcf-surah-header') ?? false;
      const isFinalMushafLine = pageNum === 604 && row === textRows[textRows.length - 1];
      const isShortClosingLine =
        (isBeforeSurahHeader || isFinalMushafLine) && naturalW < availW * 0.8;

      if (tokens.length >= 2 && !isShortClosingLine && naturalW >= availW * 0.65) {
        row.style.width = '100%';
        row.style.justifyContent = 'space-between';
      } else {
        row.style.width = 'fit-content';
        row.style.justifyContent = 'center';
      }
    });

    setQcfFontSize(finalSize);
  }, [activeQcfLayout, pageNum]);

  const computeFitFallback = useCallback(() => {
    const container = containerRef.current;
    const content = contentRef.current;
    if (!container || !content || segments.length === 0) return;

    const cs = getComputedStyle(container);
    const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
    const padY = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
    const innerW = container.clientWidth - padX;
    const maxH = container.clientHeight - padY - 6;
    if (innerW <= 40 || maxH <= 40) return;

    const maxAllowed = isFatihah || isBaqarahStart ? 40 : 31;
    const minAllowed = 11;

    let lo = minAllowed;
    let hi = maxAllowed;
    let best = minAllowed;

    const applySize = (sz: number) => {
      const lh =
        sz < 15.5
          ? Math.min(baseLineHeight, 1.98)
          : sz < 18.5
          ? Math.min(baseLineHeight, 2.08)
          : Math.min(baseLineHeight, 2.2);
      content.style.fontSize = `${sz}px`;
      content.style.lineHeight = `${lh}`;
      const textBlocks = content.querySelectorAll<HTMLElement>('[data-mushaf-text="true"]');
      textBlocks.forEach((el) => {
        el.style.fontSize = `${sz}px`;
        el.style.lineHeight = `${lh}`;
      });
      return lh;
    };

    let chosenLh = baseLineHeight;
    for (let i = 0; i < 11; i++) {
      const mid = (lo + hi) / 2;
      const lh = applySize(mid);
      const textBlocks = content.querySelectorAll<HTMLElement>('[data-mushaf-text="true"]');
      let hasHorizontalOverflow = content.scrollWidth > innerW + 1;
      if (!hasHorizontalOverflow) {
        textBlocks.forEach((el) => {
          if (el.scrollWidth > el.clientWidth + 1) hasHorizontalOverflow = true;
        });
      }
      const fits = content.scrollHeight <= maxH && !hasHorizontalOverflow;
      if (fits) {
        best = mid;
        chosenLh = lh;
        lo = mid;
      } else {
        hi = mid;
      }
    }

    const finalSize = Math.floor(best * 10) / 10;
    applySize(finalSize);
    setFitFontSize(finalSize);
    setFitLineHeight(chosenLh);
  }, [baseLineHeight, isBaqarahStart, isFatihah, segments]);

  const computeFitTajweedLines = useCallback(() => {
    const container = containerRef.current;
    const content = contentRef.current;
    if (!container || !content || !tajweedRows || tajweedRows.length === 0) return;

    const cs = getComputedStyle(container);
    const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
    const padY = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
    const sideSafety = container.clientWidth < 500 ? 6 : 8;
    const availW = container.clientWidth - padX - sideSafety;
    const availH = container.clientHeight - padY - 6;
    if (availW <= 40 || availH <= 40) return;

    const lineEls = content.querySelectorAll<HTMLElement>('[data-tajweed-line="true"]');
    const isSpecialOpening = isFatihah || isBaqarahStart;
    const maxAllowed = isSpecialOpening ? 38 : 30;
    const minAllowed = 10;
    // Keep crisp diacritic clearance without inflating lines past phone height
    const lineLh = Math.min(Math.max(baseLineHeight * 0.72, 1.44), 1.62);

    const prevHeight = content.style.height;
    content.style.height = 'auto';

    let lo = minAllowed;
    let hi = maxAllowed;
    let best = minAllowed;

    for (let i = 0; i < 12; i += 1) {
      const mid = (lo + hi) / 2;
      content.style.fontSize = `${mid}px`;
      content.style.lineHeight = `${lineLh}`;
      const minGapPx = Math.max(3.5, mid * 0.22);

      let widest = 0;
      lineEls.forEach((lineEl) => {
        const toks = lineEl.querySelectorAll<HTMLElement>(':scope > [data-tj-tok="true"]');
        let total = 0;
        toks.forEach((t) => {
          total += t.getBoundingClientRect().width;
        });
        if (toks.length > 1) {
          const isCentered = lineEl.dataset.tjCenter === 'true';
          total += (toks.length - 1) * (isCentered ? Math.max(5, mid * 0.36) : minGapPx);
        }
        if (total > widest) widest = total;
      });

      const fitsWidth = widest <= availW;
      const fitsHeight = content.scrollHeight <= availH;
      if (fitsWidth && fitsHeight) {
        best = mid;
        lo = mid;
      } else {
        hi = mid;
      }
    }

    content.style.height = prevHeight;
    const finalSize = Math.floor(best * 10) / 10;
    content.style.fontSize = `${finalSize}px`;
    content.style.lineHeight = `${lineLh}`;
    setFitFontSize(finalSize);
    setFitLineHeight(lineLh);
  }, [baseLineHeight, isBaqarahStart, isFatihah, tajweedRows]);

  const computeFit = useCallback(() => {
    if (useQcfExact || useQcfTajweedExact) computeFitQcf();
    else if (useTajweedExactLines) computeFitTajweedLines();
    else computeFitFallback();
  }, [
    useQcfExact,
    useQcfTajweedExact,
    useTajweedExactLines,
    computeFitQcf,
    computeFitTajweedLines,
    computeFitFallback,
  ]);

  useLayoutEffect(() => {
    computeFit();
    const raf = requestAnimationFrame(() => computeFit());
    return () => cancelAnimationFrame(raf);
  }, [
    computeFit,
    fontClassName,
    pageNum,
    tajweedEnabled,
    tajweedLayout,
    tajweedMap,
    madinahLayout,
    tajweedRows,
  ]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const ro = new ResizeObserver(() => {
      computeFit();
    });
    ro.observe(container);

    let cancelled = false;
    if (document.fonts?.ready) {
      document.fonts.ready
        .then(() => {
          if (!cancelled) computeFit();
        })
        .catch(() => {});
    }
    if (activeQcfLayout?.fontFamily && document.fonts?.load) {
      document.fonts
        .load(`20px '${activeQcfLayout.fontFamily}'`)
        .then(() => {
          if (!cancelled) requestAnimationFrame(() => computeFit());
        })
        .catch(() => {});
    }
    const handleFontsDone = () => {
      if (!cancelled) requestAnimationFrame(() => computeFit());
    };
    document.fonts?.addEventListener?.('loadingdone', handleFontsDone);
    return () => {
      cancelled = true;
      ro.disconnect();
      document.fonts?.removeEventListener?.('loadingdone', handleFontsDone);
    };
  }, [computeFit, activeQcfLayout?.fontFamily]);

  const frameColor = paper.frame;
  const classicGold = paper.isDark ? '#D9B96D' : '#B58E3E';
  const classicLapis = paper.isDark ? '#2B5B84' : '#1B3B5A';
  const classicSoftBorder = paper.isDark ? 'rgba(217,185,109,0.34)' : 'rgba(181,142,62,0.48)';
  const classicOuterLine = paper.isDark ? 'rgba(43,91,132,0.72)' : '#10263B';

  const noteAccent = paper.isDark ? '#6CC7B4' : '#0B4F43';
  const noteDashBg = `repeating-linear-gradient(to left, ${noteAccent} 0 4px, transparent 4px 7px)`;

  const getAyahAnnotation = (key: string) =>
    classifyAyahAnnotations(highlightsByAyah.get(key) ?? []);

  const getHighlightStyle = (key: string): React.CSSProperties => {
    const isPlaying = playingAyahKey === key;
    const isSelected = selectedAyahKey === key;
    const isFocused = focusedAyahKey === key;
    const isPressed = pressedAyahKey === key;
    const ann = getAyahAnnotation(key);

    let bg: string | undefined;
    let boxShadow: string | undefined;
    if (isPressed) {
      bg = paper.isDark ? 'rgba(217, 185, 109, 0.24)' : 'rgba(11, 79, 67, 0.14)';
    } else if (isPlaying) {
      bg = paper.isDark ? 'rgba(108, 199, 180, 0.25)' : 'rgba(11, 79, 67, 0.14)';
    } else if (isSelected) {
      bg = paper.isDark ? 'rgba(217, 185, 109, 0.28)' : 'rgba(154, 123, 62, 0.18)';
    } else if (isFocused) {
      bg = paper.isDark ? 'rgba(217, 185, 109, 0.34)' : 'rgba(212, 168, 67, 0.30)';
      boxShadow = paper.isDark
        ? 'inset 0 -2px 0 rgba(217, 185, 109, 0.85)'
        : 'inset 0 -2px 0 rgba(168, 124, 32, 0.65)';
    } else if (ann.hasColorHighlight) {
      bg = `${colorIntToHex(ann.highlightColor)}${paper.isDark ? '33' : '2E'}`;
    }

    const isHifzHidden = shouldHideAyahInHifz(hifzHideEnabled, hifzRevealedKeys, key);
    const hifzStyle: React.CSSProperties = hifzHideEnabled
      ? isHifzHidden
        ? {
            filter: 'blur(6px)',
            opacity: 0.42,
            transition: 'filter 180ms ease, opacity 180ms ease',
          }
        : {
            transition: 'filter 180ms ease, opacity 180ms ease',
          }
      : {};

    if (ann.hasNote) {
      return {
        backgroundColor: bg,
        boxShadow,
        backgroundImage: noteDashBg,
        backgroundSize: '100% 1.75px',
        backgroundPosition: 'bottom center',
        backgroundRepeat: 'no-repeat',
        ...hifzStyle,
      };
    }
    return { backgroundColor: bg, boxShadow, ...hifzStyle };
  };

  const renderNoteBadge = (ayahObj: QuranAyah | undefined, noteText: string) => {
    if (!ayahObj) return null;
    const preview = noteText.length > 60 ? `${noteText.slice(0, 60)}…` : noteText;
    return (
      <button
        type="button"
        data-note-badge="true"
        aria-label={`قراءة ملاحظة سورة ${ayahObj.surahName} آية ${ayahObj.numberInSurah}`}
        title={`ملاحظة: ${preview}`}
        onPointerDown={(e) => e.stopPropagation()}
        onPointerUp={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation();
          e.preventDefault();
          onOpenNotePreview?.(ayahObj);
        }}
        className="absolute -top-1.5 -left-1.5 z-20 w-[15px] h-[15px] sm:w-[17px] sm:h-[17px] rounded-full flex items-center justify-center shadow-sm ring-[1.5px] cursor-pointer transition-transform hover:scale-110 active:scale-95"
        style={{
          backgroundColor: paper.isDark ? '#6CC7B4' : '#0B4F43',
          color: paper.isDark ? '#0B1210' : '#FFFFFF',
          borderColor: paper.bg,
          ['--tw-ring-color' as string]: paper.bg,
        }}
      >
        <StickyNote className="w-[8.5px] h-[8.5px] sm:w-[9.5px] sm:h-[9.5px]" strokeWidth={2.5} />
      </button>
    );
  };

  return (
    <div
      className="relative flex flex-col h-full w-full select-none mushaf-no-callout overflow-hidden"
      style={{
        backgroundColor: paper.bg,
        color: paper.text,
      }}
      onClick={() => {
        if (longPressFiredRef.current) {
          longPressFiredRef.current = false;
          return;
        }
        if (suppressTapRef?.current) {
          suppressTapRef.current = false;
          return;
        }
        onToggleToolbar?.();
      }}
    >
      {/* Book spine shading in two-page spread */}
      {spineSide === 'right' && (
        <div className="pointer-events-none absolute inset-y-0 left-0 w-10 mushaf-spine-left z-10" />
      )}
      {spineSide === 'left' && (
        <div className="pointer-events-none absolute inset-y-0 right-0 w-10 mushaf-spine-right z-10" />
      )}

      {/* Ribbon Bookmark */}
      {isBookmarked && (
        <div
          className="pointer-events-none absolute top-0 left-7 z-20 w-4 h-7 rounded-b-sm shadow-sm opacity-95"
          style={{ backgroundColor: frameColor }}
          title="صفحة محفوظة"
        />
      )}

      {/* Outer Frame: classic brass Madinah Mushaf (default) vs ornate emerald-gold Tajweed Mushaf */}
      {tajweedEnabled ? (
        <div className="flex-1 min-h-0 flex flex-col px-[1px] sm:px-2.5 lg:px-3 pt-[2px] sm:pt-2.5 pb-[1px] sm:pb-2">
          {/* Top Overlapping Header Cartouches (الجزء العشرون | سورة ... #) */}
          <div className="relative z-10 shrink-0 flex items-end justify-between px-2.5 sm:px-5 -mb-[5px] sm:-mb-[6px]">
            <div
              className="px-2 sm:px-3.5 py-0.5 sm:py-1 rounded-t-[4px] rounded-b-[2px] text-[10px] sm:text-[11.5px] font-amiri font-bold leading-normal whitespace-nowrap shadow-xs"
              style={{
                backgroundColor: paper.bg,
                color: paper.isDark ? '#E9EEEB' : '#142019',
                border: `1.5px solid ${paper.isDark ? '#D9B96D' : '#0E723B'}`,
                boxShadow: `inset 0 0 0 1px ${paper.isDark ? 'rgba(217,185,109,0.28)' : 'rgba(201,162,61,0.55)'}`,
              }}
            >
              {getJuzArabicName(juzNum) || (juzNum ? `الجزء ${toArabicDigits(juzNum)}` : '')}
              {hizbNum ? (
                <span className="hidden sm:inline opacity-65 font-tajawal text-[9.5px] font-medium mr-1.5">
                  · الحزب {toArabicDigits(hizbNum)}
                </span>
              ) : null}
            </div>

            <div
              className="px-2 sm:px-3.5 py-0.5 rounded-t-[4px] rounded-b-[2px] text-[14.5px] sm:text-[17px] leading-normal whitespace-nowrap shadow-xs flex items-center"
              style={{
                backgroundColor: paper.bg,
                color: paper.isDark ? '#E9EEEB' : '#142019',
                border: `1.5px solid ${paper.isDark ? '#D9B96D' : '#0E723B'}`,
                boxShadow: `inset 0 0 0 1px ${paper.isDark ? 'rgba(217,185,109,0.28)' : 'rgba(201,162,61,0.55)'}`,
              }}
            >
              {primarySurah ? (
                <span
                  aria-label={`سورة ${primarySurah.arabicName}`}
                  className="font-surah-name leading-none inline-block py-0.5"
                >
                  {`${String(primarySurah.id).padStart(3, '0')}surah`}
                </span>
              ) : null}
            </div>
          </div>

          <div
            className="flex-1 min-h-0 flex flex-col p-[3px] sm:p-[8px] rounded-[4px]"
            style={{
              backgroundImage: buildOrnateBorderBg(paper.isDark),
              backgroundSize: '14px 14px',
              border: `1px solid ${paper.isDark ? '#1E4632' : '#084C26'}`,
              boxShadow: `inset 0 0 0 1px ${paper.isDark ? '#D9B96D' : '#D4AF37'}`,
            }}
          >
            <div
              className="flex-1 min-h-0 flex flex-col overflow-hidden rounded-[2px]"
              style={{
                backgroundColor: paper.bg,
                border: `1px solid ${paper.isDark ? '#D9B96D' : '#C9A23D'}`,
              }}
            >
              <div
                ref={containerRef}
                data-mushaf-frame="true"
                className={`relative flex-1 min-h-0 flex flex-col justify-center overflow-hidden px-[2px] sm:px-2.5 ${
                  isFatihah || isBaqarahStart ? 'py-2.5 sm:py-6' : 'pt-3.5 sm:pt-4 pb-1 sm:pb-1.5'
                }`}
                style={{
                  borderBottom: `1px solid ${paper.isDark ? 'rgba(217,185,109,0.2)' : 'rgba(14,114,59,0.16)'}`,
                }}
              >
                {useQcfTajweedExact && tajweedLayout ? (
                  /* Official Quran Foundation / KFGQPC QCF V4 COLRv1 Verified Tajweed Mushaf */
                  <div
                    ref={contentRef}
                    className={`w-full h-full flex flex-col ${
                      tajweedLayout.isSpecialOpening
                        ? 'justify-center gap-2 sm:gap-2.5'
                        : 'justify-between'
                    }`}
                    style={{ fontSize: `${qcfFontSize}px` }}
                  >
                    {tajweedLayout.rows.map((row, idx) => {
                      if (row.type === 'surah-header') {
                        const surahMeta = getSurahById(row.surah);
                        return (
                          <div
                            key={`qcf4-h-${row.surah}-${idx}`}
                            data-qcf-surah-header="true"
                            className={`shrink-0 flex items-center justify-center ${
                              tajweedLayout.isSpecialOpening
                                ? 'mb-1'
                                : idx > 0
                                ? 'pt-1.5 pb-0.5'
                                : 'pb-0.5'
                            }`}
                          >
                            <div className="w-full max-w-[98%]">
                              <IslamicFrame
                                variant="tajweed"
                                title={`سُورَةُ ${surahMeta.arabicName}`}
                                surahNumber={surahMeta.id}
                                verseCount={surahMeta.verseCount}
                                isDark={paper.isDark}
                                textColor={paper.text}
                                compact
                              />
                            </div>
                          </div>
                        );
                      }

                      if (row.type === 'basmala') {
                        return (
                          <div
                            key={`qcf4-b-${row.surah}-${idx}`}
                            data-qcf-basmala="true"
                            className="shrink-0 flex items-center justify-center py-0.5 sm:py-1"
                          >
                            <BasmalaCalligraphy
                              color={paper.text}
                              heightPx={Math.max(
                                24,
                                Math.min(
                                  tajweedLayout.isSpecialOpening ? 48 : 38,
                                  qcfFontSize * 1.62
                                )
                              )}
                            />
                          </div>
                        );
                      }

                      const paletteName = getQcfTajweedPaletteName(pageNum, paper.isDark);
                      return (
                        <div
                          key={`qcf4-l-${row.lineNumber}-${idx}`}
                          data-qcf-line="true"
                          data-qcf4-line="true"
                          className="w-fit mx-auto flex items-center justify-center whitespace-nowrap leading-[1.3]"
                          style={{
                            fontFamily: `'${tajweedLayout.fontFamily}', 'Amiri Quran', serif`,
                            fontPalette: paletteName,
                            color: paper.text,
                            letterSpacing: 0,
                          }}
                        >
                          {row.tokens.map((tok, tIdx) => {
                            const ann = getAyahAnnotation(tok.verseKey);
                            const hlStyle = getHighlightStyle(tok.verseKey);
                            const ayahObj = ayahLookup.get(tok.verseKey);
                            return (
                              <span
                                key={`${tok.verseKey}-${tIdx}`}
                                data-ayah-btn="true"
                                data-search-focused={focusedAyahKey === tok.verseKey ? 'true' : undefined}
                                data-has-note={ann.hasNote ? 'true' : undefined}
                                data-note-only={ann.isNoteOnly ? 'true' : undefined}
                                role="button"
                                tabIndex={-1}
                                {...getAyahGestureProps(ayahObj, tok.verseKey)}
                                className={`relative inline-block cursor-pointer transition-colors rounded-[3px] mushaf-no-callout ${
                                  !tok.isEnd ? 'mushaf-qcf4-ink' : ''
                                }`}
                                style={{
                                  ...hlStyle,
                                  paddingInline: '0.005em',
                                }}
                              >
                                {tok.code}
                                {tok.isEnd && ann.hasNote && renderNoteBadge(ayahObj, ann.noteText)}
                              </span>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                ) : !isLayoutFailed ? (
                  <MushafPageLoader
                    pageNum={pageNum}
                    variant="tajweed"
                    isDark={paper.isDark}
                    textColor={paper.text}
                    mutedColor={paper.muted}
                  />
                ) : useTajweedExactLines && tajweedRows ? (
                  <div
                    ref={contentRef}
                    className={`w-full h-full flex flex-col ${
                      isFatihah || isBaqarahStart
                        ? 'justify-center gap-2 sm:gap-2.5'
                        : 'justify-between'
                    }`}
                    style={{ fontSize: `${fitFontSize}px`, lineHeight: fitLineHeight }}
                  >
                    {tajweedRows.map((row, idx) => {
                      if (row.type === 'surah-header') {
                        const surahMeta = getSurahById(row.surah);
                        return (
                          <div
                            key={`tj-h-${row.surah}-${idx}`}
                            className={`shrink-0 flex items-center justify-center ${
                              isFatihah || isBaqarahStart
                                ? 'mb-1'
                                : idx > 0
                                ? 'pt-1.5 pb-0.5'
                                : 'pb-0.5'
                            }`}
                          >
                            <div className="w-full max-w-[98%]">
                              <IslamicFrame
                                variant="tajweed"
                                title={`سُورَةُ ${surahMeta.arabicName}`}
                                surahNumber={surahMeta.id}
                                verseCount={surahMeta.verseCount}
                                isDark={paper.isDark}
                                textColor={paper.text}
                                compact
                              />
                            </div>
                          </div>
                        );
                      }

                      if (row.type === 'basmala') {
                        return (
                          <div
                            key={`tj-b-${row.surah}-${idx}`}
                            className="shrink-0 flex items-center justify-center py-1"
                          >
                            <BasmalaCalligraphy
                              color={paper.text}
                              heightPx={Math.max(24, Math.min(46, fitFontSize * 1.65))}
                            />
                          </div>
                        );
                      }

                      return (
                        <div
                          key={`tj-l-${row.lineNumber}-${idx}`}
                          data-tajweed-line="true"
                          data-tj-center={row.shouldCenter ? 'true' : 'false'}
                          className={`${fontClassName} w-full flex items-center whitespace-nowrap ${
                            row.shouldCenter ? 'justify-center' : 'justify-between'
                          }`}
                          style={{
                            color: paper.text,
                            gap: row.shouldCenter ? '0.38em' : undefined,
                          }}
                        >
                          {row.tokens.map((tok, tIdx) => {
                            const hlStyle = getHighlightStyle(tok.verseKey);
                            const ayahObj = ayahLookup.get(tok.verseKey);
                            const ann = getAyahAnnotation(tok.verseKey);

                            if (tok.type === 'end') {
                              return (
                                <span
                                  key={`tj-e-${tok.verseKey}-${tIdx}`}
                                  data-tj-tok="true"
                                  data-ayah-btn="true"
                                  data-search-focused={focusedAyahKey === tok.verseKey ? 'true' : undefined}
                                  data-has-note={ann.hasNote ? 'true' : undefined}
                                  data-note-only={ann.isNoteOnly ? 'true' : undefined}
                                  role="button"
                                  tabIndex={-1}
                                  {...getAyahGestureProps(ayahObj, tok.verseKey)}
                                  className="relative inline-flex items-center shrink-0 cursor-pointer rounded mushaf-no-callout"
                                  style={hlStyle}
                                >
                                  <AyahMarker
                                    number={tok.ayah}
                                    color={paper.isDark ? '#D9B96D' : '#1E3A2F'}
                                    hasNote={false}
                                    noteColor={paper.isDark ? '#6CC7B4' : '#0B4F43'}
                                  />
                                  {ann.hasNote && renderNoteBadge(ayahObj, ann.noteText)}
                                </span>
                              );
                            }

                            return (
                              <span
                                key={`tj-w-${tok.verseKey}-${tIdx}`}
                                data-tj-tok="true"
                                data-ayah-btn="true"
                                data-has-note={ann.hasNote ? 'true' : undefined}
                                data-note-only={ann.isNoteOnly ? 'true' : undefined}
                                role="button"
                                tabIndex={-1}
                                {...getAyahGestureProps(ayahObj, tok.verseKey)}
                                className="inline-block shrink-0 cursor-pointer transition-colors rounded-[2px] mushaf-no-callout"
                                style={hlStyle}
                              >
                                <QuranTajweedText
                                  segments={tok.segments}
                                  fallbackText=""
                                  isDark={paper.isDark}
                                />
                              </span>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div
                    ref={contentRef}
                    className={`w-full ${isFatihah || isBaqarahStart ? 'max-w-[92%] mx-auto' : ''}`}
                    style={{ fontSize: `${fitFontSize}px`, lineHeight: fitLineHeight }}
                  >
                    {segments.map((seg) => {
                      const surahMeta = getSurahById(seg.surah);
                      const showSurahHeader = seg.start === 1;
                      const showBasmala = showSurahHeader && seg.surah !== 1 && seg.surah !== 9;

                      return (
                        <div key={`${seg.surah}-${seg.start}`} className="mb-1 last:mb-0">
                          {showSurahHeader && (
                            <div className="my-1.5">
                              <IslamicFrame
                                variant="tajweed"
                                title={`سُورَةُ ${surahMeta.arabicName}`}
                                surahNumber={surahMeta.id}
                                verseCount={surahMeta.verseCount}
                                isDark={paper.isDark}
                                textColor={paper.text}
                                compact
                              />
                            </div>
                          )}

                          {showBasmala && (
                            <div className="flex items-center justify-center my-1.5">
                              <BasmalaCalligraphy
                                color={paper.text}
                                heightPx={Math.max(24, Math.min(46, fitFontSize * 1.65))}
                              />
                            </div>
                          )}

                          <p
                            data-mushaf-text="true"
                            className={`${fontClassName} ${
                              isFatihah ? 'text-center' : 'text-justify [text-align-last:center]'
                            }`}
                            style={{
                              fontSize: `${fitFontSize}px`,
                              lineHeight: fitLineHeight,
                              color: paper.text,
                            }}
                          >
                            {seg.ayahs.map((ayah) => {
                              const key = `${ayah.surahNumber}_${ayah.numberInSurah}`;
                              const ann = getAyahAnnotation(key);
                              const tjSegs = tajweedMap?.get(key);
                              const hlStyle = getHighlightStyle(key);

                              return (
                                <span
                                  key={key}
                                  data-ayah-btn="true"
                                  data-search-focused={focusedAyahKey === key ? 'true' : undefined}
                                  data-has-note={ann.hasNote ? 'true' : undefined}
                                  data-note-only={ann.isNoteOnly ? 'true' : undefined}
                                  role="button"
                                  tabIndex={0}
                                  {...getAyahGestureProps(ayah, key)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                      e.preventDefault();
                                      onSelectAyah(ayah);
                                    }
                                  }}
                                  className="rounded transition-colors cursor-pointer mushaf-no-callout"
                                  style={{
                                    ...hlStyle,
                                    boxDecorationBreak: 'clone',
                                    WebkitBoxDecorationBreak: 'clone',
                                  }}
                                >
                                  {tjSegs ? (
                                    <QuranTajweedText
                                      segments={tjSegs}
                                      fallbackText={ayah.text}
                                      isDark={paper.isDark}
                                    />
                                  ) : (
                                    ayah.text
                                  )}
                                  {ayah.isSajda && (
                                    <span
                                      className="whitespace-nowrap font-normal"
                                      style={{
                                        color: paper.isDark
                                          ? TAJWEED_DARK_PALETTE.ghunnah
                                          : TAJWEED_LIGHT_PALETTE.ghunnah,
                                        fontSize: '0.82em',
                                      }}
                                      title="موضع سجدة تلاوة"
                                    >
                                      {'\u2060\u2009۩'}
                                    </span>
                                  )}
                                  <span className="relative whitespace-nowrap inline-flex items-center">
                                    {'\u2060\u2009'}
                                    <AyahMarker
                                      number={ayah.numberInSurah}
                                      color={paper.isDark ? '#D9B96D' : '#1E3A2F'}
                                      hasNote={false}
                                      noteColor={paper.isDark ? '#6CC7B4' : '#0B4F43'}
                                    />
                                    {ann.hasNote && renderNoteBadge(ayah, ann.noteText)}
                                  </span>{' '}
                                </span>
                              );
                            })}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {onOpenTajweedLegend && (
                <TajweedLegendStrip
                  isDark={paper.isDark}
                  onOpenFullLegend={onOpenTajweedLegend}
                />
              )}
            </div>
          </div>

          <div className="shrink-0 flex items-center justify-center pt-0.5 sm:pt-1">
            <span
              className="text-[13px] sm:text-[15px] font-amiri font-bold tabular-nums leading-none px-3"
              style={{ color: paper.text }}
            >
              {toArabicDigits(pageNum)}
            </span>
          </div>
        </div>
      ) : (
        <div className="flex-1 min-h-0 flex flex-col px-[1px] sm:px-2.5 lg:px-3 pt-[2px] sm:pt-2.5 pb-[1px] sm:pb-2">
          {/* Top Overlapping Header Cartouches matching Tajweed shape in Classic Lapis & Gold */}
          <div className="relative z-10 shrink-0 flex items-end justify-between px-2.5 sm:px-5 -mb-[5px] sm:-mb-[6px]">
            <div
              className="px-2 sm:px-3.5 py-0.5 sm:py-1 rounded-t-[4px] rounded-b-[2px] text-[10px] sm:text-[11.5px] font-amiri font-bold leading-normal whitespace-nowrap shadow-xs"
              style={{
                backgroundColor: paper.bg,
                color: classicLapis,
                border: `1.5px solid ${classicLapis}`,
                boxShadow: `inset 0 0 0 1px ${
                  paper.isDark ? 'rgba(217,185,109,0.45)' : 'rgba(181,142,62,0.6)'
                }`,
              }}
            >
              {getJuzArabicName(juzNum) || (juzNum ? `الجزء ${toArabicDigits(juzNum)}` : '')}
              {hizbNum ? (
                <span className="hidden sm:inline opacity-75 font-tajawal text-[9.5px] font-medium mr-1.5">
                  · الحزب {toArabicDigits(hizbNum)}
                </span>
              ) : null}
            </div>

            <div
              className="px-2 sm:px-3.5 py-0.5 rounded-t-[4px] rounded-b-[2px] text-[14.5px] sm:text-[17px] leading-normal whitespace-nowrap shadow-xs flex items-center"
              style={{
                backgroundColor: paper.bg,
                color: paper.text,
                border: `1.5px solid ${classicLapis}`,
                boxShadow: `inset 0 0 0 1px ${
                  paper.isDark ? 'rgba(217,185,109,0.45)' : 'rgba(181,142,62,0.6)'
                }`,
              }}
            >
              {primarySurah ? (
                <span
                  aria-label={`سورة ${primarySurah.arabicName}`}
                  className="font-surah-name leading-none inline-block py-0.5"
                >
                  {`${String(primarySurah.id).padStart(3, '0')}surah`}
                </span>
              ) : null}
            </div>
          </div>

          {/* Layered Royal Lapis-Blue & Antique Gold Tazhib Frame */}
          <div
            className="flex-1 min-h-0 flex flex-col rounded-[4px] sm:rounded-[5px] p-[3px] sm:p-[6px]"
            style={{
              backgroundImage: buildClassicBorderBg(paper.isDark),
              backgroundSize: '14px 14px',
              border: `1px solid ${classicOuterLine}`,
              boxShadow: `inset 0 0 0 1px ${classicGold}`,
            }}
          >
            <div
              className="flex-1 min-h-0 flex flex-col rounded-[2px] sm:rounded-[3px] p-[1px] sm:p-[3px]"
              style={{
                backgroundColor: paper.bg,
                border: `1px solid ${classicGold}`,
              }}
            >
              <div
                ref={containerRef}
                data-mushaf-frame="true"
                className={`relative flex-1 min-h-0 flex flex-col justify-center overflow-hidden rounded-[2px] px-[2px] sm:px-2.5 ${
                  isFatihah || isBaqarahStart ? 'py-2.5 sm:py-7' : 'pt-3.5 sm:pt-4 pb-1 sm:pb-1.5'
                }`}
                style={{
                  border: `1px solid ${classicSoftBorder}`,
                  backgroundImage:
                    isFatihah || isBaqarahStart
                      ? paper.isDark
                        ? 'radial-gradient(circle at 50% 50%, rgba(217,185,109,0.08), transparent 72%)'
                        : 'radial-gradient(circle at 50% 50%, rgba(27,59,90,0.045), transparent 70%)'
                      : paper.isDark
                      ? undefined
                      : 'radial-gradient(circle at 50% 0%, rgba(181,142,62,0.04), transparent 55%)',
                }}
              >
            {useClassicQcf4 && classicQcfLayout ? (
              <div
                ref={contentRef}
                className={`w-full h-full flex flex-col ${
                  classicQcfLayout.isSpecialOpening
                    ? 'justify-center gap-2 sm:gap-2.5'
                    : 'justify-between'
                }`}
                style={{ fontSize: `${qcfFontSize}px` }}
              >
                {classicQcfLayout.rows.map((row, idx) => {
                  if (row.type === 'surah-header') {
                    const surahMeta = getSurahById(row.surah);
                    return (
                      <div
                        key={`h-${row.surah}-${idx}`}
                        data-qcf-surah-header="true"
                        className={`shrink-0 flex items-center justify-center ${
                          classicQcfLayout.isSpecialOpening
                            ? 'mb-1'
                            : idx > 0
                            ? 'pt-2 pb-0.5'
                            : 'pb-0.5'
                        }`}
                      >
                        <div className="w-full max-w-[98%]">
                          <IslamicFrame
                            variant="classic"
                            title={`سُورَةُ ${surahMeta.arabicName}`}
                            surahNumber={surahMeta.id}
                            rightText={surahMeta.type}
                            leftText={`${toArabicDigits(surahMeta.verseCount)} آية`}
                            isDark={paper.isDark}
                            frameColor={classicGold}
                            bgColor={paper.isDark ? '#131E27' : '#FCF8EE'}
                            textColor={paper.text}
                            compact
                          />
                        </div>
                      </div>
                    );
                  }

                  if (row.type === 'basmala') {
                    return (
                      <div
                        key={`b-${row.surah}-${idx}`}
                        data-qcf-basmala="true"
                        className="shrink-0 flex items-center justify-center py-0.5 sm:py-1"
                      >
                        <BasmalaCalligraphy
                          color={paper.text}
                          heightPx={Math.max(
                            24,
                            Math.min(
                              classicQcfLayout.isSpecialOpening ? 48 : 38,
                              qcfFontSize * 1.62
                            )
                          )}
                        />
                      </div>
                    );
                  }

                  const classicPaletteName = useClassicQcf4
                    ? getQcfClassicPaletteName(pageNum, paper.isDark)
                    : undefined;
                  const qcf4Family = getQcfTajweedFontFamily(pageNum);
                  return (
                    <div
                      key={`l-${row.lineNumber}-${idx}`}
                      data-qcf-line="true"
                      className="w-fit mx-auto flex items-center justify-center whitespace-nowrap leading-[1.3]"
                      style={{
                        fontFamily: `'${classicQcfLayout.fontFamily}', 'Amiri Quran', serif`,
                        fontPalette: useClassicHybrid ? 'normal' : classicPaletteName,
                        color: paper.text,
                        letterSpacing: 0,
                      }}
                    >
                      {row.tokens.map((tok, tIdx) => {
                        const ann = getAyahAnnotation(tok.verseKey);
                        const hlStyle = getHighlightStyle(tok.verseKey);
                        const ayahObj = ayahLookup.get(tok.verseKey);
                        // In Classic hybrid mode:
                        // - Words use pure QCF V2 (15% thicker authentic Madinah ink, zero □ boxes).
                        // - Rosettes (isEnd) + 4 verified QCF2 vertical spikes use spotless QCF V4 monochrome palette (slot 14 hidden).
                        const useV4ForClassic =
                          useClassicHybrid &&
                          (tok.isEnd || shouldUseV4GlyphForClassicToken(pageNum, tok.code));
                        return (
                          <span
                            key={`${tok.verseKey}-${tIdx}`}
                            data-ayah-btn="true"
                            data-search-focused={focusedAyahKey === tok.verseKey ? 'true' : undefined}
                            data-has-note={ann.hasNote ? 'true' : undefined}
                            data-note-only={ann.isNoteOnly ? 'true' : undefined}
                            data-qcf-v4-classic={useV4ForClassic ? 'true' : undefined}
                            role="button"
                            tabIndex={-1}
                            {...getAyahGestureProps(ayahObj, tok.verseKey)}
                            className={`relative inline-block cursor-pointer transition-colors rounded-[3px] mushaf-no-callout ${
                              useV4ForClassic && !tok.isEnd ? 'mushaf-qcf4-classic-ink' : ''
                            }`}
                            style={{
                              ...hlStyle,
                              color: !useClassicQcf4 && tok.isEnd ? frameColor : paper.text,
                              paddingInline: useClassicQcf4 ? '0.005em' : undefined,
                              fontFamily: useV4ForClassic
                                ? `'${qcf4Family}', '${classicQcfLayout.fontFamily}', serif`
                                : undefined,
                              fontPalette: useV4ForClassic ? classicPaletteName : undefined,
                            }}
                          >
                            {tok.code}
                            {tok.isEnd && ann.hasNote && renderNoteBadge(ayahObj, ann.noteText)}
                          </span>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            ) : !isLayoutFailed ? (
              <MushafPageLoader
                pageNum={pageNum}
                variant="classic"
                isDark={paper.isDark}
                textColor={paper.text}
                mutedColor={paper.muted}
              />
            ) : useQcfExact && classicQcfLayout ? (
              <div
                ref={contentRef}
                className={`w-full h-full flex flex-col ${
                  classicQcfLayout.isSpecialOpening
                    ? 'justify-center gap-2 sm:gap-2.5'
                    : 'justify-between'
                }`}
                style={{ fontSize: `${qcfFontSize}px` }}
              >
                {classicQcfLayout.rows.map((row, idx) => {
                  if (row.type === 'surah-header') {
                    const surahMeta = getSurahById(row.surah);
                    return (
                      <div
                        key={`h-v2-${row.surah}-${idx}`}
                        className={`shrink-0 flex items-center justify-center ${
                          classicQcfLayout.isSpecialOpening
                            ? 'mb-1'
                            : idx > 0
                            ? 'pt-2 pb-0.5'
                            : 'pb-0.5'
                        }`}
                      >
                        <div className="w-full max-w-[98%]">
                          <IslamicFrame
                            variant="classic"
                            title={`سُورَةُ ${surahMeta.arabicName}`}
                            surahNumber={surahMeta.id}
                            rightText={surahMeta.type}
                            leftText={`${toArabicDigits(surahMeta.verseCount)} آية`}
                            isDark={paper.isDark}
                            frameColor={classicGold}
                            bgColor={paper.isDark ? '#131E27' : '#FCF8EE'}
                            textColor={paper.text}
                            compact
                          />
                        </div>
                      </div>
                    );
                  }

                  if (row.type === 'basmala') {
                    return (
                      <div
                        key={`b-v2-${row.surah}-${idx}`}
                        data-qcf-basmala="true"
                        className="shrink-0 flex items-center justify-center py-0.5 sm:py-1"
                      >
                        <BasmalaCalligraphy
                          color={paper.text}
                          heightPx={Math.max(
                            24,
                            Math.min(
                              classicQcfLayout.isSpecialOpening ? 48 : 38,
                              qcfFontSize * 1.62
                            )
                          )}
                        />
                      </div>
                    );
                  }

                  return (
                    <div
                      key={`l-v2-${row.lineNumber}-${idx}`}
                      data-qcf-line="true"
                      className="w-fit mx-auto flex items-center justify-center whitespace-nowrap leading-[1.3]"
                      style={{
                        fontFamily: `'${classicQcfLayout.fontFamily}', 'Amiri Quran', serif`,
                        color: paper.text,
                        letterSpacing: 0,
                      }}
                    >
                      {row.tokens.map((tok, tIdx) => {
                        const ann = getAyahAnnotation(tok.verseKey);
                        const hlStyle = getHighlightStyle(tok.verseKey);
                        const ayahObj = ayahLookup.get(tok.verseKey);
                        return (
                          <span
                            key={`${tok.verseKey}-${tIdx}`}
                            data-ayah-btn="true"
                            data-search-focused={focusedAyahKey === tok.verseKey ? 'true' : undefined}
                            data-has-note={ann.hasNote ? 'true' : undefined}
                            data-note-only={ann.isNoteOnly ? 'true' : undefined}
                            role="button"
                            tabIndex={-1}
                            {...getAyahGestureProps(ayahObj, tok.verseKey)}
                            className="relative inline-block cursor-pointer transition-colors rounded-[3px] mushaf-no-callout"
                            style={{
                              ...hlStyle,
                              color: tok.isEnd ? frameColor : paper.text,
                            }}
                          >
                            {tok.code}
                            {tok.isEnd && ann.hasNote && renderNoteBadge(ayahObj, ann.noteText)}
                          </span>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            ) : (
              /* Seamless Unified Frame ONLY when offline/failed to load local QCF fonts */
              <div
                ref={contentRef}
                className={`w-full ${isFatihah || isBaqarahStart ? 'max-w-[92%] mx-auto' : ''}`}
                style={{ fontSize: `${fitFontSize}px`, lineHeight: fitLineHeight }}
              >
                {segments.map((seg) => {
                  const surahMeta = getSurahById(seg.surah);
                  const showSurahHeader = seg.start === 1;
                  const showBasmala = showSurahHeader && seg.surah !== 1 && seg.surah !== 9;

                  return (
                    <div key={`${seg.surah}-${seg.start}`} className="mb-1 last:mb-0">
                      {showSurahHeader && (
                        <div className="my-1.5">
                          <IslamicFrame
                            variant="classic"
                            title={`سُورَةُ ${surahMeta.arabicName}`}
                            surahNumber={surahMeta.id}
                            rightText={surahMeta.type}
                            leftText={`${toArabicDigits(surahMeta.verseCount)} آية`}
                            isDark={paper.isDark}
                            frameColor={frameColor}
                            bgColor={paper.isDark ? '#151D1A' : 'rgba(154,123,62,0.08)'}
                            textColor={paper.text}
                            compact
                          />
                        </div>
                      )}

                      {showBasmala && (
                        <div className="flex items-center justify-center my-1.5">
                          <BasmalaCalligraphy
                            color={paper.text}
                            heightPx={Math.max(24, Math.min(46, fitFontSize * 1.65))}
                          />
                        </div>
                      )}

                      <p
                        data-mushaf-text="true"
                        className={`${fontClassName} ${
                          isFatihah ? 'text-center' : 'text-justify [text-align-last:center]'
                        }`}
                        style={{
                          fontSize: `${fitFontSize}px`,
                          lineHeight: fitLineHeight,
                          color: paper.text,
                        }}
                      >
                        {seg.ayahs.map((ayah) => {
                          const key = `${ayah.surahNumber}_${ayah.numberInSurah}`;
                          const ann = getAyahAnnotation(key);
                          const tjSegs = tajweedEnabled ? tajweedMap?.get(key) : undefined;
                          const hlStyle = getHighlightStyle(key);

                          return (
                            <span
                              key={key}
                              data-ayah-btn="true"
                              data-search-focused={focusedAyahKey === key ? 'true' : undefined}
                              data-has-note={ann.hasNote ? 'true' : undefined}
                              data-note-only={ann.isNoteOnly ? 'true' : undefined}
                              role="button"
                              tabIndex={0}
                              {...getAyahGestureProps(ayah, key)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  onSelectAyah(ayah);
                                }
                              }}
                              className="rounded px-[1px] transition-colors cursor-pointer mushaf-no-callout"
                              style={{
                                ...hlStyle,
                                boxDecorationBreak: 'clone',
                                WebkitBoxDecorationBreak: 'clone',
                              }}
                            >
                              {tajweedEnabled && tjSegs ? (
                                <QuranTajweedText
                                  segments={tjSegs}
                                  fallbackText={ayah.text}
                                  isDark={paper.isDark}
                                />
                              ) : (
                                ayah.text
                              )}
                              {ayah.isSajda && (
                                <span
                                  className="whitespace-nowrap font-normal"
                                  style={{ color: frameColor, fontSize: '0.82em' }}
                                  title="موضع سجدة تلاوة"
                                >
                                  {'\u2060\u00A0۩'}
                                </span>
                              )}
                              <span className="relative whitespace-nowrap inline-flex items-center">
                                {'\u2060\u00A0'}
                                <AyahMarker
                                  number={ayah.numberInSurah}
                                  color={frameColor}
                                  hasNote={false}
                                  noteColor={paper.isDark ? '#6CC7B4' : '#0B4F43'}
                                />
                                {ann.hasNote && renderNoteBadge(ayah, ann.noteText)}
                              </span>{' '}
                            </span>
                          );
                        })}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
              </div>
            </div>
          </div>

          {/* Heirloom Lapis & Gold Octagonal Page Number Medallion Footer */}
          <div className="shrink-0 flex items-center justify-center gap-2 sm:gap-2.5 pt-0.5 sm:pt-1">
            <span
              aria-hidden="true"
              className="w-8 sm:w-14 h-px opacity-45"
              style={{ backgroundColor: classicGold }}
            />
            <span
              className="inline-flex items-center justify-center text-[11.5px] sm:text-[13px] font-amiri font-bold tabular-nums px-3 sm:px-3.5 py-0.5 rounded-[4px] leading-tight"
              style={{
                color: '#F7F1E1',
                backgroundColor: paper.isDark ? '#10283D' : '#1B3B5A',
                border: `1.25px solid ${classicGold}`,
                boxShadow: `inset 0 0 0 1px ${paper.isDark ? 'rgba(217,185,109,0.28)' : 'rgba(247,241,225,0.25)'}`,
              }}
            >
              {toArabicDigits(pageNum)}
            </span>
            <span
              aria-hidden="true"
              className="w-8 sm:w-14 h-px opacity-45"
              style={{ backgroundColor: classicGold }}
            />
          </div>
        </div>
      )}
    </div>
  );
});
MushafSheet.displayName = 'MushafSheet';

interface QuranBookViewProps {
  pageNum: number;
  rightSegments: PageSegment[];
  leftSegments: PageSegment[] | null;
  rightMadinahLayout: MadinahPageLayout | null;
  leftMadinahLayout: MadinahPageLayout | null;
  rightPageNum: number;
  leftPageNum: number | null;
  isSpreadActive: boolean;
  twoPageSpreadPref: boolean;
  onToggleTwoPageSpread: () => void;
  fontClassName: string;
  baseLineHeight: number;
  paper: {
    name: string;
    bg: string;
    text: string;
    muted: string;
    border: string;
    frame: string;
    isDark: boolean;
  };
  selectedAyahKey: string | null;
  focusedAyahKey?: string | null;
  playingAyahKey: string | null;
  highlightsByAyah: Map<string, HighlightModel[]>;
  tajweedEnabled: boolean;
  tajweedLoading: boolean;
  rightTajweedLayout?: MadinahPageLayout | null;
  leftTajweedLayout?: MadinahPageLayout | null;
  rightTajweedMap?: Map<string, TajweedSegment[]>;
  leftTajweedMap?: Map<string, TajweedSegment[]>;
  onToggleTajweed: () => void;
  onOpenTajweedLegend: () => void;
  onOpenJump: () => void;
  onOpenDisplay: () => void;
  onLogWirdPage: () => void;
  onJumpToWirdTurn?: () => void;
  wirdStatus?: {
    pagesToday: number;
    goal: number;
    nextExpectedPage: number;
    startPage: number;
    endPage: number;
    isCurrentTurn: boolean;
    canLogCurrentPage: boolean;
    isCurrentPageRead: boolean;
    isGoalMet: boolean;
    isKhatmComplete: boolean;
    isWirdMode: boolean;
  };
  onSelectAyah: (ayah: QuranAyah) => void;
  onOpenNotePreview?: (ayah: QuranAyah) => void;
  onPrevPage: () => void;
  onNextPage: () => void;
  onExitBookMode: () => void;
  isBookmarked: (p: number) => boolean;
  onToggleBookmark: () => void;
  rightLayoutFailed?: boolean;
  leftLayoutFailed?: boolean;
  hifzHideEnabled?: boolean;
  hifzRevealedKeys?: ReadonlySet<string>;
  onRevealAyah?: (key: string) => void;
  onOpenHifz?: () => void;
  onChromeVisibleChange?: (visible: boolean) => void;
}

export const QuranBookView: React.FC<QuranBookViewProps> = ({
  pageNum,
  rightSegments,
  leftSegments,
  rightMadinahLayout,
  leftMadinahLayout,
  rightPageNum,
  leftPageNum,
  isSpreadActive,
  twoPageSpreadPref,
  onToggleTwoPageSpread,
  fontClassName,
  baseLineHeight,
  paper,
  selectedAyahKey,
  focusedAyahKey = null,
  playingAyahKey,
  highlightsByAyah,
  tajweedEnabled,
  tajweedLoading,
  rightTajweedLayout = null,
  leftTajweedLayout = null,
  rightTajweedMap,
  leftTajweedMap,
  onToggleTajweed,
  onOpenTajweedLegend,
  onOpenJump,
  onOpenDisplay,
  onLogWirdPage,
  onJumpToWirdTurn,
  wirdStatus,
  onSelectAyah,
  onOpenNotePreview,
  onPrevPage,
  onNextPage,
  onExitBookMode,
  isBookmarked,
  onToggleBookmark,
  rightLayoutFailed = false,
  leftLayoutFailed = false,
  hifzHideEnabled = false,
  hifzRevealedKeys,
  onRevealAyah,
  onOpenHifz,
  onChromeVisibleChange,
}) => {
  const [chromeVisible, setChromeVisible] = useState(true);

  useEffect(() => {
    onChromeVisibleChange?.(chromeVisible);
  }, [chromeVisible, onChromeVisibleChange]);
  const [turnAnim, setTurnAnim] = useState<{ dir: 'next' | 'prev'; seq: number } | null>(null);
  const [zoomScale, setZoomScale] = useState(MIN_ZOOM);
  const [zoomOffset, setZoomOffset] = useState<Point2D>({ x: 0, y: 0 });
  const [isZoomInteracting, setIsZoomInteracting] = useState(false);

  const autoHideTimerRef = useRef<number | null>(null);
  const prevPageRef = useRef<number>(pageNum);
  const turnTimerRef = useRef<number | null>(null);
  const dragXRef = useRef<number>(0);
  const dragRafRef = useRef<number | null>(null);
  const bookFrameRef = useRef<HTMLDivElement | null>(null);
  const pagesWrapperRef = useRef<HTMLDivElement | null>(null);
  const suppressTapRef = useRef<boolean>(false);
  const cancelRightLongPressRef = useRef<(() => void) | null>(null);
  const cancelLeftLongPressRef = useRef<(() => void) | null>(null);
  const zoomScaleRef = useRef<number>(MIN_ZOOM);
  const zoomOffsetRef = useRef<Point2D>({ x: 0, y: 0 });
  zoomScaleRef.current = zoomScale;
  zoomOffsetRef.current = zoomOffset;

  const pinchStartRef = useRef<{
    dist: number;
    mid: Point2D;
    startScale: number;
    startOffset: Point2D;
    rect: RectSize;
  } | null>(null);
  const panStartRef = useRef<{
    x: number;
    y: number;
    startOffset: Point2D;
    rect: RectSize;
    moved: boolean;
  } | null>(null);
  const touchStartRef = useRef<{
    x: number;
    y: number;
    time: number;
    locked: 'horizontal' | 'vertical' | null;
  } | null>(null);

  const resetZoom = useCallback(() => {
    pinchStartRef.current = null;
    panStartRef.current = null;
    setIsZoomInteracting(false);
    setZoomScale(MIN_ZOOM);
    setZoomOffset({ x: 0, y: 0 });
  }, []);

  const suppressTrailingTap = useCallback((ms = 220) => {
    suppressTapRef.current = true;
    window.setTimeout(() => {
      suppressTapRef.current = false;
    }, ms);
  }, []);

  // Gently auto-hide after opening so users see the controls first, then enjoy pure Mushaf
  useEffect(() => {
    autoHideTimerRef.current = window.setTimeout(() => {
      autoHideTimerRef.current = null;
      setChromeVisible(false);
    }, 3800);
    return () => {
      if (autoHideTimerRef.current !== null) {
        window.clearTimeout(autoHideTimerRef.current);
        autoHideTimerRef.current = null;
      }
    };
  }, []);

  const applyDragTransform = useCallback((x: number, dragging: boolean) => {
    dragXRef.current = x;
    if (dragRafRef.current !== null) {
      window.cancelAnimationFrame(dragRafRef.current);
      dragRafRef.current = null;
    }
    const wrapper = pagesWrapperRef.current;
    if (!wrapper) return;
    if (dragging) {
      wrapper.style.transition = 'none';
      dragRafRef.current = window.requestAnimationFrame(() => {
        dragRafRef.current = null;
        if (pagesWrapperRef.current) {
          pagesWrapperRef.current.style.transform = `translate3d(${dragXRef.current}px, 0, 0)`;
        }
      });
    } else {
      wrapper.style.transition = 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)';
      wrapper.style.transform = x !== 0 ? `translate3d(${x}px, 0, 0)` : '';
    }
  }, []);

  useEffect(() => {
    return () => {
      if (dragRafRef.current !== null) window.cancelAnimationFrame(dragRafRef.current);
      if (turnTimerRef.current !== null) window.clearTimeout(turnTimerRef.current);
    };
  }, []);

  // Trigger snappy GPU-accelerated RTL slide animation whenever page changes
  useEffect(() => {
    const prev = prevPageRef.current;
    if (prev !== pageNum) {
      const dir: 'next' | 'prev' = pageNum > prev ? 'next' : 'prev';
      prevPageRef.current = pageNum;

      const wrapper = pagesWrapperRef.current;
      if (wrapper && typeof wrapper.animate === 'function') {
        const startX = dir === 'next' ? '-9%' : '9%';
        wrapper.animate(
          [
            { opacity: 0.65, transform: `translate3d(${startX}, 0, 0)` },
            { opacity: 1, transform: 'translate3d(0, 0, 0)' },
          ],
          {
            duration: 185,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'none',
          }
        );
      }

      setTurnAnim((cur) => ({ dir, seq: (cur?.seq ?? 0) + 1 }));
      if (turnTimerRef.current !== null) window.clearTimeout(turnTimerRef.current);
      turnTimerRef.current = window.setTimeout(() => {
        setTurnAnim(null);
        turnTimerRef.current = null;
      }, 210);
    }
  }, [pageNum]);

  // Reset zoom cleanly whenever the active page or Mushaf edition changes
  useEffect(() => {
    resetZoom();
  }, [pageNum, tajweedEnabled, resetZoom]);

  useEffect(() => {
    return () => {
      if (turnTimerRef.current !== null) window.clearTimeout(turnTimerRef.current);
    };
  }, []);

  const toggleToolbar = useCallback(() => {
    if (autoHideTimerRef.current !== null) {
      window.clearTimeout(autoHideTimerRef.current);
      autoHideTimerRef.current = null;
    }
    setChromeVisible((v) => !v);
  }, []);

  const canGoNext = isSpreadActive && leftPageNum ? leftPageNum < 604 : pageNum < 604;
  const canGoPrev = pageNum > 1;

  const getBookRect = (): RectSize => {
    const el = bookFrameRef.current;
    if (!el) return { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
    const r = el.getBoundingClientRect();
    return { left: r.left, top: r.top, width: r.width, height: r.height };
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      // Begin smooth two-finger pinch-to-zoom anchored at midpoint
      cancelRightLongPressRef.current?.();
      cancelLeftLongPressRef.current?.();
      touchStartRef.current = null;
      panStartRef.current = null;
      applyDragTransform(0, false);

      const t1 = e.touches[0];
      const t2 = e.touches[1];
      pinchStartRef.current = {
        dist: getTouchDistance(t1, t2),
        mid: getTouchMidpoint(t1, t2),
        startScale: zoomScaleRef.current,
        startOffset: { ...zoomOffsetRef.current },
        rect: getBookRect(),
      };
      setIsZoomInteracting(true);
      suppressTrailingTap(260);
      return;
    }

    if (e.touches.length !== 1) return;

    if (zoomScaleRef.current > 1.02) {
      // When zoomed in, single finger smoothly pans instead of flipping pages
      touchStartRef.current = null;
      panStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
        startOffset: { ...zoomOffsetRef.current },
        rect: getBookRect(),
        moved: false,
      };
      return;
    }

    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
      time: performance.now(),
      locked: null,
    };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinchStartRef.current) {
      const p = pinchStartRef.current;
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const currentDist = getTouchDistance(t1, t2);
      const currentMid = getTouchMidpoint(t1, t2);
      const next = computePinchTransform({
        startScale: p.startScale,
        startOffset: p.startOffset,
        startDist: p.dist,
        currentDist,
        startMid: p.mid,
        currentMid,
        rect: p.rect,
      });
      setZoomScale(next.scale);
      setZoomOffset(next.offset);
      return;
    }

    if (pinchStartRef.current) return;

    if (panStartRef.current && e.touches.length === 1) {
      const pan = panStartRef.current;
      const dx = e.touches[0].clientX - pan.x;
      const dy = e.touches[0].clientY - pan.y;
      if (!pan.moved && Math.hypot(dx, dy) > 8) {
        pan.moved = true;
        cancelRightLongPressRef.current?.();
        cancelLeftLongPressRef.current?.();
        setIsZoomInteracting(true);
      }
      if (pan.moved) {
        const clamped = clampZoomOffset(
          zoomScaleRef.current,
          pan.startOffset.x + dx,
          pan.startOffset.y + dy,
          pan.rect.width,
          pan.rect.height
        );
        setZoomOffset(clamped);
      }
      return;
    }

    const start = touchStartRef.current;
    if (!start || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - start.x;
    const dy = e.touches[0].clientY - start.y;

    if (start.locked === null) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.15) {
        start.locked = 'horizontal';
        cancelRightLongPressRef.current?.();
        cancelLeftLongPressRef.current?.();
      } else if (Math.abs(dy) > 12) {
        start.locked = 'vertical';
        return;
      } else {
        return;
      }
    }

    if (start.locked !== 'horizontal') return;

    // Arabic RTL Mushaf: drag right (dx > 0) => next page, drag left (dx < 0) => prev page
    const atEdge = (dx > 0 && !canGoNext) || (dx < 0 && !canGoPrev);
    const visualDx = atEdge ? dx * 0.24 : dx * 0.72;
    applyDragTransform(Math.max(-140, Math.min(140, visualDx)), true);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (pinchStartRef.current) {
      if (e.touches.length < 2) {
        pinchStartRef.current = null;
        setIsZoomInteracting(false);
        suppressTrailingTap(240);
        if (shouldSnapResetZoom(zoomScaleRef.current)) {
          setZoomScale(MIN_ZOOM);
          setZoomOffset({ x: 0, y: 0 });
        } else if (e.touches.length === 1) {
          // Seamless handoff to 1-finger pan with the remaining finger
          panStartRef.current = {
            x: e.touches[0].clientX,
            y: e.touches[0].clientY,
            startOffset: { ...zoomOffsetRef.current },
            rect: getBookRect(),
            moved: true,
          };
        }
      }
      return;
    }

    if (panStartRef.current) {
      const wasMoved = panStartRef.current.moved;
      panStartRef.current = null;
      setIsZoomInteracting(false);
      if (wasMoved) {
        suppressTrailingTap(200);
      }
      return;
    }

    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start) return;

    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    const elapsed = Math.max(1, performance.now() - start.time);
    const velocity = Math.abs(dx) / elapsed;

    applyDragTransform(0, false);

    if (start.locked === 'horizontal' || Math.abs(dx) > 14) {
      suppressTrailingTap(180);
    }

    if (Math.abs(dy) > Math.abs(dx) * 0.85) return;
    const shouldTurn = Math.abs(dx) >= 48 || (Math.abs(dx) >= 24 && velocity >= 0.32);
    if (!shouldTurn) return;

    // Arabic RTL Mushaf page turn: swipe right -> next page, swipe left -> previous page
    if (dx > 0 && canGoNext) {
      onNextPage();
    } else if (dx < 0 && canGoPrev) {
      onPrevPage();
    }
  };

  const handleWheelZoom = (e: React.WheelEvent) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
    const targetScale = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoomScaleRef.current * factor));
    const next = computeWheelZoomTransform({
      currentScale: zoomScaleRef.current,
      currentOffset: zoomOffsetRef.current,
      targetScale,
      focalPoint: { x: e.clientX, y: e.clientY },
      rect: getBookRect(),
    });
    setZoomScale(next.scale);
    setZoomOffset(next.offset);
  };

  const primarySurah = rightSegments[0] ? getSurahById(rightSegments[0].surah) : null;
  const activeBookmarked =
    isBookmarked(rightPageNum) || (isSpreadActive && leftPageNum ? isBookmarked(leftPageNum) : false);
  const isZoomed = zoomScale > 1.04;

  return (
    <div
      className="fixed inset-0 z-40 h-[100dvh] w-full overflow-hidden flex flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
      style={{
        backgroundColor: paper.bg,
      }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={() => {
        touchStartRef.current = null;
        pinchStartRef.current = null;
        panStartRef.current = null;
        setIsZoomInteracting(false);
        applyDragTransform(0, false);
      }}
      onWheel={handleWheelZoom}
    >
      {/* Floating Minimal Top Bar */}
      <div
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-200 ${
          chromeVisible
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 -translate-y-2 pointer-events-none'
        }`}
      >
        <div className="mx-auto max-w-6xl px-2 sm:px-6 pt-[max(0.5rem,env(safe-area-inset-top))]">
          <div
            className="flex items-center justify-between gap-1.5 sm:gap-2 rounded-2xl border px-2 sm:px-3 py-1.5 sm:py-2 shadow-lg"
            style={{
              backgroundColor: paper.isDark
                ? 'rgba(16, 22, 20, 0.92)'
                : 'rgba(255, 252, 245, 0.94)',
              borderColor: paper.border,
              color: paper.text,
            }}
          >
            {/* Right cluster: Back + Index */}
            <div className="flex items-center gap-1 sm:gap-1.5 min-w-0">
              <button
                type="button"
                onClick={onExitBookMode}
                aria-label="العودة للقرآن"
                className="h-9 w-9 rounded-xl flex items-center justify-center border hover:opacity-80 cursor-pointer shrink-0"
                style={{ borderColor: paper.border }}
              >
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onOpenJump}
                aria-label="الفهرس والانتقال السريع"
                className="h-9 px-2 sm:px-2.5 rounded-xl border flex items-center gap-1 sm:gap-1.5 hover:opacity-85 cursor-pointer min-w-0"
                style={{ borderColor: paper.border }}
              >
                <List className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" style={{ color: paper.frame }} />
                <div className="text-right min-w-0 leading-tight">
                  <div className="text-[11px] sm:text-xs font-bold truncate">
                    {primarySurah ? `سورة ${primarySurah.arabicName}` : 'الفهرس'}
                  </div>
                  <div className="text-[10px] tabular-nums truncate" style={{ color: paper.muted }}>
                    {isSpreadActive && leftPageNum
                      ? `ص ${toArabicDigits(rightPageNum)}–${toArabicDigits(leftPageNum)}`
                      : `ص ${toArabicDigits(pageNum)}`}
                  </div>
                </div>
              </button>
            </div>

            {/* Left cluster: Two-Mushaf Switcher (عادي | مجوّد), Spread, Bookmark, Display */}
            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
              <div
                className="inline-flex h-9 rounded-xl border p-0.5 text-[11px] sm:text-xs font-bold"
                style={{ borderColor: paper.border }}
                role="group"
                aria-label="اختيار المصحف"
              >
                <button
                  type="button"
                  onClick={() => {
                    if (tajweedEnabled) onToggleTajweed();
                  }}
                  aria-pressed={!tajweedEnabled}
                  aria-label="المصحف العادي غير المجود"
                  className={`px-2 sm:px-2.5 rounded-[9px] transition-colors cursor-pointer whitespace-nowrap ${
                    !tajweedEnabled
                      ? 'bg-[var(--primary)] text-white dark:text-[#0D1311]'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  عادي
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!tajweedEnabled) onToggleTajweed();
                  }}
                  aria-pressed={tajweedEnabled}
                  aria-label="مصحف التجويد الملوّن"
                  className={`px-2 sm:px-2.5 rounded-[9px] transition-colors inline-flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                    tajweedEnabled
                      ? 'bg-[#0E723B] text-white'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  <Palette className="w-3 h-3" />
                  <span className={tajweedLoading ? 'animate-pulse' : ''}>مجوّد</span>
                </button>
              </div>

              {tajweedEnabled && (
                <button
                  type="button"
                  onClick={onOpenTajweedLegend}
                  aria-label="دليل ألوان التجويد"
                  className="hidden sm:inline-flex h-9 px-2.5 rounded-xl border text-xs font-medium items-center cursor-pointer"
                  style={{ borderColor: paper.border, color: paper.text }}
                >
                  الألوان
                </button>
              )}

              <button
                type="button"
                onClick={onToggleTwoPageSpread}
                aria-label={twoPageSpreadPref ? 'صفحة واحدة' : 'صفحتان متقابلتان'}
                title={twoPageSpreadPref ? 'عرض صفحة واحدة' : 'عرض صفحتين'}
                className="hidden lg:inline-flex h-9 px-2.5 rounded-xl border text-xs font-medium items-center gap-1.5 cursor-pointer"
                style={{ borderColor: paper.border, color: paper.text }}
              >
                {twoPageSpreadPref ? (
                  <>
                    <Square className="w-3.5 h-3.5" />
                    <span>صفحة</span>
                  </>
                ) : (
                  <>
                    <Columns2 className="w-3.5 h-3.5" />
                    <span>صفحتان</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onToggleBookmark}
                aria-label="حفظ علامة مرجعية"
                title={activeBookmarked ? 'إزالة العلامة' : 'حفظ علامة'}
                className="h-9 w-9 rounded-xl border flex items-center justify-center cursor-pointer"
                style={{
                  borderColor: activeBookmarked ? paper.frame : paper.border,
                  color: activeBookmarked ? paper.frame : paper.text,
                }}
              >
                <Bookmark className="w-4 h-4" fill={activeBookmarked ? 'currentColor' : 'none'} />
              </button>

              <button
                type="button"
                onClick={onOpenDisplay}
                aria-label="مظهر المصحف"
                title="مظهر المصحف"
                className="h-9 px-2.5 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                style={{ borderColor: paper.border, color: paper.text }}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">المظهر</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Book Canvas (exact viewport height — zero vertical scroll) */}
      <div
        className={`flex-1 min-h-0 w-full flex items-center justify-center p-0 sm:p-2.5 lg:p-4 ${
          paper.isDark ? 'sm:bg-[#090D0B]' : 'sm:bg-[#E5DFD0]'
        }`}
      >
        <div
          ref={bookFrameRef}
          data-mushaf-zoom-surface="true"
          data-zoom-scale={zoomScale.toFixed(2)}
          className={`relative h-full w-full overflow-hidden touch-none sm:rounded-xl sm:shadow-2xl ${
            isSpreadActive ? 'max-w-[1380px] border' : 'max-w-[720px] border-0 sm:border'
          }`}
          style={{
            borderColor: paper.border,
            backgroundColor: paper.bg,
          }}
        >
          {/* GPU-accelerated pinch-to-zoom & pan layer */}
          <div
            data-mushaf-zoom-layer="true"
            className="h-full w-full"
            style={{
              transform:
                zoomScale !== 1 || zoomOffset.x !== 0 || zoomOffset.y !== 0
                  ? `translate3d(${zoomOffset.x}px, ${zoomOffset.y}px, 0) scale(${zoomScale})`
                  : undefined,
              transformOrigin: 'center center',
              transition: isZoomInteracting
                ? 'none'
                : 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)',
              willChange: 'transform',
            }}
          >
            {/* Animated page-turn wrapper (stays mounted — live touch drag + WAAPI RTL glide) */}
            <div
              ref={pagesWrapperRef}
              className={`h-full w-full ${
                isSpreadActive ? 'grid grid-cols-2' : 'flex flex-col'
              }`}
              style={{
                transition: 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)',
                willChange: 'transform',
              }}
            >
            {/* Right Page in RTL */}
            <MushafSheet
              pageNum={rightPageNum}
              segments={rightSegments}
              madinahLayout={rightMadinahLayout}
              fontClassName={fontClassName}
              baseLineHeight={baseLineHeight}
              paper={paper}
              selectedAyahKey={selectedAyahKey}
              focusedAyahKey={focusedAyahKey}
              playingAyahKey={playingAyahKey}
              highlightsByAyah={highlightsByAyah}
              tajweedEnabled={tajweedEnabled}
              tajweedLayout={rightTajweedLayout}
              tajweedMap={rightTajweedMap}
              onSelectAyah={onSelectAyah}
              onOpenNotePreview={onOpenNotePreview}
              spineSide={isSpreadActive ? 'right' : null}
              isBookmarked={isBookmarked(rightPageNum)}
              onOpenTajweedLegend={onOpenTajweedLegend}
              onToggleToolbar={toggleToolbar}
              suppressTapRef={suppressTapRef}
              cancelLongPressRef={cancelRightLongPressRef}
              isLayoutFailed={rightLayoutFailed}
              hifzHideEnabled={hifzHideEnabled}
              hifzRevealedKeys={hifzRevealedKeys}
              onRevealAyah={onRevealAyah}
            />

            {/* Left Facing Page */}
            {isSpreadActive && leftPageNum && leftSegments && (
              <MushafSheet
                pageNum={leftPageNum}
                segments={leftSegments}
                madinahLayout={leftMadinahLayout}
                fontClassName={fontClassName}
                baseLineHeight={baseLineHeight}
                paper={paper}
                selectedAyahKey={selectedAyahKey}
                focusedAyahKey={focusedAyahKey}
                playingAyahKey={playingAyahKey}
                highlightsByAyah={highlightsByAyah}
                tajweedEnabled={tajweedEnabled}
                tajweedLayout={leftTajweedLayout}
                tajweedMap={leftTajweedMap}
                onSelectAyah={onSelectAyah}
                onOpenNotePreview={onOpenNotePreview}
                spineSide="left"
                isBookmarked={isBookmarked(leftPageNum)}
                onOpenTajweedLegend={onOpenTajweedLegend}
                onToggleToolbar={toggleToolbar}
                suppressTapRef={suppressTapRef}
                cancelLongPressRef={cancelLeftLongPressRef}
                isLayoutFailed={leftLayoutFailed}
                hifzHideEnabled={hifzHideEnabled}
                hifzRevealedKeys={hifzRevealedKeys}
                onRevealAyah={onRevealAyah}
              />
            )}
            </div>
          </div>

          {/* Subtle floating zoom reset control (only shown while zoomed in) */}
          {isZoomed && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                resetZoom();
              }}
              aria-label="إعادة ضبط التكبير"
              className="absolute top-3 left-3 z-30 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold shadow-md cursor-pointer transition-opacity hover:opacity-90"
              style={{
                backgroundColor: paper.isDark
                  ? 'rgba(16, 22, 20, 0.90)'
                  : 'rgba(255, 252, 245, 0.94)',
                borderColor: paper.border,
                color: paper.text,
              }}
            >
              <RotateCcw className="w-3.5 h-3.5" style={{ color: paper.frame }} />
              <span className="tabular-nums" dir="ltr">
                {toArabicDigits(zoomScale.toFixed(1))}×
              </span>
              <span>إعادة الضبط</span>
            </button>
          )}

          {/* Subtle directional page-turn sheen veil so flips feel unmistakably tactile */}
          {turnAnim && (
            <div
              key={`veil-${turnAnim.seq}`}
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 z-20 ${
                turnAnim.dir === 'next' ? 'mushaf-veil-next' : 'mushaf-veil-prev'
              }`}
              style={{
                background:
                  turnAnim.dir === 'next'
                    ? paper.isDark
                      ? 'linear-gradient(to left, transparent 10%, rgba(0,0,0,0.48) 55%, rgba(217,185,109,0.10) 100%)'
                      : 'linear-gradient(to left, transparent 10%, rgba(92,70,32,0.16) 55%, rgba(255,252,244,0.38) 100%)'
                    : paper.isDark
                    ? 'linear-gradient(to right, transparent 10%, rgba(0,0,0,0.48) 55%, rgba(217,185,109,0.10) 100%)'
                    : 'linear-gradient(to right, transparent 10%, rgba(92,70,32,0.16) 55%, rgba(255,252,244,0.38) 100%)',
              }}
            />
          )}

          {/* Discrete Edge Turn Buttons (Right = Prev, Left = Next in RTL) */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onPrevPage();
            }}
            disabled={pageNum <= 1}
            aria-label="الصفحة السابقة"
            className={`hidden sm:flex absolute right-1.5 top-1/2 -translate-y-1/2 z-30 h-11 w-9 items-center justify-center rounded-full border transition-opacity cursor-pointer disabled:opacity-20 ${
              chromeVisible ? 'opacity-90' : 'opacity-20 hover:opacity-85'
            }`}
            style={{
              backgroundColor: paper.isDark ? 'rgba(16,22,20,0.78)' : 'rgba(255,252,245,0.86)',
              borderColor: paper.border,
              color: paper.text,
            }}
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onNextPage();
            }}
            disabled={isSpreadActive && leftPageNum ? leftPageNum >= 604 : pageNum >= 604}
            aria-label="الصفحة التالية"
            className={`hidden sm:flex absolute left-1.5 top-1/2 -translate-y-1/2 z-30 h-11 w-9 items-center justify-center rounded-full border transition-opacity cursor-pointer disabled:opacity-20 ${
              chromeVisible ? 'opacity-90' : 'opacity-20 hover:opacity-85'
            }`}
            style={{
              backgroundColor: paper.isDark ? 'rgba(16,22,20,0.78)' : 'rgba(255,252,245,0.86)',
              borderColor: paper.border,
              color: paper.text,
            }}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Floating Minimal Bottom Bar */}
      <div
        style={{ bottom: 'var(--awrad-reader-player-h, 0px)' }}
        className={`fixed inset-x-0 z-50 transition-all duration-200 pointer-events-none ${
          chromeVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
        }`}
      >
        <div className="mx-auto max-w-lg px-3 pb-[max(0.65rem,env(safe-area-inset-bottom))] flex justify-center">
          <div
            className="pointer-events-auto flex items-center gap-2.5 sm:gap-3 rounded-full border px-3.5 sm:px-4 py-1 text-xs font-medium shadow-lg"
            style={{
              backgroundColor: paper.isDark
                ? 'rgba(16, 22, 20, 0.90)'
                : 'rgba(255, 252, 245, 0.94)',
              borderColor: paper.border,
              color: paper.muted,
            }}
          >
            <button
              type="button"
              onClick={onPrevPage}
              disabled={pageNum <= 1}
              className="min-h-[34px] px-1 hover:text-[var(--primary)] disabled:opacity-30 cursor-pointer whitespace-nowrap"
            >
              السابقة
            </button>
            <button
              type="button"
              onClick={onOpenJump}
              className="min-h-[34px] px-1 tabular-nums font-bold hover:opacity-80 cursor-pointer whitespace-nowrap"
              style={{ color: paper.text }}
            >
              {toArabicDigits(pageNum)} / {toArabicDigits(604)}
            </button>
            <button
              type="button"
              onClick={onNextPage}
              disabled={isSpreadActive && leftPageNum ? leftPageNum >= 604 : pageNum >= 604}
              className="min-h-[34px] px-1 hover:text-[var(--primary)] disabled:opacity-30 cursor-pointer whitespace-nowrap"
            >
              التالية
            </button>
            <span className="h-3.5 w-px opacity-40" style={{ backgroundColor: paper.border }} />
            {wirdStatus?.isKhatmComplete ? (
              <button
                type="button"
                onClick={onLogWirdPage}
                aria-label="تمت الختمة"
                data-testid="reader-wird-complete"
                className="min-h-[34px] px-1.5 inline-flex items-center gap-1 font-bold hover:opacity-85 cursor-pointer whitespace-nowrap tabular-nums"
                style={{ color: paper.isDark ? '#7CEAA4' : '#0E723B' }}
              >
                <Check className="w-3.5 h-3.5" />
                <span>تمت</span>
              </button>
            ) : wirdStatus?.canLogCurrentPage ? (
              <button
                type="button"
                onClick={onLogWirdPage}
                aria-label="تسجيل الصفحة في الورد اليومي"
                data-testid="reader-wird-button"
                className="min-h-[34px] px-1.5 inline-flex items-center gap-1 font-bold hover:opacity-85 cursor-pointer whitespace-nowrap tabular-nums"
                style={{
                  color: wirdStatus.isGoalMet
                    ? paper.isDark
                      ? '#7CEAA4'
                      : '#0E723B'
                    : paper.isDark
                    ? '#6CC7B4'
                    : '#0B4F43',
                }}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>
                  ورد {toArabicDigits(wirdStatus.pagesToday)}/{toArabicDigits(wirdStatus.goal)}
                </span>
              </button>
            ) : wirdStatus?.isCurrentPageRead ? (
              <span
                data-testid="reader-wird-logged"
                className="min-h-[34px] px-1.5 inline-flex items-center gap-1 font-bold whitespace-nowrap tabular-nums"
                style={{
                  color: wirdStatus.isGoalMet
                    ? paper.isDark
                      ? '#7CEAA4'
                      : '#0E723B'
                    : paper.isDark
                    ? '#D9B96D'
                    : '#8B6832',
                }}
              >
                <Check className="w-3.5 h-3.5" />
                <span>
                  {toArabicDigits(wirdStatus.pagesToday)}/{toArabicDigits(wirdStatus.goal)}
                </span>
              </span>
            ) : wirdStatus ? (
              <button
                type="button"
                onClick={onJumpToWirdTurn}
                aria-label={`الانتقال إلى صفحة وردك ${toArabicDigits(wirdStatus.nextExpectedPage)}`}
                data-testid="reader-wird-jump-turn"
                className="min-h-[34px] px-1.5 inline-flex items-center gap-1 text-[11px] font-bold hover:opacity-85 cursor-pointer whitespace-nowrap tabular-nums"
                style={{ color: paper.isDark ? '#D9B96D' : '#8B6832' }}
              >
                <span>وردك ص {toArabicDigits(wirdStatus.nextExpectedPage)}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onLogWirdPage}
                aria-label="تسجيل الصفحة في الورد اليومي"
                data-testid="reader-wird-button"
                className="min-h-[34px] px-1.5 inline-flex items-center gap-1 font-bold hover:opacity-85 cursor-pointer whitespace-nowrap tabular-nums"
                style={{ color: paper.isDark ? '#6CC7B4' : '#0B4F43' }}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>ورد</span>
              </button>
            )}
            {onOpenHifz && (
              <>
                <span className="h-3.5 w-px opacity-40" style={{ backgroundColor: paper.border }} />
                <button
                  type="button"
                  onClick={onOpenHifz}
                  aria-label="وضع الحفظ والمراجعة"
                  data-testid="reader-hifz-button"
                  className="min-h-[34px] px-1 inline-flex items-center gap-1 font-bold hover:opacity-85 cursor-pointer whitespace-nowrap"
                  style={{
                    color: hifzHideEnabled
                      ? paper.isDark
                        ? '#D9B96D'
                        : '#8B6832'
                      : paper.muted,
                  }}
                >
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>حفظ</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
