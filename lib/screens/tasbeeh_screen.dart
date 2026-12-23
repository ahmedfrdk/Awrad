import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'package:shared_preferences/shared_preferences.dart';

class TasbeehScreen extends StatefulWidget {
  const TasbeehScreen({super.key});

  @override
  State<TasbeehScreen> createState() => _TasbeehScreenState();
}

class _TasbeehScreenState extends State<TasbeehScreen> {
  int _counter = 0;
  bool _isVibrationEnabled = true;

  @override
  void initState() {
    super.initState();
    _loadSettings();
  }

  Future<void> _loadSettings() async {
    final prefs = await SharedPreferences.getInstance();
    setState(() {
      _counter = prefs.getInt('tasbeeh_count') ?? 0;
      _isVibrationEnabled = prefs.getBool('tasbeeh_vib') ?? true;
    });
  }

  Future<void> _saveCounter() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setInt('tasbeeh_count', _counter);
  }

  Future<void> _toggleVibration() async {
    final prefs = await SharedPreferences.getInstance();
    setState(() {
      _isVibrationEnabled = !_isVibrationEnabled;
    });
    await prefs.setBool('tasbeeh_vib', _isVibrationEnabled);
  }

  void _incrementCounter() {
    setState(() {
      _counter++;
    });
    if (_isVibrationEnabled) HapticFeedback.lightImpact();
    _saveCounter();
  }

  void _resetCounter() {
    setState(() {
      _counter = 0;
    });
    if (_isVibrationEnabled) HapticFeedback.mediumImpact();
    _saveCounter();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('المسبحة الإلكترونية'),
        centerTitle: true,
        backgroundColor: Colors.white,
        elevation: 0,
        foregroundColor: Colors.black,
      ),
      body: Column(
        children: [
          // Top Section (1/3) - Counter Display
          Expanded(
            flex: 1,
            child: Container(
              color: Colors.white,
              width: double.infinity,
              child: Stack(
                children: [
                  Center(
                    child: Text(
                      '$_counter',
                      style: TextStyle(
                        fontFamily: 'Tajawal',
                        fontSize: 96,
                        fontWeight: FontWeight.bold,
                        color: Theme.of(context).primaryColor,
                      ),
                    ),
                  ),
                  // Reset Button (Top Left)
                  Positioned(
                    top: 16,
                    left: 16,
                    child: IconButton(
                      onPressed: _resetCounter,
                      icon: const Icon(Icons.refresh_rounded),
                      iconSize: 32,
                      color: Colors.grey[600],
                      tooltip: 'تصفير العداد',
                    ),
                  ),
                  // Vibration Toggle (Top Right)
                  Positioned(
                    top: 16,
                    right: 16,
                    child: IconButton(
                      onPressed: _toggleVibration,
                      icon: Icon(
                        _isVibrationEnabled
                            ? Icons.vibration
                            : Icons.smartphone,
                      ),
                      iconSize: 32,
                      color: Colors.grey[600],
                      tooltip: 'تشغيل/إيقاف الاهتزاز',
                    ),
                  ),
                ],
              ),
            ),
          ),

          // Bottom Section (2/3) - Tap Area
          Expanded(
            flex: 2,
            child: Material(
              color: Theme.of(context).primaryColor,
              child: InkWell(
                onTap: _incrementCounter,
                splashColor: Colors.white.withValues(alpha: 0.2),
                highlightColor: Colors.white.withValues(alpha: 0.1),
                child: SizedBox(
                  width: double.infinity,
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(
                        Icons.fingerprint,
                        size: 80,
                        color: Colors.white.withValues(alpha: 0.5),
                      ),
                      const SizedBox(height: 16),
                      Text(
                        'اضغط للتسبيح',
                        style: TextStyle(
                          fontFamily: 'Tajawal',
                          fontSize: 24,
                          color: Colors.white.withValues(alpha: 0.8),
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
