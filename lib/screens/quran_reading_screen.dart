import 'package:flutter/material.dart';
import 'package:just_audio/just_audio.dart';

import 'package:flutter/gestures.dart';
import 'package:quran/quran.dart' as quran;
import 'package:flutter/services.dart';
import 'package:share_plus/share_plus.dart';
import '../widgets/islamic_frame_widget.dart';
import '../services/tafsir_service.dart';
import '../services/wird_service.dart';
import '../services/audio_service.dart';
import '../models/highlight_model.dart';
import '../widgets/highlight_editor_dialog.dart';
import '../utils/toast_service.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:provider/provider.dart';
import '../providers/settings_provider.dart';

class QuranReadingScreen extends StatefulWidget {
  final int initialPage;
  final bool isWirdMode;

  const QuranReadingScreen({
    super.key,
    required this.initialPage,
    this.isWirdMode = false,
  });

  @override
  State<QuranReadingScreen> createState() => _QuranReadingScreenState();
}

class _QuranReadingScreenState extends State<QuranReadingScreen> {
  late PageController _pageController;
  int _currentPage = 1; // Track current page for highlighting
  int? _selectedAyah; // Track selected ayah for highlighting
  final Map<String, List<HighlightModel>> _highlights = {}; // Key: "surah_ayah"

  @override
  void initState() {
    super.initState();
    TafsirService().loadTafsir(); // Load Tafsir data
    int initialIndex = (widget.initialPage - 1).clamp(0, 603);
    _currentPage = widget.initialPage;
    _pageController = PageController(initialPage: initialIndex);
    _loadHighlightsForPage(widget.initialPage);

    // Schedule the hint check after the build
    WidgetsBinding.instance.addPostFrameCallback((_) => _checkAndShowHint());
  }

  Future<void> _checkAndShowHint() async {
    final prefs = await SharedPreferences.getInstance();
    final bool hasShownHint =
        prefs.getBool('hint_ayah_long_press_shown') ?? false;

    if (!hasShownHint) {
      if (!mounted) return;

      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Row(
            children: const [
              Icon(Icons.touch_app, color: Colors.white),
              SizedBox(width: 12),
              Expanded(
                child: Text(
                  "أضغط مطولا علي أي آية لإظهار قائمة الأدوات",
                  style: TextStyle(
                    fontFamily: 'Tajawal',
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ),
            ],
          ),
          backgroundColor: const Color(0xFF00695C),
          behavior: SnackBarBehavior.floating,
          duration: const Duration(milliseconds: 1500),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(10),
          ),
        ),
      );

      await prefs.setBool('hint_ayah_long_press_shown', true);
    }
  }

  Future<void> _loadHighlightsForPage(int pageNum) async {
    // Determine Surahs and Ayahs on this page to fetch efficiently
    // For simplicity, we just fetch for the specific Ayahs being rendered if possible,
    // or we can allow the UI to trigger builds.
    // Given the structure, we can just fetch on demand or better:
    // Iterate over the page content and fetch.

    Map<String, List<HighlightModel>> newHighlights = {};
    List<dynamic> pageData = quran.getPageData(pageNum);
    for (var segment in pageData) {
      int surah = segment['surah'];
      int start = segment['start'];
      int end = segment['end'];
      for (int i = start; i <= end; i++) {
        var highlights = await WirdService().getHighlights(surah, i);
        if (highlights.isNotEmpty) {
          newHighlights["${surah}_$i"] = highlights;
        }
      }
    }
    if (mounted) {
      setState(() {
        _highlights.addAll(newHighlights);
      });
    }
  }

  @override
  void dispose() {
    // Check the service state using the Singleton instance
    // (since AudioService is not provided via Provider in main.dart)
    final audioService = AudioService();
    if (audioService.isAyahPlayback) {
      // Stop ONLY if strictly in Ayah/Learning mode
      audioService.stop();
    }
    // If playing Surah, do nothing (let it play in background)

    _pageController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final settings = Provider.of<SettingsProvider>(context);

    return Scaffold(
      backgroundColor: settings.currentQuranBgColor,
      endDrawer: Drawer(
        width: MediaQuery.of(context).size.width * 0.85,
        child: _DrawerContent(
          currentPage: _currentPage,
          onPageJump: (page) {
            _pageController.jumpToPage(page - 1);
          },
        ),
      ),
      appBar: AppBar(
        title: const Text('القرآن الكريم'),
        centerTitle: true,
        actions: [
          Builder(
            builder: (context) => IconButton(
              icon: const Icon(Icons.list, size: 35),
              onPressed: () => Scaffold.of(context).openEndDrawer(),
            ),
          ),
        ],
      ),
      body: Directionality(
        textDirection: TextDirection.rtl,
        child: PageView.builder(
          controller: _pageController,
          itemCount: 604,
          onPageChanged: (index) {
            int pageNum = index + 1;
            if (widget.isWirdMode) {
              WirdService().savePage(pageNum);
            }
            setState(() {
              _currentPage = pageNum;
            });
            _loadHighlightsForPage(pageNum);
          },
          itemBuilder: (context, index) {
            final pageNum = index + 1;
            return _buildPage(context, pageNum);
          },
        ),
      ),
    );
  }

  Widget _buildPage(BuildContext context, int pageNum) {
    List<dynamic> pageData = quran.getPageData(pageNum);
    bool isSpecialPage = (pageNum == 1 || pageNum == 2);

    return SingleChildScrollView(
      child: Container(
        margin: const EdgeInsets.symmetric(horizontal: 8, vertical: 6),
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
        constraints: BoxConstraints(
          minHeight: MediaQuery.of(context).size.height * 0.8,
        ),
        decoration: BoxDecoration(
          color: Provider.of<SettingsProvider>(context).currentQuranBgColor,
          borderRadius: BorderRadius.circular(12),
          border: Border.all(color: const Color(0xFFD4AF37), width: 2),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withValues(alpha: 0.05),
              blurRadius: 10,
              spreadRadius: 2,
            ),
          ],
        ),
        child: Column(
          mainAxisAlignment: isSpecialPage
              ? MainAxisAlignment.center
              : MainAxisAlignment.start,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            if (isSpecialPage) const SizedBox(height: 20),
            ...pageData.map((data) {
              final segment = data as Map<String, dynamic>;
              int surahNum = segment['surah'];
              int startAyah = segment['start'];
              int endAyah = segment['end'];

              return Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  if (startAyah == 1) _buildSurahHeader(context, surahNum),
                  _buildVersesText(context, surahNum, startAyah, endAyah),
                ],
              );
            }),
            if (isSpecialPage) const SizedBox(height: 20),
            const SizedBox(height: 24),
            Center(
              child: Text(
                '$pageNum',
                style: TextStyle(
                  fontFamily: 'Tajawal',
                  fontSize: 14,
                  color:
                      Provider.of<SettingsProvider>(context).quranBgIndex == 2
                      ? Colors.white70
                      : Colors.grey[600],
                  fontWeight: FontWeight.bold,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildSurahHeader(BuildContext context, int surahNum) {
    final surahName = quran.getSurahNameArabic(surahNum);
    final isMakki = quran.getPlaceOfRevelation(surahNum) == 'Makkah';
    final verseCount = quran.getVerseCount(surahNum);

    return Column(
      children: [
        IslamicFrameWidget(
          title: surahName,
          rightText: "ترتيبها: ${_toArabic(surahNum)}",
          leftText:
              "آياتها: ${_toArabic(verseCount)} • ${isMakki ? 'مكية' : 'مدنية'}",
          isGradient: true,
        ),
        if (surahNum != 1 && surahNum != 9)
          Padding(
            padding: const EdgeInsets.only(bottom: 24.0, top: 16.0),
            child: Text(
              "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
              textAlign: TextAlign.center,
              style: TextStyle(
                fontFamily: 'Amiri',
                fontSize: 26,
                fontWeight: FontWeight.bold,
                color: Provider.of<SettingsProvider>(context).quranBgIndex == 2
                    ? Colors.white
                    : Colors.black,
              ),
            ),
          ),
      ],
    );
  }

  Widget _buildVersesText(
    BuildContext context,
    int surahNum,
    int start,
    int end,
  ) {
    List<InlineSpan> spans = [];

    for (int i = start; i <= end; i++) {
      String verseText = quran.getVerse(surahNum, i);

      // Clean Basmala if it's the first verse (except Fatiha/Tawbah)
      if (surahNum != 1 && surahNum != 9 && i == 1) {
        List<String> words = verseText.split(' ');
        if (words.isNotEmpty &&
            (words[0].contains("بسم") || words[0].contains("بِسْمِ"))) {
          if (words.length > 4) {
            verseText = words.sublist(4).join(' ');
          }
        }
      }

      List<HighlightModel>? ayahHighlights = _highlights["${surahNum}_$i"];

      if (ayahHighlights != null && ayahHighlights.isNotEmpty) {
        List<String> words = verseText.split(' ');
        for (int w = 0; w < words.length; w++) {
          HighlightModel? activeHighlight;
          for (var h in ayahHighlights) {
            if (h.wordIndices.contains(w)) {
              activeHighlight = h;
              break;
            }
          }

          if (activeHighlight != null) {
            spans.add(
              TextSpan(
                text: "${words[w]} ",
                style: TextStyle(
                  fontFamily: 'UthmanTaha',
                  fontSize: Provider.of<SettingsProvider>(
                    context,
                  ).quranFontSize,
                  height: 1.7,
                  color:
                      Provider.of<SettingsProvider>(context).quranBgIndex == 2
                      ? Colors.white
                      : Colors.black,
                  backgroundColor: Color(
                    activeHighlight.color,
                  ).withValues(alpha: 0.5),
                ),
                recognizer: TapGestureRecognizer()
                  ..onTap = () => _showNoteDialog(activeHighlight!),
              ),
            );
          } else {
            spans.add(
              TextSpan(
                text: "${words[w]} ",
                style: TextStyle(
                  fontFamily: 'UthmanTaha',
                  fontSize: Provider.of<SettingsProvider>(
                    context,
                  ).quranFontSize,
                  height: 1.7,
                  color:
                      Provider.of<SettingsProvider>(context).quranBgIndex == 2
                      ? Colors.white
                      : Colors.black,
                ),
              ),
            );
          }
        }
        // Add Ayah marker separately
        spans.add(
          TextSpan(
            text: "${_toArabic(i)} ",
            style: TextStyle(
              fontFamily: 'UthmanTaha',
              fontSize: Provider.of<SettingsProvider>(context).quranFontSize,
              height: 1.7,
              color: Provider.of<SettingsProvider>(context).quranBgIndex == 2
                  ? const Color(0xFFD4AF37)
                  : const Color(0xFF00695C),
              backgroundColor: _selectedAyah == i
                  ? const Color(0xFFE6D6BC)
                  : Colors.transparent,
            ),
            recognizer: LongPressGestureRecognizer()
              ..onLongPress = () async {
                await HapticFeedback.selectionClick();
                setState(() {
                  _selectedAyah = i;
                });
                _showAyahOptions(surahNum, i, verseText); // Pass modified text
              },
          ),
        );
      } else {
        // Standard Rendering (Whole Ayah)
        String verseWithMarker = "$verseText ${_toArabic(i)}";
        spans.add(
          TextSpan(
            text: "$verseWithMarker ",
            style: TextStyle(
              fontFamily: 'UthmanTaha',
              fontSize: Provider.of<SettingsProvider>(context).quranFontSize,
              height: 1.7, // Adjusted for UthmanTaha
              color: Provider.of<SettingsProvider>(context).quranBgIndex == 2
                  ? Colors.white
                  : Colors.black,
              backgroundColor: _selectedAyah == i
                  ? const Color(0xFFE6D6BC) // Highlight selected ayah
                  : Colors.transparent,
            ),
            recognizer: LongPressGestureRecognizer()
              ..onLongPress = () async {
                await HapticFeedback.selectionClick(); // Tactile feedback
                setState(() {
                  _selectedAyah = i;
                });
                _showAyahOptions(surahNum, i, verseText); // Pass modified text
              },
          ),
        );
      }
    }

    return Text.rich(
      TextSpan(children: spans),
      textAlign: TextAlign.justify,
      textDirection: TextDirection.rtl,
    );
  }

  void _showAyahOptions(int surah, int ayah, String verseText) {
    showModalBottomSheet(
      context: context,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (context) {
        return Container(
          padding: const EdgeInsets.symmetric(vertical: 24, horizontal: 16),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(
                "سورة ${quran.getSurahNameArabic(surah)} - آية $ayah",
                style: const TextStyle(
                  fontFamily: 'Tajawal',
                  fontSize: 18,
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(height: 16),
              // Audio Control Section
              Container(
                decoration: BoxDecoration(
                  color: Colors.grey[100],
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: Colors.grey[300]!),
                ),
                padding: const EdgeInsets.symmetric(
                  horizontal: 12,
                  vertical: 8,
                ),
                margin: const EdgeInsets.only(bottom: 16),
                child: AnimatedBuilder(
                  animation: AudioService(),
                  builder: (context, child) {
                    final audioService = AudioService();
                    return Row(
                      children: [
                        StreamBuilder<PlayerState>(
                          stream: audioService.playerStateStream,
                          builder: (context, snapshot) {
                            final playerState = snapshot.data;
                            final processingState =
                                playerState?.processingState;
                            final playing = playerState?.playing;
                            final isPlaying =
                                playing == true &&
                                processingState != ProcessingState.completed;

                            return Container(
                              decoration: BoxDecoration(
                                color: const Color(0xFF00695C),
                                shape: BoxShape.circle,
                              ),
                              child: IconButton(
                                icon: Icon(
                                  isPlaying ? Icons.pause : Icons.play_arrow,
                                  color: Colors.white,
                                ),
                                onPressed: () async {
                                  if (isPlaying) {
                                    await audioService.pause();
                                  } else {
                                    try {
                                      await audioService.playAyah(surah, ayah);
                                    } catch (e) {
                                      if (context.mounted) {
                                        showNoInternetToast(context);
                                      }
                                    }
                                  }
                                },
                              ),
                            );
                          },
                        ),
                        const SizedBox(width: 12),
                        const Text(
                          "القارئ:",
                          style: TextStyle(fontWeight: FontWeight.bold),
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: InkWell(
                            onTap: () {
                              _showReciterSelection(context);
                            },
                            child: Container(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 10,
                                vertical: 6,
                              ),
                              decoration: BoxDecoration(
                                color: Colors.white,
                                borderRadius: BorderRadius.circular(8),
                                border: Border.all(color: Colors.grey[300]!),
                              ),
                              child: Row(
                                mainAxisAlignment:
                                    MainAxisAlignment.spaceBetween,
                                children: [
                                  Flexible(
                                    child: Text(
                                      audioService.currentReciter.name,
                                      style: const TextStyle(
                                        fontFamily: 'Tajawal',
                                        fontSize: 14,
                                      ),
                                      overflow: TextOverflow.ellipsis,
                                    ),
                                  ),
                                  const Icon(
                                    Icons.arrow_drop_down,
                                    color: Colors.grey,
                                  ),
                                ],
                              ),
                            ),
                          ),
                        ),
                      ],
                    );
                  },
                ),
              ),
              ListTile(
                leading: const Icon(Icons.copy),
                title: const Text("نسخ الآية"),
                onTap: () async {
                  await Clipboard.setData(
                    ClipboardData(text: quran.getVerse(surah, ayah)),
                  );
                  if (context.mounted) {
                    Navigator.pop(context);
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(
                        content: Text('تم نسخ الآية'),
                        duration: Duration(milliseconds: 1500),
                      ),
                    );
                  }
                },
              ),
              ListTile(
                leading: const Icon(Icons.highlight),
                title: const Text("تظليل"),
                onTap: () {
                  Navigator.pop(context);
                  showDialog(
                    context: context,
                    builder: (context) => HighlightEditorDialog(
                      surahId: surah,
                      ayahId: ayah,
                      ayahText: verseText, // Use the clean text
                      onSave: () {
                        _loadHighlightsForPage(
                          _pageController.page!.toInt() + 1,
                        );
                      },
                    ),
                  );
                },
              ),
              ListTile(
                leading: const Icon(Icons.menu_book),
                title: const Text("تفسير"),
                onTap: () {
                  Navigator.pop(context); // Close the options sheet

                  // Get Tafsir text
                  String tafsirText = TafsirService().getTafsir(surah, ayah);

                  showModalBottomSheet(
                    context: context,
                    isScrollControlled: true, // Allow full height if needed
                    shape: const RoundedRectangleBorder(
                      borderRadius: BorderRadius.vertical(
                        top: Radius.circular(20),
                      ),
                    ),
                    builder: (context) {
                      return DraggableScrollableSheet(
                        expand: false,
                        initialChildSize: 0.6, // Start at 60% height
                        minChildSize: 0.4,
                        maxChildSize: 0.9,
                        builder: (context, scrollController) {
                          return Container(
                            padding: const EdgeInsets.all(24),
                            child: Column(
                              children: [
                                // Header - Ayah Display
                                Container(
                                  width: double.infinity,
                                  padding: const EdgeInsets.symmetric(
                                    vertical: 8,
                                    horizontal: 12,
                                  ),
                                  margin: const EdgeInsets.only(bottom: 12),
                                  decoration: BoxDecoration(
                                    color: Colors.grey[50], // Subtle background
                                    borderRadius: BorderRadius.circular(12),
                                    border: Border.all(
                                      color: const Color(
                                        0xFFD4AF37,
                                      ).withValues(alpha: 0.3),
                                    ),
                                  ),
                                  child: Column(
                                    children: [
                                      Text(
                                        "سورة ${quran.getSurahNameArabic(surah)} - آية ${_toArabic(ayah)}",
                                        style: TextStyle(
                                          fontFamily: 'Tajawal',
                                          fontSize: 14,
                                          color: Colors.grey[600],
                                        ),
                                      ),
                                      const SizedBox(height: 12),
                                      Container(
                                        decoration: BoxDecoration(
                                          border: Border(
                                            bottom: BorderSide(
                                              color: Colors.grey.shade300,
                                              width: 1,
                                            ),
                                          ),
                                        ),
                                        constraints: const BoxConstraints(
                                          maxHeight:
                                              120, // Limit height for long verses
                                        ),
                                        child: SingleChildScrollView(
                                          child: Text(
                                            quran.getVerse(surah, ayah),
                                            textAlign: TextAlign.center,
                                            style: const TextStyle(
                                              fontFamily: 'UthmanTaha',
                                              fontSize: 22,
                                              height: 1.8,
                                              color: Colors.black,
                                            ),
                                          ),
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                                const SizedBox(height: 16),
                                const Divider(),
                                const SizedBox(height: 16),

                                // Tafsir Content
                                Expanded(
                                  child: SingleChildScrollView(
                                    controller: scrollController,
                                    child: Text(
                                      tafsirText,
                                      textAlign: TextAlign.justify,
                                      style: const TextStyle(
                                        fontFamily: 'Amiri',
                                        fontSize: 18,
                                        height: 1.8,
                                        color: Colors.black87,
                                      ),
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          );
                        },
                      );
                    },
                  );
                },
              ),
              ListTile(
                leading: const Icon(Icons.share),
                title: const Text("مشاركة"),
                onTap: () async {
                  Navigator.pop(context);
                  await SharePlus.instance.share(
                    ShareParams(
                      text:
                          '${quran.getVerse(surah, ayah)}\n\nسورة ${quran.getSurahNameArabic(surah)} - آية $ayah',
                    ),
                  );
                },
              ),
            ],
          ),
        );
      },
    ).whenComplete(() {
      // Reset Highlight when sheet closes
      setState(() {
        _selectedAyah = null;
      });
    });
  }

  void _showReciterSelection(BuildContext context) {
    showModalBottomSheet(
      context: context,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (context) {
        return Container(
          padding: const EdgeInsets.symmetric(vertical: 20),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(
                "اختر القارئ",
                style: const TextStyle(
                  fontFamily: 'Tajawal',
                  fontSize: 18,
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(height: 10),
              Divider(),
              Expanded(
                child: ListView.builder(
                  shrinkWrap: true,
                  itemCount: AudioService.reciters.length,
                  itemBuilder: (context, index) {
                    final reciter = AudioService.reciters[index];
                    final isSelected =
                        reciter.id == AudioService().currentReciter.id;
                    return ListTile(
                      title: Text(
                        reciter.name,
                        style: TextStyle(
                          fontFamily: 'Tajawal',
                          fontWeight: isSelected
                              ? FontWeight.bold
                              : FontWeight.normal,
                          color: isSelected ? const Color(0xFF00695C) : null,
                        ),
                      ),
                      trailing: isSelected
                          ? const Icon(Icons.check, color: Color(0xFF00695C))
                          : null,
                      onTap: () {
                        AudioService().changeReciter(reciter);
                        Navigator.pop(context);
                      },
                    );
                  },
                ),
              ),
            ],
          ),
        );
      },
    );
  }

  void _showNoteDialog(HighlightModel highlight) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('ملاحظة'),
        content: Text(
          highlight.note.isEmpty ? 'لا توجد ملاحظة' : highlight.note,
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('إغلاق'),
          ),
          TextButton(
            onPressed: () async {
              bool confirm =
                  await showDialog(
                    context: context,
                    builder: (context) => AlertDialog(
                      title: const Text('حذف التظليل؟'),
                      content: const Text('هل أنت متأكد من حذف هذا التظليل؟'),
                      actions: [
                        TextButton(
                          onPressed: () => Navigator.pop(context, false),
                          child: const Text('إلغاء'),
                        ),
                        TextButton(
                          onPressed: () => Navigator.pop(context, true),
                          child: const Text(
                            'حذف',
                            style: TextStyle(color: Colors.red),
                          ),
                        ),
                      ],
                    ),
                  ) ??
                  false;

              if (confirm && context.mounted) {
                await WirdService().removeHighlight(highlight.id);
                if (context.mounted) {
                  Navigator.pop(context); // Close note dialog
                  // Explicitly remove from local state and refresh
                  setState(() {
                    String key = "${highlight.surahId}_${highlight.ayahId}";
                    _highlights[key]?.removeWhere((h) => h.id == highlight.id);
                  });
                }
              }
            },
            child: const Text('حذف', style: TextStyle(color: Colors.red)),
          ),
        ],
      ),
    );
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

class _DrawerContent extends StatefulWidget {
  final int currentPage;
  final Function(int) onPageJump;

  const _DrawerContent({required this.currentPage, required this.onPageJump});

  @override
  State<_DrawerContent> createState() => _DrawerContentState();
}

class _DrawerContentState extends State<_DrawerContent> {
  late ScrollController _surahController;
  late ScrollController _pageController;

  @override
  void initState() {
    super.initState();
    // 1. Calculate Active Indices
    final pageData = quran.getPageData(widget.currentPage);
    final activeSurahNum = pageData[0]['surah'];
    final activeSurahIndex = activeSurahNum - 1;
    final activePageIndex = widget.currentPage - 1;

    // 2. Calculate Offsets (Center the item roughly)
    // We subtract ~250px to put the item in the middle of the screen (assuming screen height ~800)
    final double surahOffset = (activeSurahIndex * 110.0) > 250
        ? (activeSurahIndex * 110.0) - 250
        : 0;
    final double pageOffset = (activePageIndex * 80.0) > 250
        ? (activePageIndex * 80.0) - 250
        : 0;

    // 3. Init Controllers
    _surahController = ScrollController(initialScrollOffset: surahOffset);
    _pageController = ScrollController(initialScrollOffset: pageOffset);
  }

  @override
  void dispose() {
    _surahController.dispose();
    _pageController.dispose();
    super.dispose();
  }

  String _toArabic(int number) {
    const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    return number
        .toString()
        .split('')
        .map((digit) => arabicDigits[int.parse(digit)])
        .join('');
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      color: const Color(0xFFF5F5F5),
      child: DefaultTabController(
        length: 2,
        child: Column(
          children: [
            Container(
              padding: const EdgeInsets.fromLTRB(20, 50, 20, 20),
              decoration: const BoxDecoration(
                color: Color(0xFF00695C),
                borderRadius: BorderRadius.only(
                  bottomLeft: Radius.circular(30),
                  bottomRight: Radius.circular(30),
                ),
              ),
              child: Column(
                children: [
                  Text(
                    "الفهرس",
                    style: const TextStyle(
                      fontFamily: 'Tajawal',
                      color: Colors.white,
                      fontSize: 26,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 20),
                  Container(
                    margin: const EdgeInsets.symmetric(horizontal: 10),
                    padding: const EdgeInsets.all(4),
                    decoration: BoxDecoration(
                      color: Colors.white.withValues(alpha: 0.2),
                      borderRadius: BorderRadius.circular(15),
                    ),
                    child: TabBar(
                      indicatorSize: TabBarIndicatorSize.tab,
                      indicator: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(12),
                        boxShadow: [
                          BoxShadow(
                            color: Colors.black.withValues(alpha: 0.1),
                            blurRadius: 4,
                            offset: const Offset(0, 2),
                          ),
                        ],
                      ),
                      labelColor: const Color(0xFF00695C),
                      unselectedLabelColor: Colors.white70,
                      labelStyle: const TextStyle(
                        fontFamily: 'Tajawal',
                        fontSize: 18,
                        fontWeight: FontWeight.bold,
                      ),
                      tabs: const [
                        Tab(text: 'السور'),
                        Tab(text: 'الصفحات'),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            Expanded(
              child: TabBarView(
                children: [
                  ListView.builder(
                    controller: _surahController,
                    itemExtent: 110.0,
                    padding: const EdgeInsets.all(12),
                    itemCount: 114,
                    itemBuilder: (context, index) {
                      final surahNum = index + 1;
                      final surahName = quran.getSurahNameArabic(surahNum);
                      final verseCount = quran.getVerseCount(surahNum);
                      final place = quran.getPlaceOfRevelation(surahNum);
                      final placeAr = place == 'Makkah' ? 'مكية' : 'مدنية';

                      final isSurahActive = quran
                          .getSurahPages(surahNum)
                          .contains(widget.currentPage);

                      return Container(
                        height: 110,
                        margin: const EdgeInsets.only(bottom: 12),
                        child: Card(
                          elevation: isSurahActive ? 4 : 2,
                          color: isSurahActive
                              ? const Color(0xFFE0F2F1)
                              : Colors.white,
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(15),
                            side: isSurahActive
                                ? const BorderSide(
                                    color: Color(0xFFD4AF37),
                                    width: 2,
                                  )
                                : BorderSide.none,
                          ),
                          child: InkWell(
                            onTap: () {
                              Navigator.pop(context);
                              int page = quran.getPageNumber(surahNum, 1);
                              widget.onPageJump(page);
                            },
                            child: Padding(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 16,
                                vertical: 8,
                              ),
                              child: Row(
                                children: [
                                  Container(
                                    width: 50,
                                    height: 50,
                                    alignment: Alignment.center,
                                    decoration: BoxDecoration(
                                      shape: BoxShape.circle,
                                      color: isSurahActive
                                          ? Colors.white
                                          : Colors.transparent,
                                      border: Border.all(
                                        color: const Color(0xFFD4AF37),
                                        width: 2,
                                      ),
                                    ),
                                    child: Text(
                                      _toArabic(surahNum),
                                      style: const TextStyle(
                                        color: Color(0xFF00695C),
                                        fontWeight: FontWeight.bold,
                                        fontSize: 16,
                                      ),
                                    ),
                                  ),
                                  const SizedBox(width: 16),
                                  Expanded(
                                    child: Column(
                                      mainAxisAlignment:
                                          MainAxisAlignment.center,
                                      crossAxisAlignment:
                                          CrossAxisAlignment.start,
                                      children: [
                                        Text(
                                          "سورة $surahName",
                                          style: TextStyle(
                                            fontFamily: 'Amiri',
                                            fontSize: 20,
                                            fontWeight: FontWeight.bold,
                                            color: isSurahActive
                                                ? const Color(0xFF00695C)
                                                : Colors.black,
                                          ),
                                        ),
                                        Text(
                                          "$placeAr • ${_toArabic(verseCount)} آية",
                                          style: TextStyle(
                                            fontFamily: 'Tajawal',
                                            fontSize: 14,
                                            color: isSurahActive
                                                ? const Color(0xFF004D40)
                                                : Colors.grey[600],
                                          ),
                                        ),
                                      ],
                                    ),
                                  ),
                                  Icon(
                                    isSurahActive
                                        ? Icons.bookmark
                                        : Icons.arrow_forward_ios,
                                    size: isSurahActive ? 28 : 16,
                                    color: isSurahActive
                                        ? const Color(0xFFD4AF37)
                                        : const Color(0xFF00695C),
                                  ),
                                ],
                              ),
                            ),
                          ),
                        ),
                      );
                    },
                  ),
                  ListView.builder(
                    controller: _pageController,
                    itemExtent: 80.0,
                    padding: const EdgeInsets.all(12),
                    itemCount: 604,
                    itemBuilder: (context, index) {
                      final pageNum = index + 1;
                      final pageData = quran.getPageData(pageNum);
                      final firstSurahNum = pageData[0]['surah'];
                      final surahName = quran.getSurahNameArabic(firstSurahNum);

                      final bool isPageActive = pageNum == widget.currentPage;

                      return Container(
                        height: 80,
                        margin: const EdgeInsets.only(bottom: 8),
                        child: Card(
                          color: isPageActive
                              ? const Color(0xFFE0F2F1)
                              : Colors.white,
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(12),
                            side: isPageActive
                                ? const BorderSide(
                                    color: Color(0xFFD4AF37),
                                    width: 2,
                                  )
                                : BorderSide(color: Colors.grey.shade200),
                          ),
                          child: InkWell(
                            onTap: () {
                              Navigator.pop(context);
                              widget.onPageJump(pageNum);
                            },
                            child: Padding(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 16,
                              ),
                              child: Row(
                                children: [
                                  Container(
                                    padding: const EdgeInsets.symmetric(
                                      horizontal: 12,
                                      vertical: 6,
                                    ),
                                    decoration: BoxDecoration(
                                      color: isPageActive
                                          ? const Color(0xFFD4AF37)
                                          : const Color(
                                              0xFF00695C,
                                            ).withValues(alpha: 0.1),
                                      borderRadius: BorderRadius.circular(8),
                                    ),
                                    child: Text(
                                      "ص ${_toArabic(pageNum)}",
                                      style: TextStyle(
                                        color: isPageActive
                                            ? Colors.white
                                            : const Color(0xFF00695C),
                                        fontWeight: FontWeight.bold,
                                        fontSize: 16,
                                      ),
                                    ),
                                  ),
                                  const SizedBox(width: 16),
                                  Expanded(
                                    child: Text(
                                      "سورة $surahName",
                                      style: TextStyle(
                                        fontFamily: 'Amiri',
                                        fontSize: 18,
                                        fontWeight: FontWeight.w500,
                                        color: isPageActive
                                            ? const Color(0xFF00695C)
                                            : Colors.black,
                                      ),
                                    ),
                                  ),
                                  Icon(
                                    isPageActive
                                        ? Icons.check_circle
                                        : Icons.touch_app_outlined,
                                    color: isPageActive
                                        ? const Color(0xFF00695C)
                                        : Colors.grey,
                                  ),
                                ],
                              ),
                            ),
                          ),
                        ),
                      );
                    },
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
