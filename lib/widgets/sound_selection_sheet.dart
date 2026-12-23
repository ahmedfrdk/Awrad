import 'package:flutter/material.dart';
import 'package:audioplayers/audioplayers.dart';

import '../services/storage_service.dart';

class SoundSelectionSheet extends StatefulWidget {
  final bool isAdhan;

  const SoundSelectionSheet({super.key, required this.isAdhan});

  @override
  State<SoundSelectionSheet> createState() => _SoundSelectionSheetState();
}

class _SoundSelectionSheetState extends State<SoundSelectionSheet> {
  final StorageService _storageService = StorageService();
  final AudioPlayer _audioPlayer = AudioPlayer();

  // List of default sounds (assets/sounds or raw resources)
  late final List<Map<String, String>> _defaultSounds;

  String? _selectedSound;
  String? _currentlyPlaying;
  bool _isPlaying = false;

  @override
  void initState() {
    super.initState();
    _initDefaultSounds();
    _loadData();

    _audioPlayer.onPlayerComplete.listen((event) {
      if (mounted) {
        setState(() {
          _isPlaying = false;
          _currentlyPlaying = null;
        });
      }
    });
  }

  void _initDefaultSounds() {
    if (widget.isAdhan) {
      _defaultSounds = [
        {'name': 'أذان 1 (افتراضي)', 'path': 'adhan_1'},
        {'name': 'أذان 2', 'path': 'adhan_2'},
        {'name': 'أذان 3', 'path': 'adhan_3'},
        {'name': 'أذان 4', 'path': 'adhan_4'},
        {'name': 'أذان 5', 'path': 'adhan_5'},
      ];
    } else {
      _defaultSounds = [
        {'name': 'المنبه الافتراضي', 'path': 'alert_default'},
      ];
    }
  }

  Future<void> _loadData() async {
    // 1. Get Selected Sound
    String selected;
    if (widget.isAdhan) {
      selected = await _storageService.getSelectedAdhanSound();
    } else {
      selected = await _storageService.getSelectedAlarmSound();
    }

    // Map 'adhan_default' and 'alert_default' back to asset path for UI
    if (selected == 'adhan_default') {
      selected = 'assets/alert_sounds/adhan_default.mp3';
    } else if (selected == 'alert_default') {
      selected = 'assets/alert_sounds/alert_default.mp3';
    }

    if (mounted) {
      setState(() {
        _selectedSound = selected;
      });
    }
  }

  Future<void> _playSound(String path) async {
    try {
      if (_currentlyPlaying == path && _isPlaying) {
        await _audioPlayer.stop();
        setState(() {
          _isPlaying = false;
          _currentlyPlaying = null;
        });
      } else {
        await _audioPlayer.stop(); // Stop current

        String assetPath = path;
        if (!assetPath.contains('/')) {
          // It's a short name like 'adhan_1'. Resole to asset for preview.
          assetPath = 'alert_sounds/$path.mp3';
        }

        // Remove 'assets/' prefix as AssetSource adds it automatically
        if (assetPath.startsWith('assets/')) {
          assetPath = assetPath.substring('assets/'.length);
        }
        await _audioPlayer.play(AssetSource(assetPath));

        if (mounted) {
          setState(() {
            _currentlyPlaying = path;
            _isPlaying = true;
          });
        }
      }
    } catch (e) {
      debugPrint("Error playing sound: $e");
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text("Error playing sound: $e"),
            duration: const Duration(milliseconds: 1500),
          ),
        );
      }
    }
  }

  Future<void> _saveSelection() async {
    if (_selectedSound != null) {
      String soundToSave = _selectedSound!;
      // Now we just save the clean name (e.g. 'adhan_1') directly as selectedSound is now clean name for defaults.
      // But wait! in _playSound we might need to handle 'adhan_1' vs 'assets/...'?
      // Actually my _initDefaultSounds uses short names now.
      // So _selectedSound will be 'adhan_1'.

      if (widget.isAdhan) {
        await _storageService.saveSelectedAdhanSound(soundToSave);
      } else {
        await _storageService.saveSelectedAlarmSound(soundToSave);
      }
      if (mounted) {
        Navigator.pop(context);
      }
    }
  }

  @override
  void dispose() {
    _audioPlayer.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Dialog(
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(
              widget.isAdhan ? "اختر صوت الأذان" : "اختر نغمة المنبه",
              style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 20),

            Flexible(
              child: ListView(
                shrinkWrap: true,
                physics: const ClampingScrollPhysics(),
                children: [
                  ..._defaultSounds.map((sound) {
                    bool isSelected = _selectedSound == sound['path'];
                    bool isPlaying =
                        _currentlyPlaying == sound['path'] && _isPlaying;
                    return ListTile(
                      title: Text(sound['name']!),
                      leading: IconButton(
                        icon: Icon(
                          isPlaying
                              ? Icons.stop_circle
                              : Icons.play_circle_fill,
                        ),
                        color: Theme.of(context).primaryColor,
                        onPressed: () => _playSound(sound['path']!),
                      ),
                      trailing: isSelected
                          ? const Icon(Icons.check_circle, color: Colors.green)
                          : null,
                      onTap: () {
                        setState(() => _selectedSound = sound['path']);
                      },
                      tileColor: isSelected
                          ? Theme.of(
                              context,
                            ).primaryColor.withValues(alpha: 0.1)
                          : null,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(10),
                      ),
                    );
                  }),
                ],
              ),
            ),

            const SizedBox(height: 20),
            Row(
              children: [
                Expanded(
                  child: TextButton(
                    onPressed: () => Navigator.pop(context),
                    child: const Text(
                      "إلغاء",
                      style: TextStyle(color: Colors.grey),
                    ),
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: ElevatedButton(
                    onPressed: _saveSelection,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: Theme.of(context).primaryColor,
                      foregroundColor: Colors.white,
                    ),
                    child: const Text("حفظ"),
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
