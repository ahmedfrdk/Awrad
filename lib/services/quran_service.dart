import 'package:flutter/foundation.dart';
import 'package:quran/quran.dart' as quran;
import '../models/surah.dart';

class QuranService extends ChangeNotifier {
  List<Surah> _surahs = [];
  bool _isLoading = true;

  List<Surah> get surahs => _surahs;
  bool get isLoading => _isLoading;

  QuranService() {
    // بدل القراءة المباشرة، نطلب البيانات في الخلفية
    _loadDataInBackground();
  }

  // هذه الدالة تعمل في الخلفية ولا تعطل التطبيق
  Future<void> _loadDataInBackground() async {
    try {
      // compute تنقل العمل الشاق إلى معالج آخر
      final loadedSurahs = await compute(_generateSurahList, null);

      _surahs = loadedSurahs;
      _isLoading = false;
      notifyListeners();
    } catch (e) {
      debugPrint("Error loading Surahs: $e");
      _isLoading = false;
      notifyListeners();
    }
  }

  // دالة ثابتة (Static) مطلوبة لعمل compute
  static List<Surah> _generateSurahList(dynamic _) {
    List<Surah> surahList = [];
    for (int i = 1; i <= 114; i++) {
      surahList.add(
        Surah(
          id: i,
          arabicName: quran.getSurahNameArabic(i),
          type: quran.getPlaceOfRevelation(i) == 'Makkah' ? 'مكية' : 'مدنية',
          ayahs: [],
        ),
      );
    }
    return surahList;
  }

  // دالة جلب الآيات (تبقى كما هي)
  List<String> getSurahVerses(int surahNumber) {
    int count = quran.getVerseCount(surahNumber);
    List<String> verses = [];
    for (int i = 1; i <= count; i++) {
      String verse = quran.getVerse(surahNumber, i);
      if (surahNumber != 1 && surahNumber != 9 && i == 1) {
        List<String> words = verse.split(' ');
        if (words.isNotEmpty &&
            (words[0].contains("بسم") || words[0].contains("بِسْمِ"))) {
          if (words.length > 4) {
            verse = words.sublist(4).join(' ');
          }
        }
      }
      verses.add(verse);
    }
    return verses;
  }
}
