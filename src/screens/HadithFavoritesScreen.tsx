import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  Copy,
  Heart,
  Image as ImageIcon,
  Search,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import { AppBar } from '../components/AppBar';
import {
  HadithShareCardModal,
  HadithSharePayload,
} from '../components/hadith/HadithShareCardModal';
import { favoriteHadithStorage } from '../services/hadithService';
import { FavoriteHadith } from '../types/models';
import { useToast } from '../context/ToastContext';
import { normalizeArabic, toArabicDigits } from '../utils/arabic';
import {
  formatHadithCountLabel,
  formatHadithForShare,
  splitHadithIsnad,
} from '../utils/hadithUtils';

interface HadithFavoritesScreenProps {
  onBack: () => void;
}

export const HadithFavoritesScreen: React.FC<HadithFavoritesScreenProps> = ({ onBack }) => {
  const { showToast } = useToast();
  const [favorites, setFavorites] = useState<FavoriteHadith[]>(() =>
    [...favoriteHadithStorage.getFavorites()].reverse()
  );
  const [query, setQuery] = useState('');
  const [expandedIsnadKeys, setExpandedIsnadKeys] = useState<Set<string>>(new Set());
  const [shareCard, setShareCard] = useState<HadithSharePayload | null>(null);

  const filtered = useMemo(() => {
    const q = normalizeArabic(query).replace(/\s+/g, ' ');
    if (!q) return favorites;
    return favorites.filter(
      (item) =>
        normalizeArabic(item.text).replace(/\s+/g, ' ').includes(q) ||
        normalizeArabic(item.source || '').replace(/\s+/g, ' ').includes(q) ||
        normalizeArabic(item.narrator || '').replace(/\s+/g, ' ').includes(q)
    );
  }, [favorites, query]);

  const handleDelete = (item: FavoriteHadith) => {
    favoriteHadithStorage.toggleFavorite(item);
    setFavorites([...favoriteHadithStorage.getFavorites()].reverse());
    showToast('تم الحذف من المفضلة');
  };

  const toggleIsnad = (key: string) => {
    setExpandedIsnadKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const buildShareText = (item: FavoriteHadith) => {
    const parsed = splitHadithIsnad(item.text);
    return formatHadithForShare({
      text: parsed.matn,
      narrator: item.narrator || parsed.narrator,
      number: item.number,
      source: item.source,
    });
  };

  const handleCopy = async (item: FavoriteHadith) => {
    try {
      await navigator.clipboard.writeText(buildShareText(item));
      showToast('تم نسخ الحديث مع مصدره');
    } catch {
      showToast('تعذر النسخ', true);
    }
  };

  const handleShare = async (item: FavoriteHadith) => {
    const text = buildShareText(item);
    if (navigator.share) {
      try {
        await navigator.share({ text });
        return;
      } catch {
        // fallback copy
      }
    }
    await handleCopy(item);
  };

  return (
    <div className="min-h-screen bg-[var(--canvas)] text-[var(--ink)] pb-24 lg:pb-14">
      <AppBar
        title="الأحاديث المفضلة"
        subtitle={favorites.length > 0 ? formatHadithCountLabel(favorites.length) : undefined}
        onBack={onBack}
      />

      <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-5 space-y-4">
        {favorites.length > 0 && (
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--ink-muted)] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث داخل مفضلتك..."
              className="w-full h-11 pr-10 pl-9 rounded-xl bg-[var(--surface)] border border-[var(--line)] text-sm focus:outline-none focus:border-[var(--primary)]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="مسح البحث"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        {favorites.length === 0 ? (
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] py-16 px-6 text-center space-y-3">
            <Heart className="w-10 h-10 mx-auto text-[var(--ink-muted)] opacity-50" />
            <p className="text-sm font-medium text-[var(--ink)]">لا توجد أحاديث مفضلة بعد</p>
            <p className="text-xs text-[var(--ink-muted)]">
              اضغط على أيقونة القلب بجانب أي حديث لحفظه هنا والرجوع إليه سريعاً.
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] py-12 text-center text-sm text-[var(--ink-muted)]">
            لا توجد نتائج مطابقة داخل المفضلة
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((item, idx) => {
              const cardKey = `${item.source}_${item.number ?? idx}_${item.text.slice(0, 32)}`;
              const parsed = splitHadithIsnad(item.text);
              const isExpanded = expandedIsnadKeys.has(cardKey);
              const narratorLabel = item.narrator || parsed.narrator;

              return (
                <article
                  key={cardKey}
                  className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 space-y-3.5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs border-b border-[var(--line)] pb-3">
                    <span className="font-bold text-[var(--primary)] truncate">
                      {narratorLabel ? `عن ${narratorLabel} · ${item.source}` : item.source}
                    </span>
                    {item.number !== undefined && item.number > 0 && (
                      <span className="font-bold text-[var(--brass)] tabular-nums shrink-0">
                        رقم {toArabicDigits(item.number)}
                      </span>
                    )}
                  </div>

                  {parsed.isnad && (
                    <div className="space-y-2">
                      <button
                        type="button"
                        onClick={() => toggleIsnad(cardKey)}
                        aria-expanded={isExpanded}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--ink-muted)] hover:text-[var(--primary)] cursor-pointer"
                      >
                        <ChevronDown
                          className={`w-4 h-4 transition-transform duration-200 ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                        />
                        <span>{isExpanded ? 'إخفاء السند' : 'عرض السند'}</span>
                      </button>
                      {isExpanded && (
                        <p className="text-[13px] leading-[1.8] text-[var(--ink-muted)] bg-[var(--canvas)] border border-[var(--line)] rounded-xl px-3.5 py-2.5 select-text">
                          {parsed.isnad}
                        </p>
                      )}
                    </div>
                  )}

                  <p className="font-amiri text-[21px] leading-[1.95] text-right sm:text-justify select-text">
                    {parsed.matn}
                  </p>

                  <div className="flex items-center justify-end gap-1 pt-2 border-t border-[var(--line)]">
                    <button
                      type="button"
                      onClick={() =>
                        setShareCard({
                          text: parsed.matn,
                          narrator: narratorLabel,
                          number: item.number,
                          source: item.source,
                        })
                      }
                      aria-label="بطاقة صورة للمشاركة"
                      className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer"
                    >
                      <ImageIcon className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleCopy(item)}
                      aria-label="نسخ"
                      className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleShare(item)}
                      aria-label="مشاركة"
                      className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      aria-label="حذف"
                      className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:text-red-500 hover:bg-[var(--surface-muted)] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <HadithShareCardModal hadith={shareCard} onClose={() => setShareCard(null)} />
    </div>
  );
};
