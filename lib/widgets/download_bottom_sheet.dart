import 'package:flutter/material.dart';

import '../services/audio_service.dart';
import '../services/download_service.dart';
import '../utils/top_toast.dart';
import '../utils/toast_service.dart';
import 'package:connectivity_plus/connectivity_plus.dart';

class DownloadBottomSheet extends StatefulWidget {
  final int surahNumber;
  final String surahName;

  const DownloadBottomSheet({
    super.key,
    required this.surahNumber,
    required this.surahName,
  });

  @override
  State<DownloadBottomSheet> createState() => _DownloadBottomSheetState();
}

class _DownloadBottomSheetState extends State<DownloadBottomSheet> {
  // Track download progress per reciter: {reciterId: progress(0.0-1.0)}
  final Map<String, double> _downloadProgress = {};

  // Track which reciters have the file downloaded: {reciterId: true}
  final Map<String, bool> _isDownloadedMap = {};

  final Map<String, String> _fileSizes = {};

  final DownloadService _downloadService = DownloadService();

  static const Map<String, String> _serverUrls = {
    'Alafasy_128kbps': 'https://server8.mp3quran.net/afs/',
    'Abdurrahmaan_As-Sudais_192kbps': 'https://server11.mp3quran.net/sds/',
    'Yasser_Ad-Dussary_128kbps': 'https://server11.mp3quran.net/yasser/',
    'MaherAlMuaiqly128kbps': 'https://server12.mp3quran.net/maher/',
    'Saad_AlGhamdi': 'https://server7.mp3quran.net/s_gmd/',
    'Ahmed_Al_Ajmi_User': 'https://server10.mp3quran.net/ajm/',
    'Minshawy_Mujawwad_Fixed':
        'https://server10.mp3quran.net/minsh/Almusshaf-Al-Mojawwad/',
    'Abdul_Basit_Mujawwad_Fixed':
        'https://server7.mp3quran.net/basit/Almusshaf-Al-Mojawwad/',
    'Husary_Murattal_13': 'https://server13.mp3quran.net/husr/',
    'Husary_Mujawwad_13':
        'https://server13.mp3quran.net/husr/Almusshaf-Al-Mojawwad/',
    'Minshawy_Murattal_128kbps': 'https://server10.mp3quran.net/minsh/',
    'Abdul_Basit_Murattal_192kbps': 'https://server7.mp3quran.net/basit/',
    'a_jbr': 'https://server11.mp3quran.net/a_jbr/',
    'bna': 'https://server8.mp3quran.net/bna/',
    'bna_mjwd': 'https://server8.mp3quran.net/bna/Almusshaf-Al-Mojawwad/',
  };

  @override
  void initState() {
    super.initState();
    _checkExistingDownloads();
    _loadFileSizes();
  }

  Future<void> _checkExistingDownloads() async {
    for (var reciter in AudioService.surahReciters) {
      bool exists = await _downloadService.isSurahDownloaded(
        reciter.id,
        widget.surahNumber,
      );
      if (mounted) {
        setState(() {
          _isDownloadedMap[reciter.id] = exists;
        });
      }
    }
  }

  Future<void> _loadFileSizes() async {
    String paddedSurah = widget.surahNumber.toString().padLeft(3, '0');

    // Fire off requests concurrently
    for (var reciter in AudioService.surahReciters) {
      String? baseUrl = _serverUrls[reciter.id];
      if (baseUrl != null) {
        String url = '$baseUrl$paddedSurah.mp3';
        _downloadService.getRemoteFileSize(url).then((size) {
          if (mounted && size != null) {
            setState(() {
              _fileSizes[reciter.id] = size;
            });
          }
        });
      }
    }
  }

  Future<void> _handleDownload(Reciter reciter) async {
    // 1. Check Connectivity First
    final connectivityResult = await Connectivity().checkConnectivity();
    if (connectivityResult.contains(ConnectivityResult.none)) {
      if (mounted) showNoInternetToast(context);
      return;
    }
    String? serverUrl = _serverUrls[reciter.id];
    if (serverUrl == null) {
      showTopToast(
        context,
        "عذراً، هذا القارئ غير متاح للتحميل حالياً",
        isError: true,
      );
      return;
    }

    String paddedSurah = widget.surahNumber.toString().padLeft(3, '0');
    String url = '$serverUrl$paddedSurah.mp3';

    try {
      if (mounted) {
        setState(() {
          _downloadProgress[reciter.id] = 0.01; // Start progress
        });
      }

      await _downloadService.downloadSurah(
        reciterId: reciter.id,
        surahId: widget.surahNumber,
        url: url,
        onProgress: (progress) {
          if (mounted) {
            setState(() {
              _downloadProgress[reciter.id] = progress;
            });
          }
        },
      );

      if (mounted) {
        setState(() {
          _isDownloadedMap[reciter.id] = true;
          _downloadProgress.remove(reciter.id);
        });
        showTopToast(context, "تم التحميل بنجاح ✅");
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _downloadProgress.remove(reciter.id);
        });
        showTopToast(context, "فشل التحميل: $e", isError: true);
      }
    }
  }

  Future<void> _handleDelete(Reciter reciter) async {
    try {
      await _downloadService.deleteSurah(reciter.id, widget.surahNumber);
      if (mounted) {
        setState(() {
          _isDownloadedMap[reciter.id] = false;
        });
        showTopToast(context, "تم الحذف");
      }
    } catch (e) {
      if (mounted) {
        showTopToast(context, "فشل الحذف", isError: true);
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      height: 500, // Fixed height or flexible
      child: Column(
        children: [
          Text(
            "تحميل سورة ${widget.surahName}",
            style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 10),
          Expanded(
            child: ListView.builder(
              itemCount: AudioService.surahReciters.length,
              itemBuilder: (context, i) {
                final reciter = AudioService.surahReciters[i];
                final isDownloaded = _isDownloadedMap[reciter.id] ?? false;
                final progress = _downloadProgress[reciter.id];
                final isDownloading = progress != null;
                final size = _fileSizes[reciter.id];

                return ListTile(
                  // Leading Icon
                  leading: Container(
                    padding: const EdgeInsets.all(8),
                    decoration: BoxDecoration(
                      color: Theme.of(
                        context,
                      ).primaryColor.withValues(alpha: 0.1),
                      shape: BoxShape.circle,
                    ),
                    child: Icon(
                      Icons.person,
                      color: Theme.of(context).primaryColor,
                    ),
                  ),

                  // 1. Reciter Name (Full Width)
                  title: Text(
                    reciter.name,
                    style: const TextStyle(
                      fontFamily: 'Tajawal',
                      fontWeight: FontWeight.bold,
                      fontSize: 16.5,
                      height: 1.5,
                    ),
                  ),

                  // 2. File Size Badge (Moved to Subtitle)
                  subtitle: size != null
                      ? Padding(
                          padding: const EdgeInsets.only(top: 6.0),
                          child: Row(
                            mainAxisSize:
                                MainAxisSize.min, // Keep badge compact
                            children: [
                              Container(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 8,
                                  vertical: 2,
                                ),
                                decoration: BoxDecoration(
                                  color: Colors.grey[100],
                                  borderRadius: BorderRadius.circular(6),
                                  border: Border.all(color: Colors.grey[300]!),
                                ),
                                child: Row(
                                  mainAxisSize: MainAxisSize.min,
                                  children: [
                                    Icon(
                                      Icons.sd_storage_outlined,
                                      size: 12,
                                      color: Colors.grey[700],
                                    ),
                                    const SizedBox(width: 4),
                                    Text(
                                      size, // e.g., "MB 45.2"
                                      style: TextStyle(
                                        fontFamily: 'Tajawal',
                                        fontSize: 12,
                                        color: Colors.grey[800],
                                        fontWeight: FontWeight.bold,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ],
                          ),
                        )
                      : null,

                  // Trailing Action (Download/Delete)
                  trailing: isDownloading
                      ? SizedBox(
                          width: 24,
                          height: 24,
                          child: CircularProgressIndicator(
                            value: progress,
                            strokeWidth: 2,
                          ),
                        )
                      : IconButton(
                          icon: Icon(
                            isDownloaded
                                ? Icons.delete_outline
                                : Icons.download_rounded,
                            color: isDownloaded ? Colors.red : Colors.orange,
                            size: 28,
                          ),
                          onPressed: () {
                            if (isDownloaded) {
                              _handleDelete(reciter);
                            } else {
                              _handleDownload(reciter);
                            }
                          },
                        ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}
