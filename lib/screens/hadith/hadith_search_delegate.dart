import 'package:flutter/material.dart';

import 'package:islamic_app/models/hadith_models.dart';
import 'package:flutter/foundation.dart'; // for compute
import 'package:islamic_app/services/hadith_service.dart';
import '../../services/hadith_download_manager.dart';
import 'package:flutter/services.dart';
import 'package:share_plus/share_plus.dart';
import '../../services/favorite_hadith_storage.dart';

class SearchResult {
  final Hadith hadith;
  final String bookTitle;
  final String chapterTitle;
  final HadithBook bookContext;

  SearchResult({
    required this.hadith,
    required this.bookTitle,
    required this.chapterTitle,
    required this.bookContext,
  });
}

class HadithSearchDelegate extends SearchDelegate {
  // Cache to avoid loading/parsing books repeatedly
  static final Map<String, HadithBook> _booksCache = {};

  @override
  String? get searchFieldLabel => 'ابحث في المكتبة الحديثية...';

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
    return _buildSearchList(context);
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
              "ابحث في جميع الكتب المحملة\nبدون تشكيل (مثال: انما الاعمال)",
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
    return _buildSearchList(context);
  }

  Widget _buildSearchList(BuildContext context) {
    final searchQuery = query;

    return FutureBuilder<List<SearchResult>>(
      future: searchAllBooks(searchQuery),
      builder: (context, snapshot) {
        if (snapshot.connectionState == ConnectionState.waiting) {
          return Column(
            children: [
              const LinearProgressIndicator(),
              Expanded(
                child: Center(
                  child: Text(
                    "جاري البحث في المصادر...",
                    style: const TextStyle(fontFamily: 'Tajawal'),
                  ),
                ),
              ),
            ],
          );
        } else if (snapshot.hasError) {
          return Center(child: Text("حدث خطأ في البحث: ${snapshot.error}"));
        } else if (!snapshot.hasData || snapshot.data!.isEmpty) {
          return Center(
            child: Text(
              "لا توجد نتائج لـ '$searchQuery'",
              style: const TextStyle(fontFamily: 'Tajawal', fontSize: 18),
            ),
          );
        }

        final results = snapshot.data!;
        return Directionality(
          textDirection: TextDirection.rtl,
          child: ListView.builder(
            padding: const EdgeInsets.all(16),
            itemCount: results.length,
            itemBuilder: (context, index) {
              final result = results[index];
              return HadithSearchItem(
                result: result,
                query: query,
                onTap: () => _showHadithDialog(context, result),
              );
            },
          ),
        );
      },
    );
  }

  Future<List<SearchResult>> searchAllBooks(String query) async {
    if (query.trim().isEmpty) return [];

    final activeBooks = await HadithDownloadManager.getActiveBooks();
    List<SearchResult> results = [];
    final normalizedQuery = normalizeArabic(query);

    for (var meta in activeBooks) {
      try {
        HadithBook book;
        if (_booksCache.containsKey(meta.id)) {
          book = _booksCache[meta.id]!;
        } else {
          final jsonString = await HadithDownloadManager.getBookContent(meta);
          final int bookId = meta.id == 'bukhari'
              ? 1
              : (meta.id == 'muslim' ? 2 : meta.id.hashCode);
          book = await compute(parseHadithBook, {
            'json': jsonString,
            'id': bookId,
          });
          _booksCache[meta.id] = book;
        }

        for (var chapter in book.chapters) {
          for (var hadith in chapter.hadiths) {
            final normalizedText = normalizeArabic(hadith.text);
            if (normalizedText.contains(normalizedQuery)) {
              results.add(
                SearchResult(
                  hadith: hadith,
                  bookTitle: book.title,
                  chapterTitle: chapter.title,
                  bookContext: book,
                ),
              );
            }
          }
        }
      } catch (e) {
        debugPrint("Error searching book ${meta.title}: $e");
      }
    }
    return results;
  }

  String normalizeArabic(String text) {
    String normalized = text.replaceAll(RegExp(r'[\u064B-\u065F]'), '');
    normalized = normalized.replaceAll(RegExp(r'[أإآ]'), 'ا');
    normalized = normalized.replaceAll('ة', 'ه');
    normalized = normalized.replaceAll('ى', 'ي');
    return normalized;
  }

  void _showHadithDialog(BuildContext context, SearchResult result) {
    final hadith = result.hadith;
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
                SelectableText(
                  hadith.text,
                  style: const TextStyle(
                    fontFamily: 'Amiri',
                    fontSize: 22,
                    height: 1.8,
                  ),
                  textAlign: TextAlign.justify,
                ),
                const SizedBox(height: 20),
                Text(
                  "المصدر: ${result.bookTitle}",
                  textAlign: TextAlign.center,
                  style: const TextStyle(
                    fontFamily: 'Tajawal',
                    fontWeight: FontWeight.bold,
                  ),
                ),
                Text(
                  result.chapterTitle,
                  textAlign: TextAlign.center,
                  style: const TextStyle(
                    fontFamily: 'Tajawal',
                    color: Colors.grey,
                  ),
                ),
                const SizedBox(height: 10),
                Text(
                  "رقم الحديث: ${hadith.number}",
                  textAlign: TextAlign.center,
                  style: const TextStyle(
                    fontFamily: 'Tajawal',
                    color: Colors.grey,
                    fontSize: 12,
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

class HadithSearchItem extends StatefulWidget {
  final SearchResult result;
  final String query;
  final VoidCallback onTap;

  const HadithSearchItem({
    super.key,
    required this.result,
    required this.query,
    required this.onTap,
  });

  @override
  State<HadithSearchItem> createState() => _HadithSearchItemState();
}

class _HadithSearchItemState extends State<HadithSearchItem> {
  bool _isFavorite = false;

  @override
  void initState() {
    super.initState();
    _checkFavoriteStatus();
  }

  Future<void> _checkFavoriteStatus() async {
    final isFav = await FavoriteHadithStorage().isHadithFavorite(
      widget.result.hadith.text,
    );
    if (mounted) {
      setState(() {
        _isFavorite = isFav;
      });
    }
  }

  Future<void> _toggleFavorite() async {
    final hadith = widget.result.hadith;
    final source = "${widget.result.bookTitle} • ${widget.result.chapterTitle}";

    final Map<String, dynamic> data = {
      'text': hadith.text,
      'narrator': hadith.narrator,
      'number': hadith.number,
      'source': source,
    };

    await FavoriteHadithStorage().toggleFavoriteHadith(data);

    // Refresh status
    await _checkFavoriteStatus();
  }

  void _shareContent() {
    final hadith = widget.result.hadith;
    final source = "${widget.result.bookTitle} • ${widget.result.chapterTitle}";
    final text =
        "${hadith.narrator ?? ''}\n\n${hadith.text}\n\n(المصدر: $source)";
    Share.share(text);
  }

  void _copyContent() {
    final hadith = widget.result.hadith;
    final source = "${widget.result.bookTitle} • ${widget.result.chapterTitle}";
    final text =
        "${hadith.narrator ?? ''}\n\n${hadith.text}\n\n(المصدر: $source)";
    Clipboard.setData(ClipboardData(text: text));
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('تم النسخ', textAlign: TextAlign.right)),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.only(bottom: 16),
      elevation: 2,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: Column(
        children: [
          ListTile(
            contentPadding: const EdgeInsets.all(16),
            leading: CircleAvatar(
              backgroundColor: const Color(0xFF00695C),
              radius: 18,
              child: Text(
                '${widget.result.hadith.number}',
                style: const TextStyle(color: Colors.white, fontSize: 12),
              ),
            ),
            title: _buildHighlightedText(
              widget.result.hadith.text,
              widget.query,
            ),
            subtitle: Padding(
              padding: const EdgeInsets.only(top: 8.0),
              child: Text(
                "${widget.result.bookTitle} • ${widget.result.chapterTitle}",
                style: TextStyle(
                  fontFamily: 'Tajawal',
                  fontSize: 12,
                  color: Colors.grey[600],
                ),
              ),
            ),
            onTap: widget.onTap,
          ),
          // Action Buttons Row
          Padding(
            padding: const EdgeInsets.fromLTRB(8, 0, 8, 8),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceAround,
              children: [
                IconButton(
                  icon: const Icon(Icons.copy, size: 20),
                  onPressed: _copyContent,
                  color: Colors.grey[700],
                  tooltip: "نسخ",
                ),
                IconButton(
                  icon: const Icon(Icons.share, size: 20),
                  onPressed: _shareContent,
                  color: Colors.grey[700],
                  tooltip: "مشاركة",
                ),
                IconButton(
                  icon: Icon(
                    _isFavorite ? Icons.favorite : Icons.favorite_border,
                    size: 20,
                  ),
                  onPressed: _toggleFavorite,
                  color: _isFavorite ? Colors.red : Colors.grey[700],
                  tooltip: "مفضلة",
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  // Highlight Logic
  Widget _buildHighlightedText(String text, String query) {
    final regex = _getSearchRegex(query);
    final match = regex.firstMatch(text);

    if (match == null) {
      return Text(
        text,
        maxLines: 3,
        overflow: TextOverflow.ellipsis,
        style: const TextStyle(fontFamily: 'Amiri', fontSize: 18, height: 1.6),
      );
    }

    final textLength = text.length;
    final matchStart = match.start;
    final matchEnd = match.end;

    int start = (matchStart - 50).clamp(0, textLength);
    int end = (matchEnd + 50).clamp(0, textLength);

    if (start > 0) {
      final lastSpace = text.lastIndexOf(' ', start);
      if (lastSpace != -1) start = lastSpace + 1;
    }
    if (end < textLength) {
      final nextSpace = text.indexOf(' ', end);
      if (nextSpace != -1) end = nextSpace;
    }

    String snippet = text.substring(start, end);
    int hlStart = matchStart - start;
    int hlEnd = matchEnd - start;

    if (start > 0) {
      snippet = "... $snippet";
      hlStart += 4;
      hlEnd += 4;
    }
    if (end < textLength) snippet = "$snippet ...";

    if (hlStart < 0) hlStart = 0;
    if (hlEnd > snippet.length) hlEnd = snippet.length;

    return RichText(
      text: TextSpan(
        style: const TextStyle(
          fontFamily: 'Amiri',
          fontSize: 18,
          height: 1.6,
          color: Colors.black,
        ),
        children: [
          TextSpan(text: snippet.substring(0, hlStart)),
          TextSpan(
            text: snippet.substring(hlStart, hlEnd),
            style: const TextStyle(
              fontFamily: 'Amiri',
              color: Color(0xFFC62828),
              fontWeight: FontWeight.bold,
              backgroundColor: Color(0xFFFFEBEE),
            ),
          ),
          TextSpan(text: snippet.substring(hlEnd)),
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
