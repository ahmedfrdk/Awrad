import 'package:flutter/material.dart';

import 'package:flutter/foundation.dart';
import 'package:islamic_app/screens/hadith/hadith_chapters_screen.dart';
import 'package:islamic_app/services/hadith_service.dart';
import 'package:islamic_app/screens/hadith/hadith_search_delegate.dart';
import '../../services/hadith_download_manager.dart';
import 'package:islamic_app/screens/hadith/hadith_favorites_screen.dart';
import '../../utils/toast_service.dart';

class HadithLibraryScreen extends StatefulWidget {
  const HadithLibraryScreen({super.key});

  @override
  State<HadithLibraryScreen> createState() => _HadithLibraryScreenState();
}

class _HadithLibraryScreenState extends State<HadithLibraryScreen> {
  late Future<List<BookMeta>> _booksFuture;

  @override
  void initState() {
    super.initState();
    _refreshBooks();
  }

  void _refreshBooks() {
    setState(() {
      _booksFuture = HadithDownloadManager.getActiveBooks();
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF5F7F9),
      appBar: AppBar(
        backgroundColor: const Color(0xFF004D40),
        title: const Text(
          'المكتبة الحديثية',
          style: TextStyle(
            fontFamily: 'Tajawal',
            fontWeight: FontWeight.bold,
            fontSize: 24,
            color: Color(0xFFFFD700),
          ),
        ),
        centerTitle: true,
        elevation: 0,
        iconTheme: const IconThemeData(color: Colors.white),
        actions: [
          IconButton(
            icon: const Icon(Icons.favorite),
            onPressed: () {
              Navigator.push(
                context,
                MaterialPageRoute(
                  builder: (context) => const HadithFavoritesScreen(),
                ),
              );
            },
          ),
          IconButton(
            icon: const Icon(Icons.search_rounded),
            onPressed: () {
              showSearch(context: context, delegate: HadithSearchDelegate());
            },
          ),
        ],
      ),
      body: Directionality(
        textDirection: TextDirection.rtl,
        child: FutureBuilder<List<BookMeta>>(
          future: _booksFuture,
          builder: (context, snapshot) {
            if (snapshot.connectionState == ConnectionState.waiting) {
              return const Center(child: CircularProgressIndicator());
            } else if (snapshot.hasError) {
              return Center(
                child: Text(
                  'حدث خطأ أثناء تحميل المكتبة',
                  style: const TextStyle(
                    fontFamily: 'Tajawal',
                    color: Colors.red,
                  ),
                ),
              );
            } else if (!snapshot.hasData || snapshot.data!.isEmpty) {
              return Center(
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Icon(
                      Icons.menu_book_rounded,
                      size: 80,
                      color: Colors.grey.withValues(alpha: 0.3),
                    ),
                    const SizedBox(height: 16),
                    Text(
                      'المكتبة فارغة، أضف كتباً الآن',
                      style: TextStyle(
                        fontFamily: 'Tajawal',
                        fontSize: 18,
                        color: Colors.grey[600],
                      ),
                    ),
                  ],
                ),
              );
            }

            final books = snapshot.data!;
            return GridView.builder(
              padding: const EdgeInsets.fromLTRB(16, 16, 16, 80),
              gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount: 2,
                crossAxisSpacing: 16,
                mainAxisSpacing: 16,
                childAspectRatio: 0.85,
              ),
              itemCount: books.length,
              itemBuilder: (context, index) {
                return _buildBookCard(books[index]);
              },
            );
          },
        ),
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () async {
          await showModalBottomSheet(
            context: context,
            isScrollControlled: true,
            builder: (ctx) => const DownloadSheet(),
          );
          _refreshBooks();
        },
        backgroundColor: const Color(0xFF004D40),
        elevation: 4,
        child: const Icon(Icons.download_rounded, color: Colors.white),
      ),
    );
  }

  Widget _buildBookCard(BookMeta book) {
    return Container(
      decoration: BoxDecoration(
        // ✅ تدرج لوني متجانس من عائلة الأخضر الزمردي
        gradient: const LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [
            Color(0xFFE8F5E9), // أخضر نعناعي فاتح جداً
            Color(0xFFB2DFDB), // أخضر مائي هادئ ليتماشى مع لون النص
          ],
        ),
        borderRadius: BorderRadius.circular(20),
        boxShadow: [
          BoxShadow(
            color: const Color(
              0xFF004D40,
            ).withValues(alpha: 0.1), // ظل مشتق من لون التطبيق
            blurRadius: 10,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          borderRadius: BorderRadius.circular(20),
          onTap: () => _openBook(book),
          child: Stack(
            children: [
              // العلامة المائية (Watermark) بلون أغمق قليلاً لتظهر مع التدرج
              Positioned(
                bottom: -20,
                left: -20,
                child: Icon(
                  Icons.menu_book_rounded,
                  size: 110,
                  color: const Color(0xFF004D40).withValues(alpha: 0.05),
                ),
              ),

              // محتوى البطاقة
              Padding(
                padding: const EdgeInsets.all(12.0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    if (!book.isAsset)
                      Align(
                        alignment: Alignment.topRight,
                        child: PopupMenuButton<String>(
                          icon: Icon(
                            Icons.more_vert_rounded,
                            color: const Color(
                              0xFF004D40,
                            ).withValues(alpha: 0.5),
                          ),
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(12),
                          ),
                          onSelected: (value) async {
                            if (value == 'delete') {
                              final confirmed = await showDialog<bool>(
                                context: context,
                                builder: (ctx) => AlertDialog(
                                  title: const Text(
                                    'حذف الكتاب',
                                    style: TextStyle(fontFamily: 'Tajawal'),
                                  ),
                                  content: Text(
                                    'هل أنت متأكد من حذف ${book.title}؟',
                                    style: const TextStyle(
                                      fontFamily: 'Tajawal',
                                    ),
                                  ),
                                  actions: [
                                    TextButton(
                                      onPressed: () =>
                                          Navigator.pop(ctx, false),
                                      child: const Text(
                                        'إلغاء',
                                        style: TextStyle(fontFamily: 'Tajawal'),
                                      ),
                                    ),
                                    TextButton(
                                      onPressed: () => Navigator.pop(ctx, true),
                                      child: const Text(
                                        'حذف',
                                        style: TextStyle(
                                          color: Colors.red,
                                          fontFamily: 'Tajawal',
                                        ),
                                      ),
                                    ),
                                  ],
                                ),
                              );

                              if (confirmed == true) {
                                await HadithDownloadManager.deleteBook(book.id);
                                if (context.mounted) {
                                  _refreshBooks();
                                  ScaffoldMessenger.of(context).showSnackBar(
                                    const SnackBar(
                                      content: Text(
                                        'تم حذف الكتاب',
                                        style: TextStyle(fontFamily: 'Tajawal'),
                                      ),
                                    ),
                                  );
                                }
                              }
                            }
                          },
                          itemBuilder: (context) => [
                            const PopupMenuItem(
                              value: 'delete',
                              child: Row(
                                children: [
                                  Icon(
                                    Icons.delete_outline_rounded,
                                    color: Colors.red,
                                    size: 20,
                                  ),
                                  SizedBox(width: 8),
                                  Text(
                                    'حذف الكتاب',
                                    style: TextStyle(
                                      fontFamily: 'Tajawal',
                                      color: Colors.red,
                                      fontWeight: FontWeight.bold,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                      )
                    else
                      const SizedBox(height: 24),
                    const Spacer(),
                    Text(
                      book.title,
                      textAlign: TextAlign.center,
                      style: const TextStyle(
                        fontFamily: 'Tajawal',
                        fontSize: 20,
                        fontWeight: FontWeight.bold,
                        color: Color(0xFF004D40), // الأخضر الزمردي الداكن
                        height: 1.4,
                      ),
                    ),
                    const Spacer(flex: 2),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Future<void> _openBook(BookMeta meta) async {
    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (ctx) => const Center(child: CircularProgressIndicator()),
    );

    try {
      final jsonString = await HadithDownloadManager.getBookContent(meta);

      final int bookId = meta.id == 'bukhari'
          ? 1
          : (meta.id == 'muslim' ? 2 : meta.id.hashCode);

      final hadithBook = await compute(parseHadithBook, {
        'json': jsonString,
        'id': bookId,
      });

      if (mounted) {
        Navigator.pop(context); // Hide loading
        final result = await Navigator.push(
          context,
          MaterialPageRoute(
            builder: (context) =>
                HadithChaptersScreen(book: hadithBook, bookId: meta.id),
          ),
        );

        if (result == true && mounted) {
          _refreshBooks();
        }
      }
    } catch (e) {
      if (mounted) {
        Navigator.pop(context); // Hide loading
        if (e.toString().contains("لا يوجد اتصال") ||
            e.toString().contains("SocketException")) {
          showNoInternetToast(context);
        } else {
          showToast(context, 'خطأ في فتح الكتاب: $e', isError: true);
        }
      }
    }
  }
}

class DownloadSheet extends StatefulWidget {
  const DownloadSheet({super.key});

  @override
  State<DownloadSheet> createState() => _DownloadSheetState();
}

class _DownloadSheetState extends State<DownloadSheet> {
  final Map<String, double> _downloadProgress = {};
  final Map<String, String> _fileSizes = {};

  @override
  void initState() {
    super.initState();
    _loadFileSizes();
  }

  Future<void> _loadFileSizes() async {
    for (var book in HadithDownloadManager.books) {
      if (!book.isAsset && book.downloadUrl.isNotEmpty) {
        try {
          final size = await HadithDownloadManager.getFileSize(
            book.downloadUrl,
          );
          if (mounted) {
            setState(() {
              _fileSizes[book.id] = size;
            });
          }
        } catch (_) {}
      }
    }
  }

  Future<void> _startDownload(BookMeta book) async {
    setState(() {
      _downloadProgress[book.id] = 0.0;
    });

    try {
      await HadithDownloadManager.downloadBookWithProgress(book, (progress) {
        if (mounted) {
          setState(() {
            _downloadProgress[book.id] = progress;
          });
        }
      });
      if (mounted) {
        setState(() {
          _downloadProgress.remove(book.id);
        });
        showToast(context, 'تم تحميل ${book.title} بنجاح');
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _downloadProgress.remove(book.id);
        });
        if (e.toString().contains("لا يوجد اتصال") ||
            e.toString().contains("SocketException") ||
            e.toString().contains("مهلة")) {
          showNoInternetToast(context);
        } else {
          showToast(context, 'فشل التحميل: $e', isError: true);
        }
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      height: MediaQuery.of(context).size.height * 0.7,
      child: Column(
        children: [
          const Text(
            "مكتبة الأحاديث",
            style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 10),
          Expanded(
            child: ListView.builder(
              itemCount: HadithDownloadManager.books.length,
              itemBuilder: (ctx, index) {
                final book = HadithDownloadManager.books[index];
                return FutureBuilder<bool>(
                  future: HadithDownloadManager.isBookAvailable(book),
                  builder: (ctx, snapshot) {
                    final isAvailable = snapshot.data ?? false;
                    final isDownloading = _downloadProgress.containsKey(
                      book.id,
                    );
                    final progress = _downloadProgress[book.id] ?? 0.0;
                    final size =
                        _fileSizes[book.id] ?? (book.isAsset ? "مدمج" : "...");

                    return ListTile(
                      title: Text(book.title),
                      subtitle: Text(
                        isAvailable ? "تم التحميل" : "الحجم: $size",
                      ),
                      trailing: isAvailable
                          ? const Icon(Icons.check_circle, color: Colors.green)
                          : isDownloading
                          ? SizedBox(
                              width: 24,
                              height: 24,
                              child: CircularProgressIndicator(
                                value: progress,
                                strokeWidth: 2,
                              ),
                            )
                          : IconButton(
                              icon: const Icon(Icons.download_rounded),
                              onPressed: () => _startDownload(book),
                            ),
                    );
                  },
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}
