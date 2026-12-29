import { useEffect, useRef } from 'react';

interface WakeLockSentinelLike {
  released?: boolean;
  release: () => Promise<void>;
}

interface NavigatorWithWakeLock {
  wakeLock?: {
    request: (type: 'screen') => Promise<WakeLockSentinelLike>;
  };
}

/**
 * Keeps the screen awake while reading the Mushaf.
 * Safely uses the Web Screen Wake Lock API (with visibilitychange re-acquisition)
 * and optionally notifies the Android WebView native bridge if available.
 */
export function useWakeLock(enabled: boolean): void {
  const sentinelRef = useRef<WakeLockSentinelLike | null>(null);

  useEffect(() => {
    let active = true;
    const win = window;
    win.AwradNative?.setKeepScreenOn?.(enabled);

    const release = async () => {
      const current = sentinelRef.current;
      sentinelRef.current = null;
      if (current && !current.released) {
        try {
          await current.release();
        } catch {
          // ignore release errors on suspended tabs
        }
      }
    };

    const acquire = async () => {
      if (!active || !enabled) return;
      if (document.visibilityState !== 'visible') return;
      const nav = navigator as NavigatorWithWakeLock;
      if (!nav.wakeLock?.request) return;
      try {
        await release();
        const lock = await nav.wakeLock.request('screen');
        if (!active || !enabled) {
          await lock.release().catch(() => undefined);
          return;
        }
        sentinelRef.current = lock;
      } catch {
        // Browsers/WebViews may deny wake lock silently on low battery or unsupported environments
      }
    };

    if (enabled) {
      void acquire();
    } else {
      void release();
    }

    const onVisibility = () => {
      if (!enabled) return;
      if (document.visibilityState === 'visible') {
        void acquire();
      } else {
        void release();
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      active = false;
      document.removeEventListener('visibilitychange', onVisibility);
      win.AwradNative?.setKeepScreenOn?.(false);
      void release();
    };
  }, [enabled]);
}
