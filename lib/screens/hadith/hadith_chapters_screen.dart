import 'package:flutter/material.dart';

import 'package:islamic_app/models/hadith_models.dart';
import 'package:islamic_app/screens/hadith/hadith_list_screen.dart';

import 'package:islamic_app/screens/hadith/book_search_delegate.dart';
import '../../services/hadith_download_manager.dart';

class HadithChaptersScreen extends StatefulWidget {
  final HadithBook book;
  final String bookId;

  const HadithChaptersScreen({
    super.key,
    required this.book,
    required this.bookId,
  });

  @override
  State<HadithChaptersScreen> createState() => _HadithChaptersScreenState();
}

class _HadithChaptersScreenState extends State<HadithChaptersScreen> {
  final ScrollController _scrollController = ScrollController();

  @override
  void dispose() {
    _scrollController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(widget.book.title),
        centerTitle: true,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: () => Navigator.of(context).pop(),
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.search),
            onPressed: () {
              // Flatten all hadiths from all chapters
              final allHadiths = widget.book.chapters
                  .expand((c) => c.hadiths)
                  .toList();

              showSearch(
                context: context,
                delegate: BookSearchDelegate(
                  sourceHadiths: allHadiths,
                  chapters: widget.book.chapters,
                ),
              );
            },
          ),
          if (widget.bookId != 'bukhari')
            PopupMenuButton<String>(
              onSelected: (value) async {
                if (value == 'delete') {
                  final confirmed = await showDialog<bool>(
                    context: context,
                    builder: (ctx) => AlertDialog(
                      title: const Text('حذف الكتاب'),
                      content: Text(
                        'هل أنت متأكد من حذف ${widget.book.title}؟',
                      ),
                      actions: [
                        TextButton(
                          onPressed: () => Navigator.pop(ctx, false),
                          child: const Text('إلغاء'),
                        ),
                        TextButton(
                          onPressed: () => Navigator.pop(ctx, true),
                          child: const Text(
                            'حذف',
                            style: TextStyle(color: Colors.red),
                          ),
                        ),
                      ],
                    ),
                  );

                  if (confirmed == true) {
                    await HadithDownloadManager.deleteBook(widget.bookId);
                    if (context.mounted) {
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(content: Text('تم حذف الكتاب')),
                      );
                      Navigator.pop(
                        context,
                        true,
                      ); // Return true to indicate change
                    }
                  }
                }
              },
              itemBuilder: (context) => [
                const PopupMenuItem(
                  value: 'delete',
                  child: Row(
                    children: [
                      Icon(Icons.delete, color: Colors.red),
                      SizedBox(width: 8),
                      Text('حذف الكتاب', style: TextStyle(color: Colors.red)),
                    ],
                  ),
                ),
              ],
            ),
        ],
      ),
      body: Directionality(
        textDirection: TextDirection.rtl,
        child: Scrollbar(
          controller: _scrollController,
          thumbVisibility: true,
          thickness: 8.0,
          radius: const Radius.circular(8),
          interactive: true, // Allows dragging
          child: ListView.builder(
            controller: _scrollController, // Link controller
            padding: const EdgeInsets.only(right: 4), // Space for scrollbar
            itemCount: widget.book.chapters.length,
            itemBuilder: (context, index) {
              final chapter = widget.book.chapters[index];
              return _buildChapterTile(context, chapter, index);
            },
          ),
        ),
      ),
    );
  }

  Widget _buildChapterTile(
    BuildContext context,
    HadithChapter chapter,
    int index,
  ) {
    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      elevation: 2,
      child: ListTile(
        leading: CircleAvatar(
          backgroundColor: Theme.of(context).primaryColor,
          foregroundColor: Colors.white,
          child: Text(
            '${index + 1}',
            style: const TextStyle(
              fontFamily: 'Tajawal',
              fontWeight: FontWeight.bold,
            ),
          ),
        ),
        title: Text(
          chapter.title,
          style: const TextStyle(
            fontFamily: 'Amiri',
            fontSize: 20,
            fontWeight: FontWeight.bold,
          ),
        ),
        subtitle: Text(
          '${chapter.hadiths.length} حديث',
          style: const TextStyle(fontFamily: 'Tajawal', fontSize: 14),
        ),
        trailing: const Icon(Icons.arrow_forward_ios, size: 16),
        onTap: () {
          Navigator.push(
            context,
            MaterialPageRoute(
              builder: (context) => HadithListScreen(
                chapter: chapter,
                bookTitle: widget.book.title,
              ),
            ),
          );
        },
      ),
    );
  }
}
