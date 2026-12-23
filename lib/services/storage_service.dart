import 'dart:io';
import 'package:flutter/services.dart';
import 'package:path_provider/path_provider.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/alert.dart';
import 'package:flutter/foundation.dart'; // For debugPrint

class StorageService {
  static const String _keyAlerts = 'saved_alerts';

  static const String _keySelectedAdhan = 'selected_adhan_sound';
  static const String _keySelectedAlarm = 'selected_alarm_sound';

  /// Save alerts list to SharedPreferences
  Future<void> saveAlerts(List<Alert> alerts) async {
    final prefs = await SharedPreferences.getInstance();
    final String encodedData = Alert.encodeList(alerts);
    await prefs.setString(_keyAlerts, encodedData);
  }

  /// Load alerts list from SharedPreferences
  Future<List<Alert>> loadAlerts() async {
    final prefs = await SharedPreferences.getInstance();
    final String? alertsString = prefs.getString(_keyAlerts);
    if (alertsString != null && alertsString.isNotEmpty) {
      return Alert.decodeList(alertsString);
    }
    return [];
  }

  /// Clear all saved alerts
  Future<void> clearAlerts() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_keyAlerts);
  }

  // ===========================================================================
  // SOUND SELECTION
  // ===========================================================================

  /// Save selected Adhan sound (filename or path)
  Future<void> saveSelectedAdhanSound(String path) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_keySelectedAdhan, path);
  }

  /// Get selected Adhan sound (default: 'adhan_1')
  Future<String> getSelectedAdhanSound() async {
    final prefs = await SharedPreferences.getInstance();
    // Default to 'adhan_1' as per user request
    return prefs.getString(_keySelectedAdhan) ?? 'adhan_1';
  }

  /// Save selected Alarm sound (filename or path)
  Future<void> saveSelectedAlarmSound(String path) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_keySelectedAlarm, path);
  }

  /// Get selected Alarm sound (default: 'alert_default')
  Future<String> getSelectedAlarmSound() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(_keySelectedAlarm) ?? 'alert_default';
  }

  // ===========================================================================
  // HIJRI DATE ADJUSTMENT
  // ===========================================================================

  static const String _hijriOffsetKey = 'hijri_offset';

  /// Save Hijri date offset (e.g. +1, -1)
  Future<void> saveHijriOffset(int offset) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setInt(_hijriOffsetKey, offset);
  }

  /// Get Hijri date offset (default: 0)
  Future<int> getHijriOffset() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getInt(_hijriOffsetKey) ?? 0;
  }

  // ===========================================================================
  // ASSET MANAGEMENT (BACKGROUND PLAYBACK FIX)
  // ===========================================================================

  /// Copies an external file (e.g. from FilePicker) to the app's local documents directory.
  /// Returns the path of the new local file.
  Future<String> copyExternalFileToLocal(String originalPath) async {
    final File originalFile = File(originalPath);
    if (!await originalFile.exists()) {
      throw Exception("Original file does not exist: $originalPath");
    }

    final appDir = await getApplicationDocumentsDirectory();
    final customSoundsDir = Directory('${appDir.path}/custom_sounds');
    if (!await customSoundsDir.exists()) {
      await customSoundsDir.create(recursive: true);
    }

    // Generate a safe unique filename to avoid collisions?
    // For now, let's keep the original name but maybe prefix/suffix if needed.
    // Actually simplicity is better: just copy with basename.
    // Use path provider's basename which we don't have imported here, so we implement simple split.
    String filename = originalPath.split(Platform.pathSeparator).last;

    // Sanitize filename just in case
    filename = filename.replaceAll(RegExp(r'[^\w\.-]'), '_');

    final String newPath = '${customSoundsDir.path}/$filename';
    await originalFile.copy(newPath);

    debugPrint("📦 [Storage] Copied external file to: $newPath");
    return newPath;
  }

  /// Ensures default sounds are copied to local storage for background access
  Future<void> ensureDefaultSoundsExist() async {
    // Always check on startup, don't rely on cached bool flag solely
    // because user might have cleared data or deleted files.
    // effectively idempotency check inside loop.

    try {
      final dir = await getApplicationDocumentsDirectory();

      // List of default assets to copy
      // MAP: Asset Path -> Filename
      final Map<String, String> assetsToCopy = {
        'assets/alert_sounds/adhan_default.mp3': 'adhan_default.mp3',
        'assets/alert_sounds/alert_default.mp3': 'alert_default.mp3',
      };

      for (final entry in assetsToCopy.entries) {
        final assetPath = entry.key;
        final filename = entry.value;
        final file = File('${dir.path}/$filename');

        // Check if it exists AND has content (size > 0)
        // If it's 0 bytes, it's corrupted, so overwrite it.
        bool needsCopy = !await file.exists();
        if (!needsCopy) {
          final len = await file.length();
          if (len == 0) needsCopy = true;
        }

        if (needsCopy) {
          debugPrint(
            "📦 [Storage] Copying/Repairing $filename to local storage...",
          );
          // Load from assets
          try {
            final byteData = await rootBundle.load(assetPath);
            final buffer = byteData.buffer;

            // Create file if not exists
            if (!await file.exists()) {
              await file.create(recursive: true);
            }

            // Write to file
            await file.writeAsBytes(
              buffer.asUint8List(
                byteData.offsetInBytes,
                byteData.lengthInBytes,
              ),
              flush: true, // Force write to disk
            );
            debugPrint("✅ [Storage] Copied $filename successfully.");
          } catch (e) {
            debugPrint("❌ [Storage] Failed to copy $filename: $e");
          }
        }
      }
    } catch (e) {
      debugPrint("❌ [Storage] Error ensuring default sounds: $e");
    }
  }
}
