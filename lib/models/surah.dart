class Surah {
  final int id;
  final String arabicName;
  final String type; // "مكية" or "مدنية"
  final List<String> ayahs;

  Surah({
    required this.id,
    required this.arabicName,
    required this.type,
    this.ayahs = const [],
  });
}
