import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/settings_provider.dart';

class IslamicFrameWidget extends StatelessWidget {
  final String title;
  final String? rightText;
  final String? leftText;
  final bool isGradient;

  const IslamicFrameWidget({
    super.key,
    required this.title,
    this.rightText,
    this.leftText,
    this.isGradient = false,
  });

  @override
  Widget build(BuildContext context) {
    final settings = Provider.of<SettingsProvider>(context);
    final isDark = settings.quranBgIndex == 2;
    final contentColor = isDark ? Colors.white : Colors.black87;
    final ornamentBg = isDark
        ? const Color(0xFF202020)
        : const Color(0xFFFFF9F0);
    final ornamentText = isDark ? Colors.white : Colors.blueGrey[900];

    return Container(
      margin: const EdgeInsets.symmetric(vertical: 24),
      height: 50, // Fixed Height
      decoration: BoxDecoration(
        color: Colors.transparent,
        border: Border(
          top: BorderSide(color: const Color(0xFFD4AF37), width: 2),
          bottom: BorderSide(color: const Color(0xFFD4AF37), width: 2),
        ),
      ),
      child: Stack(
        alignment: Alignment.center,
        children: [
          // Inner Thin Lines
          Positioned(
            top: 4,
            left: 0,
            right: 0,
            child: Container(
              height: 1,
              color: isDark
                  ? Colors.grey.withValues(alpha: 0.5)
                  : Colors.blueGrey.withValues(alpha: 0.5),
            ),
          ),
          Positioned(
            bottom: 4,
            left: 0,
            right: 0,
            child: Container(
              height: 1,
              color: isDark
                  ? Colors.grey.withValues(alpha: 0.5)
                  : Colors.blueGrey.withValues(alpha: 0.5),
            ),
          ),

          // Content Row
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 4.0),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              crossAxisAlignment: CrossAxisAlignment.center,
              children: [
                // Right Ornament (Flexible)
                Expanded(
                  flex: 2,
                  child: rightText != null
                      ? Align(
                          alignment: Alignment.centerRight,
                          child: _buildSideOrnament(
                            rightText!,
                            ornamentBg,
                            ornamentText!,
                          ),
                        )
                      : const SizedBox.shrink(),
                ),

                // Center Title (Expanded)
                Expanded(
                  flex: 4,
                  child: Center(
                    child: Text(
                      title,
                      style: TextStyle(
                        fontFamily: 'Amiri',
                        fontSize: 22,
                        fontWeight: FontWeight.bold,
                        color: contentColor,
                        height: 1.5,
                      ),
                      textAlign: TextAlign.center,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                  ),
                ),

                // Left Ornament (Flexible)
                Expanded(
                  flex: 2,
                  child: leftText != null
                      ? Align(
                          alignment: Alignment.centerLeft,
                          child: _buildSideOrnament(
                            leftText!,
                            ornamentBg,
                            ornamentText!,
                          ),
                        )
                      : const SizedBox.shrink(),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSideOrnament(String text, Color bgColor, Color textColor) {
    // A decorative shape container
    return Container(
      padding: const EdgeInsets.symmetric(
        horizontal: 4,
        vertical: 4,
      ), // Reduced padding
      decoration: BoxDecoration(
        color: bgColor,
        border: Border.all(color: const Color(0xFFD4AF37)),
        borderRadius: const BorderRadius.only(
          topLeft: Radius.circular(8),
          bottomRight: Radius.circular(8),
        ),
      ),
      child: FittedBox(
        fit: BoxFit.scaleDown,
        child: Text(
          text,
          textAlign: TextAlign.center,
          style: TextStyle(
            fontFamily: 'Tajawal',
            fontSize: 10,
            fontWeight: FontWeight.bold,
            color: textColor,
          ),
          maxLines: 1,
        ),
      ),
    );
  }
}
