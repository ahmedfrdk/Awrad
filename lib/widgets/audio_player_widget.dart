import 'package:flutter/material.dart';
import 'package:just_audio/just_audio.dart';
import 'package:quran/quran.dart' as quran;
import '../services/audio_service.dart';

class AudioPlayerWidget extends StatefulWidget {
  final AnimationController animationController;
  final VoidCallback onClose;

  const AudioPlayerWidget({
    super.key,
    required this.animationController,
    required this.onClose,
  });

  @override
  State<AudioPlayerWidget> createState() => _AudioPlayerWidgetState();
}

class _AudioPlayerWidgetState extends State<AudioPlayerWidget> {
  final AudioService _audioService = AudioService();
  Offset? _position;
  bool _isCentered = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (!_isCentered) {
      final size = MediaQuery.of(context).size;

      // Approximating widget size:
      // Width is set to 90% of screen width in build method
      final double widgetWidth = size.width * 0.9;
      // Height is roughly ~150-180px based on content
      const double widgetHeight = 180.0;

      final double centerX = (size.width - widgetWidth) / 2;
      final double centerY = (size.height - widgetHeight) / 2;

      _position = Offset(centerX, centerY);
      _isCentered = true;
    }
  }

  String _formatDuration(Duration d) {
    if (d.inHours > 0) {
      String twoDigits(int n) => n.toString().padLeft(2, "0");
      return "${twoDigits(d.inHours)}:${twoDigits(d.inMinutes.remainder(60))}:${twoDigits(d.inSeconds.remainder(60))}";
    }
    String twoDigits(int n) => n.toString().padLeft(2, "0");
    return "${twoDigits(d.inMinutes.remainder(60))}:${twoDigits(d.inSeconds.remainder(60))}";
  }

  @override
  Widget build(BuildContext context) {
    // Safety check for position
    final safePosition = _position ?? Offset.zero;

    return Positioned(
      left: safePosition.dx,
      top: safePosition.dy,
      child: AnimatedBuilder(
        animation: Listenable.merge([
          _audioService,
          widget.animationController,
        ]),
        builder: (context, child) {
          final bool hasActiveSurah = _audioService.currentSurah != null;

          // If no Surah and Animation is dismissed, hide completely
          if (!hasActiveSurah && widget.animationController.isDismissed) {
            return const SizedBox.shrink();
          }

          // If Surah was stopped externally (e.g. finished), animate out
          if (!hasActiveSurah &&
              widget.animationController.status != AnimationStatus.reverse &&
              widget.animationController.status != AnimationStatus.dismissed) {
            widget.animationController.reverse();
          }

          return SlideTransition(
            position:
                Tween<Offset>(
                  begin: const Offset(0, 1), // Start from bottom
                  end: Offset.zero,
                ).animate(
                  CurvedAnimation(
                    parent: widget.animationController,
                    curve: Curves.easeOut,
                  ),
                ),
            child: GestureDetector(
              onPanUpdate: (details) {
                setState(() {
                  // Update local position directly for 1:1 movement
                  _position = (_position ?? Offset.zero) + details.delta;
                });
              },
              child: Material(
                elevation: 10,
                borderRadius: BorderRadius.circular(20),
                color: Colors.grey[900], // Dark Player
                child: Container(
                  width: MediaQuery.of(context).size.width * 0.9,
                  padding: const EdgeInsets.symmetric(
                    vertical: 12,
                    horizontal: 16,
                  ),
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      // Header: Reciter Name & Close
                      Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Icon(
                            Icons.graphic_eq,
                            color: Colors.tealAccent,
                            size: 28,
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                // Surah Name
                                if (_audioService.currentSurah != null)
                                  Text(
                                    "سورة ${quran.getSurahNameArabic(_audioService.currentSurah!)}",
                                    style: const TextStyle(
                                      color: Colors.white,
                                      fontSize: 16,
                                      fontWeight: FontWeight.bold,
                                    ),
                                  ),
                                // Reciter Name
                                Text(
                                  _audioService.currentReciter.name,
                                  style: const TextStyle(
                                    color: Colors.white70,
                                    fontSize: 12,
                                  ),
                                  overflow: TextOverflow.ellipsis,
                                ),
                              ],
                            ),
                          ),
                          IconButton(
                            icon: const Icon(
                              Icons.close,
                              color: Colors.redAccent,
                            ),
                            onPressed: widget.onClose,
                          ),
                        ],
                      ),
                      const SizedBox(height: 8),

                      // Slider
                      StreamBuilder<Duration>(
                        stream: _audioService.positionStream,
                        builder: (context, snapshot) {
                          final position = snapshot.data ?? Duration.zero;
                          return StreamBuilder<Duration>(
                            stream: _audioService.durationStream,
                            builder: (context, snapDuration) {
                              final duration =
                                  snapDuration.data ?? Duration.zero;
                              double max = duration.inMilliseconds.toDouble();
                              double val = position.inMilliseconds.toDouble();
                              if (val > max) val = max;

                              return Row(
                                children: [
                                  Text(
                                    _formatDuration(position),
                                    style: const TextStyle(
                                      color: Colors.white70,
                                      fontSize: 10,
                                    ),
                                  ),
                                  Expanded(
                                    child: Slider(
                                      activeColor: Colors.tealAccent,
                                      inactiveColor: Colors.white24,
                                      min: 0,
                                      max: max > 0 ? max : 1.0,
                                      value: val,
                                      onChanged: (v) => _audioService.seek(
                                        Duration(milliseconds: v.toInt()),
                                      ),
                                    ),
                                  ),
                                  Text(
                                    _formatDuration(duration),
                                    style: const TextStyle(
                                      color: Colors.white70,
                                      fontSize: 10,
                                    ),
                                  ),
                                ],
                              );
                            },
                          );
                        },
                      ),

                      // Controls: Play/Pause
                      StreamBuilder<PlayerState>(
                        stream: _audioService.playerStateStream,
                        builder: (context, snapshot) {
                          final playerState = snapshot.data;
                          final processingState = playerState?.processingState;
                          final playing = playerState?.playing;

                          final isPlaying =
                              playing == true &&
                              processingState != ProcessingState.completed;

                          return Row(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              IconButton(
                                icon: const Icon(
                                  Icons.skip_next, // Swapped icon
                                  color: Colors.white,
                                  size: 30,
                                ),
                                onPressed: () => _audioService.playPrevious(),
                              ),
                              IconButton(
                                iconSize: 40,
                                icon: Icon(
                                  isPlaying
                                      ? Icons.pause_circle_filled
                                      : Icons.play_circle_fill,
                                  color: Colors.white,
                                ),
                                onPressed: () {
                                  if (isPlaying) {
                                    _audioService.pause();
                                  } else {
                                    _audioService.resume();
                                  }
                                },
                              ),
                              IconButton(
                                icon: const Icon(
                                  Icons.skip_previous, // Swapped icon
                                  color: Colors.white,
                                  size: 30,
                                ),
                                onPressed: () => _audioService.playNext(),
                              ),
                            ],
                          );
                        },
                      ),
                    ],
                  ),
                ),
              ),
            ),
          );
        },
      ),
    );
  }
}
