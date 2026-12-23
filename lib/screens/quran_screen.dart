import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../services/quran_service.dart';
import '../services/audio_service.dart';
import '../models/surah.dart';
import 'quran_reading_screen.dart';
import 'package:quran/quran.dart' as quran;
import '../delegates/quran_search_delegate.dart';
import '../utils/top_toast.dart';
import '../widgets/download_bottom_sheet.dart';
import '../services/download_service.dart';
import 'tafsir_screen.dart';
import 'downloaded_surahs_screen.dart';
import '../widgets/audio_player_widget.dart';
import '../utils/toast_service.dart';

class QuranScreen extends StatefulWidget {
  const QuranScreen({super.key});

  @override
  State<QuranScreen> createState() => _QuranScreenState();
}

class _QuranScreenState extends State<QuranScreen>
    with SingleTickerProviderStateMixin {
  // FIX: Use Singleton Instance instead of Provider
  final AudioService _audioService = AudioService();

  // Floating Player State (Position only)

  // Animation Controller for Sliding Effect
  late AnimationController _animationController;

  @override
  void initState() {
    super.initState();
    _animationController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 300),
    );

    // Persistence Check
    if (_audioService.currentSurah != null) {
      _animationController.value = 1.0;
    }

    _loadReciterCounts();
  }

  // Track download counts per reciter
  final Map<String, int> _reciterCounts = {};

  Future<void> _loadReciterCounts() async {
    for (var reciter in AudioService.surahReciters) {
      int count = await DownloadService().getDownloadedSurahCount(reciter.id);
      if (mounted) {
        setState(() {
          _reciterCounts[reciter.id] = count;
        });
      }
    }
  }

  @override
  void dispose() {
    _animationController.dispose();
    super.dispose();
  }

  // Add listeners to AudioService specific for Player UI updates if needed
  // Note: StreamBuilders in _buildFloatingPlayer handle the updates naturally

  @override
  Widget build(BuildContext context) {
    return DefaultTabController(
      length: 3,
      child: Scaffold(
        appBar: AppBar(
          title: const Text('القرآن الكريم'),
          actions: [
            IconButton(
              icon: const Icon(Icons.search),
              onPressed: () {
                showSearch(context: context, delegate: QuranSearchDelegate());
              },
            ),
          ],
          bottom: TabBar(
            // Visual Overhaul: Strong Color (Gold) and Visible Grey
            labelColor: const Color(0xFFFFD700), // Gold
            unselectedLabelColor: Colors.white70,
            indicatorColor: const Color(0xFFFFD700),
            labelStyle: const TextStyle(
              fontFamily: 'Tajawal',
              fontWeight: FontWeight.bold,
              fontSize: 16,
            ),
            unselectedLabelStyle: const TextStyle(
              fontFamily: 'Tajawal',
              fontSize: 16,
            ),
            tabs: const [
              Tab(text: "السور"),
              Tab(text: "الصفحات"),
              Tab(text: "التنزيلات"),
            ],
          ),
        ),
        body: Stack(
          children: [
            TabBarView(
              children: [
                _buildSurahList(context),
                _buildPageList(context),
                _buildDownloadsReciterList(context), // <--- New List
              ],
            ),
            _buildFloatingPlayer(), // <--- Floating Player on top
          ],
        ),
      ),
    );
  }

  Widget _buildFloatingPlayer() {
    return AudioPlayerWidget(
      animationController: _animationController,
      onClose: () {
        _animationController.reverse(); // Animate out
        _audioService.stop();
      },
    );
  }

  // 1. Reciter Selection Sheet
  void _showReciterSelection(Function() onPlayConfirmed, {int? surahNumber}) {
    showModalBottomSheet(
      context: context,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (ctx) => Container(
        padding: const EdgeInsets.all(16),
        height: 400,
        child: Column(
          children: [
            const Text(
              "اختر القارئ",
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 10),
            Expanded(
              child: ListView.builder(
                itemCount: AudioService.surahReciters.length,
                itemBuilder: (ctx, i) {
                  final reciter = AudioService.surahReciters[i];

                  return FutureBuilder<bool>(
                    future: surahNumber != null
                        ? DownloadService().isSurahDownloaded(
                            reciter.id,
                            surahNumber,
                          )
                        : Future.value(false),
                    builder: (context, snapshot) {
                      final isDownloaded = snapshot.data ?? false;

                      return ListTile(
                        title: Row(
                          children: [
                            Expanded(child: Text(reciter.name)),
                            if (isDownloaded) ...[
                              const SizedBox(width: 8),
                              const Icon(
                                Icons.offline_pin,
                                color: Colors.green,
                                size: 18,
                              ),
                              const SizedBox(width: 4),
                              Text(
                                "محمل",
                                style: const TextStyle(
                                  fontFamily: 'Tajawal',
                                  fontSize: 12,
                                  color: Colors.green,
                                ),
                              ),
                            ],
                          ],
                        ),
                        leading: const Icon(Icons.person),
                        onTap: () {
                          // Update Reciter in Service
                          _audioService.changeReciter(reciter);
                          Navigator.pop(ctx);
                          onPlayConfirmed();
                        },
                      );
                    },
                  );
                },
              ),
            ),
          ],
        ),
      ),
    );
  }

  // 2. Handle Play Action
  void _handlePlay(int number, bool isSurah) {
    debugPrint("DEBUG: 1. Play button pressed for $number (Surah: $isSurah)");

    _showReciterSelection(surahNumber: isSurah ? number : null, () async {
      debugPrint(
        "DEBUG: 2. Reciter selected: ${_audioService.currentReciter.name} (ID: ${_audioService.currentReciter.id})",
      );

      try {
        String type = isSurah ? "سورة رقم" : "صفحة رقم";
        // Show Toast indicating start
        showTopToast(context, "محاولة تشغيل $type $number...");

        if (isSurah) {
          debugPrint("DEBUG: 3. Calling audioService.playSurah($number)...");

          // Show floating player immediately
          _animationController.forward();

          await _audioService.playSurah(number);

          debugPrint(
            "DEBUG: 4. playSurah returned without error. Audio should be playing.",
          );
          if (!mounted) return;
          showTopToast(context, "بدأ التشغيل بنجاح ✅");
        } else {
          showTopToast(context, "تشغيل الصفحات قيد التطوير", isError: true);
        }
      } catch (e, stackTrace) {
        debugPrint("DEBUG: ❌ ERROR CAUGHT: $e");
        debugPrint("DEBUG: StackTrace: $stackTrace");
        if (!mounted) return;

        // Check for specific internet error from AudioService or Dio
        if (e.toString().contains("لا يوجد اتصال") ||
            e.toString().contains("SocketException")) {
          showNoInternetToast(context);
        } else {
          showTopToast(context, "حدث خطأ: $e", isError: true);
        }
      }
    });
  }

  // 3. Tafsir Full Screen Page (Updated to use separate Screen)
  void _showSurahTafsir(int surahNumber, String surahName, {int? pageNumber}) {
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => TafsirScreen(
          surahNumber: surahNumber,
          surahName: surahName,
          filterPageNumber: pageNumber,
        ),
      ),
    );
  }

  Widget _buildActionButtons(int number, bool isSurah) {
    return Directionality(
      textDirection: TextDirection
          .ltr, // Force Left-to-Right order: Play -> Download -> Tafsir
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          // 1. Play Button
          InkWell(
            onTap: () {
              debugPrint("Play Clicked");
              _handlePlay(number, isSurah); // <--- CONNECTED HERE
            },
            child: Container(
              padding: const EdgeInsets.all(6),
              decoration: BoxDecoration(
                color: Colors.teal.withValues(alpha: 0.1),
                shape: BoxShape.circle,
              ),
              child: const Icon(
                Icons.play_circle_fill,
                color: Colors.teal,
                size: 24,
              ),
            ),
          ),
          const SizedBox(width: 12),

          // 2. Download Button
          InkWell(
            onTap: () {
              if (isSurah) {
                showModalBottomSheet(
                  context: context,
                  shape: const RoundedRectangleBorder(
                    borderRadius: BorderRadius.vertical(
                      top: Radius.circular(20),
                    ),
                  ),
                  builder: (ctx) => DownloadBottomSheet(
                    surahNumber: number,
                    surahName: quran.getSurahNameArabic(number),
                  ),
                );
              } else {
                showTopToast(
                  context,
                  "التحميل متاح من قائمة السور فقط حالياً",
                  isError: true,
                );
              }
            },
            child: Container(
              padding: const EdgeInsets.all(6),
              decoration: BoxDecoration(
                color: Colors.orange.withValues(alpha: 0.1),
                shape: BoxShape.circle,
              ),
              child: const Icon(
                Icons.download_rounded,
                color: Colors.orange,
                size: 24,
              ),
            ),
          ),
          const SizedBox(width: 12),

          // 3. Tafsir Button
          InkWell(
            onTap: () {
              debugPrint("Tafsir Clicked for Surah $number");
              // Get Surah Name - if it's Surah mode, we likely only have ID here,
              // so we fetch name using quran package
              String surahName = quran.getSurahNameArabic(number);
              _showSurahTafsir(number, surahName);
            },
            child: Container(
              padding: const EdgeInsets.all(6),
              decoration: BoxDecoration(
                color: Colors.blue.withValues(alpha: 0.1),
                shape: BoxShape.circle,
              ),
              child: const Icon(
                Icons.menu_book_rounded,
                color: Colors.blue,
                size: 24,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSurahList(BuildContext context) {
    return Consumer<QuranService>(
      builder: (context, quranService, child) {
        final surahs = quranService.surahs;
        if (surahs.isEmpty) {
          return const Center(child: CircularProgressIndicator());
        }
        return ListView.builder(
          itemCount: surahs.length,
          padding: const EdgeInsets.all(16),
          itemBuilder: (context, index) {
            final surah = surahs[index];
            return _buildSurahItem(context, surah);
          },
        );
      },
    );
  }

  // Changed from GridView to ListView for better readability
  Widget _buildPageList(BuildContext context) {
    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: 604,
      itemBuilder: (context, index) {
        final pageNum = index + 1;

        // Get Surah Name for this page
        // quran.getPageData returns list of maps. We take the first surah found on page.
        List<dynamic> pageData = quran.getPageData(pageNum);
        String surahName = "-";
        int surahNum = 0;

        if (pageData.isNotEmpty) {
          final firstSegment = pageData.first as Map<String, dynamic>;
          surahNum = firstSegment['surah'];
          surahName = quran.getSurahNameArabic(surahNum);
        }

        return InkWell(
          onTap: () {
            Navigator.push(
              context,
              MaterialPageRoute(
                builder: (context) => QuranReadingScreen(initialPage: pageNum),
              ),
            );
          },
          child: Container(
            margin: const EdgeInsets.only(bottom: 12),
            padding: const EdgeInsets.symmetric(vertical: 16, horizontal: 20),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: Colors.grey.withValues(alpha: 0.2)),
              boxShadow: [
                BoxShadow(
                  color: Colors.black.withValues(alpha: 0.05),
                  blurRadius: 5,
                  offset: const Offset(0, 2),
                ),
              ],
            ),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.center,
              children: [
                // 1. Surah Name
                Text(
                  'سورة $surahName',
                  style: const TextStyle(
                    fontFamily: 'Amiri',
                    fontSize: 20,
                    fontWeight: FontWeight.bold,
                  ),
                ),

                const Spacer(),

                // 2. Page Badge
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 12,
                    vertical: 6,
                  ),
                  decoration: BoxDecoration(
                    color: Theme.of(
                      context,
                    ).primaryColor.withValues(alpha: 0.1),
                    borderRadius: BorderRadius.circular(20),
                  ),
                  child: Text(
                    'صفحة $pageNum',
                    style: TextStyle(
                      fontFamily: 'Tajawal',
                      fontWeight: FontWeight.bold,
                      color: Theme.of(context).primaryColor,
                    ),
                  ),
                ),
              ],
            ),
          ),
        );
      },
    );
  }

  // NEW: Downloads Tab - Reciter List
  Widget _buildDownloadsReciterList(BuildContext context) {
    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: AudioService.surahReciters.length,
      itemBuilder: (context, index) {
        final reciter = AudioService.surahReciters[index];
        final count = _reciterCounts[reciter.id] ?? 0;

        return Card(
          elevation: 2,
          margin: const EdgeInsets.only(bottom: 12), // Spacing between cards
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
          ),
          child: ListTile(
            contentPadding: const EdgeInsets.symmetric(
              horizontal: 16,
              vertical: 8,
            ),
            leading: CircleAvatar(
              backgroundColor: Theme.of(
                context,
              ).primaryColor.withValues(alpha: 0.1),
              child: Icon(Icons.person, color: Theme.of(context).primaryColor),
            ),
            title: Text(
              reciter.name,
              style: const TextStyle(
                fontFamily: 'Tajawal',
                fontWeight: FontWeight.bold,
                fontSize: 16,
              ),
            ),
            trailing: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                if (count > 0)
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 8,
                      vertical: 4,
                    ),
                    decoration: BoxDecoration(
                      color: Colors.teal.shade50,
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: Colors.teal.shade200),
                    ),
                    child: Text(
                      "$count سورة",
                      style: const TextStyle(
                        fontFamily: 'Tajawal',
                        fontSize: 12,
                        fontWeight: FontWeight.bold,
                        color: Colors.teal,
                      ),
                    ),
                  ),
                if (count > 0) const SizedBox(width: 8),
                const Icon(Icons.arrow_forward_ios, size: 16),
              ],
            ),
            onTap: () async {
              await Navigator.push(
                context,
                MaterialPageRoute(
                  builder: (_) => DownloadedSurahsScreen(reciter: reciter),
                ),
              );
              // Refresh counts when returning
              _loadReciterCounts();
            },
          ),
        );
      },
    );
  }

  Widget _buildSurahItem(BuildContext context, Surah surah) {
    // Determine Type (Makki/Madani) + Verse Count
    // Surah model might have type already, but let's be robust
    final verseCount = quran.getVerseCount(surah.id);

    return InkWell(
      onTap: () {
        final page = quran.getPageNumber(surah.id, 1);

        Navigator.push(
          context,
          MaterialPageRoute(
            builder: (context) => QuranReadingScreen(initialPage: page),
          ),
        );
      },
      child: Container(
        margin: const EdgeInsets.only(bottom: 12),
        padding: const EdgeInsets.symmetric(vertical: 16, horizontal: 16),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(12),
          border: Border(
            right: BorderSide(color: Theme.of(context).primaryColor, width: 4),
          ), // Accent border
          boxShadow: [
            BoxShadow(
              color: Colors.grey.withValues(alpha: 0.1),
              spreadRadius: 1,
              blurRadius: 5,
            ),
          ],
        ),
        child: Row(
          children: [
            // Surah Number
            SizedBox(
              width: 40,
              child: Center(
                child: Text(
                  '${surah.id}',
                  style: TextStyle(
                    fontFamily: 'Tajawal',
                    fontWeight: FontWeight.bold,
                    fontSize: 18,
                    color: Colors.grey[400],
                  ),
                ),
              ),
            ),
            const SizedBox(width: 16),

            // Name and Details
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    surah.arabicName,
                    style: const TextStyle(
                      fontFamily: 'Amiri',
                      fontSize: 22,
                      fontWeight: FontWeight.bold,
                      height: 1.2,
                    ),
                  ),
                  const SizedBox(height: 4),
                  // "Makki • 7 Verses"
                  Text(
                    '${surah.type} • آياتها: $verseCount',
                    style: TextStyle(
                      fontFamily: 'Tajawal',
                      fontSize: 14,
                      color: Colors.grey[600],
                      fontWeight: FontWeight.w500,
                    ),
                  ),
                ],
              ),
            ),

            _buildActionButtons(surah.id, true), // Surah List Call
          ],
        ),
      ),
    );
  }
}
