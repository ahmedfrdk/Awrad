import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:islamic_app/models/hadith_models.dart';

// Top-level function for compute() - MUST be outside the class
// Top-level function for compute() - MUST be outside the class
Future<HadithBook> parseHadithBook(Map<String, dynamic> data) async {
  final String jsonString = data['json'] as String;
  final int bookId = data['id'] as int;

  final Map<String, dynamic> rootMap = json.decode(jsonString);

  // 1. Parse Metadata
  final Map<String, dynamic> metadata = rootMap['metadata'];
  final String bookTitle = metadata['arabic']['title'] ?? "كتاب";

  // 2. Parse Chapters
  // Create a Map for O(1) lookups during Hadith association
  final Map<int, HadithChapter> chapterMap = {};

  if (rootMap['chapters'] != null) {
    for (var chapterJson in rootMap['chapters']) {
      final chapter = HadithChapter.fromRelationalJson(chapterJson);
      chapterMap[chapter.id] = chapter;
    }
  }

  // 3. Parse Hadiths and Associate with Chapters
  if (rootMap['hadiths'] != null) {
    for (var hadithJson in rootMap['hadiths']) {
      final hadith = Hadith.fromRelationalJson(hadithJson);
      final chapter = chapterMap[hadith.chapterId];

      if (chapter != null) {
        chapter.hadiths.add(hadith);
      }
    }
  }

  // 4. Convert Map values to List and Sort
  final List<HadithChapter> sortedChapters = chapterMap.values.toList()
    ..sort((a, b) => a.id.compareTo(b.id));

  return HadithBook(id: bookId, title: bookTitle, chapters: sortedChapters);
}

class HadithService {
  List<HadithBook>? _cachedBooks;

  Future<List<HadithBook>> getAvailableBooks() async {
    if (_cachedBooks != null) return _cachedBooks!;

    try {
      final bukhariBook = await _loadBukhariBook();
      _cachedBooks = [bukhariBook];
      return _cachedBooks!;
    } catch (e) {
      debugPrint("Error loading books: $e");
      return [];
    }
  }

  Future<HadithBook> _loadBukhariBook() async {
    // 1. Load string from assets (Main Thread)
    final String jsonString = await rootBundle.loadString(
      'assets/data/bukhari.json',
    );

    // 2. Parse in Background Isolate (Prevents UI Freeze)
    return await compute(parseHadithBook, {'json': jsonString, 'id': 1});
  }

  // --- Search Functionality ---

  Future<List<Hadith>> searchHadiths(String query) async {
    if (query.trim().isEmpty) return [];

    // Ensure we have books loaded
    if (_cachedBooks == null) {
      await getAvailableBooks();
    }

    // Flatten all hadiths from all books/chapters for searching
    final List<Hadith> allHadiths = [];
    if (_cachedBooks != null) {
      for (var book in _cachedBooks!) {
        for (var chapter in book.chapters) {
          allHadiths.addAll(chapter.hadiths);
        }
      }
    }

    final args = _SearchArgs(query: query, hadiths: allHadiths);

    // Run search in background isolate
    return await compute(_runSearch, args);
  }
}

// --- Background Isolate Logic ---

class _SearchArgs {
  final String query;
  final List<Hadith> hadiths;
  _SearchArgs({required this.query, required this.hadiths});
}

List<Hadith> _runSearch(_SearchArgs args) {
  final normalizedQuery = normalizeArabic(args.query);
  final List<Hadith> results = [];

  for (var hadith in args.hadiths) {
    // Normalize Hadith text (and maybe narrator if we want to search that too, but strictly text for now)
    final normalizedText = normalizeArabic(hadith.text);

    if (normalizedText.contains(normalizedQuery)) {
      results.add(hadith);
    }
  }
  return results;
}

// --- Arabic Normalization Helper ---
String normalizeArabic(String text) {
  return text
      .replaceAll(
        RegExp(r'[\u064B-\u065F]'),
        '',
      ) // Remove Tashkeel (Diacritics)
      .replaceAll('أ', 'ا')
      .replaceAll('إ', 'ا')
      .replaceAll('آ', 'ا')
      .replaceAll('ى', 'ي') // Optional: unify Ya
      .replaceAll('ة', 'ه'); // Optional: unify Ta Marbuta
}
