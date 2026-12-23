import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:timezone/timezone.dart' as tz;
import 'package:flutter/foundation.dart';

class AdhanService {
  static final AdhanService _instance = AdhanService._internal();
  factory AdhanService() => _instance;
  AdhanService._internal();

  final FlutterLocalNotificationsPlugin flutterLocalNotificationsPlugin =
      FlutterLocalNotificationsPlugin();

  Future<void> scheduleAdhan({
    required int id,
    required String title,
    required String body,
    required DateTime scheduledDate,
    required String soundFileName,
  }) async {
    // 1. تجنب جدولة وقت في الماضي
    if (scheduledDate.isBefore(DateTime.now())) {
      debugPrint(
        '⚠️ Skipped Adhan (ID: $id) - time is in the past: $scheduledDate',
      );
      return;
    }

    await cancelAdhan(id);

    final String channelId = 'islamic_app_adhan_$soundFileName';
    final String channelName = 'تنبيهات الأذان ($soundFileName)';

    final AndroidNotificationDetails androidDetails =
        AndroidNotificationDetails(
          channelId,
          channelName,
          channelDescription: 'قناة تنبيهات الأذان بصوت $soundFileName',
          importance: Importance.max,
          priority: Priority.high,
          sound: RawResourceAndroidNotificationSound(soundFileName),
          audioAttributesUsage: AudioAttributesUsage.alarm,
          playSound: true,
          enableVibration: true,
          vibrationPattern: Int64List.fromList([
            0,
            500,
            200,
            500,
          ]), // 2. نمط اهتزاز مخصص
          ongoing: true,
          autoCancel: false,
          additionalFlags: Int32List.fromList(<int>[4]), // FLAG_INSISTENT
          fullScreenIntent: true,
          category: AndroidNotificationCategory.alarm,
          // 3. إظهار الوقت الفعلي للأذان في الإشعار
          when: scheduledDate.millisecondsSinceEpoch,
          showWhen: true,
          actions: <AndroidNotificationAction>[
            AndroidNotificationAction(
              'stop_adhan',
              'إيقاف الأذان',
              titleColor: const Color(0xFFE53935),
              showsUserInterface: true,
              cancelNotification: true,
            ),
          ],
        );

    final NotificationDetails notificationDetails = NotificationDetails(
      android: androidDetails,
    );

    final tz.TZDateTime scheduledTZDate = tz.TZDateTime.from(
      scheduledDate,
      tz.local,
    );

    // 4. معالجة الأخطاء
    try {
      await flutterLocalNotificationsPlugin.zonedSchedule(
        id,
        title,
        body,
        scheduledTZDate,
        notificationDetails,
        androidScheduleMode: AndroidScheduleMode.alarmClock,
        payload: 'ADHAN_ALARM|$title|$id',
      );
      debugPrint(
        '✅ Scheduled Adhan (ID: $id) at $scheduledTZDate | Sound: $soundFileName',
      );
    } catch (e) {
      debugPrint('❌ Failed to schedule Adhan (ID: $id): $e');
    }
  }

  Future<void> cancelAdhan(int id) async {
    try {
      await flutterLocalNotificationsPlugin.cancel(id);
      debugPrint('🚫 Cancelled Adhan (ID: $id)');
    } catch (e) {
      debugPrint('❌ Failed to cancel Adhan (ID: $id): $e');
    }
  }

  // 5. دالة جديدة لإلغاء كل الأذانات دفعة واحدة
  Future<void> cancelAllAdhans() async {
    try {
      await flutterLocalNotificationsPlugin.cancelAll();
      debugPrint('🚫 All Adhans cancelled');
    } catch (e) {
      debugPrint('❌ Failed to cancel all Adhans: $e');
    }
  }
}
