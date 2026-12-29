import {
  CalculationMethod,
  CalculationParameters,
  Coordinates,
  HighLatitudeRule,
  Madhab,
  Prayer,
  PrayerTimes,
} from 'adhan';
import { worldCities, WorldCity } from '../data/worldCities';
import {
  PrayerCalculationMethodId,
  PrayerKey,
  PrayerSettings,
  calculateHijriDateAdjusted,
  clampMinuteOffset,
  clampPreAdhanOffset,
  computeNextPrayerCountdown,
  subtractMinutes,
} from '../utils/prayerLogic';
import { storageService } from './storageService';

function getFallbackMethod(lat: number, long: number): CalculationParameters {
  if (lat > 22 && lat < 32 && long > 25 && long < 37) {
    return CalculationMethod.Egyptian();
  }
  if (lat > 16 && lat < 32 && long > 34 && long < 56) {
    return CalculationMethod.UmmAlQura();
  }
  if (lat > 5 && lat < 40 && long > 60 && long < 100) {
    return CalculationMethod.Karachi();
  }
  if (lat > -10 && lat < 20 && long > 95 && long < 145) {
    return CalculationMethod.Singapore();
  }
  if (lat > 25 && lat < 75 && long > -170 && long < -50) {
    return CalculationMethod.NorthAmerica();
  }
  if (lat > 35 && lat < 72 && long > -10 && long < 60) {
    return CalculationMethod.MuslimWorldLeague();
  }
  return CalculationMethod.MuslimWorldLeague();
}

function getMethodById(methodId: PrayerCalculationMethodId): CalculationParameters | null {
  switch (methodId) {
    case 'Egyptian':
      return CalculationMethod.Egyptian();
    case 'UmmAlQura':
      return CalculationMethod.UmmAlQura();
    case 'MuslimWorldLeague':
      return CalculationMethod.MuslimWorldLeague();
    case 'Karachi':
      return CalculationMethod.Karachi();
    case 'NorthAmerica':
      return CalculationMethod.NorthAmerica();
    case 'Kuwait':
      return CalculationMethod.Kuwait();
    case 'Qatar':
      return CalculationMethod.Qatar();
    case 'Dubai':
      return CalculationMethod.Dubai();
    case 'Turkey':
      return CalculationMethod.Turkey();
    case 'Tehran':
      return CalculationMethod.Tehran();
    case 'MoonsightingCommittee':
      return CalculationMethod.MoonsightingCommittee();
    case 'Singapore':
      return CalculationMethod.Singapore();
    case 'France': {
      const p = CalculationMethod.MuslimWorldLeague();
      p.fajrAngle = 12;
      p.ishaAngle = 12;
      return p;
    }
    case 'auto':
    default:
      return null;
  }
}

function getMethodParameters(
  countryCode: string | undefined,
  lat: number,
  long: number
): CalculationParameters {
  if (!countryCode) return getFallbackMethod(lat, long);

  switch (countryCode.toUpperCase()) {
    case 'EG':
    case 'LY':
    case 'SD':
    case 'TN':
    case 'DZ':
    case 'MA':
    case 'JO':
    case 'LB':
    case 'SY':
    case 'PS':
    case 'IQ':
      return CalculationMethod.Egyptian();
    case 'SA':
    case 'BH':
    case 'OM':
    case 'YE':
      return CalculationMethod.UmmAlQura();
    case 'KW':
      return CalculationMethod.Kuwait();
    case 'QA':
      return CalculationMethod.Qatar();
    case 'AE':
      return CalculationMethod.Dubai();
    case 'TR':
    case 'RU':
      return CalculationMethod.Turkey();
    case 'IR':
      return CalculationMethod.Tehran();
    case 'US':
    case 'CA':
      return CalculationMethod.NorthAmerica();
    case 'FR': {
      const p = CalculationMethod.MuslimWorldLeague();
      p.fajrAngle = 12;
      p.ishaAngle = 12;
      return p;
    }
    case 'GB':
    case 'UK':
      return CalculationMethod.MoonsightingCommittee();
    case 'PK':
    case 'IN':
    case 'BD':
    case 'AF':
      return CalculationMethod.Karachi();
    case 'SG':
    case 'MY':
    case 'ID':
    case 'BN':
      return CalculationMethod.Singapore();
    default:
      return getFallbackMethod(lat, long);
  }
}

function getTimeForKey(times: PrayerTimes, key: PrayerKey): Date {
  switch (key) {
    case 'Fajr':
      return times.fajr;
    case 'Sunrise':
      return times.sunrise;
    case 'Dhuhr':
      return times.dhuhr;
    case 'Asr':
      return times.asr;
    case 'Maghrib':
      return times.maghrib;
    case 'Isha':
      return times.isha;
  }
}

export const prayerService = {
  getTimes(
    lat: number,
    long: number,
    countryCode?: string,
    date = new Date(),
    settingsOverride?: PrayerSettings
  ): PrayerTimes {
    const coordinates = new Coordinates(lat, long);
    const settings = settingsOverride ?? storageService.getPrayerSettings();
    const params =
      getMethodById(settings.method) ?? getMethodParameters(countryCode, lat, long);

    if (Math.abs(lat) > 45) {
      params.highLatitudeRule = HighLatitudeRule.SeventhOfTheNight;
    }

    const hanafiCountries = ['PK', 'IN', 'BD', 'AF', 'TR'];
    if (settings.madhab === 'Hanafi') {
      params.madhab = Madhab.Hanafi;
    } else if (settings.madhab === 'Shafi') {
      params.madhab = Madhab.Shafi;
    } else if (countryCode && hanafiCountries.includes(countryCode.toUpperCase())) {
      params.madhab = Madhab.Hanafi;
    } else {
      params.madhab = Madhab.Shafi;
    }

    // Use += so built-in methodAdjustments (e.g. Turkey/Diyanet) match Kotlin PrayerScheduleCalculator.kt
    params.adjustments.fajr += clampMinuteOffset(settings.offsets.Fajr);
    params.adjustments.sunrise += clampMinuteOffset(settings.offsets.Sunrise);
    params.adjustments.dhuhr += clampMinuteOffset(settings.offsets.Dhuhr);
    params.adjustments.asr += clampMinuteOffset(settings.offsets.Asr);
    params.adjustments.maghrib += clampMinuteOffset(settings.offsets.Maghrib);
    params.adjustments.isha += clampMinuteOffset(settings.offsets.Isha);

    return new PrayerTimes(coordinates, date, params);
  },

  getPrayerTimesMap(times: PrayerTimes): Record<PrayerKey, Date> {
    return {
      Fajr: times.fajr,
      Sunrise: times.sunrise,
      Dhuhr: times.dhuhr,
      Asr: times.asr,
      Maghrib: times.maghrib,
      Isha: times.isha,
    };
  },

  getTomorrowFajr(
    lat: number,
    long: number,
    countryCode?: string,
    now = new Date(),
    settingsOverride?: PrayerSettings
  ): Date {
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 12, 0, 0);
    return this.getTimes(lat, long, countryCode, tomorrow, settingsOverride).fajr;
  },

  /** Returns the next future raw prayer Date (today if `prayerTime - offsetMinutes` is still ahead, else tomorrow). */
  getNextOccurrenceForPrayer(
    lat: number,
    long: number,
    countryCode: string | undefined,
    prayerKey: PrayerKey,
    offsetMinutes = 0,
    now = new Date(),
    settingsOverride?: PrayerSettings
  ): Date {
    const safeOffset = clampPreAdhanOffset(offsetMinutes);
    const todayTimes = this.getTimes(lat, long, countryCode, now, settingsOverride);
    const todayRaw = getTimeForKey(todayTimes, prayerKey);
    const todayTrigger = subtractMinutes(todayRaw, safeOffset);
    if (todayTrigger.getTime() > now.getTime()) {
      return todayRaw;
    }
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 12, 0, 0);
    const tomorrowTimes = this.getTimes(lat, long, countryCode, tomorrow, settingsOverride);
    return getTimeForKey(tomorrowTimes, prayerKey);
  },

  getPrayerName(prayer: (typeof Prayer)[keyof typeof Prayer]): string {
    switch (prayer) {
      case Prayer.Fajr:
        return 'الفجر';
      case Prayer.Sunrise:
        return 'الشروق';
      case Prayer.Dhuhr:
        return 'الظهر';
      case Prayer.Asr:
        return 'العصر';
      case Prayer.Maghrib:
        return 'المغرب';
      case Prayer.Isha:
        return 'العشاء';
      default:
        return '';
    }
  },

  getTimeUntilNextPrayer(times: PrayerTimes, now = new Date(), tomorrowFajr?: Date): string {
    const map = this.getPrayerTimesMap(times);
    const fallbackTomorrowFajr =
      tomorrowFajr ?? new Date(times.fajr.getTime() + 86_400_000);
    return computeNextPrayerCountdown(map, fallbackTomorrowFajr, now).label;
  },

  formatPrayerTime(date: Date): string {
    return new Intl.DateTimeFormat('ar-EG', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(date);
  },

  getHijriDate(offsetDays = 0, now = new Date()): string {
    const adjusted = calculateHijriDateAdjusted(offsetDays, now);
    try {
      return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(adjusted);
    } catch {
      return adjusted.toLocaleDateString('ar-EG');
    }
  },

  getGregorianDate(now = new Date()): string {
    return new Intl.DateTimeFormat('ar-EG', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(now);
  },

  searchCities(query: string): WorldCity[] {
    const q = query.trim();
    if (!q) return worldCities;
    const lower = q.toLowerCase();
    return worldCities.filter(
      (c) =>
        c.cityEn.toLowerCase().includes(lower) ||
        c.city.includes(q) ||
        c.countryEn.toLowerCase().includes(lower) ||
        c.country.includes(q)
    );
  },

  getAllCities(): WorldCity[] {
    return worldCities;
  },
};
