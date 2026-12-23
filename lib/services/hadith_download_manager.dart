import 'dart:io';
import 'package:http/http.dart' as http;
import 'dart:async'; // <--- هذا السطر ضروري جداً لتعريف TimeoutException
import 'package:path_provider/path_provider.dart';
import 'package:flutter/services.dart' show rootBundle;

class BookMeta {
  final String id;
  final String title;
  final String filename;
  final String downloadUrl;
  final bool isAsset;

  BookMeta({
    required this.id,
    required this.title,
    required this.filename,
    required this.downloadUrl,
    required this.isAsset,
  });
}

class HadithDownloadManager {
  static final List<BookMeta> books = [
    BookMeta(
      id: 'bukhari',
      title: 'صحيح البخاري',
      filename: 'bukhari.json',
      downloadUrl: '',
      isAsset: true,
    ),
    BookMeta(
      id: 'muslim',
      title: 'صحيح مسلم',
      filename: 'muslim.json',
      downloadUrl:
          'https://raw.githubusercontent.com/AhmedBaset/hadith-json/refs/heads/main/db/by_book/the_9_books/muslim.json',
      isAsset: false,
    ),
    BookMeta(
      id: 'abudawud',
      title: 'سنن أبي داود',
      filename: 'abudawud.json',
      downloadUrl:
          'https://raw.githubusercontent.com/AhmedBaset/hadith-json/refs/heads/main/db/by_book/the_9_books/abudawud.json',
      isAsset: false,
    ),
    BookMeta(
      id: 'ahmed',
      title: 'مسند أحمد',
      filename: 'ahmed.json',
      downloadUrl:
          'https://raw.githubusercontent.com/AhmedBaset/hadith-json/refs/heads/main/db/by_book/the_9_books/ahmed.json',
      isAsset: false,
    ),
    BookMeta(
      id: 'darimi',
      title: 'سنن الدارمي',
      filename: 'darimi.json',
      downloadUrl:
          'https://raw.githubusercontent.com/AhmedBaset/hadith-json/refs/heads/main/db/by_book/the_9_books/darimi.json',
      isAsset: false,
    ),
    BookMeta(
      id: 'ibnmajah',
      title: 'سنن ابن ماجه',
      filename: 'ibnmajah.json',
      downloadUrl:
          'https://raw.githubusercontent.com/AhmedBaset/hadith-json/refs/heads/main/db/by_book/the_9_books/ibnmajah.json',
      isAsset: false,
    ),
    BookMeta(
      id: 'malik',
      title: 'موطأ مالك',
      filename: 'malik.json',
      downloadUrl:
          'https://raw.githubusercontent.com/AhmedBaset/hadith-json/refs/heads/main/db/by_book/the_9_books/malik.json',
      isAsset: false,
    ),
    BookMeta(
      id: 'nasai',
      title: 'سنن النسائي',
      filename: 'nasai.json',
      downloadUrl:
          'https://raw.githubusercontent.com/AhmedBaset/hadith-json/refs/heads/main/db/by_book/the_9_books/nasai.json',
      isAsset: false,
    ),
    BookMeta(
      id: 'tirmidhi',
      title: 'جامع الترمذي',
      filename: 'tirmidhi.json',
      downloadUrl:
          'https://raw.githubusercontent.com/AhmedBaset/hadith-json/refs/heads/main/db/by_book/the_9_books/tirmidhi.json',
      isAsset: false,
    ),
    BookMeta(
      id: 'nawawi40',
      title: 'الأربعون النووية',
      filename: 'nawawi40.json',
      downloadUrl:
          'https://raw.githubusercontent.com/AhmedBaset/hadith-json/refs/heads/main/db/by_book/forties/nawawi40.json',
      isAsset: false,
    ),
  ];

  static Future<String> _getLocalPath(String filename) async {
    final directory = await getApplicationDocumentsDirectory();
    return '${directory.path}/$filename';
  }

  static Future<bool> isBookAvailable(BookMeta book) async {
    if (book.isAsset) return true;
    final path = await _getLocalPath(book.filename);
    return File(path).exists();
  }

  static Future<String> getBookContent(BookMeta book) async {
    if (book.isAsset) {
      return await rootBundle.loadString('assets/data/bukhari.json');
    } else {
      final path = await _getLocalPath(book.filename);
      return await File(path).readAsString();
    }
  }

  static Future<void> deleteBook(String bookId) async {
    final book = books.firstWhere((b) => b.id == bookId);
    if (book.isAsset) return;
    final path = await _getLocalPath(book.filename);
    final file = File(path);
    if (await file.exists()) await file.delete();
  }

  static Future<List<BookMeta>> getActiveBooks() async {
    List<BookMeta> active = [];
    for (var book in books) {
      if (await isBookAvailable(book)) active.add(book);
    }
    return active;
  }

  // File Size Logic
  static Future<String> getFileSize(String url) async {
    try {
      final response = await http.head(Uri.parse(url));
      if (response.headers.containsKey('content-length')) {
        final bytes = int.parse(response.headers['content-length']!);
        return "${(bytes / (1024 * 1024)).toStringAsFixed(2)} MB";
      }
      return "?? MB";
    } catch (e) {
      return "";
    }
  }

  // Progress Download Logic
  // استبدل الدالة القديمة بهذه الدالة المحسنة في hadith_download_manager.dart
  static Future<void> downloadBookWithProgress(
    BookMeta book,
    Function(double) onProgress,
  ) async {
    try {
      final client = http.Client();
      final request = http.Request('GET', Uri.parse(book.downloadUrl));

      // إرسال الطلب وانتظار الرد
      final response = await client
          .send(request)
          .timeout(const Duration(seconds: 30));

      if (response.statusCode != 200) {
        throw 'فشل التحميل: الخادم لا يستجيب (كود ${response.statusCode})';
      }

      final contentLength = response.contentLength ?? 0;
      List<int> bytes = [];
      int received = 0;

      await response.stream
          .listen(
            (value) {
              bytes.addAll(value);
              received += value.length;
              if (contentLength > 0) {
                onProgress(received / contentLength);
              }
            },
            onError: (e) {
              throw 'انقطع الاتصال أثناء التحميل';
            },
            cancelOnError: true,
          )
          .asFuture();

      final path = await _getLocalPath(book.filename);
      await File(path).writeAsBytes(bytes);
    } on SocketException {
      // هذا هو الخطأ الذي ظهر لك في الصورة (Failed host lookup)
      throw 'لا يوجد اتصال بالإنترنت. يرجى التحقق من الشبكة والمحاولة مرة أخرى.';
    } on TimeoutException {
      throw 'انتهت مهلة الاتصال. الإنترنت بطيء جداً.';
    } catch (e) {
      throw 'حدث خطأ غير متوقع: $e';
    }
  }
}
