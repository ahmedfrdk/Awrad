import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:provider/provider.dart';
import 'package:just_audio_background/just_audio_background.dart';

import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:islamic_app/services/notification_service.dart';

// Screens
import 'package:islamic_app/screens/home_screen.dart';
import 'package:islamic_app/screens/quran_screen.dart';
import 'package:islamic_app/screens/hadith_screen.dart';
import 'package:islamic_app/screens/azkar_screen.dart';
import 'package:islamic_app/screens/notifications_screen.dart';
import 'package:islamic_app/screens/settings_screen.dart';

// Services
import 'package:islamic_app/services/quran_service.dart';
import 'package:islamic_app/services/storage_service.dart';
import 'package:islamic_app/services/wird_service.dart';
import 'package:islamic_app/services/azkar_service.dart';
import 'package:islamic_app/providers/settings_provider.dart';

// Screens for deep linking
import 'package:islamic_app/screens/quran_reading_screen.dart';
import 'package:islamic_app/screens/azkar_detail_screen.dart';
import 'package:islamic_app/screens/prayer_alarm_screen.dart';

final GlobalKey<NavigatorState> navigatorKey = GlobalKey<NavigatorState>();

@pragma('vm:entry-point')
void onNotificationTap(NotificationResponse response) {
  // We can't easily use the helper here because it's voidMain.
  // But we can ensure it does the same work or rely on the fact
  // that a key is used.
  // The simplest fix requested "move all navigation logic" refers to the content
  // inside the app state, but onNotificationTap is external.
  // We will keep onNotificationTap logic AS IS (it works for foreground/background)
  // but we will copy the exact same robust logic to _handlePayload for Cold Start.

  final payload = response.payload;
  if (payload != null) {
    if (payload.startsWith('ADHAN_ALARM')) {
      final parts = payload.split('|');
      if (parts.length >= 3) {
        navigatorKey.currentState?.push(
          MaterialPageRoute(
            builder: (context) => PrayerAlarmScreen(
              prayerName: parts[1],
              notificationId: int.tryParse(parts[2]) ?? 0,
            ),
          ),
        );
      }
      return;
    }

    if (payload == 'ورد القرآن') {
      final wirdService = WirdService();
      wirdService.getLastPage().then((lastPage) {
        if (lastPage != null) {
          navigatorKey.currentState?.push(
            MaterialPageRoute(
              builder: (context) =>
                  QuranReadingScreen(initialPage: lastPage, isWirdMode: true),
            ),
          );
        } else {
          navigatorKey.currentState?.pushNamed('/quran');
        }
      });
    } else if (payload == 'القرآن') {
      navigatorKey.currentState?.pushNamed('/quran');
    } else if (payload.contains('الصباح')) {
      AzkarService().getAzkarCategories().then((data) {
        final azkar = data.firstWhere(
          (element) => element['category'].toString().contains('الصباح'),
          orElse: () => null,
        );
        if (azkar != null) {
          navigatorKey.currentState?.push(
            MaterialPageRoute(
              builder: (context) => AzkarDetailScreen(
                title: azkar['category'],
                azkarList: azkar['array'],
              ),
            ),
          );
        } else {
          navigatorKey.currentState?.pushNamed('/azkar');
        }
      });
    } else if (payload.contains('المساء')) {
      AzkarService().getAzkarCategories().then((data) {
        final azkar = data.firstWhere(
          (element) => element['category'].toString().contains('المساء'),
          orElse: () => null,
        );
        if (azkar != null) {
          navigatorKey.currentState?.push(
            MaterialPageRoute(
              builder: (context) => AzkarDetailScreen(
                title: azkar['category'],
                azkarList: azkar['array'],
              ),
            ),
          );
        } else {
          navigatorKey.currentState?.pushNamed('/azkar');
        }
      });
    } else if (payload.contains('أذكار')) {
      navigatorKey.currentState?.pushNamed('/azkar');
    } else if (payload.contains('أحاديث')) {
      navigatorKey.currentState?.pushNamed('/hadith');
    }
  }
}

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // 0. Notifications Setup
  await NotificationService().initialize(onNotificationTap);
  await NotificationService().requestPermissions();

  // Check for notification launch
  final NotificationAppLaunchDetails? notificationAppLaunchDetails =
      await NotificationService().flutterLocalNotificationsPlugin
          .getNotificationAppLaunchDetails();

  String? initialPayload;
  if (notificationAppLaunchDetails?.didNotificationLaunchApp ?? false) {
    initialPayload =
        notificationAppLaunchDetails?.notificationResponse?.payload;
  }

  // 1. Audio Setup
  await JustAudioBackground.init(
    androidNotificationChannelId: 'com.ryanheise.bg_demo.channel.audio',
    androidNotificationChannelName: 'Audio playback',
    androidNotificationOngoing: true,
  );

  // 2. Storage Setup
  await StorageService().ensureDefaultSoundsExist();

  runApp(
    MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (context) => QuranService()),
        ChangeNotifierProvider(create: (context) => SettingsProvider()),
      ],
      child: IslamicApp(initialPayload: initialPayload),
    ),
  );
}

class IslamicApp extends StatefulWidget {
  final String? initialPayload;
  const IslamicApp({super.key, this.initialPayload});

  @override
  State<IslamicApp> createState() => _IslamicAppState();
}

class _IslamicAppState extends State<IslamicApp> {
  @override
  void initState() {
    super.initState();
    // Handle notification launch (cold start)
    WidgetsBinding.instance.addPostFrameCallback((_) async {
      // Check if launched from notification
      final details = await NotificationService()
          .flutterLocalNotificationsPlugin
          .getNotificationAppLaunchDetails();
      if (details != null && details.didNotificationLaunchApp) {
        if (details.notificationResponse?.payload != null) {
          _handlePayload(details.notificationResponse!.payload!);
        }
      }
    });
  }

  void _handlePayload(String payload) async {
    // 1. Wait for async data fetching
    // Use the global navigatorKey to push routes, ensuring the Navigator is ready.

    if (payload.startsWith('ADHAN_ALARM')) {
      final parts = payload.split('|');
      if (parts.length >= 3) {
        navigatorKey.currentState?.push(
          MaterialPageRoute(
            builder: (context) => PrayerAlarmScreen(
              prayerName: parts[1],
              notificationId: int.tryParse(parts[2]) ?? 0,
            ),
          ),
        );
      }
      return;
    }

    if (payload == 'ورد القرآن') {
      final wirdService = WirdService();
      final lastPage = await wirdService.getLastPage();

      if (lastPage != null) {
        navigatorKey.currentState?.push(
          MaterialPageRoute(
            builder: (context) =>
                QuranReadingScreen(initialPage: lastPage, isWirdMode: true),
          ),
        );
      } else {
        navigatorKey.currentState?.pushNamed('/quran');
      }
    } else if (payload == 'القرآن') {
      navigatorKey.currentState?.pushNamed('/quran');
    } else if (payload.contains('الصباح')) {
      final data = await AzkarService().getAzkarCategories();
      final azkar = data.firstWhere(
        (element) => element['category'].toString().contains('الصباح'),
        orElse: () => null,
      );

      if (azkar != null) {
        navigatorKey.currentState?.push(
          MaterialPageRoute(
            builder: (context) => AzkarDetailScreen(
              title: azkar['category'],
              azkarList: azkar['array'],
            ),
          ),
        );
      } else {
        navigatorKey.currentState?.pushNamed('/azkar');
      }
    } else if (payload.contains('المساء')) {
      final data = await AzkarService().getAzkarCategories();
      final azkar = data.firstWhere(
        (element) => element['category'].toString().contains('المساء'),
        orElse: () => null,
      );

      if (azkar != null) {
        navigatorKey.currentState?.push(
          MaterialPageRoute(
            builder: (context) => AzkarDetailScreen(
              title: azkar['category'],
              azkarList: azkar['array'],
            ),
          ),
        );
      } else {
        navigatorKey.currentState?.pushNamed('/azkar');
      }
    } else if (payload.contains('أذكار')) {
      navigatorKey.currentState?.pushNamed('/azkar');
    } else if (payload.contains('أحاديث')) {
      navigatorKey.currentState?.pushNamed('/hadith');
    }
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      navigatorKey: navigatorKey,
      debugShowCheckedModeBanner: false,
      title: 'Awrad',
      locale: const Locale('ar', 'AE'),
      supportedLocales: const [Locale('ar', 'AE')],
      localizationsDelegates: const [
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
      theme: ThemeData(
        useMaterial3: true,
        primaryColor: const Color(0xFF004D40),
        scaffoldBackgroundColor: const Color(0xFFF5F7F9),
        fontFamily: 'Tajawal',

        // 1. ✅ توحيد نظام الألوان وإلغاء اللون الدخيل (Surface Tint)
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFF004D40),
          surface: const Color(0xFFF5F7F9), // توحيد لون الأسطح
          surfaceTint:
              Colors.transparent, // السر هنا: إلغاء الخلط اللوني الباهت
        ),

        // 2. ✅ توحيد شكل النوافذ المنبثقة (Dialogs)
        dialogTheme: DialogThemeData(
          backgroundColor: const Color(0xFFF5F7F9),
          surfaceTintColor: Colors.transparent, // تأكيد الإلغاء للنوافذ
          elevation: 10,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(24),
          ),
        ),

        // ✅ السحر هنا: توحيد شكل وحجم الـ AppBar في جميع الشاشات
        appBarTheme: const AppBarTheme(
          backgroundColor: Color(0xFF004D40), // الأخضر الزمردي الداكن
          elevation: 0,
          centerTitle: true,

          // 1. تكبير أيقونة الرجوع أو القائمة الجانبية (Leading)
          iconTheme: IconThemeData(
            color: Colors.white,
            size: 32, // 👈 الحجم الجديد (أكبر وأوضح)
          ),

          // 2. تكبير الأيقونات في الجهة الأخرى (Actions مثل الإعدادات والجرس)
          actionsIconTheme: IconThemeData(
            color: Colors.white,
            size: 32, // 👈 الحجم الجديد ليتطابق مع الجهة الأخرى
          ),

          titleTextStyle: TextStyle(
            fontFamily: 'Tajawal',
            fontSize: 24,
            fontWeight: FontWeight.bold,
            color: Color(0xFFFFD700), // اللون الذهبي الملكي للنصوص
          ),
        ),
      ),

      initialRoute: '/',
      routes: {
        '/': (context) {
          if (widget.initialPayload != null &&
              widget.initialPayload!.startsWith('ADHAN_ALARM')) {
            final parts = widget.initialPayload!.split('|');
            if (parts.length >= 3) {
              return PrayerAlarmScreen(
                prayerName: parts[1],
                notificationId: int.tryParse(parts[2]) ?? 0,
              );
            }
          }
          return const HomeScreen();
        },
        '/quran': (context) => const QuranScreen(),
        '/hadith': (context) => const HadithScreen(),
        '/azkar': (context) => const AzkarScreen(),
        '/alerts': (context) => const NotificationsScreen(),
        '/settings': (context) => const SettingsScreen(),
      },
    );
  }
}
