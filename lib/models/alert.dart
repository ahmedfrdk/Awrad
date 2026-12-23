import 'dart:convert';

class Alert {
  final String id;
  final String title;
  final String timeDisplay;
  final int hour;
  final int minute;
  final List<int> days;
  bool isActive;
  final bool isPrayerBased;
  final bool isAlarm;
  DateTime? triggerDateTime; // For one-time alerts expiration tracking
  final String? relativePrayer; // 'Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'
  final int offsetMinutes; // e.g., -15 (before) or 10 (after)
  final String? payload;

  Alert({
    required this.id,
    required this.title,
    required this.timeDisplay,
    required this.hour,
    required this.minute,
    required this.days,
    this.isActive = true,
    this.isPrayerBased = false,
    this.isAlarm = false,
    this.triggerDateTime,
    this.relativePrayer,
    this.offsetMinutes = 0,
    this.payload = '',
  });

  // Convert to Map (for JSON)
  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'title': title,
      'timeDisplay': timeDisplay,
      'hour': hour,
      'minute': minute,
      'days': days,
      'isActive': isActive,
      'isPrayerBased': isPrayerBased,
      'isAlarm': isAlarm,
      'triggerDateTime': triggerDateTime?.toIso8601String(),
      'relativePrayer': relativePrayer,
      'offsetMinutes': offsetMinutes,
      'payload': payload,
    };
  }

  // Create from Map
  factory Alert.fromMap(Map<String, dynamic> map) {
    return Alert(
      id: map['id']?.toString() ?? '',
      title: map['title'] ?? '',
      timeDisplay: map['timeDisplay'] ?? '',
      hour: map['hour'] ?? 0,
      minute: map['minute'] ?? 0,
      days: List<int>.from(map['days'] ?? []),
      isActive: map['isActive'] ?? true,
      isPrayerBased: map['isPrayerBased'] ?? false,
      isAlarm: map['isAlarm'] ?? false,
      triggerDateTime: map['triggerDateTime'] != null
          ? DateTime.tryParse(map['triggerDateTime'])
          : null,
      relativePrayer: map['relativePrayer'],
      offsetMinutes: map['offsetMinutes'] ?? 0,
      payload: map['payload'] ?? '',
    );
  }

  String toJson() => json.encode(toMap());
  factory Alert.fromJson(String source) => Alert.fromMap(json.decode(source));

  // Static methods for list encoding/decoding
  static String encodeList(List<Alert> alerts) => json.encode(
    alerts.map<Map<String, dynamic>>((alert) => alert.toMap()).toList(),
  );

  static List<Alert> decodeList(String alertsString) =>
      (json.decode(alertsString) as List<dynamic>)
          .map<Alert>((item) => Alert.fromMap(item))
          .toList();
}
