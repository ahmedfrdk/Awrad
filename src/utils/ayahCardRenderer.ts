import { toArabicDigits } from './arabic';

export type AyahCardThemeId = 'parchment' | 'emerald' | 'night';

export interface AyahCardTheme {
  id: AyahCardThemeId;
  label: string;
  bgTop: string;
  bgBottom: string;
  border: string;
  accent: string;
  ink: string;
  muted: string;
}

export const AYAH_CARD_THEMES: Record<AyahCardThemeId, AyahCardTheme> = {
  parchment: {
    id: 'parchment',
    label: 'ورق دافئ',
    bgTop: '#FCF9F2',
    bgBottom: '#F2EBD9',
    border: '#B59452',
    accent: '#0B4F43',
    ink: '#1A1611',
    muted: '#6E6352',
  },
  emerald: {
    id: 'emerald',
    label: 'زمردي',
    bgTop: '#0E5245',
    bgBottom: '#072C25',
    border: '#D9B96D',
    accent: '#D9B96D',
    ink: '#FAF7EF',
    muted: '#C8D8D2',
  },
  night: {
    id: 'night',
    label: 'ليلي',
    bgTop: '#151D1A',
    bgBottom: '#0B100E',
    border: '#C5A660',
    accent: '#D9B96D',
    ink: '#EEF2EF',
    muted: '#9AA8A2',
  },
};

function wrapArabicText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

function drawRubElHizb(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.globalAlpha = 0.72;

  const side = radius * 1.32;
  ctx.strokeRect(-side / 2, -side / 2, side, side);
  ctx.rotate(Math.PI / 4);
  ctx.strokeRect(-side / 2, -side / 2, side, side);

  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.24, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

export interface RenderAyahCardOptions {
  ayahText: string;
  surahName: string;
  ayahNumber: number;
  juz?: number;
  themeId: AyahCardThemeId;
}

/**
 * Renders a serene 1080×1350 shareable Quran verse card onto an HTMLCanvasElement
 * using Awrad's authentic parchment, emerald, or night styling.
 */
export function renderAyahCardToCanvas(
  canvas: HTMLCanvasElement,
  options: RenderAyahCardOptions
): void {
  const width = 1080;
  const height = 1350;
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const theme = AYAH_CARD_THEMES[options.themeId];

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, theme.bgTop);
  grad.addColorStop(1, theme.bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle decorative double border
  ctx.save();
  ctx.strokeStyle = theme.border;
  ctx.globalAlpha = 0.42;
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, width - 96, height - 96);
  ctx.globalAlpha = 0.8;
  ctx.lineWidth = 3;
  ctx.strokeRect(66, 66, width - 132, height - 132);
  ctx.restore();

  // Top Rub-el-Hizb emblem
  drawRubElHizb(ctx, width / 2, 168, 22, theme.border);

  // Top hairline divider flanking emblem
  ctx.save();
  ctx.strokeStyle = theme.border;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(150, 168);
  ctx.lineTo(width / 2 - 58, 168);
  ctx.moveTo(width / 2 + 58, 168);
  ctx.lineTo(width - 150, 168);
  ctx.stroke();
  ctx.restore();

  // Configure Arabic RTL text rendering
  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Pick responsive font size so both short and long verses look balanced
  const cleanText = options.ayahText.replace(/[\u06DD\u06DE]/g, '').trim();
  const maxTextWidth = width - 220;
  let fontSize = cleanText.length > 260 ? 44 : cleanText.length > 150 ? 54 : cleanText.length > 80 ? 64 : 74;
  let lines: string[] = [];

  for (let attempt = 0; attempt < 6; attempt++) {
    ctx.font = `700 ${fontSize}px 'Amiri', 'UthmanTaha', 'Traditional Arabic', serif`;
    lines = wrapArabicText(ctx, `﴿ ${cleanText} ﴾`, maxTextWidth);
    const estHeight = lines.length * fontSize * 1.9;
    if (estHeight <= 740 || fontSize <= 34) break;
    fontSize -= 6;
  }

  const lineHeight = fontSize * 1.92;
  const totalTextHeight = lines.length * lineHeight;
  const centerY = height / 2 - 15;
  const startY = centerY - totalTextHeight / 2 + lineHeight / 2;

  ctx.fillStyle = theme.ink;
  lines.forEach((line, idx) => {
    ctx.fillText(line, width / 2, startY + idx * lineHeight);
  });

  // Surah & Ayah attribution
  const metaY = Math.min(height - 235, Math.max(centerY + totalTextHeight / 2 + 84, height - 300));
  ctx.save();
  ctx.strokeStyle = theme.border;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 90, metaY - 52);
  ctx.lineTo(width / 2 + 90, metaY - 52);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = theme.accent;
  ctx.font = "700 34px 'Tajawal', 'Amiri', sans-serif";
  const refParts = [`سورة ${options.surahName}`, `الآية ${toArabicDigits(options.ayahNumber)}`];
  if (options.juz) refParts.push(`الجزء ${toArabicDigits(options.juz)}`);
  ctx.fillText(refParts.join('  ·  '), width / 2, metaY);

  // Subtle Awrad branding at footer
  ctx.fillStyle = theme.muted;
  ctx.font = "700 28px 'Amiri', 'Tajawal', serif";
  ctx.fillText('أوراد', width / 2, height - 118);
}
