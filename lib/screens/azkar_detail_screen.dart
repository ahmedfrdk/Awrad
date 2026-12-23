import 'package:flutter/material.dart';

import 'package:flutter/services.dart';

class AzkarDetailScreen extends StatefulWidget {
  final String title;
  final List<dynamic> azkarList;

  const AzkarDetailScreen({
    super.key,
    required this.title,
    required this.azkarList,
  });

  @override
  State<AzkarDetailScreen> createState() => _AzkarDetailScreenState();
}

class _AzkarDetailScreenState extends State<AzkarDetailScreen> {
  late Map<int, int> _currentCounts;

  @override
  void initState() {
    super.initState();
    _currentCounts = {};
    for (int i = 0; i < widget.azkarList.length; i++) {
      _currentCounts[i] = widget.azkarList[i]['count'] ?? 1;
    }
  }

  void _decrementCount(int index) {
    setState(() {
      if (_currentCounts[index]! > 0) {
        _currentCounts[index] = _currentCounts[index]! - 1;
        if (_currentCounts[index] == 0) {
          HapticFeedback.mediumImpact();
        }
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(widget.title),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: () => Navigator.of(context).pop(),
        ),
      ),
      body: ListView.builder(
        padding: const EdgeInsets.symmetric(horizontal: 8.0, vertical: 16.0),
        itemCount: widget.azkarList.length,
        itemBuilder: (context, index) {
          final azkar = widget.azkarList[index];
          final text = azkar['text'] ?? '';
          final currentCount = _currentCounts[index] ?? 1;
          final isCompleted = currentCount == 0;
          final fadl = azkar['fadl'];

          return GestureDetector(
            onTap: azkar['hideCounter'] == true
                ? null
                : () => _decrementCount(index),
            child: Card(
              margin: const EdgeInsets.only(bottom: 16.0),
              elevation: isCompleted ? 0 : 2,
              color: isCompleted
                  ? Colors.green.withValues(alpha: 0.05)
                  : Theme.of(context).cardColor,
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(15),
                side: isCompleted
                    ? const BorderSide(color: Colors.green, width: 1.5)
                    : BorderSide.none,
              ),
              child: Padding(
                padding: const EdgeInsets.all(24.0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    // 1. Zikr Text (with Header Parsing)
                    Column(children: _buildComplexZikrText(text, context)),

                    // 2. Fadl (Virtue) Text
                    if (fadl != null && fadl.toString().isNotEmpty) ...[
                      const SizedBox(height: 12),
                      Text(
                        fadl,
                        style: TextStyle(
                          fontFamily: 'Tajawal',
                          fontSize: 14,
                          color: Colors.grey[600],
                        ),
                        textAlign: TextAlign.center,
                        textDirection: TextDirection.rtl,
                      ),
                    ],

                    const SizedBox(height: 24),

                    // 3. Footer with Counter
                    const SizedBox(height: 24),

                    // 3. Footer with Counter
                    if (azkar['hideCounter'] != true) ...[
                      const Divider(height: 1, thickness: 0.5),
                      const SizedBox(height: 12),
                      Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 32.0,
                              vertical: 12.0,
                            ),
                            decoration: BoxDecoration(
                              color: isCompleted
                                  ? Colors.green
                                  : Theme.of(
                                      context,
                                    ).primaryColor.withValues(alpha: 0.1),
                              borderRadius: BorderRadius.circular(25.0),
                            ),
                            child: Builder(
                              builder: (context) {
                                String counterText;
                                final int originalCount = azkar['count'] ?? 1;

                                if (isCompleted) {
                                  counterText = "تم بحمد الله";
                                } else if (currentCount == originalCount) {
                                  // User hasn't started -> Arabic Text
                                  counterText = _getArabicCount(currentCount);
                                } else {
                                  // User is counting -> Number
                                  counterText = "$currentCount";
                                }

                                return Text(
                                  counterText,
                                  style: TextStyle(
                                    fontFamily: 'Tajawal',
                                    color: isCompleted
                                        ? Colors.white
                                        : Theme.of(context).primaryColor,
                                    fontWeight: FontWeight.bold,
                                    fontSize: 20.0,
                                  ),
                                );
                              },
                            ),
                          ),
                        ],
                      ),
                    ] else
                      const SizedBox(height: 20), // Padding if hidden
                  ],
                ),
              ),
            ),
          );
        },
      ),
    );
  }

  List<Widget> _buildComplexZikrText(String rawText, BuildContext context) {
    List<Widget> widgets = [];
    final RegExp regex = RegExp(r'\{(.*?)\}', dotAll: true);
    final Iterable<RegExpMatch> matches = regex.allMatches(rawText);

    int lastIndex = 0;

    for (final match in matches) {
      // 1. Add text BEFORE the match (Body)
      if (match.start > lastIndex) {
        String bodyText = rawText.substring(lastIndex, match.start).trim();
        if (bodyText.isNotEmpty) {
          widgets.add(
            Text(
              bodyText,
              style: const TextStyle(
                fontFamily: 'Amiri',
                fontSize: 26.0,
                fontWeight: FontWeight.w600,
                height: 2.2,
                color: Colors.black87,
              ),
              textAlign: TextAlign.center,
              textDirection: TextDirection.rtl,
            ),
          );
        }
      }

      // 2. Add text INSIDE the match (Header)
      String headerText = match.group(1)?.trim() ?? '';
      if (headerText.isNotEmpty) {
        widgets.add(
          Container(
            width: double.infinity,
            margin: const EdgeInsets.symmetric(vertical: 12.0),
            child: Text(
              headerText,
              style: TextStyle(
                fontFamily: 'Tajawal',
                fontSize: 20.0,
                fontWeight: FontWeight.bold,
                color: Theme.of(context).primaryColor,
              ),
              textAlign: TextAlign.center,
              textDirection: TextDirection.rtl,
            ),
          ),
        );
      }

      lastIndex = match.end;
    }

    // 3. Add REMAINING text after last match
    if (lastIndex < rawText.length) {
      String remainingText = rawText.substring(lastIndex).trim();
      if (remainingText.isNotEmpty) {
        widgets.add(
          Text(
            remainingText,
            style: const TextStyle(
              fontFamily: 'Amiri',
              fontSize: 26.0,
              fontWeight: FontWeight.w600,
              height: 2.2,
              color: Colors.black87,
            ),
            textAlign: TextAlign.center,
            textDirection: TextDirection.rtl,
          ),
        );
      }
    }

    return widgets;
  }

  String _getArabicCount(int count) {
    switch (count) {
      case 1:
        return "مرة واحدة";
      case 2:
        return "مرتان";
      case 3:
        return "ثلاث مرات";
      case 4:
        return "أربع مرات";
      case 7:
        return "سبع مرات";
      case 10:
        return "عشر مرات";
      case 33:
        return "ثلاثة وثلاثون مرة";
      case 34:
        return "أربعة وثلاثون مرة";
      case 100:
        return "مائة مرة";
      default:
        return "$count مرة";
    }
  }
}
