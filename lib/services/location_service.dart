import 'package:geolocator/geolocator.dart';
import 'package:geocoding/geocoding.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:islamic_app/data/world_cities.dart';

/// Custom exception for location service disabled
class LocationServiceDisabledException implements Exception {
  final String message;
  LocationServiceDisabledException([
    this.message = 'Location services are disabled',
  ]);
  @override
  String toString() => message;
}

class LocationService {
  static const String _latKey = 'prayer_lat';
  static const String _longKey = 'prayer_long';
  static const String _cityKey = 'prayer_city';
  static const String _countryKey = 'prayer_country';
  // NEW: Key to save the ISO Code (e.g., 'EG', 'SA')
  static const String _isoCodeKey = 'prayer_iso_code';

  /// Request location permission and get current position
  Future<Position> determinePosition() async {
    bool serviceEnabled;
    LocationPermission permission;

    // 1. Check if GPS service is enabled
    serviceEnabled = await Geolocator.isLocationServiceEnabled();
    if (!serviceEnabled) {
      // Proactively open location settings for user to enable GPS
      await Geolocator.openLocationSettings();
      // Throw a specific exception so the caller can handle retry logic
      throw LocationServiceDisabledException(
        'خدمات الموقع غير مفعلة. الرجاء تفعيلها ثم المحاولة مرة أخرى.',
      );
    }

    // 2. Check current permission status
    permission = await Geolocator.checkPermission();
    if (permission == LocationPermission.denied) {
      // Request permission explicitly
      permission = await Geolocator.requestPermission();
      if (permission == LocationPermission.denied) {
        return Future.error('تم رفض إذن الوصول للموقع');
      }
    }

    if (permission == LocationPermission.deniedForever) {
      // Permissions are denied forever
      return Future.error(
        'تم رفض إذن الموقع بشكل دائم. يرجى تفعيله من الإعدادات.',
      );
    }

    // 3. Permissions granted, get position
    return await Geolocator.getCurrentPosition(
      desiredAccuracy: LocationAccuracy.high,
    );
  }

  /// Get city, country, and ISO CODE from coordinates using reverse geocoding
  Future<Map<String, String>> getLocationFromCoordinates(
    double lat,
    double long,
  ) async {
    try {
      List<Placemark> placemarks = await placemarkFromCoordinates(lat, long);
      if (placemarks.isNotEmpty) {
        final place = placemarks.first;

        // Try to get the most descriptive location name
        String city =
            place.locality ??
            place.subAdministrativeArea ??
            place.administrativeArea ??
            'موقع غير معروف';

        String country = place.country ?? '';

        // CRITICAL UPDATE: Get the ISO Country Code (e.g., "EG", "SA")
        String isoCode = place.isoCountryCode ?? '';

        return {
          'city': city,
          'country': country,
          'isoCode': isoCode, // Return this so we can save it later
          'displayName': country.isNotEmpty ? '$city، $country' : city,
        };
      }
      return {
        'city': 'موقع غير معروف',
        'country': '',
        'isoCode': '',
        'displayName': 'موقع غير معروف',
      };
    } catch (e) {
      return {
        'city': 'موقع غير معروف',
        'country': '',
        'isoCode': '',
        'displayName': 'موقع غير معروف',
      };
    }
  }

  /// Legacy method for backward compatibility
  Future<String> getCityFromCoordinates(double lat, double long) async {
    final result = await getLocationFromCoordinates(lat, long);
    return result['displayName'] ?? 'موقع غير معروف';
  }

  /// Search cities from global world cities list
  List<Map<String, dynamic>> searchCities(String query) {
    if (query.isEmpty) {
      return worldCities;
    }
    final lowerQuery = query.toLowerCase();

    return worldCities.where((city) {
      final cityEn = (city['cityEn'] as String).toLowerCase();
      final cityAr = city['city'] as String;
      final countryEn = (city['countryEn'] as String).toLowerCase();
      final countryAr = city['country'] as String;

      return cityEn.contains(lowerQuery) ||
          cityAr.contains(query) ||
          countryEn.contains(lowerQuery) ||
          countryAr.contains(query);
    }).toList();
  }

  /// Save location to SharedPreferences (Now saves ISO Code!)
  Future<void> saveLocation(
    double lat,
    double long,
    String city, {
    String? country,
    String? isoCode, // NEW PARAMETER
  }) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setDouble(_latKey, lat);
    await prefs.setDouble(_longKey, long);
    await prefs.setString(_cityKey, city);

    if (country != null) {
      await prefs.setString(_countryKey, country);
    }

    // SAVE THE ISO CODE
    if (isoCode != null) {
      await prefs.setString(_isoCodeKey, isoCode);
    }
  }

  /// Get saved location from SharedPreferences
  Future<Map<String, dynamic>?> getLocation() async {
    final prefs = await SharedPreferences.getInstance();
    final lat = prefs.getDouble(_latKey);
    final long = prefs.getDouble(_longKey);
    final city = prefs.getString(_cityKey);
    final country = prefs.getString(_countryKey);
    final isoCode = prefs.getString(_isoCodeKey); // RETRIEVE IT

    if (lat != null && long != null && city != null) {
      return {
        'lat': lat,
        'long': long,
        'city': city,
        'country': country ?? '',
        'isoCode': isoCode ?? '', // Pass it back to the Provider
      };
    }
    return null;
  }

  /// Check if location is saved
  Future<bool> hasLocation() async {
    final location = await getLocation();
    return location != null;
  }

  /// Get all cities (for initial display)
  List<Map<String, dynamic>> getAllCities() => worldCities;
}
