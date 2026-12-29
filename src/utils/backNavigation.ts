import { useEffect, useRef } from 'react';

export type BackHandler = () => boolean | void;

const backStack: BackHandler[] = [];

/**
 * Registers a back-button handler on top of the LIFO stack.
 * Returns an unsubscribe function that removes it cleanly.
 */
export function registerBackHandler(handler: BackHandler): () => void {
  backStack.push(handler);
  return () => {
    const idx = backStack.lastIndexOf(handler);
    if (idx !== -1) {
      backStack.splice(idx, 1);
    }
  };
}

/**
 * Runs the top-most registered modal/overlay back handler first.
 * If none handles the event, invokes `fallback`.
 * Returns `true` if navigation/dismissal happened, `false` when at app root.
 */
export function dispatchHardwareBack(fallback: () => boolean): boolean {
  for (let i = backStack.length - 1; i >= 0; i -= 1) {
    const handler = backStack[i];
    if (!handler) continue;
    const result = handler();
    if (result !== false) {
      return true;
    }
  }
  return fallback();
}

export function getBackHandlerCount(): number {
  return backStack.length;
}

/**
 * React hook for modals, drawers, and overlays so Android hardware/gesture Back
 * dismisses the active overlay before popping the app navigation stack.
 */
export function useBackButton(active: boolean, onBack: () => void): void {
  const onBackRef = useRef(onBack);
  onBackRef.current = onBack;

  useEffect(() => {
    if (!active) return;
    return registerBackHandler(() => {
      onBackRef.current();
      return true;
    });
  }, [active]);
}
