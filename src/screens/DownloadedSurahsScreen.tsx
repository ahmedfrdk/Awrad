import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, CloudOff, Loader2, Pause, Play, Trash2 } from 'lucide-react';
import { AppBar } from '../components/AppBar';
import { Modal } from '../components/Modal';
import { getSurahById, getSurahNameArabic } from '../data/surahsData';
import { audioService, downloadService } from '../services/audioService';
import { Reciter } from '../types/models';
import { useToast } from '../context/ToastContext';
import {
  formatDownloadedSurahsCount,
  getSurahOfflineAyahStatus,
  SurahOfflineAyahStatus,
} from '../utils/audioTiming';
import { toArabicDigits } from '../utils/arabic';

interface DownloadedSurahsScreenProps {
  reciter: Reciter;
  onBack: () => void;
}

interface SurahDownloadMeta {
  status: SurahOfflineAyahStatus;
  cachedAyahCount: number;
  verseCount: number;
}

export const DownloadedSurahsScreen: React.FC<DownloadedSurahsScreenProps> = ({
  reciter,
  onBack,
}) => {
  const { showToast } = useToast();
  const [surahIds, setSurahIds] = useState<number[]>([]);
  const [metaMap, setMetaMap] = useState<Record<number, SurahDownloadMeta>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [audioSnap, setAudioSnap] = useState(() => audioService.getSnapshot());
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadDownloads = useCallback(async () => {
    setIsLoading(true);
    const ids = await downloadService.getDownloadedSurahsForReciter(reciter.id);
    setSurahIds(ids);
    const nextMeta: Record<number, SurahDownloadMeta> = {};
    await Promise.all(
      ids.map(async (id) => {
        const [hasTimings, cachedCount] = await Promise.all([
          downloadService.hasSurahTimings(reciter.id, id),
          downloadService.getCachedAyahCount(reciter.id, id),
        ]);
        const verseCount = getSurahById(id).verseCount;
        nextMeta[id] = {
          status: getSurahOfflineAyahStatus(hasTimings, cachedCount, verseCount),
          cachedAyahCount: cachedCount,
          verseCount,
        };
      })
    );
    setMetaMap(nextMeta);
    setIsLoading(false);
  }, [reciter.id]);

  useEffect(() => {
    void loadDownloads();
    const unsubAudio = audioService.subscribe(() => setAudioSnap(audioService.getSnapshot()));
    const unsubDl = downloadService.subscribe(() => void loadDownloads());
    return () => {
      unsubAudio();
      unsubDl();
    };
  }, [loadDownloads]);

  const handleTogglePlay = async (surahId: number, idx: number) => {
    const isCurrent =
      audioSnap.currentSurah === surahId &&
      audioSnap.currentReciter.id === reciter.id &&
      !audioSnap.isAyahPlayback;
    if (isCurrent) {
      if (audioSnap.isPlaying) audioService.pause();
      else void audioService.resume();
      return;
    }
    try {
      await audioService.playDownloadedPlaylist(reciter, surahIds, idx);
    } catch {
      showToast('تعذر تشغيل السورة', true);
    }
  };

  const handleConfirmDelete = async () => {
    if (pendingDeleteId === null || isDeleting) return;
    const targetId = pendingDeleteId;
    setIsDeleting(true);
    try {
      await downloadService.deleteSurah(reciter.id, targetId);
      setPendingDeleteId(null);
      showToast(`تم حذف سورة ${getSurahNameArabic(targetId)} من التنزيلات`);
    } catch {
      showToast('تعذر حذف السورة، حاول مرة أخرى', true);
    } finally {
      setIsDeleting(false);
    }
  };

  const renderStatusText = (meta?: SurahDownloadMeta) => {
    if (!meta || meta.status === 'surah-only') {
      return <span>جاهز للاستماع للسورة كاملة دون إنترنت</span>;
    }
    if (meta.status === 'full-timings') {
      return (
        <span className="inline-flex items-start gap-1 text-[var(--primary)] font-medium">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>متاح للسورة كاملة وآية بآية (توقيت دقيق)</span>
        </span>
      );
    }
    if (meta.status === 'full-clips') {
      return (
        <span className="inline-flex items-start gap-1 text-[var(--primary)] font-medium">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>متاح للسورة كاملة وجميع الآيات ({toArabicDigits(meta.verseCount)}) دون إنترنت</span>
        </span>
      );
    }
    return (
      <span>
        السورة كاملة · {toArabicDigits(meta.cachedAyahCount)} من {toArabicDigits(meta.verseCount)} آية محفوظة
      </span>
    );
  };

  const pendingSurahName = pendingDeleteId !== null ? getSurahNameArabic(pendingDeleteId) : '';

  return (
    <div
      className={`min-h-screen bg-[var(--canvas)] text-[var(--ink)] ${
        audioSnap.showPlayer ? 'pb-56 sm:pb-40 lg:pb-28' : 'pb-28 lg:pb-16'
      }`}
    >
      <AppBar
        title={reciter.name}
        subtitle={
          isLoading
            ? 'السور المحملة محلياً'
            : surahIds.length > 0
            ? formatDownloadedSurahsCount(surahIds.length)
            : 'لا توجد تنزيلات بعد'
        }
        onBack={onBack}
      />

      <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-5">
        {isLoading ? (
          <div className="flex justify-center py-24">
            <Loader2 className="w-7 h-7 animate-spin text-[var(--primary)]" />
          </div>
        ) : surahIds.length === 0 ? (
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] py-16 text-center space-y-3 px-6">
            <CloudOff className="w-10 h-10 mx-auto text-[var(--ink-muted)] opacity-50" />
            <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
              لا توجد تنزيلات لهذا القارئ بعد. يمكنك تحميل أي سورة مباشرة من قائمة السور أو من داخل صفحة الآية.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {surahIds.map((surahId, idx) => {
              const surahName = getSurahNameArabic(surahId);
              const isCurrent =
                !audioSnap.isAyahPlayback &&
                audioSnap.currentSurah === surahId &&
                audioSnap.currentReciter.id === reciter.id;
              const isThisPlaying = isCurrent && audioSnap.isPlaying;
              const isThisLoading = isCurrent && audioSnap.isLoading;
              return (
                <div
                  key={surahId}
                  className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] hover:border-[var(--primary)]/40 overflow-hidden transition-colors"
                >
                  {/* Primary row: Surah info + Play/Pause ONLY (isolated from delete) */}
                  <div className="px-4 py-3.5 flex items-center gap-3">
                    <span className="w-9 h-9 rounded-xl bg-[var(--canvas)] border border-[var(--line)] text-[var(--brass)] font-bold text-sm flex items-center justify-center shrink-0 tabular-nums">
                      {toArabicDigits(surahId)}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="font-amiri font-bold text-xl leading-tight">
                        سورة {surahName}
                      </div>
                      <div className="text-[11px] text-[var(--ink-muted)] mt-0.5 leading-snug">
                        {renderStatusText(metaMap[surahId])}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleTogglePlay(surahId, idx)}
                      data-testid={`dl-play-${surahId}`}
                      aria-label={
                        isThisPlaying
                          ? `إيقاف سورة ${surahName}`
                          : `تشغيل سورة ${surahName}`
                      }
                      className="w-10 h-10 rounded-full bg-[var(--primary)] text-white dark:text-[#0B1210] flex items-center justify-center shrink-0 cursor-pointer hover:opacity-90 active:scale-95 transition-all"
                    >
                      {isThisLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : isThisPlaying ? (
                        <Pause className="w-4 h-4 fill-current" />
                      ) : (
                        <Play className="w-4 h-4 fill-current translate-x-[1px]" />
                      )}
                    </button>
                  </div>

                  {/* Secondary footer strip: Delete placed cleanly on the opposite edge (right) away from Play (left) */}
                  <div className="px-4 py-2 border-t border-[var(--line)]/60 bg-[var(--canvas)]/35 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setPendingDeleteId(surahId)}
                      data-testid={`dl-remove-${surahId}`}
                      aria-label={`إزالة سورة ${surahName} من التنزيلات`}
                      className="h-8 px-2.5 -mr-1.5 rounded-lg inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--ink-muted)] hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>إزالة من التنزيلات</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Consistent themed delete confirmation dialog */}
      <Modal
        open={pendingDeleteId !== null}
        onClose={() => {
          if (!isDeleting) setPendingDeleteId(null);
        }}
        disableBackdropClose={isDeleting}
        maxWidthClass="max-w-sm"
      >
        <div
          className="p-6 text-center space-y-4"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="confirm-delete-surah-title"
          data-testid="dl-confirm-modal"
        >
          <div className="w-12 h-12 mx-auto rounded-2xl bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-center border border-red-500/20">
            <Trash2 className="w-5 h-5" />
          </div>
          <div className="space-y-1.5">
            <h2
              id="confirm-delete-surah-title"
              className="font-tajawal font-bold text-lg text-[var(--ink)]"
            >
              حذف سورة {pendingSurahName}؟
            </h2>
            <p className="text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed">
              هل أنت متأكد من رغبتك في إزالة سورة{' '}
              <strong className="text-[var(--ink)] font-bold">{pendingSurahName}</strong> بصوت{' '}
              <strong className="text-[var(--ink)] font-bold">{reciter.name}</strong> من
              التنزيلات؟ لن تتمكن من الاستماع إليها بدون إنترنت إلا بعد إعادة تحميلها.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              disabled={isDeleting}
              onClick={() => setPendingDeleteId(null)}
              data-testid="dl-confirm-cancel"
              className="h-11 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-sm font-medium text-[var(--ink)] hover:bg-[var(--surface-muted)] disabled:opacity-50 transition-colors cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="button"
              disabled={isDeleting}
              onClick={() => void handleConfirmDelete()}
              data-testid="dl-confirm-delete"
              className="h-11 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold inline-flex items-center justify-center gap-1.5 disabled:opacity-70 transition-colors cursor-pointer"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>جارٍ الحذف</span>
                </>
              ) : (
                <span>نعم، حذف</span>
              )}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
