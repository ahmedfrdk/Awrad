import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/highlight_model.dart';

class WirdService {
  static const String _keyLastPage = 'wird_last_page';
  static const String _keyHighlights = 'wird_highlights_v1';

  /// Get the last saved page. Returns null if no page is saved.
  Future<int?> getLastPage() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getInt(_keyLastPage);
  }

  /// Save the current page.
  Future<void> savePage(int page) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setInt(_keyLastPage, page);
  }

  /// Reset the saved wird progress.
  Future<void> resetWird() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_keyLastPage);
  }

  // --- Highlights ---

  /// Save a new highlight or update an existing one
  Future<void> saveHighlight(HighlightModel highlight) async {
    final prefs = await SharedPreferences.getInstance();
    List<String> jsonList = prefs.getStringList(_keyHighlights) ?? [];

    // Check if ID exists and remove it to replace/update
    jsonList.removeWhere((item) {
      final decoded = json.decode(item);
      return decoded['id'] == highlight.id;
    });

    jsonList.add(json.encode(highlight.toJson()));
    await prefs.setStringList(_keyHighlights, jsonList);
  }

  /// Get highlights for a specific Ayah
  Future<List<HighlightModel>> getHighlights(int surahId, int ayahId) async {
    final prefs = await SharedPreferences.getInstance();
    List<String> jsonList = prefs.getStringList(_keyHighlights) ?? [];

    return jsonList
        .map((item) => HighlightModel.fromJson(json.decode(item)))
        .where((h) => h.surahId == surahId && h.ayahId == ayahId)
        .toList();
  }

  /// Remove a highlight by ID
  Future<void> removeHighlight(String id) async {
    final prefs = await SharedPreferences.getInstance();
    List<String> jsonList = prefs.getStringList(_keyHighlights) ?? [];

    jsonList.removeWhere((item) {
      final decoded = json.decode(item);
      return decoded['id'] == id;
    });

    await prefs.setStringList(_keyHighlights, jsonList);
  }
}
