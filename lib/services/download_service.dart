import 'dart:io';
import 'package:dio/dio.dart';
import 'package:path_provider/path_provider.dart';
import 'package:flutter/foundation.dart';

class DownloadService {
  static final DownloadService _instance = DownloadService._internal();

  factory DownloadService() => _instance;

  DownloadService._internal();

  final Dio _dio = Dio();

  /// Returns the local path for a Surah file.
  /// Format: `surah_{surahId}_reciter_{reciterId}.mp3`
  Future<String> getLocalFilePath(String reciterId, int surahId) async {
    final directory = await getApplicationDocumentsDirectory();
    return '${directory.path}/surah_${surahId}_reciter_$reciterId.mp3';
  }

  /// Checks if a Surah is already downloaded.
  Future<bool> isSurahDownloaded(String reciterId, int surahId) async {
    final path = await getLocalFilePath(reciterId, surahId);
    return File(path).exists();
  }

  /// Downloads a Surah with progress callback.
  /// [onProgress] returns a value between 0.0 and 1.0.
  Future<void> downloadSurah({
    required String reciterId,
    required int surahId,
    required String url,
    required Function(double) onProgress,
    CancelToken? cancelToken,
  }) async {
    try {
      final savePath = await getLocalFilePath(reciterId, surahId);

      await _dio.download(
        url,
        savePath,
        cancelToken: cancelToken,
        onReceiveProgress: (received, total) {
          if (total != -1) {
            onProgress(received / total);
          }
        },
      );
    } catch (e) {
      debugPrint('Download error: $e');
      // Clean up partial file if download failed
      final path = await getLocalFilePath(reciterId, surahId);
      final file = File(path);
      if (await file.exists()) {
        await file.delete();
      }
      rethrow;
    }
  }

  /// Deletes a downloaded Surah.
  Future<void> deleteSurah(String reciterId, int surahId) async {
    final path = await getLocalFilePath(reciterId, surahId);
    final file = File(path);
    if (await file.exists()) {
      await file.delete();
    }
  }

  /// Returns the total count of downloaded Surahs for a specific reciter.
  Future<int> getDownloadedSurahCount(String reciterId) async {
    try {
      final directory = await getApplicationDocumentsDirectory();
      if (!await directory.exists()) return 0;

      // List all files in the directory synchronously for performance
      // Filter files that match the pattern: ..._reciter_{reciterId}.mp3
      final files = directory.listSync().where((file) {
        return file.path.contains('reciter_$reciterId.mp3');
      }).toList();

      return files.length;
    } catch (e) {
      debugPrint("Error counting files: $e");
      return 0;
    }
  }

  /// Fetches the file size (in MB) from the server via a HEAD request.
  Future<String?> getRemoteFileSize(String url) async {
    try {
      final response = await _dio.head(url);
      final lengthHeader = response.headers.value('content-length');

      if (lengthHeader != null) {
        final bytes = int.parse(lengthHeader);
        final mb = bytes / (1024 * 1024);
        return "${mb.toStringAsFixed(1)} MB";
      }
      return null;
    } catch (e) {
      debugPrint("Error fetching size for $url: $e");
      return null;
    }
  }
}
