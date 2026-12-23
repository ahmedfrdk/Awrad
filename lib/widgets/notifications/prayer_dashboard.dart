import 'package:flutter/material.dart';
import 'package:adhan/adhan.dart';
import 'package:intl/intl.dart';
import 'package:hijri/hijri_calendar.dart';
import 'package:islamic_app/services/prayer_service.dart';

class PrayerDashboard extends StatelessWidget {
  final PrayerTimes? prayerTimes;
  final String? city;
  final bool Function(String prayerKey) hasPrayerAlert;
  final void Function(String prayerKey, String prayerName, DateTime prayerTime)
  onToggleAlert;
  final int hijriOffset;

  const PrayerDashboard({
    super.key,
    required this.prayerTimes,
    required this.city,
    required this.hasPrayerAlert,
    required this.onToggleAlert,
    required this.hijriOffset,
  });

  String _getHijriDate() {
    final now = DateTime.now().add(Duration(days: hijriOffset));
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

  String _getGregorianDate() {
    final now = DateTime.now();
    final weekdays = [
      '',
      'الإثنين',
      'الثلاثاء',
      'الأربعاء',
      'الخميس',
      'الجمعة',
      'السبت',
      'الأحد',
    ];
    final weekday = weekdays[now.weekday];
    return '$weekday، ${DateFormat('d MMMM', 'ar').format(now)}';
  }

  Widget _buildPrayerItem(
    BuildContext context, {
    required String name,
    required String time,
    required IconData icon,
    required bool isActive,
    required bool hasAlert,
    required VoidCallback onBellTap,
  }) {
    return Container(
      margin: const EdgeInsets.symmetric(horizontal: 6),
      padding: const EdgeInsets.symmetric(vertical: 8, horizontal: 12),
      decoration: isActive
          ? BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(15),
            )
          : null,
      child: Column(
        children: [
          Icon(icon, color: isActive ? Colors.teal : Colors.white70, size: 30),
          const SizedBox(height: 8),
          Text(
            name,
            style: TextStyle(
              color: isActive ? Colors.teal : Colors.white,
              fontWeight: FontWeight.bold,
              fontSize: 15,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            time,
            style: TextStyle(
              color: isActive ? Colors.teal : Colors.white70,
              fontSize: 13,
            ),
          ),
          const SizedBox(height: 8),
          GestureDetector(
            onTap: onBellTap,
            child: Icon(
              hasAlert ? Icons.notifications_active : Icons.notifications_none,
              color: hasAlert
                  ? (isActive ? Colors.teal : Colors.amber)
                  : (isActive
                        ? Colors.teal.withValues(alpha: 0.5)
                        : Colors.white54),
              size: 26,
            ),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    if (prayerTimes == null) {
      return Container(
        margin: const EdgeInsets.all(16),
        padding: const EdgeInsets.all(32),
        decoration: BoxDecoration(
          gradient: LinearGradient(
            colors: [
              Theme.of(context).primaryColor,
              Theme.of(context).primaryColor.withValues(alpha: 0.8),
            ],
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
          ),
          borderRadius: BorderRadius.circular(20),
        ),
        child: const Center(
          child: Text(
            'الرجاء تحديد الموقع لعرض مواقيت الصلاة',
            style: TextStyle(color: Colors.white, fontSize: 16),
            textAlign: TextAlign.center,
          ),
        ),
      );
    }

    final nextPrayer = prayerTimes!.nextPrayer();
    final timeFormatter = DateFormat.jm('ar');

    final prayers = [
      {
        'name': 'الفجر',
        'key': 'Fajr',
        'time': timeFormatter.format(prayerTimes!.fajr),
        'dateTime': prayerTimes!.fajr,
        'icon': Icons.nights_stay,
        'type': Prayer.fajr,
      },
      {
        'name': 'الشروق',
        'key': 'Sunrise',
        'time': timeFormatter.format(prayerTimes!.sunrise),
        'dateTime': prayerTimes!.sunrise,
        'icon': Icons.wb_sunny_outlined,
        'type': Prayer.sunrise,
      },
      {
        'name': 'الظهر',
        'key': 'Dhuhr',
        'time': timeFormatter.format(prayerTimes!.dhuhr),
        'dateTime': prayerTimes!.dhuhr,
        'icon': Icons.wb_sunny,
        'type': Prayer.dhuhr,
      },
      {
        'name': 'العصر',
        'key': 'Asr',
        'time': timeFormatter.format(prayerTimes!.asr),
        'dateTime': prayerTimes!.asr,
        'icon': Icons.wb_cloudy,
        'type': Prayer.asr,
      },
      {
        'name': 'المغرب',
        'key': 'Maghrib',
        'time': timeFormatter.format(prayerTimes!.maghrib),
        'dateTime': prayerTimes!.maghrib,
        'icon': Icons.wb_twilight,
        'type': Prayer.maghrib,
      },
      {
        'name': 'العشاء',
        'key': 'Isha',
        'time': timeFormatter.format(prayerTimes!.isha),
        'dateTime': prayerTimes!.isha,
        'icon': Icons.nightlight_round,
        'type': Prayer.isha,
      },
    ];

    return Container(
      margin: const EdgeInsets.all(16),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        gradient: LinearGradient(
          colors: [
            Theme.of(context).primaryColor,
            Theme.of(context).primaryColor.withValues(alpha: 0.8),
          ],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        borderRadius: BorderRadius.circular(20),
        boxShadow: const [
          BoxShadow(
            color: Colors.black26,
            blurRadius: 10,
            offset: Offset(0, 4),
          ),
        ],
      ),
      child: Column(
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      _getHijriDate(),
                      style: const TextStyle(
                        color: Colors.white,
                        fontWeight: FontWeight.bold,
                        fontSize: 16,
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      _getGregorianDate(),
                      style: const TextStyle(
                        color: Colors.white70,
                        fontSize: 12,
                      ),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      city ?? "لم يتم تحديد الموقع",
                      style: const TextStyle(
                        color: Colors.white70,
                        fontSize: 12,
                      ),
                    ),
                  ],
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(
                  horizontal: 12,
                  vertical: 6,
                ),
                decoration: BoxDecoration(
                  color: Colors.white24,
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Text(
                  PrayerService.getTimeUntilNextPrayer(prayerTimes!),
                  style: const TextStyle(
                    color: Colors.white,
                    fontWeight: FontWeight.bold,
                    fontSize: 12,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 20),
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: Row(
              children: prayers.map((p) {
                final isActive = p['type'] == nextPrayer;
                final prayerKey = p['key'] as String;
                final prayerDateTime = p['dateTime'] as DateTime;
                final hasAlert = hasPrayerAlert(prayerKey);
                return _buildPrayerItem(
                  context,
                  name: p['name'] as String,
                  time: p['time'] as String,
                  icon: p['icon'] as IconData,
                  isActive: isActive,
                  hasAlert: hasAlert,
                  onBellTap: () => onToggleAlert(
                    prayerKey,
                    p['name'] as String,
                    prayerDateTime,
                  ),
                );
              }).toList(),
            ),
          ),
        ],
      ),
    );
  }
}
