import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'package:share_plus/share_plus.dart';
import 'package:islamic_app/services/favorite_hadith_storage.dart';

class HadithFavoritesScreen extends StatefulWidget {
  const HadithFavoritesScreen({super.key});

  @override
  State<HadithFavoritesScreen> createState() => _HadithFavoritesScreenState();
}

class _HadithFavoritesScreenState extends State<HadithFavoritesScreen> {
  List<Map<String, dynamic>> _favorites = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadFavorites();
  }

  Future<void> _loadFavorites() async {
    setState(() {
      _isLoading = true;
    });
    try {
      final favs = await FavoriteHadithStorage().getFavoriteHadiths();
      setState(() {
        _favorites = favs.reversed.toList(); // Show newest first
        _isLoading = false;
      });
    } catch (e) {
      debugPrint("Error loading favorites: $e");
      setState(() {
        _isLoading = false;
      });
    }
  }

  Future<void> _deleteFavorite(Map<String, dynamic> item) async {
    await FavoriteHadithStorage().toggleFavoriteHadith(item);
    _loadFavorites();
    if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: const Text(
            'تم الحذف من المفضلة',
            style: TextStyle(fontFamily: 'Tajawal'),
          ),
          duration: const Duration(seconds: 1),
        ),
      );
    }
  }

  void _copyToClipboard(String text) {
    Clipboard.setData(ClipboardData(text: text));
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: const Text(
          'تم نسخ النص',
          style: TextStyle(fontFamily: 'Tajawal'),
        ),
        duration: const Duration(seconds: 1),
      ),
    );
  }

  void _shareContent(String text) {
    Share.share(text);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text(
          'الأحاديث المفضلة',
          style: TextStyle(fontFamily: 'Tajawal'),
        ),
        centerTitle: true,
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : _favorites.isEmpty
          ? Center(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  const Icon(
                    Icons.favorite_border,
                    size: 64,
                    color: Colors.grey,
                  ),
                  const SizedBox(height: 16),
                  Text(
                    'لا توجد أحاديث مفضلة',
                    style: const TextStyle(
                      fontFamily: 'Tajawal',
                      fontSize: 18,
                      color: Colors.grey,
                    ),
                  ),
                ],
              ),
            )
          : ListView.builder(
              padding: const EdgeInsets.all(12),
              itemCount: _favorites.length,
              itemBuilder: (context, index) {
                final item = _favorites[index];
                final String text = item['text'] ?? '';
                final String source = item['source'] ?? '';
                // Some hadiths might have detailed 'narrator' or 'number' too
                // but we focus on text and source/title.

                return Card(
                  margin: const EdgeInsets.only(bottom: 12),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                  ),
                  elevation: 2,
                  child: Padding(
                    padding: const EdgeInsets.all(16),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        // Header: Source / Title with Number Badge
                        Row(
                          children: [
                            if (item['number'] != null)
                              Container(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 8,
                                  vertical: 4,
                                ),
                                decoration: BoxDecoration(
                                  color: Theme.of(context).primaryColor,
                                  borderRadius: BorderRadius.circular(8),
                                ),
                                child: Text(
                                  '#${item['number']}',
                                  style: const TextStyle(
                                    fontFamily: 'Tajawal',
                                    color: Colors.white,
                                    fontWeight: FontWeight.bold,
                                    fontSize: 14,
                                  ),
                                ),
                              ),
                            const SizedBox(width: 8),
                            Expanded(
                              child: Text(
                                source,
                                style: TextStyle(
                                  fontFamily: 'Amiri',
                                  fontSize: 18,
                                  fontWeight: FontWeight.w800,
                                  color: Theme.of(context).primaryColor,
                                ),
                                textAlign: TextAlign.center,
                              ),
                            ),
                          ],
                        ),
                        if (source.isNotEmpty) const Divider(),

                        // Body: Hadith Text
                        SelectableText(
                          text,
                          style: const TextStyle(
                            fontFamily: 'Amiri',
                            fontSize: 24,
                            height: 2.0,
                            color: Colors.black87,
                          ),
                          textAlign: TextAlign.justify,
                          textDirection: TextDirection.rtl,
                        ),
                        const SizedBox(height: 12),

                        // Actions
                        Row(
                          mainAxisAlignment: MainAxisAlignment.end,
                          children: [
                            IconButton(
                              icon: const Icon(Icons.copy, size: 20),
                              onPressed: () => _copyToClipboard(text),
                              tooltip: 'نسخ',
                            ),
                            IconButton(
                              icon: const Icon(Icons.share, size: 20),
                              onPressed: () => _shareContent(text),
                              tooltip: 'مشاركة',
                            ),
                            IconButton(
                              icon: const Icon(
                                Icons.delete_outline,
                                color: Colors.red,
                              ),
                              onPressed: () => _deleteFavorite(item),
                              tooltip: 'حذف',
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                );
              },
            ),
    );
  }
}
