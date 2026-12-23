import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'package:islamic_app/models/hadith_models.dart';
import 'package:islamic_app/services/favorite_hadith_storage.dart';
import 'package:share_plus/share_plus.dart';

class HadithListScreen extends StatefulWidget {
  final HadithChapter chapter;
  final String? bookTitle;

  const HadithListScreen({super.key, required this.chapter, this.bookTitle});

  @override
  State<HadithListScreen> createState() => _HadithListScreenState();
}

class _HadithListScreenState extends State<HadithListScreen> {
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
        title: Text(widget.chapter.title),
        centerTitle: true,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          iconSize: 30.0,
          onPressed: () => Navigator.of(context).pop(),
        ),
      ),
      body: Directionality(
        textDirection: TextDirection.rtl,
        child: Scrollbar(
          controller: _scrollController,
          thumbVisibility: true,
          thickness: 8.0,
          radius: const Radius.circular(8),
          interactive: true,
          child: ListView.builder(
            controller: _scrollController,
            padding: const EdgeInsets.fromLTRB(
              16,
              16,
              20,
              16,
            ), // Extra right padding for scrollbar
            itemCount: widget.chapter.hadiths.length,
            itemBuilder: (context, index) {
              final hadith = widget.chapter.hadiths[index];
              return HadithCardWidget(
                hadith: hadith,
                chapterTitle: widget.chapter.title,
                bookTitle: widget.bookTitle,
              );
            },
          ),
        ),
      ),
    );
  }
}

class HadithCardWidget extends StatefulWidget {
  final Hadith hadith;
  final String chapterTitle;
  final String? bookTitle;

  const HadithCardWidget({
    super.key,
    required this.hadith,
    required this.chapterTitle,
    this.bookTitle,
  });

  @override
  State<HadithCardWidget> createState() => _HadithCardWidgetState();
}

class _HadithCardWidgetState extends State<HadithCardWidget> {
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
    if (mounted) {
      setState(() {
        _isFavorite = isFav;
      });
    }
  }

  Future<void> _toggleFavorite() async {
    final Map<String, dynamic> data = {
      'text': widget.hadith.text,
      'narrator': widget.hadith.narrator,
      'number': widget.hadith.number,
      'source': widget.bookTitle != null
          ? '${widget.bookTitle} • ${widget.chapterTitle}'
          : widget.chapterTitle,
    };

    await FavoriteHadithStorage().toggleFavoriteHadith(data);
    await _checkIfFavorite();

    if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            _isFavorite ? 'تم الإضافة للمفضلة' : 'تم الحذف من المفضلة',
            style: const TextStyle(fontFamily: 'Tajawal'),
          ),
          duration: const Duration(seconds: 1),
        ),
      );
    }
  }

  String _formatHadithForShare() {
    final source = widget.bookTitle != null
        ? '${widget.bookTitle} • ${widget.chapterTitle}'
        : widget.chapterTitle;
    return "${widget.hadith.narrator ?? ''}\n\n${widget.hadith.text}\n\n(رقم: ${widget.hadith.number} - المصدر: $source)";
  }

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.only(bottom: 24),
      elevation: 4,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      child: Stack(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(20, 40, 20, 20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                if (widget.hadith.narrator != null &&
                    widget.hadith.narrator!.isNotEmpty) ...[
                  Text(
                    widget.hadith.narrator!,
                    style: TextStyle(
                      fontFamily: 'Amiri',
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                      color: Theme.of(context).primaryColor,
                    ),
                  ),
                  const Divider(height: 24, thickness: 1),
                ],
                SelectableText(
                  widget.hadith.text,
                  style: const TextStyle(
                    fontFamily: 'Amiri',
                    fontSize: 22,
                    height: 1.8,
                    color: Colors.black87,
                  ),
                  textAlign: TextAlign.justify,
                ),
                const SizedBox(height: 24),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceAround,
                  children: [
                    IconButton(
                      icon: const Icon(Icons.copy),
                      tooltip: "نسخ",
                      color: Theme.of(context).primaryColor,
                      onPressed: () {
                        Clipboard.setData(
                          ClipboardData(text: _formatHadithForShare()),
                        );
                        ScaffoldMessenger.of(context).showSnackBar(
                          const SnackBar(
                            content: Text(
                              'تم نسخ الحديث',
                              textAlign: TextAlign.right,
                            ),
                          ),
                        );
                      },
                    ),
                    IconButton(
                      icon: const Icon(Icons.share),
                      tooltip: "مشاركة",
                      color: Theme.of(context).primaryColor,
                      onPressed: () {
                        SharePlus.instance.share(
                          ShareParams(text: _formatHadithForShare()),
                        );
                      },
                    ),
                    IconButton(
                      icon: Icon(
                        _isFavorite ? Icons.favorite : Icons.favorite_border,
                      ),
                      tooltip: _isFavorite
                          ? "إزالة من المفضلة"
                          : "إضافة للمفضلة",
                      color: _isFavorite
                          ? Colors.red
                          : Theme.of(context).primaryColor,
                      onPressed: _toggleFavorite,
                    ),
                  ],
                ),
              ],
            ),
          ),
          Positioned(
            top: 12,
            left: 12,
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
              decoration: BoxDecoration(
                color: const Color(0xFF00695C),
                borderRadius: BorderRadius.circular(20),
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withValues(alpha: 0.1),
                    blurRadius: 4,
                    offset: const Offset(0, 2),
                  ),
                ],
              ),
              child: Text(
                '#${widget.hadith.number}',
                style: const TextStyle(
                  fontFamily: 'Tajawal',
                  color: Colors.white,
                  fontWeight: FontWeight.bold,
                  fontSize: 14,
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
