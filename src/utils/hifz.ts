export interface HifzRangeConfig {
  surah: number;
  startAyah: number;
  endAyah: number;
  repeatsPerAyah: number;
  /** 0 means infinite loop until user stops */
  rangeLoops: number;
}

export interface HifzRangeSnapshot extends HifzRangeConfig {
  currentLoop: number;
}

/** Clamps and orders a memorization ayah range cleanly within [1..verseCount]. */
export function clampHifzRange(
  startAyah: number,
  endAyah: number,
  verseCount: number
): { startAyah: number; endAyah: number } {
  const max = Math.max(1, Math.floor(Number.isFinite(verseCount) ? verseCount : 1));
  const a = Math.max(1, Math.min(max, Math.floor(Number.isFinite(startAyah) ? startAyah : 1)));
  const b = Math.max(1, Math.min(max, Math.floor(Number.isFinite(endAyah) ? endAyah : a)));
  return a <= b ? { startAyah: a, endAyah: b } : { startAyah: b, endAyah: a };
}

/** Computes the next ayah + loop index after an ayah finishes all its repeats inside a Hifz range. */
export function advanceHifzCursor(
  config: HifzRangeConfig,
  currentAyah: number,
  currentLoop: number
): { nextAyah: number; nextLoop: number; done: boolean } {
  if (currentAyah < config.endAyah) {
    return {
      nextAyah: currentAyah + 1,
      nextLoop: currentLoop,
      done: false,
    };
  }
  const infinite = config.rangeLoops === 0;
  if (infinite || currentLoop < config.rangeLoops) {
    return {
      nextAyah: config.startAyah,
      nextLoop: currentLoop + 1,
      done: false,
    };
  }
  return {
    nextAyah: config.startAyah,
    nextLoop: currentLoop,
    done: true,
  };
}

/** Determines whether an ayah should stay visually masked during Hifz recitation-test mode. */
export function shouldHideAyahInHifz(
  hideEnabled: boolean,
  revealedKeys: ReadonlySet<string>,
  ayahKey: string
): boolean {
  if (!hideEnabled) return false;
  return !revealedKeys.has(ayahKey);
}
