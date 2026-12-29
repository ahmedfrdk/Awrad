import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { audioService } from '../services/audioService';

interface ToastData {
  id: number;
  message: string;
  isError?: boolean;
}

interface ToastContextValue {
  showToast: (message: string, isError?: boolean) => void;
  showNoInternetToast: () => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toast, setToast] = useState<ToastData | null>(null);
  const [playerOpen, setPlayerOpen] = useState(() => {
    const snap = audioService.getSnapshot();
    return snap.showPlayer && snap.currentSurah !== null;
  });
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return audioService.subscribe(() => {
      const snap = audioService.getSnapshot();
      setPlayerOpen(snap.showPlayer && snap.currentSurah !== null);
    });
  }, []);

  const showToast = useCallback((message: string, isError = false) => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    const id = Date.now();
    setToast({ id, message, isError });
    timerRef.current = window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 2600);
  }, []);

  const showNoInternetToast = useCallback(() => {
    showToast('لا يوجد اتصال بالإنترنت، يرجى التحقق من الشبكة', true);
  }, [showToast]);

  return (
    <ToastContext.Provider value={{ showToast, showNoInternetToast }}>
      {children}
      {toast && (
        <div
          className={`fixed left-1/2 -translate-x-1/2 z-[100] w-max max-w-[90vw] sm:max-w-md pointer-events-none transition-all ${
            playerOpen
              ? 'bottom-[214px] sm:bottom-[142px] lg:bottom-[84px]'
              : 'bottom-20 lg:bottom-6'
          }`}
        >
          <div
            className={`px-4 py-2.5 rounded-xl shadow-lg text-white font-tajawal text-xs sm:text-sm font-medium leading-snug text-center ${
              toast.isError ? 'bg-red-600' : 'bg-[#00695C]'
            }`}
          >
            {toast.message}
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
}
