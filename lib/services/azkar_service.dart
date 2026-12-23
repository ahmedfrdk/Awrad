import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart' show rootBundle;

class AzkarService {
  // Level 1: Essentials
  // Level 2: Daily Life
  // Level 3: Occasions

  Future<Map<String, dynamic>> _loadAzkarFile(String filename) async {
    try {
      final String jsonString = await rootBundle.loadString(
        'assets/azkar_data/$filename',
      );
      final Map<String, dynamic> data = json.decode(jsonString);
      final List<dynamic> content = data['content'] ?? [];
      final String title = data['title'] ?? 'Unknown';

      List<dynamic> mappedList = content.map((item) {
        return {
          'text': item['zekr'],
          'count': item['repeat'],
          'fadl': item['bless'],
          'audio': null,
          'filename': null,
        };
      }).toList();

      return {'category': title, 'array': mappedList};
    } catch (e) {
      debugPrint("Error loading $filename: $e");
      return {};
    }
  }

  Future<Map<String, dynamic>> _loadPostPrayerAzkar() async {
    try {
      final String jsonString = await rootBundle.loadString(
        'assets/azkar_data/azkar_after-prayer.json',
      );
      final Map<String, dynamic> data = json.decode(jsonString);
      // Note: This specific file uses 'items' instead of 'content'
      final List<dynamic> items = data['items'] ?? [];
      final String title = data['category'] ?? 'أذكار بعد الصلاة';

      List<dynamic> mappedList = items.map((item) {
        return {
          'text': item['text'],
          'count': item['repeat'],
          'fadl': item['note'], // Map 'note' to 'fadl'
          'audio': null,
          'filename': null,
        };
      }).toList();

      return {'category': title, 'array': mappedList};
    } catch (e) {
      debugPrint("Error loading Post-Prayer Azkar: $e");
      return {};
    }
  }

  Future<Map<String, dynamic>> _loadMosqueAzkar() async {
    try {
      final String jsonString = await rootBundle.loadString(
        'assets/azkar_data/azkar_masjed.json',
      );
      final Map<String, dynamic> data = json.decode(jsonString);
      final List<dynamic> items = data['items'] ?? [];
      final String title = data['category'] ?? 'أذكار المسجد';

      List<dynamic> mappedList = items.map((item) {
        return {
          'text': item['text'],
          'count': item['repeat'],
          'fadl': item['note'], // Map 'note' to 'fadl'
          'audio': null,
          'filename': null,
        };
      }).toList();

      return {'category': title, 'array': mappedList};
    } catch (e) {
      debugPrint("Error loading Mosque Azkar: $e");
      return {};
    }
  }

  Future<Map<String, dynamic>> _loadHomeAzkar() async {
    try {
      final String jsonString = await rootBundle.loadString(
        'assets/azkar_data/azkar_go&out-home.json',
      );
      final Map<String, dynamic> data = json.decode(jsonString);
      final List<dynamic> items = data['items'] ?? [];
      final String title = data['category'] ?? 'أذكار دخول وخروج المنزل';

      List<dynamic> mappedList = items.map((item) {
        return {
          'text': item['text'],
          'count': item['repeat'],
          'fadl': item['note'], // Map 'note' to 'fadl'
          'audio': null,
          'filename': null,
        };
      }).toList();

      return {'category': title, 'array': mappedList};
    } catch (e) {
      debugPrint("Error loading Home Azkar: $e");
      return {};
    }
  }

  Future<Map<String, dynamic>> _loadSleepAzkar() async {
    try {
      final String jsonString = await rootBundle.loadString(
        'assets/azkar_data/azkar_before-sleep.json',
      );
      final Map<String, dynamic> data = json.decode(jsonString);
      final List<dynamic> items = data['items'] ?? [];
      final String title = data['category'] ?? 'أذكار النوم';

      List<dynamic> mappedList = items.map((item) {
        return {
          'text': item['text'],
          'count': item['repeat'],
          'fadl': item['note'], // Map 'note' to 'fadl'
          'audio': null,
          'filename': null,
        };
      }).toList();

      return {'category': title, 'array': mappedList};
    } catch (e) {
      debugPrint("Error loading Sleep Azkar: $e");
      return {};
    }
  }

  Future<Map<String, dynamic>> _loadWakingAzkar() async {
    try {
      final String jsonString = await rootBundle.loadString(
        'assets/azkar_data/azkar_istquaz.json',
      );
      final Map<String, dynamic> data = json.decode(jsonString);
      final List<dynamic> items = data['items'] ?? [];
      final String title = data['category'] ?? 'أذكار الاستيقاظ';

      List<dynamic> mappedList = items.map((item) {
        return {
          'text': item['text'],
          'count': item['repeat'],
          'fadl': item['note'], // Map 'note' to 'fadl'
          'audio': null,
          'filename': null,
        };
      }).toList();

      return {'category': title, 'array': mappedList};
    } catch (e) {
      debugPrint("Error loading Waking Azkar: $e");
      return {};
    }
  }

  Future<Map<String, dynamic>> _loadWorryAzkar() async {
    try {
      final String jsonString = await rootBundle.loadString(
        'assets/azkar_data/dua_alkarb-hazan.json',
      );
      final Map<String, dynamic> data = json.decode(jsonString);
      final List<dynamic> items = data['items'] ?? []; // 'items' key
      final String title = data['name'] ?? 'دعاء الهم و الكرب';

      List<dynamic> mappedList = items.map((item) {
        return {
          'text': item['content'],
          'count': 1,
          'fadl': item['note'],
          'audio': null,
          'filename': null,
          'hideCounter': true, // Hide Counter Flag
        };
      }).toList();

      return {'category': title, 'array': mappedList};
    } catch (e) {
      debugPrint("Error loading Worry Azkar: $e");
      return {};
    }
  }

  Future<Map<String, dynamic>> _loadTravelAzkar() async {
    try {
      final String jsonString = await rootBundle.loadString(
        'assets/azkar_data/dua_safar.json',
      );
      final Map<String, dynamic> data = json.decode(jsonString);
      // Determine if 'content' is a list or single object if needed, but based on user prompt it's a single object usually
      // However, assuming standard JSON array or object. Let's handle single object logic if needed.
      // Based on typical structure, let's assume it might be a single object or list.
      // If the file content is a single object representing the dua:

      final String title = data['name'] ?? 'دعاء السفر';
      final String content = data['content'] ?? '';
      final String note = data['note'] ?? '';

      return {
        'category': title,
        'array': [
          {
            'text': content,
            'count': 1,
            'fadl': note,
            'audio': null,
            'filename': null,
            'hideCounter': true, // Hide Counter Flag
          },
        ],
      };
    } catch (e) {
      debugPrint("Error loading Travel Azkar: $e");
      return {};
    }
  }

  Future<Map<String, dynamic>> _loadIstikharaAzkar() async {
    try {
      final String jsonString = await rootBundle.loadString(
        'assets/azkar_data/dua_al-astkhara.json',
      );
      final Map<String, dynamic> data = json.decode(jsonString);

      final String title = data['name'] ?? 'دعاء الاستخارة';
      final String content = data['content'] ?? '';
      final String note = data['note'] ?? '';

      return {
        'category': title,
        'array': [
          {
            'text': content,
            'count': 1,
            'fadl': note,
            'audio': null,
            'filename': null,
            'hideCounter': true, // Hide Counter Flag
          },
        ],
      };
    } catch (e) {
      debugPrint("Error loading Istikhara Azkar: $e");
      return {};
    }
  }

  Future<List<dynamic>> getAzkarCategories() async {
    try {
      List<dynamic> filteredList = [];
      final List<String> standardFiles = [
        'azkar_sabah.json',
        'azkar_massa.json',
      ];

      // 1. Load Standard Files (Morning/Evening)
      for (String file in standardFiles) {
        final data = await _loadAzkarFile(file);
        if (data.isNotEmpty) {
          filteredList.add(data);
        }
      }

      // Inject Masbaha after Evening Azkar (Index 2 in final list)
      // Logic: Morning [0], Evening [1] -> Adds Masbaha to become [2]
      // Wait, user wants: Morning, Evening, Tasbeeh
      // Current standardFiles order: Sabah, Massa -> [Sabah, Massa]
      // So appending Masbaha now will result in [Sabah, Massa, Masbaha]
      // Which matches the requirement: "Evening Azkar appears next to Morning Azkar, and Tasbeeh moves down"
      // If Grid is 2 columns: Row 1 [Sabah, Massa], Row 2 [Tasbeeh, ...] (RTL: Sabah Right, Massa Left)

      filteredList.add({
        'category': 'مسبحة',
        'icon': Icons.data_usage,
        'array': [], // Empty for now
      });

      // 2. Load Post-Prayer Azkar
      final postPrayer = await _loadPostPrayerAzkar();
      if (postPrayer.isNotEmpty) {
        filteredList.add(postPrayer);
      }

      // 3. Load Mosque Azkar
      final mosque = await _loadMosqueAzkar();
      if (mosque.isNotEmpty) {
        filteredList.add(mosque);
      }

      // 4. Load Home Azkar
      final home = await _loadHomeAzkar();
      if (home.isNotEmpty) {
        filteredList.add(home);
      }

      // 5. Load Sleep Azkar
      final sleep = await _loadSleepAzkar();
      if (sleep.isNotEmpty) {
        filteredList.add(sleep);
      }

      // 6. Load Waking Azkar
      final waking = await _loadWakingAzkar();
      if (waking.isNotEmpty) {
        filteredList.add(waking);
      }

      // 7. Load Worry Azkar
      final worry = await _loadWorryAzkar();
      if (worry.isNotEmpty) {
        filteredList.add(worry);
      }

      // 8. Load Travel Azkar
      final travel = await _loadTravelAzkar();
      if (travel.isNotEmpty) {
        filteredList.add(travel);
      }

      // 9. Load Istikhara Azkar
      final istikhara = await _loadIstikharaAzkar();
      if (istikhara.isNotEmpty) {
        filteredList.add(istikhara);
      }

      return filteredList;
    } catch (e) {
      debugPrint("Error loading Azkar data: $e");
      return [];
    }
  }

  Future<List<Map<String, dynamic>>> getCustomAzkar() async {
    try {
      // Lazy load SharedPreferences inside the methods or pass it in if initialized elsewhere.
      // Since this plugin initializes asynchronously, we can just callgetInstance().
      // Note: In production, might be better to initialize prefs once.
      // However, for this implementation plan:
      // import 'package:shared_preferences/shared_preferences.dart'; is needed at top.
      final prefs = await SharedPreferences.getInstance();
      final String? jsonString = prefs.getString('user_custom_azkar');
      if (jsonString != null) {
        // Decode JSON and cast to List<Map>
        List<dynamic> decoded = json.decode(jsonString);
        return decoded.cast<Map<String, dynamic>>();
      }
      return [];
    } catch (e) {
      debugPrint("Error loading persistent custom azkar: $e");
      return [];
    }
  }

  Future<void> saveCustomCategory(Map<String, dynamic> newCategory) async {
    try {
      final prefs = await SharedPreferences.getInstance();
      // 1. Get existing list
      List<Map<String, dynamic>> currentList = await getCustomAzkar();
      // 2. Append new item
      currentList.add(newCategory);
      // 3. Save back as JSON string
      await prefs.setString('user_custom_azkar', json.encode(currentList));
    } catch (e) {
      debugPrint("Error saving custom azkar: $e");
    }
  }

  Future<void> removeCustomCategory(String titleToDelete) async {
    try {
      final prefs = await SharedPreferences.getInstance();
      List<Map<String, dynamic>> currentList = await getCustomAzkar();

      // Remove item where category name matches
      currentList.removeWhere((item) => item['category'] == titleToDelete);

      // Save updated list
      await prefs.setString('user_custom_azkar', json.encode(currentList));
    } catch (e) {
      debugPrint("Error removing custom azkar: $e");
    }
  }
}
