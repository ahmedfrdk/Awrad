import 'package:flutter/material.dart';

import '../models/highlight_model.dart';
import '../services/wird_service.dart';

class HighlightEditorDialog extends StatefulWidget {
  final int surahId;
  final int ayahId;
  final String ayahText;
  final VoidCallback onSave;

  const HighlightEditorDialog({
    super.key,
    required this.surahId,
    required this.ayahId,
    required this.ayahText,
    required this.onSave,
  });

  @override
  State<HighlightEditorDialog> createState() => _HighlightEditorDialogState();
}

class _HighlightEditorDialogState extends State<HighlightEditorDialog> {
  late List<String> _words;
  final Set<int> _selectedIndices = {};
  final TextEditingController _noteController = TextEditingController();

  @override
  void initState() {
    super.initState();
    _words = widget.ayahText.split(' ');
  }

  @override
  void dispose() {
    _noteController.dispose();
    super.dispose();
  }

  void _onWordTap(int index) {
    setState(() {
      if (_selectedIndices.contains(index)) {
        _selectedIndices.remove(index);
      } else {
        _selectedIndices.add(index);
      }
    });
  }

  bool _isWordSelected(int index) {
    return _selectedIndices.contains(index);
  }

  Future<void> _saveHighlight() async {
    if (_selectedIndices.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('الرجاء تحديد النص المراد تظليله')),
      );
      return;
    }

    final highlight = HighlightModel(
      surahId: widget.surahId,
      ayahId: widget.ayahId,
      wordIndices: _selectedIndices.toList()..sort(),
      note: _noteController.text,
    );

    await WirdService().saveHighlight(highlight);
    widget.onSave();
    if (mounted) Navigator.pop(context);
  }

  @override
  Widget build(BuildContext context) {
    return Dialog(
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text(
              'تظليل وإضافة ملاحظة',
              textAlign: TextAlign.center,
              style: const TextStyle(
                fontFamily: 'Tajawal',
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 16),
            Flexible(
              child: SingleChildScrollView(
                child: Directionality(
                  textDirection: TextDirection.rtl,
                  child: Wrap(
                    alignment: WrapAlignment.center,
                    spacing: 4,
                    runSpacing: 8,
                    children: List.generate(_words.length, (index) {
                      final isSelected = _isWordSelected(index);
                      return GestureDetector(
                        onTap: () => _onWordTap(index),
                        child: Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 4,
                            vertical: 2,
                          ),
                          decoration: BoxDecoration(
                            color: isSelected
                                ? const Color(0xFFFFD700).withValues(alpha: 0.5)
                                : Colors.transparent,
                            borderRadius: BorderRadius.circular(4),
                            border: isSelected
                                ? Border.all(color: Colors.orange)
                                : null,
                          ),
                          child: Text(
                            _words[index],
                            style: const TextStyle(
                              fontFamily: 'UthmanTaha',
                              fontSize: 18,
                              color: Colors.black,
                            ),
                          ),
                        ),
                      );
                    }),
                  ),
                ),
              ),
            ),
            const SizedBox(height: 16),
            TextField(
              controller: _noteController,
              decoration: const InputDecoration(
                labelText: 'أضف ملاحظة (اختياري)',
                border: OutlineInputBorder(),
                alignLabelWithHint: true,
              ),
              maxLines: 3,
              textAlign: TextAlign.right,
              textDirection: TextDirection.rtl,
            ),
            const SizedBox(height: 16),
            ElevatedButton(
              onPressed: _saveHighlight,
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFF00695C),
                foregroundColor: Colors.white,
              ),
              child: const Text('حفظ'),
            ),
          ],
        ),
      ),
    );
  }
}
