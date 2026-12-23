import 'package:adhan/adhan.dart';

/// Service for calculating prayer times based on coordinates and ISO country code
///
/// Features:
/// - ISO code-based calculation method selection
/// - Automatic high-latitude adjustment (>45°) for Europe/Canada/Russia
/// - Auto Madhab setting (Hanafi for Pakistan, India, Bangladesh, etc.)
class PrayerService {
  /// Get prayer times for today based on coordinates and country code
  ///
  /// [lat] - Latitude of the location
  /// [long] - Longitude of the location
  /// [countryCode] - ISO 3166-1 alpha-2 country code (e.g., 'EG', 'SA', 'US')
  static PrayerTimes getTimes(double lat, double long, {String? countryCode}) {
    final coordinates = Coordinates(lat, long);

    // 1. Determine Calculation Method based on Location
    CalculationParameters params = _getMethodParameters(countryCode, lat, long);

    // 2. Auto-Detect High Latitude Issues (Europe/Canada/Russia)
    // If latitude is extreme (above 45 or below -45), use the "Seventh of the Night" rule
    // to ensure Isha/Fajr doesn't disappear or become too late.
    if (lat.abs() > 45) {
      params.highLatitudeRule = HighLatitudeRule.seventh_of_the_night;
    }

    // 3. Set Madhab (Default Shafi, override for Hanafi regions)
    if (countryCode != null) {
      const hanafiCountries = [
        'PK',
        'IN',
        'BD',
        'AF',
        'TR',
      ]; // Pakistan, India, Bangladesh, Afghanistan, Turkey
      if (hanafiCountries.contains(countryCode.toUpperCase())) {
        params.madhab = Madhab.hanafi;
      } else {
        params.madhab = Madhab.shafi;
      }
    } else {
      params.madhab = Madhab.shafi;
    }

    return PrayerTimes.today(coordinates, params);
  }

  /// Determine the appropriate calculation method based on country code
  static CalculationParameters _getMethodParameters(
    String? countryCode,
    double lat,
    double long,
  ) {
    if (countryCode == null) {
      return _getFallbackMethod(lat, long);
    }

    switch (countryCode.toUpperCase()) {
      // Middle East & North Africa
      case 'EG': // Egypt
        return CalculationMethod.egyptian.getParameters();
      case 'SA': // Saudi Arabia
        return CalculationMethod.umm_al_qura.getParameters();
      case 'KW': // Kuwait
        return CalculationMethod.kuwait.getParameters();
      case 'QA': // Qatar
        return CalculationMethod.qatar.getParameters();
      case 'AE': // UAE
        return CalculationMethod.dubai.getParameters();
      case 'TR': // Turkey
        return CalculationMethod.turkey.getParameters();
      case 'IR': // Iran
        return CalculationMethod.tehran.getParameters();

      // North America
      case 'US': // United States
      case 'CA': // Canada
        return CalculationMethod.north_america.getParameters();

      // Europe
      case 'FR': // France - UOIF 12 degrees
        final params = CalculationMethod.muslim_world_league.getParameters();
        params.fajrAngle = 12;
        params.ishaAngle = 12;
        return params;
      case 'GB': // United Kingdom
      case 'UK': // Also accept 'UK'
        return CalculationMethod.moon_sighting_committee.getParameters();
      case 'RU': // Russia
        // Spiritual Administration of Muslims of Russia (approx 16/15 or similar to Turkey)
        // Using Turkey as closest standard or custom
        final params = CalculationMethod.turkey.getParameters();
        return params;

      // South Asia (Karachi method)
      case 'PK': // Pakistan
      case 'IN': // India
      case 'BD': // Bangladesh
      case 'AF': // Afghanistan
        return CalculationMethod.karachi.getParameters();

      // Southeast Asia
      case 'SG': // Singapore
      case 'MY': // Malaysia
      case 'ID': // Indonesia
      case 'BN': // Brunei
        return CalculationMethod.singapore.getParameters();

      // Other Gulf countries (use Umm Al-Qura as fallback)
      case 'BH': // Bahrain
      case 'OM': // Oman
      case 'YE': // Yemen
        return CalculationMethod.umm_al_qura.getParameters();

      // North African countries (use Egyptian method)
      case 'LY': // Libya
      case 'SD': // Sudan
      case 'TN': // Tunisia
      case 'DZ': // Algeria
      case 'MA': // Morocco
        return CalculationMethod.egyptian.getParameters();

      // Levant region (use Egyptian or MWL)
      case 'JO': // Jordan
      case 'LB': // Lebanon
      case 'SY': // Syria
      case 'PS': // Palestine
      case 'IQ': // Iraq
        return CalculationMethod.egyptian.getParameters();

      default:
        return _getFallbackMethod(lat, long);
    }
  }

  /// Smart fallback based on geographic region when country code is unknown
  static CalculationParameters _getFallbackMethod(double lat, double long) {
    // Egypt region (North Africa)
    if (lat > 22 && lat < 32 && long > 25 && long < 37) {
      return CalculationMethod.egyptian.getParameters();
    }
    // Saudi/Gulf region
    if (lat > 16 && lat < 32 && long > 34 && long < 56) {
      return CalculationMethod.umm_al_qura.getParameters();
    }
    // South Asia
    if (lat > 5 && lat < 40 && long > 60 && long < 100) {
      return CalculationMethod.karachi.getParameters();
    }
    // Southeast Asia
    if (lat > -10 && lat < 20 && long > 95 && long < 145) {
      return CalculationMethod.singapore.getParameters();
    }
    // North America
    if (lat > 25 && lat < 75 && long > -170 && long < -50) {
      return CalculationMethod.north_america.getParameters();
    }
    // Europe
    if (lat > 35 && lat < 72 && long > -10 && long < 60) {
      return CalculationMethod.muslim_world_league.getParameters();
    }

    // Default: Muslim World League (most widely accepted)
    return CalculationMethod.muslim_world_league.getParameters();
  }

  /// Get prayer times with a specific calculation method
  static PrayerTimes getTimesWithMethod(
    double lat,
    double long,
    CalculationMethod method, {
    Madhab madhab = Madhab.shafi,
  }) {
    final coordinates = Coordinates(lat, long);
    final params = method.getParameters();
    params.madhab = madhab;
    return PrayerTimes.today(coordinates, params);
  }

  /// Get the Arabic name for a prayer
  static String getPrayerName(Prayer prayer) {
    switch (prayer) {
      case Prayer.fajr:
        return 'الفجر';
      case Prayer.sunrise:
        return 'الشروق';
      case Prayer.dhuhr:
        return 'الظهر';
      case Prayer.asr:
        return 'العصر';
      case Prayer.maghrib:
        return 'المغرب';
      case Prayer.isha:
        return 'العشاء';
      case Prayer.none:
        return '';
    }
  }

  /// Get time remaining until next prayer as a formatted string
  static String getTimeUntilNextPrayer(PrayerTimes times) {
    final now = DateTime.now();
    final nextPrayer = times.nextPrayer();

    if (nextPrayer == Prayer.none) {
      return 'لا توجد صلاة قادمة اليوم';
    }

    DateTime? nextTime;
    switch (nextPrayer) {
      case Prayer.fajr:
        nextTime = times.fajr;
        break;
      case Prayer.sunrise:
        nextTime = times.sunrise;
        break;
      case Prayer.dhuhr:
        nextTime = times.dhuhr;
        break;
      case Prayer.asr:
        nextTime = times.asr;
        break;
      case Prayer.maghrib:
        nextTime = times.maghrib;
        break;
      case Prayer.isha:
        nextTime = times.isha;
        break;
      case Prayer.none:
        return '';
    }

    final difference = nextTime.difference(now);
    final hours = difference.inHours;
    final minutes = difference.inMinutes % 60;

    final prayerName = getPrayerName(nextPrayer);

    if (hours > 0) {
      return '$prayerName بعد $hours س $minutes د';
    } else if (minutes > 0) {
      return '$prayerName بعد $minutes د';
    } else {
      return '$prayerName الآن';
    }
  }
}
