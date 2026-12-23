import 'dart:ui' as ui;
import 'dart:async';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:connectivity_plus/connectivity_plus.dart';
import 'package:flutter/material.dart';
import 'package:adhan/adhan.dart';
import 'package:hijri/hijri_calendar.dart';
import 'package:permission_handler/permission_handler.dart';
import 'package:islamic_app/models/alert.dart';
import 'package:islamic_app/services/location_service.dart';
import 'package:islamic_app/services/prayer_service.dart';
import 'package:islamic_app/services/storage_service.dart';
import 'package:islamic_app/services/notification_service.dart';
import 'package:islamic_app/services/adhan_service.dart';
import 'package:islamic_app/widgets/sound_selection_sheet.dart';
import 'package:islamic_app/widgets/notifications/prayer_dashboard.dart';
import 'package:islamic_app/widgets/notifications/alerts_list.dart';
import 'package:islamic_app/widgets/notifications/add_alert_dialog.dart';
import 'package:islamic_app/utils/toast_service.dart';

class NotificationsScreen extends StatefulWidget {
  const NotificationsScreen({super.key});

  @override
  State<NotificationsScreen> createState() => _NotificationsScreenState();
}

class _NotificationsScreenState extends State<NotificationsScreen> {
  final LocationService _locationService = LocationService();
  final StorageService _storageService = StorageService();

  String? _city;
  PrayerTimes? _prayerTimes;
  bool _isLoading = true;

  // Alerts list - persisted
  List<Alert> _alerts = [];

  // Hijri adjustment
  int _hijriOffset = 0;

  @override
  void initState() {
    super.initState();
    _loadData();
  }

  Future<bool> _checkMasterSwitch() async {
    final prefs = await SharedPreferences.getInstance();
    final isEnabled = prefs.getBool('notifications_enabled') ?? true;

    if (!isEnabled) {
      if (mounted) {
        // ✅ تم تعديل النص ليكون أكثر دقة وتوضيحاً
        showToast(
          context,
          'تم إيقاف التنبيهات من داخل إعدادات التطبيق. يرجى تفعيلها أولاً.',
          isError: true,
        );
      }
      return false;
    }
    return true;
  }

  Future<void> _loadData() async {
    // Load saved alerts
    final loadedAlerts = await _storageService.loadAlerts();
    // Load Hijri offset
    final savedOffset = await _storageService.getHijriOffset();

    // Check for expired one-time alerts and disable them
    bool listChanged = false;
    for (var alert in loadedAlerts) {
      if (alert.isActive && alert.triggerDateTime != null) {
        if (alert.triggerDateTime!.isBefore(DateTime.now())) {
          alert.isActive = false;
          alert.triggerDateTime = null;
          listChanged = true;
        }
      }
    }
    if (listChanged) {
      await _storageService.saveAlerts(loadedAlerts);
    }

    setState(() {
      _alerts = loadedAlerts;
      _hijriOffset = savedOffset;
    });

    // Check location
    await _checkLocation();
    await _rescheduleDailyAlarms();
  }

  Future<void> _saveAlerts() async {
    await _storageService.saveAlerts(_alerts);
  }

  Future<bool> _ensurePermissions(bool isAlarm) async {
    // طلب الأذونات الأساسية
    await [Permission.notification, Permission.scheduleExactAlarm].request();

    if (await Permission.notification.isDenied ||
        await Permission.notification.isPermanentlyDenied) {
      if (mounted) {
        // ✅ توست علوي لرفض الإشعارات
        showToast(
          context,
          'يرجى تفعيل الإشعارات للتطبيق من إعدادات الهاتف',
          isError: true,
        );
      }
      return false; // الرفض
    }

    // طلب إذن الظهور فوق التطبيقات (للمنبه فقط)
    if (isAlarm) {
      if (await Permission.systemAlertWindow.isGranted) {
        return true;
      }

      if (mounted) {
        // ✅ توست علوي لرفض الظهور فوق التطبيقات (خاص بالمنبه)
        showToast(
          context,
          'يرجى تفعيل "الظهور فوق التطبيقات" ليظهر المنبه',
          isError: true,
        );
      }

      await Future.delayed(const Duration(seconds: 2));

      try {
        final status = await Permission.systemAlertWindow.request();
        if (!status.isGranted) return false; // الرفض
      } catch (e) {
        debugPrint("⚠️ Permission request collision ignored: $e");
        if (!await Permission.systemAlertWindow.isGranted) return false;
      }
    }
    return true; // تمت الموافقة
  }

  Future<void> _checkLocation() async {
    final savedLocation = await _locationService.getLocation();

    if (savedLocation != null) {
      final lat = savedLocation['lat'] as double;
      final long = savedLocation['long'] as double;
      final isoCode = savedLocation['isoCode'] as String?;

      final times = PrayerService.getTimes(lat, long, countryCode: isoCode);

      setState(() {
        _city = savedLocation['city'];
        _prayerTimes = times;
        _isLoading = false;
      });
      await _rescheduleDailyAlarms();
    } else {
      setState(() => _isLoading = false);
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (mounted) {
          _showLocationSetupSheet();
        }
      });
    }
  }

  void _showLocationSetupSheet() {
    showModalBottomSheet(
      context: context,
      isDismissible: false,
      enableDrag: false,
      backgroundColor: Colors.transparent,
      builder: (context) => Container(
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
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: Theme.of(context).primaryColor.withValues(alpha: 0.1),
                shape: BoxShape.circle,
              ),
              child: Icon(
                Icons.location_on,
                size: 48,
                color: Theme.of(context).primaryColor,
              ),
            ),
            const SizedBox(height: 16),
            const Text(
              'تحديد الموقع',
              style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 8),
            Text(
              'لمعرفة مواقيت الصلاة بدقة',
              style: TextStyle(fontSize: 14, color: Colors.grey[600]),
            ),
            const SizedBox(height: 32),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton.icon(
                onPressed: _useCurrentLocation,
                icon: const Icon(Icons.my_location),
                label: const Text('استخدم موقعي الحالي'),
                style: ElevatedButton.styleFrom(
                  backgroundColor: Theme.of(context).primaryColor,
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.symmetric(vertical: 16),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                  ),
                ),
              ),
            ),
            const SizedBox(height: 12),
            SizedBox(
              width: double.infinity,
              child: OutlinedButton.icon(
                onPressed: () {
                  Navigator.pop(context);
                  _showCitySearchSheet();
                },
                icon: const Icon(Icons.search, size: 32.0),
                label: const Text('بحث عن مدينة'),
                style: OutlinedButton.styleFrom(
                  foregroundColor: Theme.of(context).primaryColor,
                  padding: const EdgeInsets.symmetric(vertical: 16),
                  side: BorderSide(color: Theme.of(context).primaryColor),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                  ),
                ),
              ),
            ),
            const SizedBox(height: 16),
          ],
        ),
      ),
    );
  }

  Future<void> _useCurrentLocation() async {
    // 1. Close the sheet immediately
    Navigator.pop(context);

    // 2. Start Loading
    setState(() => _isLoading = true);

    try {
      // ✅ Step A: فحص الإنترنت أولاً (قبل الـ GPS وقبل نافذة الصلاحيات)
      final connectivityResult = await Connectivity().checkConnectivity();
      if (connectivityResult.contains(ConnectivityResult.none)) {
        throw 'NO_INTERNET_FLAG'; // سيقفز الكود فوراً ليُظهر رسالة عدم الاتصال
      }

      // ✅ Step B: طلب تحديد الموقع (تم زيادة المهلة إلى 15 ثانية للـ First Run)
      final position = await _locationService.determinePosition().timeout(
        const Duration(seconds: 15),
        onTimeout: () =>
            throw 'انتهت مهلة تحديد الموقع. يرجى المحاولة مرة أخرى.',
      );

      // Step C: Get City Name (Reverse Geocoding) with timeout
      final locationInfo = await _locationService
          .getLocationFromCoordinates(position.latitude, position.longitude)
          .timeout(
            const Duration(seconds: 10),
            onTimeout: () => throw 'ضعف في الاتصال، تعذر جلب اسم المدينة.',
          );

      final displayName = locationInfo['displayName'] ?? 'موقع غير معروف';
      final country = locationInfo['country'] ?? '';
      final isoCode = locationInfo['isoCode'] ?? '';

      // Step D: Save Location
      await _locationService.saveLocation(
        position.latitude,
        position.longitude,
        displayName,
        country: country,
        isoCode: isoCode,
      );

      // Step E: Update Prayer Times
      final times = PrayerService.getTimes(
        position.latitude,
        position.longitude,
        countryCode: isoCode,
      );

      if (mounted) {
        setState(() {
          _city = displayName;
          _prayerTimes = times;
          _isLoading = false; // Stop loading on success
        });

        await _rescheduleDailyAlarms();

        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('تم تحديد موقعك: $displayName'),
            backgroundColor: Colors.green,
            duration: const Duration(milliseconds: 1500),
          ),
        );
      }
    } catch (e) {
      if (!mounted) return;

      // 1. Stop Loading
      setState(() => _isLoading = false);

      String errorMsg = e.toString();
      debugPrint("⚠️ Location Error: $errorMsg"); // Debugging

      // 2. Enhanced Error Matching
      if (errorMsg.contains('NO_INTERNET_FLAG') ||
          errorMsg.contains('SocketException') ||
          errorMsg.contains('Network is unreachable') ||
          errorMsg.contains('Connection refused') ||
          errorMsg.contains('لا يوجد اتصال')) {
        // SHOW THE TOAST
        showNoInternetToast(context);
      } else {
        // Show Red SnackBar for other errors
        final cleanMsg = errorMsg
            .replaceAll('Exception:', '')
            .replaceAll('Error:', '')
            .trim();
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(cleanMsg), backgroundColor: Colors.red),
        );
      }

      // 3. Re-open sheet
      await Future.delayed(const Duration(milliseconds: 300));
      if (mounted) {
        _showLocationSetupSheet();
      }
    }
  }

  void _showCitySearchSheet() {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      isDismissible: true,
      backgroundColor: Colors.transparent,
      builder: (context) => DraggableScrollableSheet(
        initialChildSize: 0.9,
        minChildSize: 0.5,
        maxChildSize: 0.95,
        builder: (context, scrollController) => _CitySearchSheet(
          scrollController: scrollController,
          locationService: _locationService,
          onCitySelected: (city) async {
            Navigator.pop(context);
            final messenger = ScaffoldMessenger.of(context);

            final lat = city['lat'] as double;
            final long = city['long'] as double;
            final cityName = city['city'] as String;
            final country = city['country'] as String;
            final isoCode = city['isoCode'] as String?;

            final displayName = '$cityName، $country';

            await _locationService.saveLocation(
              lat,
              long,
              displayName,
              country: city['countryEn'] as String,
              isoCode: isoCode,
            );

            final times = PrayerService.getTimes(
              lat,
              long,
              countryCode: isoCode,
            );

            setState(() {
              _city = displayName;
              _prayerTimes = times;
            });

            if (mounted) {
              messenger.showSnackBar(
                SnackBar(
                  content: Text('تم اختيار: $cityName'),
                  backgroundColor: Colors.green,
                ),
              );
            }
          },
        ),
      ),
    );
  }

  void _showHijriAdjustmentDialog() {
    showDialog(
      context: context,
      builder: (context) {
        return StatefulBuilder(
          builder: (context, setStateDialog) {
            // Helper to get formatted Hijri date with current offset
            String getPreviewDate() {
              final now = DateTime.now().add(Duration(days: _hijriOffset));
              final hijri = HijriCalendar.fromDate(now);
              final months = [
                '',
                'محرم',
                'صفر',
                'ربيع الأول',
                'ربيع الثاني',
                'جمادى الأولى',
                'جمادى الآخرة',
                'رجب',
                'شعبان',
                'رمضان',
                'شوال',
                'ذو القعدة',
                'ذو الحجة',
              ];
              return '${hijri.hDay} ${months[hijri.hMonth]} ${hijri.hYear}';
            }

            return AlertDialog(
              backgroundColor: Colors.white,
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(20),
              ),
              title: const Text(
                'تعديل التاريخ الهجري',
                textAlign: TextAlign.center,
                style: TextStyle(fontWeight: FontWeight.bold),
              ),
              content: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  const Text(
                    'قم بزيادة أو إنقاص الأيام للمطابقة مع الرؤية الشرعية',
                    textAlign: TextAlign.center,
                    style: TextStyle(fontSize: 14, color: Colors.grey),
                  ),
                  const SizedBox(height: 20),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      IconButton(
                        onPressed: () {
                          setStateDialog(() {
                            _updateHijriOffset(-1);
                          });
                        },
                        icon: const Icon(Icons.remove_circle_outline, size: 32),
                        color: Theme.of(context).primaryColor,
                      ),
                      const SizedBox(width: 20),
                      Text(
                        _hijriOffset > 0 ? '+${_hijriOffset}' : '$_hijriOffset',
                        style: const TextStyle(
                          fontSize: 24,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      const SizedBox(width: 20),
                      IconButton(
                        onPressed: () {
                          setStateDialog(() {
                            _updateHijriOffset(1);
                          });
                        },
                        icon: const Icon(Icons.add_circle_outline, size: 32),
                        color: Theme.of(context).primaryColor,
                      ),
                    ],
                  ),
                  const SizedBox(height: 20),
                  Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: Theme.of(
                        context,
                      ).primaryColor.withValues(alpha: 0.1),
                      borderRadius: BorderRadius.circular(10),
                    ),
                    child: Column(
                      children: [
                        const Text(
                          'التاريخ الهجري المعدل:',
                          style: TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          getPreviewDate(),
                          style: TextStyle(
                            fontSize: 16,
                            color: Theme.of(context).primaryColor,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
              actionsAlignment: MainAxisAlignment.center,
              actions: [
                ElevatedButton(
                  onPressed: () => Navigator.pop(context),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: Theme.of(context).primaryColor,
                    foregroundColor: Colors.white,
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(10),
                    ),
                  ),
                  child: const Text('حفظ'),
                ),
              ],
            );
          },
        );
      },
    );
  }

  Future<void> _updateHijriOffset(int delta) async {
    setState(() {
      _hijriOffset += delta;
    });
    // In strict mode we might want to reload only if changed,
    // but here we are inside dialog setState too.
    // The parent setState handles the dashboard update.
    await _storageService.saveHijriOffset(_hijriOffset);
  }

  Future<void> _rescheduleDailyAlarms() async {
    if (_prayerTimes == null || _city == null) return;

    // Quick check to avoid redundant processing if not mounted
    if (!mounted) return;

    final now = DateTime.now();
    final prayers = [
      {'key': 'Fajr', 'time': _prayerTimes!.fajr, 'name': 'الفجر'},
      {'key': 'Sunrise', 'time': _prayerTimes!.sunrise, 'name': 'الشروق'},
      {'key': 'Dhuhr', 'time': _prayerTimes!.dhuhr, 'name': 'الظهر'},
      {'key': 'Asr', 'time': _prayerTimes!.asr, 'name': 'العصر'},
      {'key': 'Maghrib', 'time': _prayerTimes!.maghrib, 'name': 'المغرب'},
      {'key': 'Isha', 'time': _prayerTimes!.isha, 'name': 'العشاء'},
    ];

    debugPrint("♻️ Refreshing daily alarms...");

    for (var p in prayers) {
      final pTime = p['time'] as DateTime;
      final pKey = p['key'] as String;
      final pName = p['name'] as String;

      // Only reschedule if the prayer is in the future
      if (pTime.isAfter(now)) {
        // Check if this prayer is active in our alerts list
        final isActive = _hasPrayerAlert(pKey);

        if (isActive) {
          final soundName = await _storageService.getSelectedAdhanSound();
          // Re-schedule using the robust AdhanService
          // We use hashCode of time as ID to match logic used in _togglePrayerAlert (simplified)
          // Ideally, we should use consistent IDs. Let's use a simple deterministic ID strategy if possible,
          // but for now, we will re-use the time-based ID logic or the existing alert ID if found.

          // Better approach: Find the existing alert to get its ID
          final alert = _alerts.firstWhere(
            (a) => a.relativePrayer == pKey,
            orElse: () => Alert(
              id: '-1',
              title: '',
              timeDisplay: '',
              hour: 0,
              minute: 0,
              days: [],
            ),
          );

          if (alert.id != '-1') {
            await AdhanService().scheduleAdhan(
              id: int.parse(alert.id),
              title: pName,
              body: 'حان الآن موعد صلاة $pName',
              scheduledDate: pTime,
              soundFileName: soundName,
            );
            debugPrint("   -> Rescheduled $pName at $pTime");
          }
        }
      }
    }
  }

  /// Toggle alert for a specific prayer directly from dashboard
  Future<void> _togglePrayerAlert(
    String prayerKey,
    String prayerName,
    DateTime prayerTime,
  ) async {
    // 1. Check Master Switch first!
    if (!await _checkMasterSwitch()) return;

    final existingIndex = _alerts.indexWhere(
      (a) => a.relativePrayer == prayerKey,
    );

    if (existingIndex != -1) {
      // --- DELETE EXISTING ---
      final alertToDelete = _alerts[existingIndex];
      await AdhanService().cancelAdhan(int.parse(alertToDelete.id));

      setState(() {
        _alerts.removeAt(existingIndex);
      });
      await _saveAlerts();

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('تم إلغاء تنبيه $prayerName'),
            duration: const Duration(milliseconds: 1500),
          ),
        );
      }
    } else {
      // --- CREATE NEW (Default: At Adhan, Alarm Mode) ---

      // 👈 فحص الصلاحية قبل الإنشاء
      bool hasPermissions = await _ensurePermissions(true);
      if (!hasPermissions) return; // إيقاف العملية إذا تم الرفض

      int notificationId = DateTime.now().millisecondsSinceEpoch ~/ 1000;

      DateTime notificationTime = prayerTime;
      if (notificationTime.isBefore(DateTime.now())) {
        notificationTime = notificationTime.add(const Duration(days: 1));
      }

      // Fetch preferred Adhan sound
      final soundName = await _storageService.getSelectedAdhanSound();

      // Schedule Adhan
      await AdhanService().scheduleAdhan(
        id: notificationId,
        title: prayerName,
        body: 'حان الآن موعد صلاة $prayerName',
        scheduledDate: notificationTime,
        soundFileName: soundName,
      );

      // Create Alert Object (UI Representation)
      final newAlert = Alert(
        id: notificationId.toString(),
        title: prayerName,
        timeDisplay: 'مع أذان $prayerName',
        hour: notificationTime.hour,
        minute: notificationTime.minute,
        days: [],
        isActive: true,
        isAlarm: true,
        triggerDateTime: notificationTime,
        relativePrayer: prayerKey,
        offsetMinutes: 0,
      );

      setState(() {
        _alerts.add(newAlert);
      });
      await _saveAlerts();

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('تم تفعيل منبه $prayerName'),
            backgroundColor: Colors.green,
            duration: const Duration(milliseconds: 1500),
          ),
        );
      }
    }
  }

  bool _hasPrayerAlert(String prayerKey) {
    return _alerts.any((a) => a.relativePrayer == prayerKey && a.isActive);
  }

  void _openAddAlertDialog({Alert? existingAlert}) async {
    // 1. Check Master Switch first!
    if (!await _checkMasterSwitch()) return;

    final newAlert = await showDialog<Alert>(
      context: context,
      builder: (context) => AddAlertDialog(
        existingAlert: existingAlert,
        prayerTimes: _prayerTimes,
      ),
    );

    if (newAlert != null) {
      if (existingAlert != null) {
        // Edit existing
        setState(() {
          final idx = _alerts.indexWhere((a) => a.id == existingAlert.id);
          if (idx != -1) {
            _alerts[idx] = newAlert;
          }
        });
      } else {
        // Add new
        setState(() {
          _alerts.add(newAlert);
        });
      }
      await _saveAlerts();

      // Schedule the notification
      await NotificationService().scheduleDailyNotification(
        id: int.parse(newAlert.id),
        title: newAlert.title,
        body: "حان الآن موعد ${newAlert.title}",
        hour: newAlert.hour,
        minute: newAlert.minute,
        payload: newAlert.payload ?? '',
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF5F5F5),
      appBar: AppBar(
        title: const Text("التنبيهات والمواقيت"),
        centerTitle: true,
        elevation: 0,
        actions: [
          if (_city != null)
            IconButton(
              icon: const Icon(Icons.settings),
              tooltip: 'الإعدادات',
              onPressed: () {
                showDialog(
                  context: context,
                  builder: (context) {
                    return Dialog(
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(20),
                      ),
                      child: Padding(
                        padding: const EdgeInsets.symmetric(vertical: 20),
                        child: Column(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            const Text(
                              "الإعدادات",
                              style: TextStyle(
                                fontSize: 20,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                            const SizedBox(height: 20),
                            ListTile(
                              leading: Icon(
                                Icons.edit_location_alt,
                                color: Theme.of(context).primaryColor,
                              ),
                              title: const Text("تغيير إعدادات الموقع"),
                              onTap: () {
                                Navigator.pop(context);
                                _showLocationSetupSheet();
                              },
                            ),
                            ListTile(
                              leading: Icon(
                                Icons.calendar_month,
                                color: Theme.of(context).primaryColor,
                              ),
                              title: const Text("تأكيد التاريخ الهجري"),
                              onTap: () {
                                Navigator.pop(context);
                                _showHijriAdjustmentDialog();
                              },
                            ),
                            ListTile(
                              leading: Icon(
                                Icons.library_music,
                                color: Theme.of(context).primaryColor,
                              ),
                              title: const Text("تغيير صوت الأذان"),
                              onTap: () {
                                Navigator.pop(context);
                                showDialog(
                                  context: context,
                                  builder: (context) =>
                                      const SoundSelectionSheet(isAdhan: true),
                                );
                              },
                            ),

                            const SizedBox(height: 20),
                            TextButton(
                              onPressed: () => Navigator.pop(context),
                              child: const Text("إغلاق"),
                            ),
                          ],
                        ),
                      ),
                    );
                  },
                );
              },
            ),
        ],
      ),
      floatingActionButton: FloatingActionButton(
        heroTag: 'add_alert_btn',
        onPressed: () => _openAddAlertDialog(),
        backgroundColor: Theme.of(context).primaryColor,
        child: const Icon(Icons.add, color: Colors.white),
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : Stack(
              children: [
                Column(
                  children: [
                    PrayerDashboard(
                      prayerTimes: _prayerTimes,
                      city: _city,
                      hasPrayerAlert: _hasPrayerAlert,
                      onToggleAlert: _togglePrayerAlert,
                      hijriOffset: _hijriOffset,
                    ),
                    const SizedBox(height: 20),
                  ],
                ),
                DraggableScrollableSheet(
                  initialChildSize: 0.62,
                  minChildSize: 0.62,
                  maxChildSize: 1.0,
                  builder: (context, sheetController) {
                    return AlertsList(
                      alerts: _alerts,
                      scrollController: sheetController,
                      onEdit: (alert) =>
                          _openAddAlertDialog(existingAlert: alert),
                      onDelete: (id) async {
                        // Cancel notification
                        await NotificationService().cancelNotification(
                          int.parse(id),
                        );

                        setState(() {
                          _alerts.removeWhere((a) => a.id == id);
                        });
                        await _saveAlerts();
                      },
                      onToggle: (alert, isActive) async {
                        // 1. If turning ON, check Master Switch!
                        if (isActive && !await _checkMasterSwitch()) {
                          // Force UI refresh to keep the switch in the 'off' position
                          setState(() {});
                          return;
                        }

                        // 2. 👈 فحص الصلاحيات عند محاولة تشغيل زر أي تنبيه
                        if (isActive) {
                          bool hasPermissions = await _ensurePermissions(
                            alert.isAlarm,
                          );
                          if (!hasPermissions) {
                            setState(() {}); // إرجاع الزر لوضع الإيقاف
                            return; // إيقاف العملية
                          }
                        }

                        setState(() {
                          alert.isActive = isActive;
                        });
                        await _saveAlerts();

                        if (isActive) {
                          // 2. Check if this is a Prayer Alarm (Adhan) or normal notification
                          if (alert.isAlarm &&
                              alert.relativePrayer != null &&
                              alert.relativePrayer!.isNotEmpty) {
                            // It's an Adhan! Let the robust reschedule method calculate exact time
                            await _rescheduleDailyAlarms();
                          } else {
                            // It's a normal notification (e.g., Dhikr)
                            await NotificationService()
                                .scheduleDailyNotification(
                                  id: int.parse(alert.id),
                                  title: alert.title,
                                  body: "حان الآن موعد ${alert.title}",
                                  hour: alert.hour,
                                  minute: alert.minute,
                                  payload: alert.payload ?? '',
                                );
                          }
                        } else {
                          // 3. Cancel logic based on type
                          if (alert.isAlarm &&
                              alert.relativePrayer != null &&
                              alert.relativePrayer!.isNotEmpty) {
                            await AdhanService().cancelAdhan(
                              int.parse(alert.id),
                            );
                          } else {
                            await NotificationService().cancelNotification(
                              int.parse(alert.id),
                            );
                          }
                        }
                      },
                    );
                  },
                ),
              ],
            ),
    );
  }
}

class _CitySearchSheet extends StatefulWidget {
  final ScrollController scrollController;
  final LocationService locationService;
  final Function(Map<String, dynamic>) onCitySelected;

  const _CitySearchSheet({
    required this.scrollController,
    required this.locationService,
    required this.onCitySelected,
  });

  @override
  State<_CitySearchSheet> createState() => _CitySearchSheetState();
}

class _CitySearchSheetState extends State<_CitySearchSheet> {
  final TextEditingController _searchController = TextEditingController();
  List<Map<String, dynamic>> _filteredCities = [];

  @override
  void initState() {
    super.initState();
    _filteredCities = widget.locationService.getAllCities();
  }

  void _onSearchChanged(String query) {
    setState(() {
      _filteredCities = widget.locationService.searchCities(query);
    });
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: Theme.of(context).scaffoldBackgroundColor,
        borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
      ),
      child: Column(
        children: [
          Padding(
            padding: const EdgeInsets.only(top: 12),
            child: Container(
              width: 40,
              height: 4,
              decoration: BoxDecoration(
                color: Colors.grey[300],
                borderRadius: BorderRadius.circular(2),
              ),
            ),
          ),
          Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              children: [
                const Text(
                  'بحث عن مدينة',
                  style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
                ),
                const SizedBox(height: 16),
                TextField(
                  controller: _searchController,
                  onChanged: _onSearchChanged,
                  textDirection: ui.TextDirection.rtl,
                  decoration: InputDecoration(
                    hintText: 'اكتب اسم المدينة...',
                    prefixIcon: const Icon(Icons.search),
                    suffixIcon: _searchController.text.isNotEmpty
                        ? IconButton(
                            icon: const Icon(Icons.clear),
                            onPressed: () {
                              _searchController.clear();
                              _onSearchChanged('');
                            },
                          )
                        : null,
                    filled: true,
                    fillColor: Colors.grey[100],
                    border: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(12),
                      borderSide: BorderSide.none,
                    ),
                    contentPadding: const EdgeInsets.symmetric(
                      horizontal: 16,
                      vertical: 14,
                    ),
                  ),
                ),
              ],
            ),
          ),
          Expanded(
            child: _filteredCities.isEmpty
                ? Center(
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Icon(
                          Icons.location_off,
                          size: 64,
                          color: Colors.grey[400],
                        ),
                        const SizedBox(height: 16),
                        Text(
                          'لم يتم العثور على نتائج',
                          style: TextStyle(
                            color: Colors.grey[600],
                            fontSize: 16,
                          ),
                        ),
                      ],
                    ),
                  )
                : ListView.separated(
                    controller: widget.scrollController,
                    padding: const EdgeInsets.symmetric(horizontal: 16),
                    itemCount: _filteredCities.length,
                    separatorBuilder: (context, index) =>
                        const Divider(height: 1),
                    itemBuilder: (context, index) {
                      final city = _filteredCities[index];
                      return ListTile(
                        leading: Container(
                          padding: const EdgeInsets.all(8),
                          decoration: BoxDecoration(
                            color: Theme.of(
                              context,
                            ).primaryColor.withValues(alpha: 0.1),
                            shape: BoxShape.circle,
                          ),
                          child: Icon(
                            Icons.location_city,
                            color: Theme.of(context).primaryColor,
                            size: 20,
                          ),
                        ),
                        title: Text(
                          city['city'] as String,
                          style: const TextStyle(fontWeight: FontWeight.w600),
                        ),
                        subtitle: Text(
                          '${city['country']} - ${city['cityEn']}',
                          style: TextStyle(
                            color: Colors.grey[600],
                            fontSize: 12,
                          ),
                        ),
                        trailing: const Icon(Icons.arrow_forward_ios, size: 16),
                        onTap: () => widget.onCitySelected(city),
                      );
                    },
                  ),
          ),
        ],
      ),
    );
  }
}
