import { AYAH_CARD_THEMES, AyahCardThemeId } from './ayahCardRenderer';
import { toArabicDigits } from './arabic';
import { cleanHadithDisplayWhitespace } from './hadithUtils';

function wrapArabicText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) continue;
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
  }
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

export interface RenderHadithCardOptions {
  text: string;
  source: string;
  narrator?: string | null;
  number?: number;
  grade?: string | null;
  themeId: AyahCardThemeId;
}

/**
 * Renders a serene 1080×1350 shareable Hadith card using Awrad's
 * parchment, emerald, and night palettes.
 */
export function renderHadithCardToCanvas(
  canvas: HTMLCanvasElement,
  options: RenderHadithCardOptions
): void {
  const width = 1080;
  const height = 1350;
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const theme = AYAH_CARD_THEMES[options.themeId];

  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, theme.bgTop);
  grad.addColorStop(1, theme.bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.strokeStyle = theme.border;
  ctx.globalAlpha = 0.42;
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, width - 96, height - 96);
  ctx.globalAlpha = 0.8;
  ctx.lineWidth = 3;
  ctx.strokeRect(66, 66, width - 132, height - 132);
  ctx.restore();

  drawRubElHizb(ctx, width / 2, 168, 22, theme.border);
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

  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Top label (narrator or generic Hadith header)
  ctx.fillStyle = theme.accent;
  ctx.font = "700 32px 'Tajawal', 'Amiri', sans-serif";
  const topLabel = options.narrator?.trim()
    ? `عن ${options.narrator.trim()}`
    : 'حديث شريف';
  ctx.fillText(topLabel, width / 2, 238);

  // Body Matn
  const cleanBody = cleanHadithDisplayWhitespace(options.text);
  const maxTextWidth = width - 164;
  let fontSize =
    cleanBody.length > 520
      ? 34
      : cleanBody.length > 340
        ? 42
        : cleanBody.length > 220
          ? 48
          : cleanBody.length > 130
            ? 56
            : 64;
  let lines: string[] = [];

  for (let attempt = 0; attempt < 9; attempt++) {
    ctx.font = `700 ${fontSize}px 'Amiri', 'Traditional Arabic', serif`;
    lines = wrapArabicText(ctx, cleanBody, maxTextWidth);
    const estHeight = lines.length * fontSize * 1.78;
    if (estHeight <= 740 || fontSize <= 28) break;
    fontSize -= 2;
  }

  const lineHeight = fontSize * 1.78;
  const totalTextHeight = lines.length * lineHeight;
  const centerY = height / 2 - 8;
  const startY = centerY - totalTextHeight / 2 + lineHeight / 2;

  ctx.font = `700 ${fontSize}px 'Amiri', 'Traditional Arabic', serif`;
  ctx.fillStyle = theme.ink;
  lines.forEach((line, idx) => {
    ctx.fillText(line, width / 2, startY + idx * lineHeight);
  });

  // Attribution divider & metadata
  const metaY = Math.min(height - 235, Math.max(centerY + totalTextHeight / 2 + 78, height - 300));
  ctx.save();
  ctx.strokeStyle = theme.border;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 90, metaY - 52);
  ctx.lineTo(width / 2 + 90, metaY - 52);
  ctx.stroke();
  ctx.restore();

  const metaParts: string[] = [options.source];
  if (options.number !== undefined && options.number > 0) {
    metaParts.push(`رقم ${toArabicDigits(options.number)}`);
  }
  if (options.grade?.trim()) {
    metaParts.push(options.grade.trim());
  }

  ctx.fillStyle = theme.muted;
  ctx.font = "500 26px 'Tajawal', 'Amiri', sans-serif";
  const metaLines = wrapArabicText(ctx, metaParts.join('  ·  '), width - 210).slice(0, 2);
  metaLines.forEach((line, idx) => {
    ctx.fillText(line, width / 2, metaY + idx * 38);
  });

  // Brand footer
  ctx.fillStyle = theme.muted;
  ctx.font = "700 28px 'Amiri', 'Tajawal', serif";
  ctx.fillText('أوراد', width / 2, height - 118);
}
