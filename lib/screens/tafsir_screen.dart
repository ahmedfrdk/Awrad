import 'package:flutter/material.dart';

import 'package:quran/quran.dart' as quran;
import '../services/tafsir_service.dart';

class TafsirScreen extends StatefulWidget {
  final int surahNumber;
  final String surahName;
  final int? filterPageNumber;

  const TafsirScreen({
    super.key,
    required this.surahNumber,
    required this.surahName,
    this.filterPageNumber,
  });

  @override
  State<TafsirScreen> createState() => _TafsirScreenState();
}

class _TafsirScreenState extends State<TafsirScreen> {
  final ScrollController _scrollController = ScrollController();

  @override
  void dispose() {
    _scrollController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    String title = "تفسير سورة ${widget.surahName}";
    if (widget.filterPageNumber != null) {
      title = "تفسير الصفحة ${widget.filterPageNumber}";
    }

    return Scaffold(
      appBar: AppBar(
        title: Text(
          title,
          style: const TextStyle(
            fontFamily: 'Tajawal',
            fontWeight: FontWeight.bold,
          ),
        ),
        centerTitle: true,
        backgroundColor: const Color(0xFF00695C),
        foregroundColor: Colors.white,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          iconSize: 30.0,
          onPressed: () => Navigator.of(context).pop(),
        ),
      ),
      backgroundColor: const Color(0xFFFFF9F0), // Creamy background
      body: FutureBuilder<List<Map<String, dynamic>>>(
        future: TafsirService().getSurahTafsir(widget.surahNumber),
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return const Center(child: CircularProgressIndicator());
          }
          if (snapshot.hasError) {
            return Center(
              child: Text(
                "خطأ في تحميل التفسير",
                style: const TextStyle(
                  fontFamily: 'Tajawal',
                  color: Colors.red,
                ),
              ),
            );
          }

          List<Map<String, dynamic>> data = snapshot.data ?? [];

          // FILTERING LOGIC
          if (widget.filterPageNumber != null) {
            data = data.where((item) {
              int ayah = item['ayah'];
              int page = quran.getPageNumber(widget.surahNumber, ayah);
              return page == widget.filterPageNumber;
            }).toList();
          }

          if (data.isEmpty) {
            return const Center(child: Text("لا توجد بيانات لهذا الجزء"));
          }

          return Scrollbar(
            controller: _scrollController,
            thumbVisibility: true,
            interactive: true,
            thickness: 8.0,
            radius: const Radius.circular(8),
            child: ListView.separated(
              controller: _scrollController,
              padding: const EdgeInsets.all(16),
              itemCount: data.length,
              separatorBuilder: (ctx, i) =>
                  const Divider(thickness: 1, height: 32),
              itemBuilder: (context, index) {
                final item = data[index];
                return Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    // Ayah Header
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 12,
                        vertical: 6,
                      ),
                      margin: const EdgeInsets.only(bottom: 8),
                      decoration: BoxDecoration(
                        color: const Color(0xFFE0F2F1),
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: Text(
                        "الآية ${item['ayah']}",
                        style: const TextStyle(
                          fontFamily: 'Tajawal',
                          fontWeight: FontWeight.bold,
                          color: Color(0xFF00695C),
                        ),
                        textAlign: TextAlign.right,
                      ),
                    ),

                    // Ayah Text
                    Directionality(
                      textDirection: TextDirection.rtl,
                      child: Text(
                        item['ayah_text'],
                        textAlign: TextAlign.center,
                        style: const TextStyle(
                          fontFamily: 'UthmanTaha',
                          fontSize: 22,
                          height: 1.6,
                          color: Colors.black,
                        ),
                      ),
                    ),
                    const SizedBox(height: 12),
                    // Tafsir Text
                    Directionality(
                      textDirection: TextDirection.rtl,
                      child: Text(
                        item['tafsir_text'],
                        textAlign: TextAlign.justify,
                        style: const TextStyle(
                          fontFamily: 'Amiri',
                          fontSize: 18,
                          height: 1.6,
                          color: Colors.black87,
                        ),
                      ),
                    ),
                  ],
                );
              },
            ),
          );
        },
      ),
    );
  }
}
