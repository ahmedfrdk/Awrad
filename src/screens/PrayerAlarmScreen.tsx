import React, { useEffect, useRef, useState } from 'react';
import { Square, Volume2 } from 'lucide-react';
import { storageService } from '../services/storageService';
import { toArabicDigits } from '../utils/arabic';

interface PrayerAlarmScreenProps {
  prayerName: string;
  onStop: () => void;
}

function formatLiveClock(): string {
  return new Intl.DateTimeFormat('ar-EG', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(new Date());
}

export const PrayerAlarmScreen: React.FC<PrayerAlarmScreenProps> = ({ prayerName, onStop }) => {
  const [currentTime, setCurrentTime] = useState<string>(() => formatLiveClock());
  const [audioBlocked, setAudioBlocked] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const onStopRef = useRef(onStop);

  useEffect(() => {
    onStopRef.current = onStop;
  }, [onStop]);

  useEffect(() => {
    const timer = window.setInterval(() => setCurrentTime(formatLiveClock()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const sound = (storageService.getSelectedAdhanSound() || 'adhan_1').trim();
    const src = sound.includes('/')
      ? sound
      : sound.endsWith('.mp3')
        ? `/alert_sounds/${sound}`
        : `/alert_sounds/${sound}.mp3`;
    const audio = new Audio(src);
    audio.loop = false;
    audio.onended = () => {
      onStopRef.current();
    };
    audio.onerror = () => {
      setAudioBlocked(true);
    };
    audioRef.current = audio;

    audio
      .play()
      .then(() => setAudioBlocked(false))
      .catch(() => setAudioBlocked(true));

    return () => {
      audio.onended = null;
      audio.onerror = null;
      audio.pause();
      audio.currentTime = 0;
      audioRef.current = null;
    };
  }, []);

  const handlePlayAudio = () => {
    if (!audioRef.current) return;
    audioRef.current.load();
    audioRef.current
      .play()
      .then(() => setAudioBlocked(false))
      .catch(() => setAudioBlocked(true));
  };

  const handleStop = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    onStop();
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-b from-[#0C3F35] via-[#082B24] to-[#051B16] flex flex-col items-center justify-center px-6 py-10 text-center select-none text-[#FAF8F2]">
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[420px] h-[420px] text-[#D9B96D]/[0.06]"
        viewBox="0 0 200 200"
        fill="none"
      >
        <rect x="35" y="35" width="130" height="130" rx="6" stroke="currentColor" strokeWidth="1.2" />
        <rect
          x="35"
          y="35"
          width="130"
          height="130"
          rx="6"
          transform="rotate(45 100 100)"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <circle cx="100" cy="100" r="46" stroke="currentColor" strokeWidth="1" />
      </svg>

      <div className="relative z-10 flex flex-col items-center">
        <div className="text-xl font-bold text-[#D9B96D] mb-10 tabular-nums">
          {toArabicDigits(currentTime)}
        </div>

        <div className="text-lg sm:text-xl text-[#DCE6E2]/85 mb-2">حان الآن موعد صلاة</div>

        <h1 className="font-amiri font-bold text-6xl sm:text-7xl text-white mb-14 leading-tight">
          {prayerName}
        </h1>

        {audioBlocked && (
          <button
            type="button"
            onClick={handlePlayAudio}
            className="mb-8 inline-flex items-center gap-2 px-5 h-11 rounded-xl border border-white/25 bg-white/10 hover:bg-white/15 text-sm font-bold cursor-pointer transition-colors"
          >
            <Volume2 className="w-4 h-4 text-[#D9B96D]" />
            <span>اضغط لتشغيل صوت الأذان</span>
          </button>
        )}

        <button
          type="button"
          onClick={handleStop}
          aria-label="إيقاف الأذان"
          className="w-24 h-24 rounded-full bg-[#FAF6EE] text-[#0B4F43] hover:bg-white active:scale-95 transition-all flex items-center justify-center cursor-pointer shadow-2xl"
        >
          <Square className="w-8 h-8 fill-current" />
        </button>

        <div className="text-sm font-bold text-[#DCE6E2]/90 mt-5">إيقاف الأذان</div>
      </div>
    </div>
  );
};
