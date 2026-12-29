export const KAABA_LATITUDE = 21.422487;
export const KAABA_LONGITUDE = 39.826206;
const EARTH_RADIUS_KM = 6371.0088;

function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

function toDegrees(rad: number): number {
  return (rad * 180) / Math.PI;
}

export function normalizeDegrees(deg: number): number {
  const m = deg % 360;
  return m < 0 ? m + 360 : m;
}

export function calculateQiblaBearing(lat: number, lng: number): number {
  if (calculateDistanceToKaabaKm(lat, lng) < 0.05) return 0;
  const lat1 = toRadians(lat);
  const lat2 = toRadians(KAABA_LATITUDE);
  const dLng = toRadians(KAABA_LONGITUDE - lng);
  const y = Math.sin(dLng);
  const x = Math.cos(lat1) * Math.tan(lat2) - Math.sin(lat1) * Math.cos(dLng);
  return normalizeDegrees(toDegrees(Math.atan2(y, x)));
}

export function calculateDistanceToKaabaKm(lat: number, lng: number): number {
  const dLat = toRadians(KAABA_LATITUDE - lat);
  const dLng = toRadians(KAABA_LONGITUDE - lng);
  const lat1 = toRadians(lat);
  const lat2 = toRadians(KAABA_LATITUDE);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));
  return EARTH_RADIUS_KM * c;
}

export function cardinalDirectionArabic(deg: number): string {
  const n = normalizeDegrees(deg);
  if (n < 22.5 || n >= 337.5) return 'شمال';
  if (n < 67.5) return 'شمال شرق';
  if (n < 112.5) return 'شرق';
  if (n < 157.5) return 'جنوب شرق';
  if (n < 202.5) return 'جنوب';
  if (n < 247.5) return 'جنوب غرب';
  if (n < 292.5) return 'غرب';
  return 'شمال غرب';
}

export function formatDistanceKm(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)} م`;
  if (km < 100) return `${km.toFixed(1)} كم`;
  return `${Math.round(km)} كم`;
}

/** Signed shortest delta in degrees within (-180, 180] from `fromDeg` to `toDeg`. */
export function shortestAngleDelta(fromDeg: number, toDeg: number): number {
  let diff = (toDeg - fromDeg) % 360;
  if (diff > 180) diff -= 360;
  if (diff <= -180) diff += 360;
  return diff;
}

/** Smoothly interpolates compass heading while handling 359° <-> 1° wrap-around. */
export function lowPassSmoothAngle(
  currentDeg: number,
  targetDeg: number,
  alpha = 0.2
): number {
  const clampedAlpha = Math.min(1, Math.max(0.01, alpha));
  const delta = shortestAngleDelta(currentDeg, targetDeg);
  return normalizeDegrees(currentDeg + delta * clampedAlpha);
}

/** Unwraps `targetDeg` relative to an unbounded `previousUnwrapped` angle to avoid CSS 359° -> 0° spin-back. */
export function unwrapAngle(previousUnwrapped: number | null, targetDeg: number): number {
  const norm = normalizeDegrees(targetDeg);
  if (previousUnwrapped === null || !Number.isFinite(previousUnwrapped)) {
    return norm;
  }
  return previousUnwrapped + shortestAngleDelta(previousUnwrapped, norm);
}

export function isAlignedToQibla(
  headingDeg: number,
  qiblaBearingDeg: number,
  toleranceDeg = 5
): boolean {
  return Math.abs(shortestAngleDelta(headingDeg, qiblaBearingDeg)) <= toleranceDeg;
}

export interface TurnGuidance {
  direction: 'aligned' | 'right' | 'left';
  deltaDeg: number;
  absDeg: number;
}

export function getQiblaTurnGuidance(
  headingDeg: number,
  qiblaBearingDeg: number,
  toleranceDeg = 5
): TurnGuidance {
  const delta = shortestAngleDelta(headingDeg, qiblaBearingDeg);
  const absDeg = Math.round(Math.abs(delta));
  if (Math.abs(delta) <= toleranceDeg || absDeg === 0) {
    return { direction: 'aligned', deltaDeg: delta, absDeg: 0 };
  }
  return {
    direction: delta > 0 ? 'right' : 'left',
    deltaDeg: delta,
    absDeg,
  };
}

/** Compensates compass heading for current device screen rotation angle (0, 90, 180, 270). */
export function adjustHeadingForScreenOrientation(
  headingDeg: number,
  screenAngleDeg: number
): number {
  if (!Number.isFinite(screenAngleDeg) || screenAngleDeg === 0) {
    return normalizeDegrees(headingDeg);
  }
  return normalizeDegrees(headingDeg + screenAngleDeg);
}

/** Pure offline great-circle distance (km) between two coordinates. */
export function distanceBetweenKm(
  lat1Deg: number,
  lng1Deg: number,
  lat2Deg: number,
  lng2Deg: number
): number {
  const dLat = toRadians(lat2Deg - lat1Deg);
  const dLng = toRadians(lng2Deg - lng1Deg);
  const lat1 = toRadians(lat1Deg);
  const lat2 = toRadians(lat2Deg);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));
  return EARTH_RADIUS_KM * c;
}

export interface CityCandidate {
  city: string;
  country: string;
  isoCode: string;
  lat: number;
  long: number;
}

/** Finds the closest bundled city offline (returns null if list is empty or farthest > maxDistanceKm). */
export function findNearestCity<T extends CityCandidate>(
  lat: number,
  lng: number,
  cities: readonly T[],
  maxDistanceKm = 180
): T | null {
  if (cities.length === 0) return null;
  let best: T | null = null;
  let bestDist = Infinity;
  for (const c of cities) {
    const d = distanceBetweenKm(lat, lng, c.lat, c.long);
    if (d < bestDist) {
      bestDist = d;
      best = c;
    }
  }
  return best && bestDist <= maxDistanceKm ? best : null;
}

export interface FormattedLocationParts {
  primary: string;
  secondary: string;
  sheetKey: string;
}

const HAS_ARABIC_RE = /[\u0600-\u06FF]/;

/**
 * Formats a SavedLocation consistently across both Prayer Times and Qibla screens,
 * preventing mixed labels like "القاهرة، مصر · Egypt" and preserving the CitySearchSheet match key.
 */
export function formatLocationDisplayParts(loc: {
  city: string;
  country?: string;
}): FormattedLocationParts {
  const city = (loc.city || '').trim();
  const country = (loc.country || '').trim();
  if (!city) {
    return { primary: '', secondary: country, sheetKey: '' };
  }

  // Already stored as "المدينة، الدولة" (e.g. from NotificationsScreen)
  if (city.includes('،')) {
    const parts = city
      .split('،')
      .map((p) => p.trim())
      .filter(Boolean);
    if (parts.length >= 2) {
      return {
        primary: parts[0],
        secondary: parts.slice(1).join('، '),
        sheetKey: `${parts[0]}، ${parts.slice(1).join('، ')}`,
      };
    }
    return { primary: city, secondary: '', sheetKey: city };
  }

  // Separate city & country fields: avoid appending ASCII English country to an Arabic city name
  const showCountry =
    country.length > 0 &&
    country !== city &&
    !(HAS_ARABIC_RE.test(city) && !HAS_ARABIC_RE.test(country));

  const secondary = showCountry ? country : '';
  const sheetKey = secondary ? `${city}، ${secondary}` : city;
  return { primary: city, secondary, sheetKey };
}
