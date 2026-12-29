import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BedDouble,
  BookOpen,
  Car,
  Check,
  ChevronLeft,
  CloudRain,
  Disc3,
  Droplets,
  HandHeart,
  Heart,
  Home,
  Landmark,
  Loader2,
  MinusCircle,
  MoonStar,
  Pencil,
  Plus,
  PlusCircle,
  Search,
  Shield,
  Shirt,
  ShoppingBag,
  Sparkles,
  Star,
  Sun,
  Trash2,
  Users,
  Utensils,
  Volume2,
  X,
} from 'lucide-react';
import { AppBar } from '../components/AppBar';
import { Modal } from '../components/Modal';
import { azkarService } from '../services/azkarService';
import { AppRoute, AzkarCategory, AzkarItem } from '../types/models';
import { useToast } from '../context/ToastContext';
import { detectAzkarPeriod } from '../utils/quranLogic';
import { getNormalizedMatchRanges, toArabicDigits } from '../utils/arabic';
import {
  AzkarProgressMap,
  buildAzkarSnippet,
  computeCategoryProgress,
  filterAzkarCategories,
  formatAzkarCountLabel,
  getTodayDateKey,
  resolveCountsForToday,
  searchAzkarItems,
  stripAzkarBraces,
} from '../utils/azkarUtils';

interface AzkarScreenProps {
  onBack: () => void;
  onNavigate: (route: AppRoute) => void;
  initialCategory?: 'sabah' | 'massa';
  onConsumeInitialCategory?: () => void;
}

function getCategoryIcon(title: string): React.ReactNode {
  if (title === 'مسبحة') return <Disc3 className="w-5 h-5" />;
  if (title.includes('الصباح')) return <Sun className="w-5 h-5" />;
  if (title.includes('المساء')) return <MoonStar className="w-5 h-5" />;
  if (title.includes('نوم') || title.includes('الاستيقاظ')) return <BedDouble className="w-5 h-5" />;
  if (title.includes('مسجد')) return <Landmark className="w-5 h-5" />;
  if (title.includes('وضوء') || title.includes('الخلاء')) return <Droplets className="w-5 h-5" />;
  if (title.includes('أذان') || title.includes('الأذان')) return <Volume2 className="w-5 h-5" />;
  if (title.includes('الطعام')) return <Utensils className="w-5 h-5" />;
  if (title.includes('اللباس')) return <Shirt className="w-5 h-5" />;
  if (title.includes('المنزل')) return <Home className="w-5 h-5" />;
  if (title.includes('سفر') || title.includes('الركوب')) return <Car className="w-5 h-5" />;
  if (title.includes('المطر')) return <CloudRain className="w-5 h-5" />;
  if (title.includes('السوق')) return <ShoppingBag className="w-5 h-5" />;
  if (title.includes('الرقية')) return <Shield className="w-5 h-5" />;
  if (title.includes('قرآنية')) return <BookOpen className="w-5 h-5" />;
  if (title.includes('المجلس')) return <Users className="w-5 h-5" />;
  if (title.includes('النبي')) return <Sparkles className="w-5 h-5" />;
  if (
    title.includes('الهم') ||
    title.includes('كرب') ||
    title.includes('حزن') ||
    title.includes('المريض')
  )
    return <Heart className="w-5 h-5" />;
  if (title.includes('صلاة') || title.includes('الاستخارة'))
    return <HandHeart className="w-5 h-5" />;
  return <Star className="w-5 h-5" />;
}

function renderHighlightedText(text: string, query: string): React.ReactNode {
  const ranges = getNormalizedMatchRanges(text, query);
  if (ranges.length === 0) return text;

  const nodes: React.ReactNode[] = [];
  let cursor = 0;

  ranges.forEach(([start, end], i) => {
    if (start > cursor) {
      nodes.push(text.slice(cursor, start));
    }
    nodes.push(
      <mark
        key={`${start}-${end}-${i}`}
        className="bg-[#E8D08B]/75 dark:bg-[#D9B96D]/35 text-[var(--ink)] rounded-[4px] px-0.5"
      >
        {text.slice(start, end)}
      </mark>
    );
    cursor = end;
  });

  if (cursor < text.length) {
    nodes.push(text.slice(cursor));
  }

  return nodes;
}

export const AzkarScreen: React.FC<AzkarScreenProps> = ({
  onBack,
  onNavigate,
  initialCategory,
  onConsumeInitialCategory,
}) => {
  const { showToast } = useToast();
  const [categories, setCategories] = useState<AzkarCategory[]>([]);
  const [progressMap, setProgressMap] = useState<AzkarProgressMap>({});
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const [showAddSheet, setShowAddSheet] = useState(false);
  const [editingOriginalTitle, setEditingOriginalTitle] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newItems, setNewItems] = useState<AzkarItem[]>([]);
  const [currentText, setCurrentText] = useState('');
  const [currentCount, setCurrentCount] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const handledInitialRef = useRef<string | null>(null);

  const period = detectAzkarPeriod(new Date().getHours());
  const todayKey = getTodayDateKey();

  const loadData = async () => {
    setIsLoading(true);
    const staticData = await azkarService.getAzkarCategories();
    const customData = azkarService.getCustomAzkar();
    setCategories([...staticData, ...customData]);
    setProgressMap(azkarService.getProgressMap());
    setIsLoading(false);
  };

  useEffect(() => {
    void loadData();
  }, []);

  useEffect(() => {
    if (!initialCategory || isLoading || categories.length === 0) return;
    if (handledInitialRef.current === initialCategory) return;
    const keyword = initialCategory === 'sabah' ? 'الصباح' : 'المساء';
    const match = categories.find(
      (cat) => !cat.isCustom && !cat.isTasbeeh && cat.category.includes(keyword)
    );
    if (match) {
      handledInitialRef.current = initialCategory;
      onConsumeInitialCategory?.();
      onNavigate({
        name: 'azkar-detail',
        title: match.category,
        azkarList: match.array,
      });
    }
  }, [initialCategory, isLoading, categories, onNavigate, onConsumeInitialCategory]);

  const trimmedQuery = searchQuery.trim();
  const isItemSearchActive = trimmedQuery.length >= 2;

  const filteredCategories = useMemo(
    () => filterAzkarCategories(categories, searchQuery),
    [categories, searchQuery]
  );

  const searchHits = useMemo(
    () => (isItemSearchActive ? searchAzkarItems(categories, trimmedQuery) : []),
    [categories, isItemSearchActive, trimmedQuery]
  );

  const openCreateModal = () => {
    setEditingOriginalTitle(null);
    setNewTitle('');
    setNewItems([]);
    setCurrentText('');
    setCurrentCount(1);
    setShowAddSheet(true);
  };

  const openEditModal = (cat: AzkarCategory) => {
    setEditingOriginalTitle(cat.category);
    setNewTitle(cat.category);
    setNewItems(cat.array.map((it) => ({ ...it })));
    setCurrentText('');
    setCurrentCount(1);
    setShowAddSheet(true);
  };

  const handleAddItem = () => {
    const trimmed = currentText.trim();
    if (!trimmed) return;
    setNewItems((prev) => [
      ...prev,
      {
        text: trimmed,
        count: currentCount === 0 ? 1 : currentCount,
        hideCounter: currentCount === 0,
        fadl: '',
      },
    ]);
    setCurrentText('');
    setCurrentCount(1);
  };

  const handleSaveCategory = () => {
    const trimmedTitle = newTitle.trim();
    if (!trimmedTitle || newItems.length === 0) return;

    if (editingOriginalTitle) {
      azkarService.updateCustomCategory(editingOriginalTitle, {
        category: trimmedTitle,
        array: newItems,
      });
      showToast('تم تحديث المجموعة بنجاح');
    } else {
      azkarService.saveCustomCategory({ category: trimmedTitle, array: newItems });
      showToast('تمت إضافة المجموعة بنجاح');
    }

    setShowAddSheet(false);
    setEditingOriginalTitle(null);
    setNewTitle('');
    setNewItems([]);
    setCurrentText('');
    setCurrentCount(1);
    void loadData();
  };

  const handleDeleteCategory = () => {
    if (!deleteTarget) return;
    azkarService.removeCustomCategory(deleteTarget);
    setDeleteTarget(null);
    showToast('تم الحذف');
    void loadData();
  };

  const completedCategoriesToday = useMemo(() => {
    return categories.reduce((acc, cat) => {
      if (cat.isTasbeeh || cat.array.length === 0) return acc;
      const counts = resolveCountsForToday(cat.array, progressMap[cat.category], todayKey);
      const summary = computeCategoryProgress(cat.array, counts);
      return summary.isCompleted ? acc + 1 : acc;
    }, 0);
  }, [categories, progressMap, todayKey]);

  return (
    <div className="min-h-screen bg-[var(--canvas)] text-[var(--ink)] pb-28 lg:pb-16">
      <div className="lg:hidden">
        <AppBar title="الأذكار" onBack={onBack} />
      </div>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="hidden lg:block font-amiri font-bold text-4xl leading-[1.6] pb-1">
              الأذكار وحصن المسلم
            </h1>
            <p className="text-sm text-[var(--ink-muted)] mt-1">
              الأنسب الآن: {period.title} · {period.subtitle}
              {completedCategoriesToday > 0 && (
                <>
                  {' '}
                  · أتممت اليوم {toArabicDigits(completedCategoriesToday)}
                </>
              )}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate({ name: 'tasbeeh' })}
              className="h-10 px-4 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-sm font-medium hover:bg-[var(--surface-muted)] cursor-pointer whitespace-nowrap"
            >
              المسبحة الرقمية
            </button>
            <button
              type="button"
              onClick={openCreateModal}
              className="h-10 px-4 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] text-sm font-bold inline-flex items-center gap-1.5 hover:opacity-90 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>ذكر مخصص</span>
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-[var(--ink-muted)] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث في المجموعات أو نصوص الأذكار..."
            aria-label="ابحث في الأذكار"
            className="w-full h-11 pr-11 pl-10 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-sm focus:outline-none focus:border-[var(--primary)] transition-colors [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="مسح البحث"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] absolute left-2 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {isLoading ? (
          <div className="flex justify-center py-24">
            <Loader2 className="w-7 h-7 animate-spin text-[var(--primary)]" />
          </div>
        ) : filteredCategories.length === 0 && searchHits.length === 0 ? (
          <div className="text-center py-16 space-y-2 rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-6">
            <p className="font-bold text-base">لا توجد نتائج مطابقة</p>
            <p className="text-xs text-[var(--ink-muted)]">
              جرّب البحث بكلمة أخرى أو امسح عبارة البحث لعرض جميع المجموعات.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {isItemSearchActive && searchHits.length > 0 && (
              <section data-testid="azkar-search-results" className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-bold text-sm text-[var(--ink)]">
                    الأذكار المطابقة{' '}
                    <span className="text-[var(--ink-muted)] font-medium tabular-nums">
                      ({toArabicDigits(searchHits.length)})
                    </span>
                  </h2>
                </div>
                <div className="space-y-3">
                  {searchHits.map((hit, hitIdx) => {
                    const cleanText = stripAzkarBraces(hit.item.text || '');
                    const snippet = buildAzkarSnippet(cleanText, trimmedQuery);
                    return (
                      <button
                        key={`${hit.categoryTitle}_${hit.itemIndex}_${hitIdx}`}
                        type="button"
                        onClick={() =>
                          onNavigate({
                            name: 'azkar-detail',
                            title: hit.categoryTitle,
                            azkarList: hit.azkarList,
                            focusIndex: hit.itemIndex,
                            highlightQuery: trimmedQuery,
                          })
                        }
                        className="w-full rounded-2xl border border-[var(--line)] bg-[var(--surface)] hover:border-[var(--primary)]/50 p-4 sm:p-5 text-right transition-colors cursor-pointer space-y-3"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="w-7 h-7 rounded-lg bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center shrink-0 [&>svg]:w-4 [&>svg]:h-4">
                              {getCategoryIcon(hit.categoryTitle)}
                            </span>
                            <span className="font-bold text-sm text-[var(--primary)] truncate">
                              {hit.categoryTitle}
                            </span>
                            <span className="text-xs text-[var(--ink-muted)] tabular-nums shrink-0">
                              · ذكر {toArabicDigits(hit.itemIndex + 1)} من{' '}
                              {toArabicDigits(hit.azkarList.length)}
                              {hit.isCustom ? ' · مخصصة' : ''}
                            </span>
                          </div>
                          <ChevronLeft className="w-4 h-4 text-[var(--ink-muted)] shrink-0" />
                        </div>

                        <p className="font-amiri text-lg sm:text-xl leading-[2] text-[var(--ink)] line-clamp-4">
                          {renderHighlightedText(snippet, trimmedQuery)}
                        </p>

                        {hit.matchedIn === 'fadl' && hit.item.fadl && (
                          <p className="text-xs text-[var(--ink-muted)] leading-6 border-t border-[var(--line)] pt-2">
                            الفضل: {renderHighlightedText(hit.item.fadl, trimmedQuery)}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {filteredCategories.length > 0 && (
              <section className="space-y-3">
                {isItemSearchActive && searchHits.length > 0 && (
                  <h2 className="font-bold text-sm text-[var(--ink)]">
                    المجموعات المطابقة{' '}
                    <span className="text-[var(--ink-muted)] font-medium tabular-nums">
                      ({toArabicDigits(filteredCategories.length)})
                    </span>
                  </h2>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {filteredCategories.map((cat, idx) => {
                    const isSuggested =
                      (period.key === 'sabah' && cat.category.includes('الصباح')) ||
                      (period.key === 'massa' && cat.category.includes('المساء')) ||
                      (period.key === 'sleep' && cat.category.includes('النوم'));

                    const resolvedCounts = cat.isTasbeeh
                      ? {}
                      : resolveCountsForToday(cat.array, progressMap[cat.category], todayKey);
              const progress = cat.isTasbeeh
                ? { countableTotal: 0, completedCount: 0, isCompleted: false, hasStarted: false }
                : computeCategoryProgress(cat.array, resolvedCounts);

              const countLabel = cat.isTasbeeh
                ? 'عداد تسبيح رقمي'
                : formatAzkarCountLabel(cat.array.length, cat.category);

              let statusText = '';
              if (progress.isCompleted) {
                statusText = 'تمت اليوم';
              } else if (progress.hasStarted) {
                statusText = `${toArabicDigits(progress.completedCount)}/${toArabicDigits(progress.countableTotal)} مكتمل`;
              } else if (isSuggested) {
                statusText = 'موصى بها الآن';
              }

              return (
                <div
                  key={`${cat.category}_${idx}`}
                  className={`rounded-xl border transition-colors flex items-center justify-between gap-1 ${
                    progress.isCompleted
                      ? 'border-[var(--primary)]/45 bg-[var(--primary-soft)]/50'
                      : isSuggested
                        ? 'border-[var(--brass)]/50 bg-[var(--brass-soft)]/60'
                        : 'border-[var(--line)] bg-[var(--surface)] hover:border-[var(--primary)]/45'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (cat.isTasbeeh || cat.category === 'مسبحة') {
                        onNavigate({ name: 'tasbeeh' });
                      } else {
                        onNavigate({
                          name: 'azkar-detail',
                          title: cat.category,
                          azkarList: cat.array,
                        });
                      }
                    }}
                    className="flex-1 min-w-0 p-4 sm:p-5 flex items-center justify-between gap-3 text-right cursor-pointer"
                  >
                    <div className="flex-1 flex items-center gap-3.5 min-w-0">
                      <div
                        className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                          progress.isCompleted
                            ? 'bg-[var(--primary)] text-white dark:text-[#0B1210]'
                            : 'bg-[var(--primary-soft)] text-[var(--primary)]'
                        }`}
                      >
                        {progress.isCompleted ? <Check className="w-5 h-5" /> : getCategoryIcon(cat.category)}
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-base truncate">{cat.category}</div>
                        <div className="text-xs text-[var(--ink-muted)] mt-0.5 tabular-nums truncate">
                          {countLabel}
                          {statusText ? (
                            <>
                              {' '}
                              ·{' '}
                              <span
                                className={
                                  progress.isCompleted
                                    ? 'text-[var(--primary)] font-bold'
                                    : progress.hasStarted
                                      ? 'text-[var(--primary)] font-medium'
                                      : 'text-[var(--brass)] font-medium'
                                }
                              >
                                {statusText}
                              </span>
                            </>
                          ) : null}
                        </div>
                      </div>
                    </div>
                    {!cat.isCustom && <ChevronLeft className="w-4 h-4 text-[var(--ink-muted)] shrink-0" />}
                  </button>

                  {cat.isCustom && (
                    <div className="flex items-center gap-0.5 pl-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditModal(cat)}
                        aria-label={`تعديل ${cat.category}`}
                        className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--primary)] hover:bg-[var(--surface-muted)] cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(cat.category)}
                        aria-label={`حذف ${cat.category}`}
                        className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:text-red-500 hover:bg-red-500/10 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
                </div>
              </section>
            )}
          </div>
        )}
      </main>

      {/* Add / Edit Custom Category Sheet */}
      <Modal
        open={showAddSheet}
        onClose={() => setShowAddSheet(false)}
        alignBottom
        maxWidthClass="max-w-lg"
      >
        <div className="flex flex-col max-h-[85vh]">
          <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--line)]">
            <h3 className="font-bold text-base">
              {editingOriginalTitle ? 'تعديل مجموعة الأذكار' : 'مجموعة أذكار جديدة'}
            </h3>
            <button
              type="button"
              onClick={() => setShowAddSheet(false)}
              aria-label="إغلاق"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-5 overflow-y-auto space-y-4">
            <div>
              <label
                htmlFor="custom-azkar-title"
                className="block font-bold text-xs text-[var(--ink-muted)] mb-1.5"
              >
                عنوان المجموعة
              </label>
              <input
                id="custom-azkar-title"
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="مثال: أورادي الخاصة"
                className="w-full h-11 px-4 rounded-xl border border-[var(--line)] bg-[var(--canvas)] text-sm focus:outline-none focus:border-[var(--primary)]"
              />
            </div>

            <div className="p-3.5 bg-[var(--canvas)] rounded-xl border border-[var(--line)] space-y-3">
              <textarea
                value={currentText}
                onChange={(e) => setCurrentText(e.target.value)}
                rows={2}
                placeholder="اكتب نص الذكر هنا..."
                aria-label="نص الذكر الجديد"
                className="w-full bg-transparent text-sm focus:outline-none resize-none"
              />
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-[var(--ink-muted)]">التكرار:</span>
                <button
                  type="button"
                  onClick={() => setCurrentCount((c) => Math.max(0, c - 1))}
                  aria-label="تقليل التكرار"
                  className="text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                >
                  <MinusCircle className="w-5 h-5" />
                </button>
                <span className="font-bold text-xs min-w-[60px] text-center tabular-nums">
                  {currentCount === 0 ? 'قراءة فقط' : toArabicDigits(currentCount)}
                </span>
                <button
                  type="button"
                  onClick={() => setCurrentCount((c) => c + 1)}
                  aria-label="زيادة التكرار"
                  className="text-[var(--primary)] cursor-pointer"
                >
                  <PlusCircle className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={handleAddItem}
                  className="mr-auto h-9 px-3 rounded-lg border border-[var(--primary)] text-[var(--primary)] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  إضافة
                </button>
              </div>
            </div>

            {newItems.length > 0 && (
              <div className="space-y-2">
                {newItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 p-2.5 rounded-xl bg-[var(--canvas)] border border-[var(--line)]"
                  >
                    <span className="text-xs font-bold tabular-nums text-[var(--primary)] w-6 text-center">
                      {toArabicDigits(idx + 1)}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm truncate">{item.text}</div>
                      <div className="text-[11px] text-[var(--ink-muted)]">
                        {item.hideCounter ? 'قراءة فقط' : `العدد: ${toArabicDigits(item.count)}`}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setNewItems((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label={`حذف الذكر ${toArabicDigits(idx + 1)}`}
                      className="p-1.5 text-red-500 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <button
              type="button"
              disabled={!newTitle.trim() || newItems.length === 0}
              onClick={handleSaveCategory}
              className="w-full h-11 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] font-bold text-sm disabled:opacity-40 cursor-pointer"
            >
              {newItems.length === 0
                ? 'أضف ذكراً واحداً على الأقل'
                : editingOriginalTitle
                  ? `حفظ التعديلات (${toArabicDigits(newItems.length)})`
                  : `حفظ المجموعة (${toArabicDigits(newItems.length)})`}
            </button>
          </div>
        </div>
      </Modal>

      <Modal open={deleteTarget !== null} onClose={() => setDeleteTarget(null)} maxWidthClass="max-w-sm">
        <div className="p-6 space-y-4">
          <h3 className="font-bold text-lg">حذف المجموعة</h3>
          <p className="text-sm text-[var(--ink-muted)]">
            هل أنت متأكد من حذف &quot;{deleteTarget}&quot;؟
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDeleteTarget(null)}
              className="h-9 px-4 rounded-lg text-sm text-[var(--ink-muted)] cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="button"
              onClick={handleDeleteCategory}
              className="h-9 px-4 rounded-lg text-sm font-bold text-red-600 hover:bg-red-500/10 cursor-pointer"
            >
              حذف
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
