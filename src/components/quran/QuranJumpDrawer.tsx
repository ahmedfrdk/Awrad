import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Bookmark, Search, X } from 'lucide-react';
import { QuranBookmark } from '../../types/models';
import { getPrimarySurahForPage, SURAHS_DATA, getSurahNameArabic } from '../../data/surahsData';
import { HizbStartEntry, JuzStartEntry, TOTAL_QURAN_PAGES } from '../../utils/quranLogic';
import { normalizeArabic, toArabicDigits } from '../../utils/arabic';
import { computeCenteredScrollTop } from '../../utils/quranAnnotations';
import { useBackButton } from '../../utils/backNavigation';

interface QuranJumpDrawerProps {
  open: boolean;
  currentPage: number;
  juzList: JuzStartEntry[];
  hizbList: HizbStartEntry[];
  bookmarks: QuranBookmark[];
  onJump: (page: number) => void;
  onClose: () => void;
}

type JumpTab = 'surah' | 'juz' | 'hizb' | 'page' | 'bookmarks';

const ALL_PAGES = Array.from({ length: TOTAL_QURAN_PAGES }, (_, i) => i + 1);

export const QuranJumpDrawer: React.FC<QuranJumpDrawerProps> = ({
  open,
  currentPage,
  juzList,
  hizbList,
  bookmarks,
  onJump,
  onClose,
}) => {
  const [tab, setTab] = useState<JumpTab>('surah');
  const [query, setQuery] = useState('');
  const [hizbQuery, setHizbQuery] = useState('');
  const [pageFilter, setPageFilter] = useState('');
  const [sliderPage, setSliderPage] = useState(currentPage);
  const [pageInput, setPageInput] = useState(String(currentPage));
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useBackButton(open, onClose);

  useEffect(() => {
    if (open) {
      setSliderPage(currentPage);
      setPageInput(String(currentPage));
    }
  }, [open, currentPage]);

  const handleJumpPage = (rawPage: number) => {
    const safe = Math.max(1, Math.min(TOTAL_QURAN_PAGES, Math.round(rawPage)));
    onJump(safe);
    onClose();
  };

  const filteredSurahs = useMemo(() => {
    const q = normalizeArabic(query);
    if (!q) return SURAHS_DATA;
    return SURAHS_DATA.filter(
      (s) =>
        normalizeArabic(s.arabicName).includes(q) ||
        s.englishName.toLowerCase().includes(query.trim().toLowerCase()) ||
        String(s.id) === query.trim()
    );
  }, [query]);

  const filteredHizbs = useMemo(() => {
    const trimmed = hizbQuery.trim();
    if (!trimmed) return hizbList;
    const q = normalizeArabic(trimmed);
    return hizbList.filter(
      (h) =>
        String(h.hizb) === trimmed ||
        toArabicDigits(h.hizb).includes(trimmed) ||
        `الحزب ${toArabicDigits(h.hizb)}`.includes(trimmed) ||
        normalizeArabic(getSurahNameArabic(h.startSurah)).includes(q) ||
        String(h.juz) === trimmed
    );
  }, [hizbList, hizbQuery]);

  const activeSurahId = useMemo(() => getPrimarySurahForPage(currentPage).id, [currentPage]);

  const activeJuz = useMemo(() => {
    let active = 1;
    for (const j of juzList) {
      if (currentPage >= j.startPage) active = j.juz;
      else break;
    }
    return active;
  }, [juzList, currentPage]);

  const activeHizb = useMemo(() => {
    let active = 1;
    for (const h of hizbList) {
      if (currentPage >= h.startPage) active = h.hizb;
      else break;
    }
    return active;
  }, [hizbList, currentPage]);

  // Auto-scroll active item to vertical center when opening the drawer or switching tabs (unless user is filtering)
  useEffect(() => {
    if (!open || tab === 'bookmarks') return;
    if (tab === 'surah' && query.trim().length > 0) return;
    if (tab === 'hizb' && hizbQuery.trim().length > 0) return;
    if (tab === 'page' && pageFilter.trim().length > 0) return;

    const raf = requestAnimationFrame(() => {
      const container = scrollContainerRef.current;
      if (!container) return;
      const activeEl = container.querySelector<HTMLElement>('[data-active-jump-item="true"]');
      if (!activeEl) return;
      const containerRect = container.getBoundingClientRect();
      const itemRect = activeEl.getBoundingClientRect();
      const offsetTop = itemRect.top - containerRect.top + container.scrollTop;
      container.scrollTop = computeCenteredScrollTop(
        container.clientHeight,
        offsetTop,
        itemRect.height,
        container.scrollHeight
      );
    });
    return () => cancelAnimationFrame(raf);
  }, [open, tab, currentPage, query, hizbQuery, pageFilter, juzList.length, hizbList.length]);

  const filteredPages = useMemo(() => {
    const trimmed = pageFilter.trim();
    if (!trimmed) return ALL_PAGES;
    return ALL_PAGES.filter(
      (p) =>
        String(p).startsWith(trimmed) ||
        toArabicDigits(p).startsWith(trimmed) ||
        normalizeArabic(getPrimarySurahForPage(p).arabicName).includes(normalizeArabic(trimmed))
    );
  }, [pageFilter]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-start bg-black/50 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-sm h-full bg-[var(--surface)] text-[var(--ink)] border-l border-[var(--line)] shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[var(--line)] flex items-center justify-between">
          <h2 className="font-tajawal font-bold text-base">الانتقال السريع</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Page Slider + Direct Number Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const parsed = parseInt(pageInput, 10);
            handleJumpPage(Number.isFinite(parsed) ? parsed : sliderPage);
          }}
          className="px-5 py-4 border-b border-[var(--line)] space-y-2.5"
        >
          <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
            <span>الانتقال المباشر إلى صفحة</span>
            <span className="font-bold text-[var(--ink)] tabular-nums">
              {toArabicDigits(sliderPage)} / {toArabicDigits(TOTAL_QURAN_PAGES)}
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={TOTAL_QURAN_PAGES}
            value={sliderPage}
            onChange={(e) => {
              const val = Number(e.target.value);
              setSliderPage(val);
              setPageInput(String(val));
            }}
            className="w-full accent-[var(--primary)] cursor-pointer"
          />
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={1}
              max={TOTAL_QURAN_PAGES}
              inputMode="numeric"
              aria-label="رقم الصفحة"
              value={pageInput}
              onChange={(e) => {
                setPageInput(e.target.value);
                const parsed = parseInt(e.target.value, 10);
                if (Number.isFinite(parsed) && parsed >= 1 && parsed <= TOTAL_QURAN_PAGES) {
                  setSliderPage(parsed);
                }
              }}
              className="w-24 h-8 px-2.5 rounded-lg border border-[var(--line)] bg-[var(--canvas)] text-xs font-bold tabular-nums text-center focus:outline-none focus:border-[var(--primary)]"
            />
            <button
              type="submit"
              className="flex-1 h-8 px-3 rounded-lg bg-[var(--primary)] text-white dark:text-[#0B1210] text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              انتقال إلى الصفحة
            </button>
          </div>
        </form>

        {/* Tabs: Surah | Juz | Hizb | Page | Bookmarks */}
        <div className="px-2 pt-2.5 grid grid-cols-5 border-b border-[var(--line)]">
          {(
            [
              { id: 'surah', label: 'السور' },
              { id: 'juz', label: 'الأجزاء' },
              { id: 'hizb', label: 'الأحزاب' },
              { id: 'page', label: 'الصفحة' },
              { id: 'bookmarks', label: 'العلامات' },
            ] as Array<{ id: JumpTab; label: string }>
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`relative pb-2.5 px-1 text-[12px] sm:text-[13px] font-medium text-center transition-colors cursor-pointer whitespace-nowrap ${
                tab === t.id ? 'text-[var(--primary)] font-bold' : 'text-[var(--ink-muted)]'
              }`}
            >
              {t.label}
              {tab === t.id && (
                <span className="absolute bottom-0 right-1 left-1 h-[2px] bg-[var(--primary)] rounded-t-full" />
              )}
            </button>
          ))}
        </div>

        {tab === 'surah' && (
          <div className="p-3 border-b border-[var(--line)]">
            <div className="relative">
              <Search className="w-4 h-4 text-[var(--ink-muted)] absolute right-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ابحث باسم السورة أو رقمها..."
                className="w-full h-9 pr-9 pl-3 rounded-lg border border-[var(--line)] bg-[var(--canvas)] text-sm focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
          </div>
        )}

        {tab === 'hizb' && (
          <div className="p-3 border-b border-[var(--line)]">
            <div className="relative">
              <Search className="w-4 h-4 text-[var(--ink-muted)] absolute right-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={hizbQuery}
                onChange={(e) => setHizbQuery(e.target.value)}
                placeholder="ابحث برقم الحزب (1 - 60) أو السورة..."
                className="w-full h-9 pr-9 pl-3 rounded-lg border border-[var(--line)] bg-[var(--canvas)] text-sm focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
          </div>
        )}

        {tab === 'page' && (
          <div className="p-3 border-b border-[var(--line)]">
            <div className="relative">
              <Search className="w-4 h-4 text-[var(--ink-muted)] absolute right-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                inputMode="numeric"
                value={pageFilter}
                onChange={(e) => setPageFilter(e.target.value)}
                placeholder="اكتب رقم الصفحة (1 - 604) أو اسم السورة..."
                className="w-full h-9 pr-9 pl-3 rounded-lg border border-[var(--line)] bg-[var(--canvas)] text-sm focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
          </div>
        )}

        <div ref={scrollContainerRef} className="flex-1 overflow-y-auto divide-y divide-[var(--line)]">
          {tab === 'surah' &&
            filteredSurahs.map((s) => {
              const isCurrent = s.id === activeSurahId;
              return (
                <button
                  key={s.id}
                  type="button"
                  data-active-jump-item={isCurrent ? 'true' : undefined}
                  aria-current={isCurrent ? 'true' : undefined}
                  onClick={() => handleJumpPage(s.startPage)}
                  className={`w-full px-5 py-3 flex items-center justify-between text-right transition-colors cursor-pointer ${
                    isCurrent
                      ? 'bg-[var(--primary-soft)]/70'
                      : 'hover:bg-[var(--surface-muted)]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold tabular-nums text-[var(--brass)] w-6">
                      {s.id}
                    </span>
                    <div>
                      <div className={`font-bold text-sm ${isCurrent ? 'text-[var(--primary)]' : ''}`}>
                        {s.arabicName}
                      </div>
                      <div className="text-[11px] text-[var(--ink-muted)]">
                        {s.type} · {s.verseCount} آية
                      </div>
                    </div>
                  </div>
                  <span className={`text-xs tabular-nums ${isCurrent ? 'font-bold text-[var(--primary)]' : 'text-[var(--ink-muted)]'}`}>
                    ص {s.startPage}
                  </span>
                </button>
              );
            })}

          {tab === 'juz' &&
            juzList.map((j) => {
              const isCurrent = j.juz === activeJuz;
              return (
                <button
                  key={j.juz}
                  type="button"
                  data-active-jump-item={isCurrent ? 'true' : undefined}
                  aria-current={isCurrent ? 'true' : undefined}
                  onClick={() => handleJumpPage(j.startPage)}
                  className={`w-full px-5 py-3 flex items-center justify-between text-right transition-colors cursor-pointer ${
                    isCurrent
                      ? 'bg-[var(--primary-soft)]/70'
                      : 'hover:bg-[var(--surface-muted)]'
                  }`}
                >
                  <div>
                    <div className={`font-bold text-sm ${isCurrent ? 'text-[var(--primary)]' : ''}`}>
                      الجزء {toArabicDigits(j.juz)}
                    </div>
                    <div className="text-[11px] text-[var(--ink-muted)]">
                      بداية سورة {getSurahNameArabic(j.startSurah)}
                    </div>
                  </div>
                  <span className={`text-xs tabular-nums ${isCurrent ? 'font-bold text-[var(--primary)]' : 'text-[var(--ink-muted)]'}`}>
                    ص {j.startPage}
                  </span>
                </button>
              );
            })}

          {tab === 'hizb' &&
            (filteredHizbs.length === 0 ? (
              <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
                لا توجد أحزاب مطابقة للبحث.
              </div>
            ) : (
              filteredHizbs.map((h) => {
                const isCurrent = h.hizb === activeHizb;
                return (
                  <button
                    key={h.hizb}
                    type="button"
                    data-active-jump-item={isCurrent ? 'true' : undefined}
                    aria-current={isCurrent ? 'true' : undefined}
                    onClick={() => handleJumpPage(h.startPage)}
                    className={`w-full px-5 py-3 flex items-center justify-between text-right transition-colors cursor-pointer ${
                      isCurrent
                        ? 'bg-[var(--primary-soft)]/70'
                        : 'hover:bg-[var(--surface-muted)]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold tabular-nums text-[var(--brass)] w-6">
                        {h.hizb}
                      </span>
                      <div>
                        <div
                          className={`font-bold text-sm ${
                            isCurrent ? 'text-[var(--primary)]' : ''
                          }`}
                        >
                          الحزب {toArabicDigits(h.hizb)}
                        </div>
                        <div className="text-[11px] text-[var(--ink-muted)]">
                          الجزء {toArabicDigits(h.juz)} · سورة {getSurahNameArabic(h.startSurah)} · آية{' '}
                          {toArabicDigits(h.startAyah)}
                        </div>
                      </div>
                    </div>
                    <span className={`text-xs tabular-nums ${isCurrent ? 'font-bold text-[var(--primary)]' : 'text-[var(--ink-muted)]'}`}>
                      ص {h.startPage}
                    </span>
                  </button>
                );
              })
            ))}

          {tab === 'page' &&
            (filteredPages.length === 0 ? (
              <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
                لا توجد صفحات مطابقة.
              </div>
            ) : (
              <div className="p-3 grid grid-cols-3 gap-2">
                {filteredPages.slice(0, 604).map((p) => {
                  const isCurrent = p === currentPage;
                  const surah = getPrimarySurahForPage(p);
                  return (
                    <button
                      key={p}
                      type="button"
                      data-active-jump-item={isCurrent ? 'true' : undefined}
                      aria-current={isCurrent ? 'true' : undefined}
                      onClick={() => handleJumpPage(p)}
                      className={`rounded-lg border px-2 py-2.5 text-center transition-colors cursor-pointer ${
                        isCurrent
                          ? 'border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]'
                          : 'border-[var(--line)] bg-[var(--canvas)] hover:border-[var(--primary)]/45'
                      }`}
                    >
                      <div className="text-sm font-bold tabular-nums leading-tight">
                        {toArabicDigits(p)}
                      </div>
                      <div className="text-[10px] text-[var(--ink-muted)] mt-0.5 truncate">
                        {surah.arabicName}
                      </div>
                    </button>
                  );
                })}
              </div>
            ))}

          {tab === 'bookmarks' &&
            (bookmarks.length === 0 ? (
              <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
                لا توجد علامات مرجعية محفوظة بعد.
              </div>
            ) : (
              bookmarks.map((bm) => (
                <button
                  key={bm.page}
                  type="button"
                  onClick={() => handleJumpPage(bm.page)}
                  className="w-full px-5 py-3 flex items-center justify-between text-right hover:bg-[var(--surface-muted)] transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <Bookmark className="w-4 h-4 text-[var(--brass)] fill-current" />
                    <div>
                      <div className="font-bold text-sm">سورة {bm.surahName}</div>
                      <div className="text-[11px] text-[var(--ink-muted)]">
                        {bm.label || `الجزء ${toArabicDigits(bm.juz)}`}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs tabular-nums text-[var(--ink-muted)]">
                    ص {bm.page}
                  </span>
                </button>
              ))
            ))}
        </div>
      </aside>
    </div>
  );
};
