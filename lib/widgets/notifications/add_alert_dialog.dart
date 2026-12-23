import 'package:flutter/cupertino.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:adhan/adhan.dart';
import 'package:permission_handler/permission_handler.dart';
import 'package:islamic_app/models/alert.dart';
import 'package:islamic_app/utils/toast_service.dart';

class AddAlertDialog extends StatefulWidget {
  final Alert? existingAlert;
  final PrayerTimes? prayerTimes;

  const AddAlertDialog({super.key, this.existingAlert, this.prayerTimes});

  @override
  State<AddAlertDialog> createState() => _AddAlertDialogState();
}

class _AddAlertDialogState extends State<AddAlertDialog> {
  late bool isRepeat;
  late int selectedContentIndex;
  late TimeOfDay selectedTime;
  late List<bool> selectedDays;

  final List<String> contents = [
    'القرآن',
    'ورد القرآن',
    'أذكار الصباح',
    'أذكار المساء',
    'أذكار',
    'أحاديث',
  ];

  @override
  void initState() {
    super.initState();
    const List<int> dayMap = [6, 7, 1, 2, 3, 4, 5];

    isRepeat = widget.existingAlert == null
        ? true
        : widget.existingAlert!.days.isNotEmpty;

    selectedContentIndex = 0;
    if (widget.existingAlert != null) {
      if (contents.contains(widget.existingAlert!.title)) {
        selectedContentIndex = contents.indexOf(widget.existingAlert!.title);
      }
    }

    selectedTime = widget.existingAlert == null
        ? TimeOfDay.now()
        : TimeOfDay(
            hour: widget.existingAlert!.hour,
            minute: widget.existingAlert!.minute,
          );

    selectedDays = List.generate(7, (i) {
      if (widget.existingAlert == null) return true;
      return widget.existingAlert!.days.contains(dayMap[i]);
    });
  }

  Future<bool> _ensurePermissions() async {
    await [Permission.notification, Permission.scheduleExactAlarm].request();

    // التحقق الفعلي من حالة الصلاحية
    if (await Permission.notification.isDenied ||
        await Permission.notification.isPermanentlyDenied) {
      return false;
    }
    return true;
  }

  @override
  Widget build(BuildContext context) {
    // Determine if this is an Adhan alert (editing)
    // If identifying by title existing in 'contents' list or checking existingAlert props
    final bool isAdhanAlert =
        widget.existingAlert != null &&
        !contents.contains(widget.existingAlert!.title);

    final bool isEditing = widget.existingAlert != null;

    return Dialog(
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(25)),
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(
                isEditing ? "تعديل التنبيه" : "إضافة إشعار جديد",
                style: const TextStyle(
                  fontSize: 20,
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(height: 20),

              // Content Selection (Hidden if editing Adhan Alert)
              if (!isAdhanAlert) ...[
                const Align(
                  alignment: Alignment.centerRight,
                  child: Text(
                    "اختر الصفحة التي سيفتح التطبيق عليها:",
                    textAlign: TextAlign.right,
                    style: TextStyle(fontWeight: FontWeight.bold),
                  ),
                ),
                const SizedBox(height: 10),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: List.generate(contents.length, (index) {
                    bool isSelected = selectedContentIndex == index;
                    return ChoiceChip(
                      label: Text(
                        contents[index],
                        style: TextStyle(
                          color: isSelected ? Colors.white : Colors.black,
                        ),
                      ),
                      selected: isSelected,
                      selectedColor: Theme.of(context).primaryColor,
                      onSelected: (bool selected) {
                        setState(() {
                          selectedContentIndex = index;
                        });
                      },
                    );
                  }),
                ),
                const SizedBox(height: 20),
              ],

              // Time Picker
              SizedBox(
                height: 180,
                child: CupertinoTheme(
                  data: const CupertinoThemeData(
                    textTheme: CupertinoTextThemeData(
                      dateTimePickerTextStyle: TextStyle(
                        color: Colors.black87,
                        fontSize: 26,
                        fontWeight: FontWeight.w500,
                      ),
                    ),
                  ),
                  child: CupertinoDatePicker(
                    mode: CupertinoDatePickerMode.time,
                    initialDateTime: DateTime(
                      DateTime.now().year,
                      DateTime.now().month,
                      DateTime.now().day,
                      selectedTime.hour,
                      selectedTime.minute,
                    ),
                    use24hFormat: false,
                    itemExtent: 60,
                    onDateTimeChanged: (DateTime newDate) {
                      HapticFeedback.selectionClick();
                      setState(() {
                        selectedTime = TimeOfDay.fromDateTime(newDate);
                      });
                    },
                  ),
                ),
              ),
              const SizedBox(height: 20),

              // Repeat Switch
              Container(
                padding: const EdgeInsets.symmetric(
                  horizontal: 12,
                  vertical: 4,
                ),
                decoration: BoxDecoration(
                  color: Colors.grey[100],
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text(
                      "تكرار التنبيه",
                      style: TextStyle(fontWeight: FontWeight.bold),
                    ),
                    Switch(
                      value: isRepeat,
                      activeThumbColor: Theme.of(context).primaryColor,
                      onChanged: (val) => setState(() => isRepeat = val),
                    ),
                  ],
                ),
              ),

              const SizedBox(height: 30),

              // Action Buttons
              Row(
                children: [
                  Expanded(
                    child: TextButton(
                      onPressed: () => Navigator.pop(context),
                      child: Text(
                        "إلغاء",
                        style: TextStyle(color: Colors.grey[600]),
                      ),
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: ElevatedButton(
                      onPressed: () async {
                        // 1. فحص الصلاحيات وتخزين النتيجة
                        bool hasPermission = await _ensurePermissions();

                        // 2. إذا تم الرفض، نعرض رسالة ونوقف عملية الحفظ فوراً
                        if (!hasPermission) {
                          if (context.mounted) {
                            // ✅ استخدام التوست العلوي بدلاً من السناك بار السفلي
                            showToast(
                              context,
                              'يرجى تفعيل الإشعارات للتطبيق من إعدادات الهاتف',
                              isError: true,
                            );
                          }
                          return; // 👈 التوقف هنا وعدم إكمال الحفظ
                        }

                        if (!context.mounted) return;

                        final formattedTime = selectedTime.format(context);

                        String title;
                        String payload;

                        // Handle Title assignment
                        if (isAdhanAlert) {
                          title = widget.existingAlert!.title;
                          payload =
                              widget.existingAlert!.payload ??
                              'حان الآن موعد صلاة $title';
                        } else {
                          title = contents[selectedContentIndex];
                          payload = contents[selectedContentIndex];
                        }

                        int notificationId = widget.existingAlert != null
                            ? int.parse(widget.existingAlert!.id)
                            : DateTime.now().millisecondsSinceEpoch %
                                  2147483647;

                        const List<int> dayMap = [6, 7, 1, 2, 3, 4, 5];
                        List<int> activeDays = [];

                        // If repeating, assume ALL days
                        if (isRepeat) {
                          activeDays = List.from(dayMap);
                        }

                        try {
                          if (isRepeat) {
                            Alert newAlert = Alert(
                              id: notificationId.toString(),
                              title: title,
                              timeDisplay: formattedTime,
                              hour: selectedTime.hour,
                              minute: selectedTime.minute,
                              days: activeDays,
                              isActive: true,
                              isAlarm: false,
                              payload: payload,
                            );
                            if (context.mounted) {
                              Navigator.pop(context, newAlert);
                            }
                          } else {
                            final now = DateTime.now();
                            var triggerDt = DateTime(
                              now.year,
                              now.month,
                              now.day,
                              selectedTime.hour,
                              selectedTime.minute,
                            );
                            if (triggerDt.isBefore(now)) {
                              triggerDt = triggerDt.add(
                                const Duration(days: 1),
                              );
                            }

                            Alert newAlert = Alert(
                              id: notificationId.toString(),
                              title: title,
                              timeDisplay: '$formattedTime (مرة واحدة)',
                              hour: selectedTime.hour,
                              minute: selectedTime.minute,
                              days: [],
                              isActive: true,
                              isAlarm: false,
                              triggerDateTime: triggerDt,
                              payload: payload,
                            );
                            if (context.mounted) {
                              Navigator.pop(context, newAlert);
                            }
                          }
                        } catch (e) {
                          if (context.mounted) {
                            ScaffoldMessenger.of(context).showSnackBar(
                              SnackBar(
                                content: Text('خطأ: $e'),
                                backgroundColor: Colors.red,
                                duration: const Duration(milliseconds: 1500),
                              ),
                            );
                          }
                        }
                      },
                      style: ElevatedButton.styleFrom(
                        backgroundColor: Theme.of(context).primaryColor,
                        padding: const EdgeInsets.symmetric(vertical: 12),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(12),
                        ),
                      ),
                      child: const Text(
                        "حفظ التنبيه",
                        style: TextStyle(
                          fontWeight: FontWeight.bold,
                          color: Colors.white,
                        ),
                      ),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}
