import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'package:intl/intl.dart';
import 'package:islamic_app/services/adhan_service.dart';

class PrayerAlarmScreen extends StatefulWidget {
  final String prayerName;
  final int notificationId;

  const PrayerAlarmScreen({
    super.key,
    required this.prayerName,
    required this.notificationId,
  });

  @override
  State<PrayerAlarmScreen> createState() => _PrayerAlarmScreenState();
}

class _PrayerAlarmScreenState extends State<PrayerAlarmScreen> {
  late Timer _timer;
  String _currentTime = '';

  static const platform = MethodChannel('com.example.islamic_app/alarm');

  @override
  void initState() {
    super.initState();
    _updateTime();
    _timer = Timer.periodic(
      const Duration(seconds: 1),
      (timer) => _updateTime(),
    );
  }

  void _updateTime() {
    if (mounted) {
      setState(() {
        _currentTime = DateFormat('hh:mm a', 'ar').format(DateTime.now());
      });
    }
  }

  Future<void> _stopAlarm() async {
    // 1. Cancel the specific notification (stops sound)
    await AdhanService().cancelAdhan(widget.notificationId);

    try {
      await platform.invokeMethod('clear');
    } catch (e) {
      debugPrint('Failed to clear wake flags: $e');
    }

    // 2. Close the app to return to lock screen / sleep
    // Using SystemNavigator.pop() is standard for "closing" an Android app activity.
    await SystemNavigator.pop();
  }

  @override
  void dispose() {
    _timer.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    // Standard "Islamic Green" consistent with theme
    final primaryColor = const Color(0xFF00695C);

    return Scaffold(
      backgroundColor: primaryColor,
      body: SafeArea(
        child: Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              // Digital Clock
              Text(
                _currentTime,
                style: const TextStyle(
                  fontFamily: 'Tajawal',
                  fontSize: 24,
                  fontWeight: FontWeight.bold,
                  color: Colors.white70,
                ),
              ),
              const SizedBox(height: 60),

              // "It is time for..."
              Text(
                'حان الآن موعد',
                style: const TextStyle(
                  fontFamily: 'Tajawal',
                  fontSize: 32,
                  color: Colors.white,
                ),
              ),
              const SizedBox(height: 20),

              // Prayer Name (Huge)
              Text(
                widget.prayerName,
                style: const TextStyle(
                  fontFamily: 'Tajawal',
                  fontSize: 64,
                  fontWeight: FontWeight.bold,
                  color: Color(0xFFFFD700), // Gold
                ),
              ),

              const SizedBox(height: 100),

              // Stop Button
              GestureDetector(
                onTap: _stopAlarm,
                child: Container(
                  width: 120,
                  height: 120,
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    color: Colors.red.shade700,
                    boxShadow: [
                      BoxShadow(
                        color: Colors.black.withValues(alpha: 0.3),
                        blurRadius: 20,
                        spreadRadius: 5,
                      ),
                    ],
                  ),
                  child: const Center(
                    child: Icon(Icons.stop, color: Colors.white, size: 60),
                  ),
                ),
              ),
              const SizedBox(height: 20),
              Text(
                'إيقاف',
                style: const TextStyle(
                  fontFamily: 'Tajawal',
                  fontSize: 24,
                  fontWeight: FontWeight.bold,
                  color: Colors.white,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
