class HighlightModel {
  final String id;
  final int surahId;
  final int ayahId;
  final List<int> wordIndices;
  final String note;
  final int color;

  HighlightModel({
    String? id,
    required this.surahId,
    required this.ayahId,
    required this.wordIndices,
    this.note = '',
    this.color = 0xFFFFD700, // Gold default
  }) : id = id ?? DateTime.now().millisecondsSinceEpoch.toString();

  HighlightModel copyWith({
    String? id,
    int? surahId,
    int? ayahId,
    List<int>? wordIndices,
    String? note,
    int? color,
  }) {
    return HighlightModel(
      id: id ?? this.id,
      surahId: surahId ?? this.surahId,
      ayahId: ayahId ?? this.ayahId,
      wordIndices: wordIndices ?? this.wordIndices,
      note: note ?? this.note,
      color: color ?? this.color,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'surahId': surahId,
      'ayahId': ayahId,
      'wordIndices': wordIndices,
      'note': note,
      'color': color,
    };
  }

  factory HighlightModel.fromJson(Map<String, dynamic> json) {
    List<int> indices = [];
    if (json['wordIndices'] != null) {
      indices = List<int>.from(json['wordIndices']);
    } else if (json['startWordIndex'] != null && json['endWordIndex'] != null) {
      // Migration for old data
      int start = json['startWordIndex'];
      int end = json['endWordIndex'];
      for (int i = start; i <= end; i++) {
        indices.add(i);
      }
    }

    return HighlightModel(
      id: json['id'],
      surahId: json['surahId'],
      ayahId: json['ayahId'],
      wordIndices: indices,
      note: json['note'] ?? '',
      color: json['color'] ?? 0xFFFFD700,
    );
  }
}
