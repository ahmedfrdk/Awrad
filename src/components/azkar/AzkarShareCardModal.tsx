import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, Share2, X } from 'lucide-react';
import { AzkarItem } from '../../types/models';
import { AYAH_CARD_THEMES, AyahCardThemeId } from '../../utils/ayahCardRenderer';
import { renderAzkarCardToCanvas } from '../../utils/azkarCardRenderer';
import { stripAzkarBraces } from '../../utils/azkarUtils';
import { getArabicCount } from '../../utils/arabic';
import { useToast } from '../../context/ToastContext';
import { useBackButton } from '../../utils/backNavigation';
import { copyCardText, exportCardImage, shareCardImage } from '../../utils/cardExport';

interface AzkarShareCardModalProps {
  item: AzkarItem | null;
  categoryTitle: string;
  onClose: () => void;
}

const THEME_IDS: AyahCardThemeId[] = ['parchment', 'emerald', 'night'];

export const AzkarShareCardModal: React.FC<AzkarShareCardModalProps> = ({
  item,
  categoryTitle,
  onClose,
}) => {
  const [themeId, setThemeId] = useState<AyahCardThemeId>('parchment');
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { showToast } = useToast();

  useBackButton(Boolean(item), onClose);

  useEffect(() => {
    if (!item || !canvasRef.current) return;
    let active = true;
    const draw = () => {
      if (!active || !canvasRef.current) return;
      renderAzkarCardToCanvas(canvasRef.current, {
        text: item.text,
        categoryTitle,
        fadl: item.fadl,
        count: item.count,
        hideCounter: item.hideCounter,
        themeId,
      });
    };
    draw();
    if (document.fonts?.ready) {
      void document.fonts.ready.then(draw);
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      active = false;
      window.removeEventListener('keydown', onKey);
    };
  }, [item, categoryTitle, themeId, onClose]);

  if (!item) return null;

  const cleanText = stripAzkarBraces(item.text);
  const repeatLine = !item.hideCounter && item.count > 0 ? `\n(${getArabicCount(item.count)})` : '';
  const fadlLine = item.fadl?.trim() ? `\n${item.fadl.trim()}` : '';
  const plainText = `${cleanText}${repeatLine}${fadlLine}\n[${categoryTitle} — تطبيق أوراد]`;
  const fileName = 'awrad-dhikr.png';

  const handleDownload = async () => {
    await exportCardImage(canvasRef.current, fileName, 'تم حفظ بطاقة الذكر', showToast);
  };

  const handleShare = async () => {
    await shareCardImage(
      canvasRef.current,
      fileName,
      'مشاركة بطاقة الذكر',
      plainText,
      'تم حفظ بطاقة الذكر',
      showToast
    );
  };

  const handleCopyText = async () => {
    const ok = await copyCardText(plainText, 'تم نسخ الذكر', showToast);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[75] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-[2px] p-0 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="بطاقة مشاركة الذكر"
    >
      <div
        className="w-full sm:max-w-md max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-[var(--surface)] text-[var(--ink)] border border-[var(--line)] shadow-2xl p-4 sm:p-5 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-tajawal font-bold text-base">بطاقة مشاركة الذكر</h2>
            <p className="text-xs text-[var(--ink-muted)] mt-0.5">{categoryTitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="rounded-xl overflow-hidden border border-[var(--line)] bg-[var(--canvas)] flex items-center justify-center p-2">
          <canvas
            ref={canvasRef}
            className="w-full max-w-[290px] aspect-[4/5] rounded-lg shadow-sm"
          />
        </div>

        <div className="grid grid-cols-3 gap-2">
          {THEME_IDS.map((id) => {
            const t = AYAH_CARD_THEMES[id];
            const active = themeId === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setThemeId(id)}
                className={`h-10 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-all ${
                  active
                    ? 'border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]'
                    : 'border-[var(--line)] bg-[var(--canvas)] text-[var(--ink-muted)]'
                }`}
              >
                <span
                  className="w-4 h-4 rounded-full border shrink-0"
                  style={{ backgroundColor: t.bgTop, borderColor: t.border }}
                />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void handleShare()}
            className="flex-1 h-11 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] text-sm font-bold inline-flex items-center justify-center gap-2 hover:opacity-90 cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>مشاركة البطاقة</span>
          </button>
          <button
            type="button"
            onClick={() => void handleDownload()}
            aria-label="حفظ كصورة"
            className="h-11 px-4 rounded-xl border border-[var(--line)] bg-[var(--canvas)] text-sm font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[var(--surface-muted)] cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>حفظ</span>
          </button>
          <button
            type="button"
            onClick={() => void handleCopyText()}
            aria-label="نسخ النص"
            className="h-11 w-11 rounded-xl border border-[var(--line)] bg-[var(--canvas)] inline-flex items-center justify-center hover:bg-[var(--surface-muted)] cursor-pointer shrink-0"
          >
            {copied ? <Check className="w-4 h-4 text-[var(--primary)]" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
};
