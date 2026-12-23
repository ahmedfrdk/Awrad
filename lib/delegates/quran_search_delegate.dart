import 'package:flutter/material.dart';

import 'package:quran/quran.dart' as quran;
import '../screens/quran_reading_screen.dart';

class QuranSearchDelegate extends SearchDelegate {
  @override
  String? get searchFieldLabel => 'ابحث في القرآن الكريم...';

  @override
  TextStyle? get searchFieldStyle => const TextStyle(fontFamily: 'Tajawal');

  @override
  List<Widget>? buildActions(BuildContext context) {
    return [
      if (query.isNotEmpty)
        IconButton(
          icon: const Icon(Icons.clear),
          onPressed: () {
            query = '';
            showSuggestions(context);
          },
        ),
    ];
  }

  @override
  Widget? buildLeading(BuildContext context) {
    return IconButton(
      icon: const Icon(Icons.arrow_back),
      onPressed: () => close(context, null),
    );
  }

  @override
  Widget buildResults(BuildContext context) {
    if (query.trim().isEmpty) {
      return const Center(child: Text("اكتب للبحث"));
    }

    final results = _searchQuran(query);

    if (results.isEmpty) {
      return Center(
        child: Text(
          "لا توجد نتائج لـ '$query'",
          style: const TextStyle(fontFamily: 'Tajawal', fontSize: 18),
        ),
      );
    }

    return Directionality(
      textDirection: TextDirection.rtl,
      child: ListView.builder(
        padding: const EdgeInsets.all(16),
        itemCount: results.length,
        itemBuilder: (context, index) {
          final result = results[index];
          return _buildResultTile(context, result);
        },
      ),
    );
  }

  @override
  Widget buildSuggestions(BuildContext context) {
    if (query.trim().isEmpty) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.search, size: 80, color: Colors.grey),
            const SizedBox(height: 16),
            Text(
              "ابحث عن أي كلمة أو آية\nبدون تشكيل (مثال: السماوات)",
              textAlign: TextAlign.center,
              style: const TextStyle(
                fontFamily: 'Tajawal',
                color: Colors.grey,
                fontSize: 16,
              ),
            ),
          ],
        ),
      );
    }

    // Interactive search as user types
    return buildResults(context);
  }

  Widget _buildResultTile(BuildContext context, Map<String, dynamic> result) {
    final int surahNum = result['surah'];
    final int ayahNum = result['ayah'];
    final String text = result['text'];

    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      elevation: 2,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: ListTile(
        contentPadding: const EdgeInsets.all(16),
        leading: CircleAvatar(
          backgroundColor: const Color(0xFF00695C),
          radius: 18,
          child: Text(
            _toArabic(ayahNum),
            style: const TextStyle(color: Colors.white, fontSize: 12),
          ),
        ),
        title: Text(
          "سورة ${quran.getSurahNameArabic(surahNum)} - الآية ${_toArabic(ayahNum)}",
          style: const TextStyle(
            fontFamily: 'Tajawal',
            fontWeight: FontWeight.bold,
            color: Color(0xFF00695C),
          ),
        ),
        subtitle: Padding(
          padding: const EdgeInsets.only(top: 8.0),
          child: Directionality(
            textDirection: TextDirection.rtl,
            child: _buildHighlightedSnippet(text, query),
          ),
        ),
        onTap: () {
          // Navigate to Quran Reading Screen
          // quran.getPageNumber(surah, ayah) returns the page number
          int pageNumber = quran.getPageNumber(surahNum, ayahNum);

          Navigator.push(
            context,
            MaterialPageRoute(
              builder: (context) => QuranReadingScreen(initialPage: pageNumber),
            ),
          );
        },
      ),
    );
  }

  Widget _buildHighlightedSnippet(String fullText, String query) {
    if (query.isEmpty) return Text(fullText);

    final RegExp regex = _getSearchRegex(query);
    final Match? match = regex.firstMatch(fullText);

    if (match == null) {
      // Fallback if regex fails (shouldn't happen if search logic is consistent)
      return Text(
        fullText,
        maxLines: 2,
        overflow: TextOverflow.ellipsis,
        style: const TextStyle(
          fontFamily: 'UthmanTaha',
          fontSize: 18,
          height: 1.6,
          color: Colors.black87,
        ),
      );
    }

    // Capture indices
    int matchStart = match.start;
    int matchEnd = match.end;

    // Calculate Window (+/- 40 chars)
    int start = (matchStart - 40).clamp(0, fullText.length);
    int end = (matchEnd + 40).clamp(0, fullText.length);

    // Expand to nearest whitespace to respect word boundaries
    // Move start back to space
    if (start > 0) {
      int lastSpace = fullText.lastIndexOf(' ', start);
      if (lastSpace != -1) {
        start = lastSpace + 1; // Start after the space
      } else {
        start = 0; // No space found, start from beginning
      }
    }

    // Move end forward to space
    if (end < fullText.length) {
      int nextSpace = fullText.indexOf(' ', end);
      if (nextSpace != -1) {
        end = nextSpace; // End at the space
      } else {
        end = fullText.length;
      }
    }

    // Extract substrings
    String beforeMatch = fullText.substring(start, matchStart);
    String matchedText = fullText.substring(matchStart, matchEnd);
    String afterMatch = fullText.substring(matchEnd, end);

    // Add ellipses if truncated
    bool isStartTruncated = start > 0;
    bool isEndTruncated = end < fullText.length;

    return RichText(
      text: TextSpan(
        style: const TextStyle(
          fontFamily: 'UthmanTaha',
          fontSize: 18,
          height: 1.6,
          color: Colors.black87,
        ),
        children: [
          if (isStartTruncated) const TextSpan(text: "... "),
          TextSpan(text: beforeMatch),
          TextSpan(
            text: matchedText,
            style: const TextStyle(
              color: Color(0xFFC62828), // Deep Red for highlighting
              fontWeight: FontWeight.bold,
            ),
          ),
          TextSpan(text: afterMatch),
          if (isEndTruncated) const TextSpan(text: " ..."),
        ],
      ),
    );
  }

  RegExp _getSearchRegex(String query) {
    String cleanQuery = _normalizeArabic(query);
    StringBuffer pattern = StringBuffer();

    for (int i = 0; i < cleanQuery.length; i++) {
      String char = cleanQuery[i];
      if (char == 'ا') {
        pattern.write('[اأإآ]');
      } else if (char == 'ه') {
        pattern.write('[هة]');
      } else if (char == 'ي') {
        pattern.write('[يى]');
      } else {
        pattern.write(RegExp.escape(char));
      }
      // Allow optional diacritics between characters
      pattern.write(r'[\u064B-\u065F\u0670]*');
    }

    return RegExp(pattern.toString());
  }

  // --- Search Logic ---

  List<Map<String, dynamic>> _searchQuran(String query) {
    List<Map<String, dynamic>> results = [];
    String normalizedQuery = _normalizeArabic(query);

    // Iterate through all 114 Surahs
    for (int surah = 1; surah <= 114; surah++) {
      int verseCount = quran.getVerseCount(surah);
      for (int ayah = 1; ayah <= verseCount; ayah++) {
        String verseText = quran.getVerse(surah, ayah);
        String normalizedVerse = _normalizeArabic(verseText);

        if (normalizedVerse.contains(normalizedQuery)) {
          results.add({'surah': surah, 'ayah': ayah, 'text': verseText});

          // Limit results to avoid freezing UI on very common words (e.g. "Allah")
          // if (results.length >= 50) return results;
        }
      }
    }
    return results;
  }

  String _normalizeArabic(String text) {
    return text
        .replaceAll(RegExp(r'[\u064B-\u065F]'), '') // Remove Tashkeel
        .replaceAll('أ', 'ا')
        .replaceAll('إ', 'ا')
        .replaceAll('آ', 'ا')
        .replaceAll('ى', 'ي')
        .replaceAll('ة', 'ه');
  }

  String _toArabic(int number) {
    const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    return number
        .toString()
        .split('')
        .map((digit) => arabicDigits[int.parse(digit)])
        .join('');
  }
}
