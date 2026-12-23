import 'dart:io';
import 'package:flutter/material.dart';

import 'package:path_provider/path_provider.dart';
import 'package:quran/quran.dart' as quran;
import 'package:just_audio/just_audio.dart'; // For PlayerState
import '../services/audio_service.dart';
import '../widgets/audio_player_widget.dart';

class DownloadedSurahsScreen extends StatefulWidget {
  final Reciter reciter;

  const DownloadedSurahsScreen({super.key, required this.reciter});

  @override
  State<DownloadedSurahsScreen> createState() => _DownloadedSurahsScreenState();
}

class _DownloadedSurahsScreenState extends State<DownloadedSurahsScreen>
    with SingleTickerProviderStateMixin {
  List<int> _downloadedSurahs = [];
  bool _isLoading = true;
  AnimationController? _animationController;
  final AudioService _audioService = AudioService();

  @override
  void initState() {
    super.initState();
    // Initialize the controller FIRST to prevent LateInitializationError
    _animationController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 300),
    );

    // Persistence Check: Show player if already playing
    // Persistence Check: Show player if already playing
    if (_audioService.currentSurah != null) {
      _animationController?.value = 1.0;
    }

    _loadDownloads();
  }

  @override
  void dispose() {
    _animationController?.dispose();
    super.dispose();
  }

  Future<void> _loadDownloads() async {
    try {
      final directory = await getApplicationDocumentsDirectory();
      // Files format: surah_{id}_reciter_{reciterId}.mp3
      // We need to filter by reciterId
      final files = directory.listSync();

      final List<int> surahIds = [];
      final String filter = "reciter_${widget.reciter.id}.mp3";

      for (var file in files) {
        if (file is File && file.path.endsWith(filter)) {
          // Extract Surah ID
          // Filename e.g.: .../surah_114_reciter_Alafasy_128kbps.mp3
          final filename = file.path.split(Platform.pathSeparator).last;
          // parts: [surah, 114, reciter, Alafasy, 128kbps.mp3] -> this logic is fragile if ID has underscores

          // Better Regex approach
          final RegExp regex = RegExp(r'surah_(\d+)_reciter_');
          final match = regex.firstMatch(filename);
          if (match != null) {
            final idStr = match.group(1);
            if (idStr != null) {
              surahIds.add(int.parse(idStr));
            }
          }
        }
      }

      surahIds.sort();

      setState(() {
        _downloadedSurahs = surahIds;
        _isLoading = false;
      });
    } catch (e) {
      debugPrint("Error loading downloads: $e");
      setState(() {
        _isLoading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(
          widget.reciter.name,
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
      backgroundColor: const Color(0xFFF5F5F5),
      body: Stack(
        children: [
          _isLoading
              ? const Center(child: CircularProgressIndicator())
              : _downloadedSurahs.isEmpty
              ? Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(Icons.cloud_off, size: 64, color: Colors.grey[400]),
                      const SizedBox(height: 16),
                      Text(
                        "لا توجد تنزيلات لهذا القارئ",
                        style: TextStyle(
                          fontFamily: 'Tajawal',
                          fontSize: 18,
                          color: Colors.grey[600],
                        ),
                      ),
                    ],
                  ),
                )
              : ListView.builder(
                  padding: const EdgeInsets.only(
                    left: 16,
                    right: 16,
                    top: 16,
                    bottom: 120,
                  ), // Padding for player
                  itemCount: _downloadedSurahs.length,
                  itemBuilder: (context, index) {
                    final surahId = _downloadedSurahs[index];
                    return Card(
                      margin: const EdgeInsets.only(bottom: 12),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: ListTile(
                        leading: Container(
                          width: 40,
                          height: 40,
                          decoration: BoxDecoration(
                            color: const Color(
                              0xFF00695C,
                            ).withValues(alpha: 0.1),
                            shape: BoxShape.circle,
                          ),
                          child: Center(
                            child: Text(
                              '$surahId',
                              style: const TextStyle(
                                fontWeight: FontWeight.bold,
                                color: Color(0xFF00695C),
                              ),
                            ),
                          ),
                        ),
                        title: Text(
                          "سورة ${quran.getSurahNameArabic(surahId)}",
                          style: const TextStyle(
                            fontFamily: 'Amiri',
                            fontSize: 20,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        trailing: StreamBuilder<PlayerState>(
                          stream: _audioService.playerStateStream,
                          builder: (context, snapshot) {
                            final playerState = snapshot.data;
                            final processingState =
                                playerState?.processingState;
                            final playing = playerState?.playing;

                            final bool isCurrentSurah =
                                _audioService.currentSurah == surahId;
                            final bool isThisPlaying =
                                isCurrentSurah &&
                                playing == true &&
                                processingState != ProcessingState.completed;

                            return Icon(
                              isThisPlaying
                                  ? Icons.pause_circle_filled
                                  : Icons.play_circle_fill,
                              color: const Color(0xFF00695C),
                              size: 32,
                            );
                          },
                        ),
                        onTap: () async {
                          final audioService = AudioService();

                          // Toggle Logic
                          final isCurrent =
                              audioService.currentSurah == surahId;
                          final isPlaying = audioService.isPlaying;

                          if (isCurrent) {
                            if (isPlaying) {
                              await audioService.pause();
                            } else {
                              await audioService.resume();
                            }
                            return;
                          }

                          // Show player animation
                          _animationController?.forward();

                          // Play New
                          try {
                            ScaffoldMessenger.of(context).showSnackBar(
                              SnackBar(
                                content: Text(
                                  "جاري تشغيل سورة ${quran.getSurahNameArabic(surahId)}...",
                                ),
                                duration: const Duration(seconds: 1),
                              ),
                            );
                            await audioService.playDownloadedPlaylist(
                              reciter: widget.reciter,
                              surahIds: _downloadedSurahs,
                              initialIndex: index,
                            );
                          } catch (e) {
                            if (!context.mounted) return;
                            ScaffoldMessenger.of(context).showSnackBar(
                              SnackBar(
                                content: Text("خطأ: $e"),
                                backgroundColor: Colors.red,
                              ),
                            );
                          }
                        },
                      ),
                    );
                  },
                ),

          // Floating Player Widget
          if (_animationController != null)
            AudioPlayerWidget(
              animationController: _animationController!,
              onClose: () {
                _animationController?.reverse();
                _audioService.stop();
              },
            ),
        ],
      ),
    );
  }
}
