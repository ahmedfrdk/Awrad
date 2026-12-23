import 'package:flutter/material.dart';

import 'package:islamic_app/widgets/section_card.dart';
import 'package:islamic_app/services/wird_service.dart';
import 'package:islamic_app/screens/quran_reading_screen.dart';
import 'package:islamic_app/utils/update_helper.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      UpdateHelper.checkForUpdates(context);
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF5F7F9), // Light, premium background
      appBar: AppBar(
        backgroundColor: const Color(0xFF004D40),
        title: const Text(
          'أوراد',
          style: TextStyle(
            fontFamily: 'Tajawal',
            fontWeight: FontWeight.bold,
            fontSize: 26, // Increased for luxury
            color: Color(0xFFFFD700), // Royal Gold
          ),
        ),
        centerTitle: true,
        elevation: 0,
        leading: IconButton(
          icon: const Icon(Icons.settings_rounded, color: Colors.white),
          onPressed: () => Navigator.pushNamed(context, '/settings'),
        ),
        actions: [
          IconButton(
            icon: const Icon(
              Icons.notifications_active_rounded,
              color: Colors.white,
            ),
            onPressed: () => Navigator.pushNamed(context, '/alerts'),
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          SectionCard(
            title: 'الورد اليومي',
            subtitle: 'استكمل تلاوتك وحافظ على وردك',
            icon: Icons.timelapse_rounded,
            // Teal Gradient
            gradientColors: const [Color(0xFF009688), Color(0xFF00695C)],
            onTap: () => _handleWirdTap(context),
          ),
          const SizedBox(height: 16),
          SectionCard(
            title: 'القرآن الكريم',
            subtitle: 'تلاوة، استماع، وتفسير',
            icon: Icons.auto_stories_rounded,
            // Green Gradient
            gradientColors: const [Color(0xFF4CAF50), Color(0xFF2E7D32)],
            onTap: () => Navigator.pushNamed(context, '/quran'),
          ),
          const SizedBox(height: 16),
          SectionCard(
            title: 'الحديث الشريف',
            subtitle: 'صحيح السنة النبوية',
            icon: Icons.local_library_rounded,
            // Cyan/Blue Gradient
            gradientColors: const [Color(0xFF00ACC1), Color(0xFF00838F)],
            onTap: () => Navigator.pushNamed(context, '/hadith'),
          ),
          const SizedBox(height: 16),
          SectionCard(
            title: 'الأذكار',
            subtitle: 'حصن المسلم وأذكار الصباح والمساء',
            icon: Icons.volunteer_activism_rounded,
            // Indigo Gradient
            gradientColors: const [Color(0xFF3949AB), Color(0xFF283593)],
            onTap: () => Navigator.pushNamed(context, '/azkar'),
          ),
          const SizedBox(height: 16),
          SectionCard(
            title: 'التنبيهات والمواقيت',
            subtitle: 'مواقيت الصلاة وإعدادات الأذان',
            icon: Icons.access_alarms_rounded,
            // ✅ تدرج الياقوت الوردي المائل للحمرة (Pinkish Ruby)
            gradientColors: const [Color(0xFFEC407A), Color(0xFFAD1457)],
            onTap: () => Navigator.pushNamed(context, '/alerts'),
          ),
        ],
      ),
    );
  }

  // --- دوال الورد اليومي ---

  Future<void> _handleWirdTap(BuildContext context) async {
    final wirdService = WirdService();
    final lastPage = await wirdService.getLastPage();

    if (context.mounted) {
      if (lastPage != null) {
        Navigator.push(
          context,
          MaterialPageRoute(
            builder: (context) =>
                QuranReadingScreen(initialPage: lastPage, isWirdMode: true),
          ),
        );
      } else {
        _startWird(context, 1);
      }
    }
  }

  void _startWird(BuildContext context, int page) {
    WirdService().savePage(page);
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) =>
            QuranReadingScreen(initialPage: page, isWirdMode: true),
      ),
    );
  }
}
