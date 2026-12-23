import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import '../services/storage_service.dart';

class SettingsProvider extends ChangeNotifier {
  bool _notificationsEnabled = true;
  bool get notificationsEnabled => _notificationsEnabled;

  // --- 2. Quran Settings State (New) ---
  double _quranFontSize = 26.0;
  double get quranFontSize => _quranFontSize;

  int _quranBgIndex = 1; // 0: Cream, 1: White, 2: Dark
  int get quranBgIndex => _quranBgIndex;

  // Helper for colors
  final List<Color> quranBackgrounds = [
    const Color(0xFFFFF9F0), // Cream (Comfort)
    const Color(0xFFFFFFFF), // White
    const Color(0xFF202020), // Dark Reading
  ];

  Color get currentQuranBgColor => quranBackgrounds[_quranBgIndex];

  SettingsProvider() {
    _loadSettings();
  }

  Future<void> toggleNotifications(bool value) async {
    _notificationsEnabled = value;
    notifyListeners();

    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool('notifications_enabled', value);

    if (!value) {
      // 1. Cancel everything from the OS
      final flnp = FlutterLocalNotificationsPlugin();
      await flnp.cancelAll();

      // 2. Deactivate all saved alerts (Pause them, don't delete data)
      final storage = StorageService();
      final alerts = await storage.loadAlerts();
      bool changed = false;
      for (var alert in alerts) {
        if (alert.isActive) {
          alert.isActive = false;
          changed = true;
        }
      }
      if (changed) {
        await storage.saveAlerts(alerts);
      }
    }
  }

  Future<void> resetQuranSettings() async {
    _quranFontSize = 26.0;
    _quranBgIndex = 1;
    notifyListeners();

    final prefs = await SharedPreferences.getInstance();
    await prefs.setDouble('quran_font_size', 26.0);
    await prefs.setInt('quran_bg_index', 1);
  }

  Future<void> setQuranFontSize(double size) async {
    _quranFontSize = size;
    notifyListeners();
    final prefs = await SharedPreferences.getInstance();
    await prefs.setDouble('quran_font_size', size);
  }

  Future<void> setQuranBgIndex(int index) async {
    _quranBgIndex = index;
    notifyListeners();
    final prefs = await SharedPreferences.getInstance();
    await prefs.setInt('quran_bg_index', index);
  }

  Future<void> _loadSettings() async {
    final prefs = await SharedPreferences.getInstance();
    _notificationsEnabled = prefs.getBool('notifications_enabled') ?? true;

    // Load new settings (with defaults)
    _quranFontSize = prefs.getDouble('quran_font_size') ?? 26.0;
    _quranBgIndex = prefs.getInt('quran_bg_index') ?? 1;

    notifyListeners();
  }
}
