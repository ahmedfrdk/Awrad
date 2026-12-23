class Hadith {
  final int id; // Internal database ID
  final int number; // The Hadith number displayed to user
  final int chapterId;
  final int bookId;
  final String text; // Matn (Mapped from 'arabic')
  final String? narrator; // Sanad (from english.narrator or null)

  Hadith({
    required this.id,
    required this.number,
    required this.chapterId,
    required this.bookId,
    required this.text,
    this.narrator,
  });

  factory Hadith.fromRelationalJson(Map<String, dynamic> json) {
    // We intentionally ignore the English narrator for the Arabic UI,
    // as the Arabic text already contains the Isnad.
    String? narratorText;
    // narratorText = json['english']['narrator']; // DISABLED

    return Hadith(
      id: json['id'] ?? 0,
      number:
          json['idInBook'] ??
          json['id'] ??
          0, // Use idInBook if available, else id
      chapterId: json['chapterId'] ?? 0,
      bookId: json['bookId'] ?? 0,
      text: json['arabic'] as String,
      narrator: narratorText,
    );
  }
}

class HadithChapter {
  final int id;
  final String title;
  final List<Hadith> hadiths;

  HadithChapter({required this.id, required this.title, required this.hadiths});

  factory HadithChapter.fromRelationalJson(Map<String, dynamic> json) {
    return HadithChapter(
      id: json['id'] ?? 0,
      title: json['arabic'] as String,
      hadiths: [], // Initially empty, will be populated by the service
    );
  }
}

class HadithBook {
  final int id;
  final String title;
  final String? coverImage;
  final List<HadithChapter> chapters;

  HadithBook({
    required this.id,
    required this.title,
    required this.chapters,
    this.coverImage,
  });
}
