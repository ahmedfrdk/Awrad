import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';

import 'package:quran/quran.dart' as quran;

class TafsirService {
  static final TafsirService _instance = TafsirService._internal();

  factory TafsirService() {
    return _instance;
  }

  TafsirService._internal();

  Map<String, String> _tafsirMap = {};
  bool _isLoaded = false;

  /// Loads the Tafsir JSON file and optimizes it into a Map for O(1) lookup.
  Future<void> loadTafsir() async {
    if (_isLoaded) return;

    try {
      final String jsonString = await rootBundle.loadString(
        'assets/tafser/tafseer.json',
      );
      final List<dynamic> jsonList = json.decode(jsonString);

      // Critical Optimization: Convert List to Map<String, String>
      // Key format: "surahID_ayahID" (e.g., "1_1")
      _tafsirMap = {
        for (var item in jsonList)
          "${item['number']}_${item['aya']}": item['text'].toString(),
      };

      _isLoaded = true;
      debugPrint("Tafsir loaded successfully: ${_tafsirMap.length} verses.");
    } catch (e) {
      debugPrint("Error loading Tafsir: $e");
      // Handle error appropriately, maybe retry or expose error state
    }
  }

  /// Retrieves the Tafsir text for a specific Surah and Ayah.
  /// Returns a default message if not found.
  String getTafsir(int surah, int ayah) {
    // Ensure lazy load if not already loaded (though UI should handle this)
    if (!_isLoaded) {
      // It's best practice to await loadTafsir() before calling this,
      // but for synchronous access we fallback to safe empty check.
      // Ideally, the app starts loading this at startup.
    }
    final String key = "${surah}_$ayah";
    return _tafsirMap[key] ?? "No interpretation available for this verse.";
  }

  /// Retrieves a complete list of Tafseer entries for a whole Surah.
  /// Returns a List of Maps containing {ayah: int, text: String}.
  Future<List<Map<String, dynamic>>> getSurahTafsir(int surahId) async {
    await loadTafsir(); // Ensure data is ready

    final int verseCount = quran.getVerseCount(surahId);
    List<Map<String, dynamic>> surahTafsir = [];

    for (int i = 1; i <= verseCount; i++) {
      // Fetch Tafsir text
      String tafsirText = getTafsir(surahId, i);
      // Fetch Ayah Text (using quran package)
      String ayahText = quran.getVerse(surahId, i);

      surahTafsir.add({
        'ayah': i,
        'ayah_text': ayahText,
        'tafsir_text': tafsirText,
      });
    }

    return surahTafsir;
  }
}
