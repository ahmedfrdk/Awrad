import {
  hasAndroidNativeImageShare,
  saveAndroidImage,
  shareAndroidImage,
} from '../services/nativeBridge';

export type CardToastFn = (message: string, isError?: boolean) => void;

export function stripDataUrlPrefix(dataUrl: string): string {
  const trimmed = dataUrl.trim();
  const commaIdx = trimmed.indexOf(',');
  return commaIdx >= 0 ? trimmed.slice(commaIdx + 1) : trimmed;
}

export function sanitizeCardFileName(filename: string, fallback = 'awrad-card.png'): string {
  const cleaned = filename
    .trim()
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/^\.+/, '');
  if (!cleaned) return fallback;
  return cleaned.toLowerCase().endsWith('.png') ? cleaned : `${cleaned}.png`;
}

function getCanvasPngDataUrl(canvas: HTMLCanvasElement | null): string | null {
  if (!canvas) return null;
  try {
    const url = canvas.toDataURL('image/png', 1);
    return url && url.startsWith('data:image/png;base64,') ? url : null;
  } catch {
    return null;
  }
}

function getCanvasPngBlob(canvas: HTMLCanvasElement | null): Promise<Blob | null> {
  return new Promise((resolve) => {
    if (!canvas) {
      resolve(null);
      return;
    }
    try {
      canvas.toBlob((blob) => resolve(blob), 'image/png', 1);
    } catch {
      resolve(null);
    }
  });
}

export async function exportCardImage(
  canvas: HTMLCanvasElement | null,
  fileName: string,
  webSuccessMessage: string,
  showToast: CardToastFn
): Promise<boolean> {
  const safeName = sanitizeCardFileName(fileName);

  // Android APK: save directly to Gallery (MediaStore API 29+) or SAF picker (API 26–28).
  // Toast feedback is emitted once Android sends `awrad:image-save-result`.
  if (hasAndroidNativeImageShare()) {
    const dataUrl = getCanvasPngDataUrl(canvas);
    if (!dataUrl) {
      showToast('تعذر إنشاء الصورة حالياً', true);
      return false;
    }
    const ok = saveAndroidImage(safeName, stripDataUrlPrefix(dataUrl));
    if (!ok) {
      showToast('تعذر حفظ الصورة في المعرض', true);
      return false;
    }
    return true;
  }

  // Standard Web / Desktop / Mobile Browser download fallback.
  const blob = await getCanvasPngBlob(canvas);
  if (!blob) {
    showToast('تعذر إنشاء الصورة حالياً', true);
    return false;
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = safeName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast(webSuccessMessage);
  return true;
}

export async function shareCardImage(
  canvas: HTMLCanvasElement | null,
  fileName: string,
  title: string,
  plainText: string,
  webFallbackDownloadMessage: string,
  showToast: CardToastFn
): Promise<void> {
  const safeName = sanitizeCardFileName(fileName);

  // Android APK: native ACTION_SEND chooser with FileProvider content URI.
  if (hasAndroidNativeImageShare()) {
    const dataUrl = getCanvasPngDataUrl(canvas);
    if (!dataUrl) {
      showToast('تعذر إنشاء الصورة حالياً', true);
      return;
    }
    const ok = shareAndroidImage(safeName, stripDataUrlPrefix(dataUrl), title, plainText);
    if (!ok) {
      showToast('تعذر فتح قائمة المشاركة', true);
    }
    return;
  }

  // Web Share API with PNG file when supported.
  const blob = await getCanvasPngBlob(canvas);
  if (blob && typeof File !== 'undefined' && typeof navigator !== 'undefined' && navigator.share) {
    const file = new File([blob], safeName, { type: 'image/png' });
    const nav = navigator as Navigator & { canShare?: (data: ShareData) => boolean };
    if (nav.canShare?.({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          text: plainText,
        });
        return;
      } catch {
        return;
      }
    }
  }

  if (typeof navigator !== 'undefined' && navigator.share) {
    try {
      await navigator.share({ text: plainText });
      return;
    } catch {
      return;
    }
  }

  await exportCardImage(canvas, safeName, webFallbackDownloadMessage, showToast);
}

export async function copyCardText(
  text: string,
  successMessage: string,
  showToast: CardToastFn
): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      showToast(successMessage);
      return true;
    }
  } catch {
    // Fall through to execCommand fallback for WebViews without clipboard API permission.
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    if (ok) {
      showToast(successMessage);
      return true;
    }
  } catch {
    // ignore fallback failure
  }

  showToast('تعذر النسخ', true);
  return false;
}
