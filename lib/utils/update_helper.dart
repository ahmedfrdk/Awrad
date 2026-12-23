import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'package:package_info_plus/package_info_plus.dart';
import 'package:url_launcher/url_launcher.dart';

class UpdateHelper {
  // الرابط الديناميكي الثابت الذي يجلب دائماً أحدث نسخة من الملف
  static const String _updateUrl =
      'https://gist.githubusercontent.com/ahmedkhedr-xrs/af821673d694e38ef6a3879be9aa4769/raw/update_info.json';

  static Future<void> checkForUpdates(
    BuildContext context, {
    bool manualCheck = false,
  }) async {
    try {
      final timestamp = DateTime.now().millisecondsSinceEpoch;
      // 1. جلب البيانات من ملف الـ JSON
      final response = await http.get(Uri.parse('$_updateUrl?v=$timestamp'));
      if (response.statusCode == 200) {
        // فك تشفير البيانات مع دعم اللغة العربية
        final data = json.decode(utf8.decode(response.bodyBytes));

        final remoteBuildNumber = data['build_number'] as int;
        final updateUrl = data['update_url'] as String;
        final releaseNotes = data['release_notes'] as String;
        final isMandatory = data['is_mandatory'] as bool;

        // 2. جلب رقم إصدار التطبيق المثبت على هاتف المستخدم
        final packageInfo = await PackageInfo.fromPlatform();
        final localBuildNumber = int.tryParse(packageInfo.buildNumber) ?? 0;

        // 3. المقارنة وإظهار النافذة إذا كان هناك تحديث
        if (remoteBuildNumber > localBuildNumber) {
          if (context.mounted) {
            _showUpdateDialog(context, updateUrl, releaseNotes, isMandatory);
          }
        } else {
          // ✅ إذا كان الفحص يدوياً ولا يوجد تحديث، أظهر رسالة للمستخدم
          if (manualCheck && context.mounted) {
            ScaffoldMessenger.of(context).showSnackBar(
              const SnackBar(
                content: Text(
                  'أنت تستخدم أحدث إصدار من التطبيق 🥳',
                  style: TextStyle(fontFamily: 'Tajawal'),
                ),
                backgroundColor: Colors.green,
                duration: Duration(seconds: 2),
              ),
            );
          }
        }
      } else {
        // حالة فشل الاتصال بالخادم
        if (manualCheck && context.mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(
              content: Text(
                'تعذر الاتصال بخادم التحديثات. حاول مرة أخرى.',
                style: TextStyle(fontFamily: 'Tajawal'),
              ),
              backgroundColor: Colors.red,
              duration: Duration(seconds: 2),
            ),
          );
        }
      }
    } catch (e) {
      debugPrint('⚠️ Update check failed: $e');
      if (manualCheck && context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text(
              'حدث خطأ أثناء التحقق من التحديثات. تأكد من اتصالك بالإنترنت.',
              style: TextStyle(fontFamily: 'Tajawal'),
            ),
            backgroundColor: Colors.red,
            duration: Duration(seconds: 2),
          ),
        );
      }
    }
  }

  static void _showUpdateDialog(
    BuildContext context,
    String url,
    String notes,
    bool isMandatory,
  ) {
    showDialog(
      context: context,
      barrierDismissible:
          !isMandatory, // منع الإغلاق بالنقر خارج النافذة إذا كان إجبارياً
      builder: (context) => PopScope(
        canPop: !isMandatory, // منع الإغلاق بزر العودة إذا كان إجبارياً
        child: AlertDialog(
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(20),
          ),
          title: Row(
            children: [
              Icon(Icons.system_update, color: Theme.of(context).primaryColor),
              const SizedBox(width: 10),
              const Text(
                'تحديث جديد متاح!',
                style: TextStyle(
                  fontWeight: FontWeight.bold,
                  fontFamily: 'Tajawal',
                  fontSize: 20,
                ),
              ),
            ],
          ),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(
                'تم إصدار نسخة جديدة من تطبيق أوراد.',
                style: TextStyle(fontFamily: 'Tajawal', fontSize: 16),
              ),
              const SizedBox(height: 12),
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: Colors.grey[100],
                  borderRadius: BorderRadius.circular(10),
                ),
                child: Text(
                  'الجديد في هذا التحديث:\n$notes',
                  style: const TextStyle(
                    color: Colors.black87,
                    fontFamily: 'Tajawal',
                    height: 1.5,
                  ),
                ),
              ),
            ],
          ),
          actionsAlignment: MainAxisAlignment.spaceEvenly,
          actions: [
            if (!isMandatory)
              TextButton(
                onPressed: () => Navigator.pop(context),
                child: const Text(
                  'لاحقاً',
                  style: TextStyle(
                    color: Colors.grey,
                    fontFamily: 'Tajawal',
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ),
            ElevatedButton(
              style: ElevatedButton.styleFrom(
                backgroundColor: Theme.of(context).primaryColor,
                foregroundColor: Colors.white,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(12),
                ),
                padding: const EdgeInsets.symmetric(
                  horizontal: 24,
                  vertical: 12,
                ),
              ),
              onPressed: () async {
                final uri = Uri.parse(url);
                if (await canLaunchUrl(uri)) {
                  // فتح الرابط في المتصفح الخارجي للهاتف
                  await launchUrl(uri, mode: LaunchMode.externalApplication);
                }
              },
              child: const Text(
                'تحديث الآن',
                style: TextStyle(
                  fontFamily: 'Tajawal',
                  fontWeight: FontWeight.bold,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
