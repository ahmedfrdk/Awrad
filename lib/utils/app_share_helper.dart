import 'package:flutter/material.dart';
import 'package:share_plus/share_plus.dart';
import 'dart:io';
import 'package:flutter/services.dart';

class AppShareHelper {
  static const MethodChannel _channel = MethodChannel('com.islamic_app/share');

  /// Displays the bottom sheet with sharing options
  static void showShareOptions(BuildContext context) {
    showModalBottomSheet(
      context: context,
      backgroundColor: Colors.transparent,
      builder: (context) {
        return Container(
          padding: const EdgeInsets.all(24),
          decoration: BoxDecoration(
            color: Theme.of(context).scaffoldBackgroundColor,
            borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Container(
                width: 40,
                height: 4,
                decoration: BoxDecoration(
                  color: Colors.grey[300],
                  borderRadius: BorderRadius.circular(2),
                ),
              ),
              const SizedBox(height: 24),
              const Text(
                'مشاركة التطبيق',
                style: TextStyle(
                  fontFamily: 'Tajawal',
                  fontSize: 20,
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(height: 8),
              Text(
                'اختر طريقة المشاركة المناسبة',
                style: TextStyle(
                  fontFamily: 'Tajawal',
                  fontSize: 14,
                  color: Colors.grey[600],
                ),
              ),
              const SizedBox(height: 24),

              // Option 1: Share Link
              ListTile(
                leading: Container(
                  padding: const EdgeInsets.all(8),
                  decoration: BoxDecoration(
                    color: Theme.of(context).primaryColor.withOpacity(0.1),
                    shape: BoxShape.circle,
                  ),
                  child: Icon(
                    Icons.link,
                    color: Theme.of(context).primaryColor,
                  ),
                ),
                title: const Text(
                  'مشاركة رابط التحميل',
                  style: TextStyle(
                    fontFamily: 'Tajawal',
                    fontWeight: FontWeight.bold,
                  ),
                ),
                subtitle: const Text(
                  'أرسل رابط Google Drive لأصدقائك',
                  style: TextStyle(fontFamily: 'Tajawal', fontSize: 12),
                ),
                onTap: () {
                  Navigator.pop(context);
                  _shareLink();
                },
              ),

              const Divider(height: 1),

              // Option 2: Share APK
              ListTile(
                leading: Container(
                  padding: const EdgeInsets.all(8),
                  decoration: BoxDecoration(
                    color: Colors.orange.withOpacity(0.1),
                    shape: BoxShape.circle,
                  ),
                  child: const Icon(Icons.android, color: Colors.orange),
                ),
                title: const Text(
                  'إرسال ملف التطبيق (APK)',
                  style: TextStyle(
                    fontFamily: 'Tajawal',
                    fontWeight: FontWeight.bold,
                  ),
                ),
                subtitle: const Text(
                  'مشاركة الملف مباشرة بدون إنترنت',
                  style: TextStyle(fontFamily: 'Tajawal', fontSize: 12),
                ),
                onTap: () {
                  Navigator.pop(context);
                  _shareApkFile(context);
                },
              ),
              const SizedBox(height: 16),
            ],
          ),
        );
      },
    );
  }

  // --- Isolated Logic ---

  static Future<void> _shareLink() async {
    const String downloadLink =
        "https://drive.google.com/file/d/12uKClYmMz7e-wUG7CEIBEI1eVH64OiKz/view?usp=drive_link";
    const String message =
        "السلام عليكم، جرب هذا التطبيق الإسلامي الرائع من هنا:\n$downloadLink";
    await Share.share(message);
  }

  static Future<void> _shareApkFile(BuildContext context) async {
    try {
      // 1. Show a loading message
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text(
            'جاري تجهيز ملف التطبيق للمشاركة...',
            style: TextStyle(fontFamily: 'Tajawal'),
          ),
          duration: Duration(milliseconds: 1500),
        ),
      );

      // 2. Get the APK path from Native Android
      final String? apkPath = await _channel.invokeMethod('getApkPath');

      if (apkPath != null) {
        // 3. Copy the APK to the Temp directory and give it a nice name
        final File originalApk = File(apkPath);
        final String tempPath = Directory.systemTemp.path;
        final File copiedApk = await originalApk.copy('$tempPath/Awrad.apk');

        // 4. Share the file via SharePlus
        await Share.shareXFiles([
          XFile(copiedApk.path),
        ], text: 'تطبيق أوراد الشامل (قرآن، أذكار، مواقيت الصلاة)');
      }
    } catch (e) {
      if (context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text(
              'عذراً، حدث خطأ أثناء تجهيز الملف.',
              style: TextStyle(fontFamily: 'Tajawal'),
            ),
            backgroundColor: Colors.red,
            duration: const Duration(milliseconds: 1500),
          ),
        );
      }
    }
  }
}
