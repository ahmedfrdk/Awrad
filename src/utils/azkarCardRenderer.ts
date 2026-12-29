import { AYAH_CARD_THEMES, AyahCardThemeId } from './ayahCardRenderer';
import { getArabicCount } from './arabic';
import { parseZikrSegments } from './azkarUtils';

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

export interface RenderAzkarCardOptions {
  text: string;
  categoryTitle: string;
  fadl?: string;
  count?: number;
  hideCounter?: boolean;
  themeId: AyahCardThemeId;
}

/**
 * Renders a serene 1080×1350 shareable Azkar card matching Awrad's
 * parchment, emerald, and night palettes.
 */
export function renderAzkarCardToCanvas(
  canvas: HTMLCanvasElement,
  options: RenderAzkarCardOptions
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

  // Subtle double frame
  ctx.save();
  ctx.strokeStyle = theme.border;
  ctx.globalAlpha = 0.42;
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, width - 96, height - 96);
  ctx.globalAlpha = 0.8;
  ctx.lineWidth = 3;
  ctx.strokeRect(66, 66, width - 132, height - 132);
  ctx.restore();

  // Top emblem & flanking lines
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

  // Category header
  ctx.fillStyle = theme.accent;
  ctx.font = "700 34px 'Tajawal', 'Amiri', sans-serif";
  ctx.fillText(options.categoryTitle, width / 2, 236);

  // Split optional `{header}` markers so headers sit delicately above body
  const segments = parseZikrSegments(options.text || '');
  const headerText = segments
    .filter((s) => s.type === 'header')
    .map((s) => s.text)
    .join(' · ');
  const bodyText =
    segments
      .filter((s) => s.type === 'body')
      .map((s) => s.text)
      .join('\n') || (options.text || '').replace(/[{}]/g, '').trim();

  const maxTextWidth = width - 210;
  let fontSize =
    bodyText.length > 420
      ? 36
      : bodyText.length > 260
        ? 44
        : bodyText.length > 150
          ? 52
          : bodyText.length > 75
            ? 62
            : 74;
  let lines: string[] = [];

  for (let attempt = 0; attempt < 8; attempt++) {
    ctx.font = `700 ${fontSize}px 'Amiri', 'Traditional Arabic', serif`;
    lines = wrapArabicText(ctx, bodyText, maxTextWidth);
    const estHeight = lines.length * fontSize * 1.85;
    if (estHeight <= 640 || fontSize <= 26) break;
    fontSize -= 4;
  }

  const lineHeight = fontSize * 1.85;
  const totalTextHeight = lines.length * lineHeight;
  const headerGap = headerText ? 76 : 0;
  const centerY = height / 2 - 10;
  const blockTopY = centerY - (totalTextHeight + headerGap) / 2;

  if (headerText) {
    ctx.fillStyle = theme.border;
    ctx.font = "700 32px 'Tajawal', 'Amiri', sans-serif";
    ctx.fillText(headerText, width / 2, blockTopY + 20);
  }

  const startY = blockTopY + headerGap + lineHeight / 2;
  ctx.font = `700 ${fontSize}px 'Amiri', 'Traditional Arabic', serif`;
  ctx.fillStyle = theme.ink;
  lines.forEach((line, idx) => {
    ctx.fillText(line, width / 2, startY + idx * lineHeight);
  });

  // Footer note (repeat count + fadl snippet if concise)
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

  const metaParts: string[] = [];
  if (!options.hideCounter && options.count && options.count > 0) {
    metaParts.push(getArabicCount(options.count));
  }
  const cleanFadl = (options.fadl || '').trim();
  if (cleanFadl && cleanFadl.length <= 72) {
    metaParts.push(cleanFadl);
  }
  if (metaParts.length > 0) {
    ctx.fillStyle = theme.muted;
    ctx.font = "500 26px 'Tajawal', 'Amiri', sans-serif";
    const metaLines = wrapArabicText(ctx, metaParts.join('  ·  '), width - 220).slice(0, 2);
    metaLines.forEach((line, idx) => {
      ctx.fillText(line, width / 2, metaY + idx * 38);
    });
  }

  // Awrad brand footer
  ctx.fillStyle = theme.muted;
  ctx.font = "700 28px 'Amiri', 'Tajawal', serif";
  ctx.fillText('أوراد', width / 2, height - 118);
}
