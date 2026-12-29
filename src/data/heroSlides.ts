export type SacredMosqueId = 'haram' | 'nabawi' | 'aqsa';
export type HeroTimeSlot = 'dawn' | 'day' | 'night';

export interface HeroSlide {
  id: string;
  mosqueId: SacredMosqueId;
  mosqueName: string;
  city: string;
  caption: string;
  timeSlot: HeroTimeSlot;
  src: string;
}

export const SACRED_MOSQUE_LABELS: Array<{ id: SacredMosqueId; name: string }> = [
  { id: 'haram', name: 'المسجد الحرام' },
  { id: 'nabawi', name: 'المسجد النبوي' },
  { id: 'aqsa', name: 'المسجد الأقصى' },
];

/**
 * Interleaved 9-photo collection (3 unique angles/lighting moods for each of the
 * 3 Holy Mosques) bundled locally under public/assets/mosques/ for 100% offline use.
 */
export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'haram-dawn',
    mosqueId: 'haram',
    mosqueName: 'المسجد الحرام',
    city: 'مكة المكرمة',
    caption: 'فجر السكينة',
    timeSlot: 'dawn',
    src: '/assets/mosques/haram_dawn.jpg',
  },
  {
    id: 'nabawi-sunset',
    mosqueId: 'nabawi',
    mosqueName: 'المسجد النبوي',
    city: 'المدينة المنورة',
    caption: 'وقت الغروب',
    timeSlot: 'dawn',
    src: '/assets/mosques/nabawi_sunset.jpg',
  },
  {
    id: 'aqsa-dawn',
    mosqueId: 'aqsa',
    mosqueName: 'المسجد الأقصى',
    city: 'القدس الشريف',
    caption: 'إشراقة الفجر',
    timeSlot: 'dawn',
    src: '/assets/mosques/aqsa_dawn.jpg',
  },
  {
    id: 'haram-day',
    mosqueId: 'haram',
    mosqueName: 'المسجد الحرام',
    city: 'مكة المكرمة',
    caption: 'أروقة الصباح',
    timeSlot: 'day',
    src: '/assets/mosques/haram_day.jpg',
  },
  {
    id: 'nabawi-day',
    mosqueId: 'nabawi',
    mosqueName: 'المسجد النبوي',
    city: 'المدينة المنورة',
    caption: 'ساحة المظلات',
    timeSlot: 'day',
    src: '/assets/mosques/nabawi_day.jpg',
  },
  {
    id: 'aqsa-day',
    mosqueId: 'aqsa',
    mosqueName: 'المسجد الأقصى',
    city: 'القدس الشريف',
    caption: 'قناطر الصباح',
    timeSlot: 'day',
    src: '/assets/mosques/aqsa_day.jpg',
  },
  {
    id: 'haram-night',
    mosqueId: 'haram',
    mosqueName: 'المسجد الحرام',
    city: 'مكة المكرمة',
    caption: 'سكينة الليل',
    timeSlot: 'night',
    src: '/assets/mosques/haram_night.jpg',
  },
  {
    id: 'nabawi-night',
    mosqueId: 'nabawi',
    mosqueName: 'المسجد النبوي',
    city: 'المدينة المنورة',
    caption: 'أنوار المساء',
    timeSlot: 'night',
    src: '/assets/mosques/nabawi_night.jpg',
  },
  {
    id: 'aqsa-night',
    mosqueId: 'aqsa',
    mosqueName: 'المسجد الأقصى',
    city: 'القدس الشريف',
    caption: 'رحاب الليل',
    timeSlot: 'night',
    src: '/assets/mosques/aqsa_night.jpg',
  },
];

/** Selects an initial slide matching the user's current time of day. */
export function getInitialHeroSlideIndex(hour24: number): number {
  const targetSlot: HeroTimeSlot =
    hour24 >= 4 && hour24 < 8
      ? 'dawn'
      : hour24 >= 8 && hour24 < 17
      ? 'day'
      : hour24 >= 17 && hour24 < 19
      ? 'dawn'
      : 'night';
  const idx = HERO_SLIDES.findIndex((s) => s.timeSlot === targetSlot);
  return idx >= 0 ? idx : 0;
}

/**
 * Returns the next slide index when selecting a mosque pill:
 * - If another mosque is currently active, jumps to that mosque's first slide.
 * - If the same mosque is already active, cycles to its next distinct angle/time.
 */
export function pickSlideIndexForMosque(currentIndex: number, mosqueId: SacredMosqueId): number {
  const matching = HERO_SLIDES.reduce<number[]>((acc, s, idx) => {
    if (s.mosqueId === mosqueId) acc.push(idx);
    return acc;
  }, []);
  if (matching.length === 0) return currentIndex;
  const posInMosque = matching.indexOf(currentIndex);
  if (posInMosque === -1) return matching[0];
  return matching[(posInMosque + 1) % matching.length];
}
