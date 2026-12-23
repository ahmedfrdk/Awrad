import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';

class FavoriteHadithStorage {
  static const String _keyFavHadiths = 'fav_hadiths';

  /// Get favorite hadiths list
  Future<List<Map<String, dynamic>>> getFavoriteHadiths() async {
    final prefs = await SharedPreferences.getInstance();
    final List<String>? favs = prefs.getStringList(_keyFavHadiths);

    if (favs == null) {
      return [];
    }

    return favs.map((e) => jsonDecode(e) as Map<String, dynamic>).toList();
  }

  /// Toggle favorite status of a hadith
  Future<void> toggleFavoriteHadith(Map<String, dynamic> hadithData) async {
    final prefs = await SharedPreferences.getInstance();
    final List<String> favs = prefs.getStringList(_keyFavHadiths) ?? [];

    final String text = hadithData['text'];
    int existingIndex = -1;

    for (int i = 0; i < favs.length; i++) {
      try {
        final Map<String, dynamic> item = jsonDecode(favs[i]);
        if (item['text'] == text) {
          existingIndex = i;
          break;
        }
      } catch (e) {
        // Handle decode error if any
      }
    }

    if (existingIndex != -1) {
      // Remove
      favs.removeAt(existingIndex);
    } else {
      // Add
      favs.add(jsonEncode(hadithData));
    }

    await prefs.setStringList(_keyFavHadiths, favs);
  }

  /// Check if hadith is favorite
  Future<bool> isHadithFavorite(String text) async {
    final prefs = await SharedPreferences.getInstance();
    final List<String>? favs = prefs.getStringList(_keyFavHadiths);

    if (favs == null) return false;

    for (final String jsonStr in favs) {
      try {
        final Map<String, dynamic> item = jsonDecode(jsonStr);
        if (item['text'] == text) {
          return true;
        }
      } catch (e) {
        continue;
      }
    }
    return false;
  }
}
