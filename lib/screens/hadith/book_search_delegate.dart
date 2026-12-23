import 'package:flutter/material.dart';

import 'package:islamic_app/models/hadith_models.dart';
import 'package:flutter/services.dart';
import 'package:share_plus/share_plus.dart';
import '../../services/favorite_hadith_storage.dart';

class BookSearchDelegate extends SearchDelegate {
  final List<Hadith> sourceHadiths;
  final List<HadithChapter> chapters;

  BookSearchDelegate({required this.sourceHadiths, required this.chapters});

  @override
  String? get searchFieldLabel => 'ابحث في هذا الكتاب...';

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
    return buildSuggestions(context);
  }

  @override
  Widget buildSuggestions(BuildContext context) {
    if (query.trim().isEmpty) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.manage_search, size: 80, color: Colors.grey[300]),
            const SizedBox(height: 16),
            Text(
              "ابحث برقم الحديث (مثال: 105)\nأو بكلمة من النص",
              textAlign: TextAlign.center,
              style: TextStyle(fontSize: 18, color: Colors.grey[600]),
            ),
          ],
        ),
      );
    }
    return _buildSearchResults(context);
  }

  Widget _buildSearchResults(BuildContext context) {
    final cleanQuery = _normalizeArabic(query);

    // Filter logic
    final results = sourceHadiths.where((hadith) {
      final cleanText = _normalizeArabic(hadith.text);
      final textMatch = cleanText.contains(cleanQuery);

      // Also search by hadith number (ID)
      final idMatch = hadith.number.toString().contains(query.trim());

      return textMatch || idMatch;
    }).toList();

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
          final hadith = results[index];

          final chapterName = chapters
              .firstWhere(
                (c) => c.id == hadith.chapterId,
                orElse: () => HadithChapter(id: 0, title: "-", hadiths: []),
              )
              .title;

          return BookSearchItem(
            key: ValueKey(
              "${hadith.chapterId}_${hadith.number}",
            ), // Fix recycling
            hadith: hadith,
            chapterName: chapterName,
            query: query,
            onTap: () => _showHadithDialog(context, hadith),
          );
        },
      ),
    );
  }

  String _normalizeArabic(String text) {
    // Remove diacritics
    String normalized = text.replaceAll(RegExp(r'[\u064B-\u065F]'), '');

    // Normalize Alef
    normalized = normalized.replaceAll(RegExp(r'[أإآ]'), 'ا');

    // Normalize Ta Marbuta -> Ha
    normalized = normalized.replaceAll('ة', 'ه');
    normalized = normalized.replaceAll('ى', 'ي');

    return normalized;
  }

  void _showHadithDialog(BuildContext context, Hadith hadith) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (context) => DraggableScrollableSheet(
        initialChildSize: 0.7,
        expand: false,
        builder: (context, scrollController) => Directionality(
          textDirection: TextDirection.rtl,
          child: Padding(
            padding: const EdgeInsets.all(24.0),
            child: ListView(
              controller: scrollController,
              children: [
                Center(
                  child: Container(
                    width: 40,
                    height: 4,
                    decoration: BoxDecoration(
                      color: Colors.grey[300],
                      borderRadius: BorderRadius.circular(2),
                    ),
                  ),
                ),
                const SizedBox(height: 24),
                // We reuse the basic content display
                SelectableText(
                  hadith.text,
                  style: const TextStyle(
                    fontFamily: 'Amiri',
                    fontSize: 22,
                    height: 1.8,
                  ),
                  textAlign: TextAlign.justify,
                ),
                const SizedBox(height: 40),
                Center(
                  child: Text(
                    "حديث رقم ${hadith.number}",
                    style: const TextStyle(
                      fontFamily: 'Tajawal',
                      color: Colors.grey,
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class BookSearchItem extends StatefulWidget {
  final Hadith hadith;
  final String chapterName;
  final String query;
  final VoidCallback onTap;

  const BookSearchItem({
    super.key,
    required this.hadith,
    required this.chapterName,
    required this.query,
    required this.onTap,
  });

  @override
  State<BookSearchItem> createState() => _BookSearchItemState();
}

class _BookSearchItemState extends State<BookSearchItem> {
  bool _isFavorite = false;

  @override
  void initState() {
    super.initState();
    _checkIfFavorite();
  }

  Future<void> _checkIfFavorite() async {
    final isFav = await FavoriteHadithStorage().isHadithFavorite(
      widget.hadith.text,
    );
    if (mounted) setState(() => _isFavorite = isFav);
  }

  Future<void> _toggleFavorite() async {
    final hadith = widget.hadith;
    final Map<String, dynamic> data = {
      'text': hadith.text,
      'narrator': hadith.narrator,
      'number': hadith.number,
      'source': widget.chapterName,
    };
    await FavoriteHadithStorage().toggleFavoriteHadith(data);
    await _checkIfFavorite();
  }

  void _shareContent() {
    final text = "${widget.hadith.text}\n\n(المصدر: ${widget.chapterName})";
    Share.share(text);
  }

  void _copyContent() {
    final text = "${widget.hadith.text}\n\n(المصدر: ${widget.chapterName})";
    Clipboard.setData(ClipboardData(text: text));
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('تم النسخ', textAlign: TextAlign.right)),
    );
  }

  @override
  Widget build(BuildContext context) {
    // Generate Regex for the current query to find match location
    final regex = _getSearchRegex(widget.query);
    final match = regex.firstMatch(widget.hadith.text);

    // If match found, extract snippet. Else fallback to start of text.
    String snippetText = widget.hadith.text;
    int matchStartInSnippet = -1;
    int matchEndInSnippet = -1;

    if (match != null) {
      final textLength = widget.hadith.text.length;
      final matchStart = match.start;
      final matchEnd = match.end;

      // Calculate context window (+/- 50 chars)
      int start = (matchStart - 50).clamp(0, textLength);
      int end = (matchEnd + 50).clamp(0, textLength);

      // Adjust to nearest space to avoid cutting words
      if (start > 0) {
        final lastSpace = widget.hadith.text.lastIndexOf(' ', start);
        if (lastSpace != -1) start = lastSpace + 1;
      }
      if (end < textLength) {
        final nextSpace = widget.hadith.text.indexOf(' ', end);
        if (nextSpace != -1) end = nextSpace;
      }

      snippetText = widget.hadith.text.substring(start, end);

      // Calculate relative position of match in the snippet for highlighting
      matchStartInSnippet = matchStart - start;
      matchEndInSnippet = matchEnd - start;

      // Add ellipsis if truncated
      if (start > 0) snippetText = "... $snippetText";
      if (end < textLength) snippetText = "$snippetText ...";

      // Adjust indices if ellipsis was added
      if (start > 0) {
        matchStartInSnippet += 4; // Length of "... "
        matchEndInSnippet += 4;
      }
    } else {
      if (snippetText.length > 100) {
        snippetText = "${snippetText.substring(0, 100)}...";
      }
    }

    return Card(
      margin: const EdgeInsets.only(bottom: 16),
      elevation: 2,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: InkWell(
        onTap: widget.onTap,
        borderRadius: BorderRadius.circular(12),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Header
              Row(
                children: [
                  CircleAvatar(
                    backgroundColor: Colors.teal,
                    radius: 14,
                    child: Text(
                      '${widget.hadith.number}',
                      style: const TextStyle(color: Colors.white, fontSize: 10),
                    ),
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      widget.chapterName,
                      style: TextStyle(
                        color: Colors.teal.shade700,
                        fontSize: 12,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 12),

              // Text with Highlight
              _buildHighlightedText(
                snippetText,
                matchStartInSnippet,
                matchEndInSnippet,
              ),

              const SizedBox(height: 12),
              const Divider(height: 1),

              // Action Buttons
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                children: [
                  IconButton(
                    icon: Icon(
                      _isFavorite ? Icons.favorite : Icons.favorite_border,
                      color: _isFavorite ? Colors.red : Colors.grey,
                      size: 20,
                    ),
                    onPressed: _toggleFavorite,
                    tooltip: "إضافة للمفضلة",
                  ),
                  IconButton(
                    icon: const Icon(Icons.copy, color: Colors.grey, size: 20),
                    onPressed: _copyContent,
                    tooltip: "نسخ",
                  ),
                  IconButton(
                    icon: const Icon(Icons.share, color: Colors.grey, size: 20),
                    onPressed: _shareContent,
                    tooltip: "مشاركة",
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildHighlightedText(
    String text,
    int highlightStart,
    int highlightEnd,
  ) {
    if (highlightStart == -1 || highlightEnd == -1) {
      return Text(
        text,
        maxLines: 3,
        overflow: TextOverflow.ellipsis,
        style: const TextStyle(fontFamily: 'Amiri', fontSize: 18, height: 1.6),
      );
    }

    // Safety check indices
    if (highlightStart < 0) highlightStart = 0;
    if (highlightEnd > text.length) highlightEnd = text.length;
    if (highlightStart > highlightEnd) highlightStart = highlightEnd;

    return RichText(
      text: TextSpan(
        style: const TextStyle(
          fontFamily: 'Amiri',
          fontSize: 18,
          height: 1.6,
          color: Colors.black,
        ),
        children: [
          TextSpan(text: text.substring(0, highlightStart)),
          TextSpan(
            text: text.substring(highlightStart, highlightEnd),
            style: const TextStyle(
              fontFamily: 'Amiri',
              color: Color(0xFFC62828), // Deep Red
              fontWeight: FontWeight.bold,
              backgroundColor: Color(0xFFFFEBEE), // Light Red BG
            ),
          ),
          TextSpan(text: text.substring(highlightEnd)),
        ],
      ),
      maxLines: 3,
      overflow: TextOverflow.ellipsis,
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
      pattern.write(r'[\u064B-\u065F]*');
    }
    return RegExp(pattern.toString());
  }

  String _normalizeArabic(String text) {
    String normalized = text.replaceAll(RegExp(r'[\u064B-\u065F]'), '');
    normalized = normalized.replaceAll(RegExp(r'[أإآ]'), 'ا');
    normalized = normalized.replaceAll('ة', 'ه');
    normalized = normalized.replaceAll('ى', 'ي');
    return normalized;
  }
}
