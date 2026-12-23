import 'package:just_audio/just_audio.dart';
import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:just_audio_background/just_audio_background.dart';
import 'package:quran/quran.dart' as quran;
import 'package:connectivity_plus/connectivity_plus.dart';
import 'download_service.dart';

class Reciter {
  final String name;
  final String id;
  final String? baseUrl;

  const Reciter({required this.name, required this.id, this.baseUrl});
}

class AudioService extends ChangeNotifier {
  static final AudioService _instance = AudioService._internal();

  factory AudioService() => _instance;

  AudioService._internal() {
    _loadSettings();
    _player.playerStateStream.listen((state) {
      if (state.processingState == ProcessingState.completed) {
        if (_playlist.isNotEmpty && _currentIndex != -1) {
          playNext();
        }
      }
    });
  }

  final AudioPlayer _player = AudioPlayer();
  Reciter _currentReciter = reciters[0];
  int? _currentSurah;
  int? _currentAyah;

  // Playlist State
  List<int> _playlist = [];
  int _currentIndex = -1;

  // New State Variable for Lifecycle Strategy
  bool _isAyahPlayback = false;
  bool get isAyahPlayback => _isAyahPlayback;

  Reciter get currentReciter => _currentReciter;
  int? get currentSurah => _currentSurah; // Make currentSurah public

  // Expose Streams from just_audio
  Stream<Duration> get positionStream => _player.positionStream;
  Stream<Duration> get durationStream =>
      _player.durationStream.map((d) => d ?? Duration.zero);
  Stream<PlayerState> get playerStateStream => _player.playerStateStream;
  bool get isPlaying => _player.playing;

  // ... (Reciter lists definitions remain unchanged) ...

  Future<void> stop() async {
    await _player.stop();
    _currentSurah = null;
    _currentAyah = null;
    notifyListeners();
  }

  static const List<Reciter> reciters = [
    Reciter(id: 'Alafasy_128kbps', name: 'مشاري العفاسي'),
    Reciter(id: 'Husary_128kbps', name: 'محمود خليل الحصري'),
    Reciter(id: 'Minshawy_Murattal_128kbps', name: 'محمد صديق المنشاوي (مرتل)'),
    Reciter(id: 'Abdurrahmaan_As-Sudais_192kbps', name: 'عبد الرحمن السديس'),
    Reciter(id: 'Yasser_Ad-Dussary_128kbps', name: 'ياسر الدوسري'),
    Reciter(
      id: 'Abdul_Basit_Murattal_192kbps',
      name: 'عبد الباسط عبد الصمد (مرتل)',
    ),
    Reciter(id: 'MaherAlMuaiqly128kbps', name: 'ماهر المعيقلي'),
    Reciter(id: 'Mahmoud_Ali_al_Banna_32kbps', name: 'محمود علي البنا (مرتل)'),
  ];

  // 2. NEW List (Specifically for Surah Playback)
  static final List<Reciter> surahReciters = [
    Reciter(id: 'Alafasy_128kbps', name: 'مشاري العفاسي'),
    Reciter(id: 'Abdurrahmaan_As-Sudais_192kbps', name: 'عبد الرحمن السديس'),
    Reciter(id: 'Saad_AlGhamdi', name: 'سعد الغامدي'),
    Reciter(id: 'MaherAlMuaiqly128kbps', name: 'ماهر المعيقلي'),
    Reciter(id: 'Ahmed_Al_Ajmi_User', name: 'أحمد العجمي'),
    Reciter(id: 'Yasser_Ad-Dussary_128kbps', name: 'ياسر الدوسري'),

    // Fixed Mujawwad Reciters
    Reciter(id: 'Minshawy_Mujawwad_Fixed', name: 'محمد صديق المنشاوي (مجود)'),
    Reciter(
      id: 'Abdul_Basit_Mujawwad_Fixed',
      name: 'عبد الباسط عبد الصمد (مجود)',
    ),

    // Husary (New Additions)
    Reciter(id: 'Husary_Murattal_13', name: 'محمود خليل الحصري (مرتل)'),
    Reciter(id: 'Husary_Mujawwad_13', name: 'محمود خليل الحصري (مجود)'),

    // Murattal Versions (Keep as fallback or alternative)
    Reciter(id: 'Minshawy_Murattal_128kbps', name: 'محمد صديق المنشاوي (مرتل)'),
    Reciter(
      id: 'Abdul_Basit_Murattal_192kbps',
      name: 'عبد الباسط عبد الصمد (مرتل)',
    ),

    // Ali Jaber
    Reciter(
      name: 'علي جابر',
      id: 'a_jbr',
      baseUrl: 'https://server11.mp3quran.net/a_jbr/',
    ),

    // Mahmoud Ali Al-Banna (Murattal)
    Reciter(
      name: 'محمود علي البنا (مرتل)',
      id: 'bna',
      baseUrl: 'https://server8.mp3quran.net/bna/',
    ),

    // Mahmoud Ali Al-Banna (Mujawwad)
    Reciter(
      name: 'محمود علي البنا (مجود)',
      id: 'bna_mjwd',
      baseUrl: 'https://server8.mp3quran.net/bna/Almusshaf-Al-Mojawwad/',
    ),
  ];

  final Map<String, String> _fullSurahServers = {
    // Standard Reciters
    'Alafasy_128kbps': 'https://server8.mp3quran.net/afs/',
    'Abdurrahmaan_As-Sudais_192kbps': 'https://server11.mp3quran.net/sds/',
    'Yasser_Ad-Dussary_128kbps': 'https://server11.mp3quran.net/yasser/',
    'MaherAlMuaiqly128kbps': 'https://server12.mp3quran.net/maher/',
    'Saad_AlGhamdi': 'https://server7.mp3quran.net/s_gmd/',

    // Fixed & New Reciters
    'Ahmed_Al_Ajmi_User': 'https://server10.mp3quran.net/ajm/',
    'Minshawy_Mujawwad_Fixed':
        'https://server10.mp3quran.net/minsh/Almusshaf-Al-Mojawwad/',
    'Abdul_Basit_Mujawwad_Fixed':
        'https://server7.mp3quran.net/basit/Almusshaf-Al-Mojawwad/',
    'Husary_Murattal_13': 'https://server13.mp3quran.net/husr/',
    'Husary_Mujawwad_13':
        'https://server13.mp3quran.net/husr/Almusshaf-Al-Mojawwad/',

    // Murattal Versions (Keep as is)
    'Minshawy_Murattal_128kbps': 'https://server10.mp3quran.net/minsh/',
    'Abdul_Basit_Murattal_192kbps': 'https://server7.mp3quran.net/basit/',
  };

  Future<void> _loadSettings() async {
    final prefs = await SharedPreferences.getInstance();
    final savedId = prefs.getString('last_reciter_id');
    if (savedId != null) {
      try {
        _currentReciter = reciters.firstWhere((r) => r.id == savedId);
        notifyListeners();
      } catch (_) {}
    }
  }

  Future<void> playAyah(int surah, int ayah) async {
    await _checkConnectivity();

    _currentSurah = surah;
    _currentAyah = ayah;
    _isAyahPlayback = true; // Set Context Flag for Ayah Learning Mode

    String paddedSurah = surah.toString().padLeft(3, '0');
    String paddedAyah = ayah.toString().padLeft(3, '0');
    String url =
        'https://everyayah.com/data/${_currentReciter.id}/$paddedSurah$paddedAyah.mp3';

    try {
      await _player.setAudioSource(
        AudioSource.uri(
          Uri.parse(url),
          tag: MediaItem(
            id: url,
            album: quran.getSurahNameArabic(surah),
            title: "الآية $ayah",
            artist: _currentReciter.name,
            artUri: Uri.parse(
              "https://img.freepik.com/premium-vector/quran-logo-vector_1438-511.jpg",
            ),
          ),
        ),
      );
      _player.play();
    } catch (e) {
      debugPrint("Error playing audio: $e");
      rethrow;
    }
  }

  Future<void> playDownloadedPlaylist({
    required Reciter reciter,
    required List<int> surahIds,
    required int initialIndex,
  }) async {
    _playlist = List.from(surahIds);
    _currentIndex = initialIndex; // Use the provided index directly

    // Update reciter if different
    if (_currentReciter.id != reciter.id) {
      _currentReciter = reciter;
      notifyListeners();
      // Save preference
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString('last_reciter_id', reciter.id);
    }

    await playSurah(_playlist[_currentIndex], isPlaylist: true);
  }

  Future<void> playNext() async {
    if (_playlist.isNotEmpty) {
      _currentIndex = (_currentIndex + 1) % _playlist.length;
      await playSurah(_playlist[_currentIndex], isPlaylist: true);
    } else {
      // Online Logic (1-114 Loop)
      if (_currentSurah == null) return;
      int nextId = _currentSurah! + 1;
      if (nextId > 114) nextId = 1;
      await playSurah(nextId);
    }
  }

  Future<void> playPrevious() async {
    if (_playlist.isNotEmpty) {
      _currentIndex = (_currentIndex - 1 + _playlist.length) % _playlist.length;
      await playSurah(_playlist[_currentIndex], isPlaylist: true);
    } else {
      // Online Logic (1-114 Loop)
      if (_currentSurah == null) return;
      int prevId = _currentSurah! - 1;
      if (prevId < 1) prevId = 114;
      await playSurah(prevId);
    }
  }

  Future<void> playSurah(int surahNumber, {bool isPlaylist = false}) async {
    if (!isPlaylist) {
      _playlist = []; // Clear playlist if playing individual surah
      _currentIndex = -1;
    }
    _isAyahPlayback = false; // Set Context Flag for Surah Listening Mode
    _currentSurah = surahNumber; // FIX: Update current surah state
    notifyListeners(); // FIX: Notify UI to show player immediately

    // 1. Check for Local File First
    // We don't check connectivity yet because if we have the file, we don't need internet.
    String paddedSurah = surahNumber.toString().padLeft(3, '0');

    // Check if downloaded
    bool isDownloaded = await DownloadService().isSurahDownloaded(
      _currentReciter.id,
      surahNumber,
    );

    Uri audioUri;

    if (isDownloaded) {
      String localPath = await DownloadService().getLocalFilePath(
        _currentReciter.id,
        surahNumber,
      );
      audioUri = Uri.file(localPath);
      debugPrint("Playing OFFLINE from: $localPath");
    } else {
      // 2. Fallback to Stream (Check Connectivity First)
      await _checkConnectivity();
      String serverUrl =
          _currentReciter.baseUrl ??
          _fullSurahServers[_currentReciter.id] ??
          'https://server8.mp3quran.net/afs/';
      String url = '$serverUrl$paddedSurah.mp3';
      audioUri = Uri.parse(url);
      debugPrint("Playing ONLINE from: $url");
    }

    try {
      await _player.setAudioSource(
        AudioSource.uri(
          audioUri,
          tag: MediaItem(
            id: audioUri.toString(),
            album: "القرآن الكريم",
            title: "سورة ${quran.getSurahNameArabic(surahNumber)}",
            artist: _currentReciter.name,
            artUri: Uri.parse(
              "https://img.freepik.com/premium-vector/quran-logo-vector_1438-511.jpg",
            ),
          ),
        ),
      );
      _player.play();
    } catch (e) {
      debugPrint("Error playing audio: $e");
      throw Exception("تعذر تشغيل الملف الصوتي");
    }
  }

  Future<void> seek(Duration position) async {
    await _player.seek(position);
  }

  Future<void> pause() async {
    await _player.pause();
  }

  Future<void> resume() async {
    await _player.play();
  }

  void changeReciter(Reciter newReciter) async {
    _currentReciter = newReciter;
    notifyListeners();
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('last_reciter_id', newReciter.id);

    if (_player.playing && _currentSurah != null && _currentAyah != null) {
      playAyah(_currentSurah!, _currentAyah!);
    }
  }

  Future<void> _checkConnectivity() async {
    final connectivityResult = await Connectivity().checkConnectivity();
    if (connectivityResult.contains(ConnectivityResult.none)) {
      throw Exception("لا يوجد اتصال بالإنترنت");
    }
  }

  @override
  void dispose() {
    _player.dispose();
    super.dispose();
  }
}
