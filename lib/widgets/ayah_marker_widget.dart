import 'package:flutter/material.dart';
import 'package:flutter_svg/flutter_svg.dart';

class AyahMarkerWidget extends StatelessWidget {
  final int verseNumber;

  const AyahMarkerWidget({super.key, required this.verseNumber});

  String _toArabic(int number) {
    const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    return number
        .toString()
        .split('')
        .map((digit) => arabicDigits[int.parse(digit)])
        .join('');
  }

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: 32,
      height: 32,
      child: Stack(
        alignment: Alignment.center,
        children: [
          // SVG Rosette with Gold Filter
          SvgPicture.asset(
            'assets/icons/ayah_marker.svg',
            width: 32,
            height: 32,
            colorFilter: const ColorFilter.mode(
              Color(0xFFD4AF37),
              BlendMode.srcIn,
            ),
          ),

          // Arabic Verse Number
          Padding(
            padding: const EdgeInsets.only(top: 4), // Visual optical correction
            child: Text(
              _toArabic(verseNumber),
              textAlign: TextAlign.center,
              style: const TextStyle(
                fontFamily: 'Amiri',
                fontSize: 12,
                fontWeight: FontWeight.bold,
                color: Colors.black,
                height: 1.0,
              ),
            ),
          ),
        ],
      ),
    );
  }
}
