import 'package:flutter/material.dart';

import 'package:islamic_app/services/azkar_service.dart';
import 'azkar_detail_screen.dart';
import 'tasbeeh_screen.dart';

class AzkarScreen extends StatefulWidget {
  const AzkarScreen({super.key});

  @override
  State<AzkarScreen> createState() => _AzkarScreenState();
}

class _AzkarScreenState extends State<AzkarScreen> {
  List<dynamic> _azkarCategories = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadData();
  }

  Future<void> _loadData() async {
    final staticData = await AzkarService().getAzkarCategories();
    final customDataRaw = await AzkarService().getCustomAzkar();
    final customData = customDataRaw
        .map((e) => {...e, 'isCustom': true})
        .toList();
    if (mounted) {
      setState(() {
        // Merge: Custom cards appear AFTER static cards
        _azkarCategories = [...staticData, ...customData];
        _isLoading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) {
      return Scaffold(
        appBar: AppBar(title: const Text('الأذكار')),
        body: const Center(child: CircularProgressIndicator()),
      );
    }

    return Scaffold(
      appBar: AppBar(
        title: const Text('الأذكار'),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          iconSize: 30.0,
          onPressed: () => Navigator.of(context).pop(),
        ),
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () => _showAddZikrSheet(),
        backgroundColor: Theme.of(context).primaryColor,
        elevation: 4.0,
        child: const Icon(Icons.add, color: Colors.white),
      ),
      floatingActionButtonLocation: FloatingActionButtonLocation.startFloat,
      body: _azkarCategories.isEmpty
          ? const Center(child: Text('No Azkar found'))
          : GridView.builder(
              padding: const EdgeInsets.only(
                top: 16.0,
                left: 16.0,
                right: 16.0,
                bottom: 100.0, // Increased bottom padding (safe area for FAB)
              ),
              gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount: 2,
                childAspectRatio: 1.1, // Adjusted for slightly taller cards
                crossAxisSpacing: 16.0,
                mainAxisSpacing: 16.0,
              ),
              itemCount: _azkarCategories.length,
              itemBuilder: (context, index) {
                final category = _azkarCategories[index];
                final String title = category['category'];
                final dynamic customIcon =
                    category['icon']; // String (Asset) or IconData (System)
                final IconData defaultIcon = _getCategoryIcon(title);
                final Color iconColor = _getIconColor(title);

                return InkWell(
                  onTap: () {
                    if (title == 'مسبحة') {
                      Navigator.of(context).push(
                        MaterialPageRoute(
                          builder: (context) => const TasbeehScreen(),
                        ),
                      );
                    } else {
                      Navigator.of(context).push(
                        MaterialPageRoute(
                          builder: (context) => AzkarDetailScreen(
                            title: title,
                            azkarList: category['array'],
                          ),
                        ),
                      );
                    }
                  },
                  onLongPress: category['isCustom'] == true
                      ? () {
                          _showDeleteDialog(title);
                        }
                      : null,
                  child: Container(
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(20.0),
                      boxShadow: [
                        BoxShadow(
                          color: Colors.black.withValues(alpha: 0.05),
                          blurRadius: 10,
                          offset: const Offset(0, 4),
                        ),
                      ],
                    ),
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Container(
                          padding: const EdgeInsets.all(18.0),
                          decoration: BoxDecoration(
                            color: iconColor.withValues(alpha: 0.1),
                            shape: BoxShape.circle,
                          ),
                          child: customIcon != null
                              ? (customIcon is IconData
                                    ? Icon(
                                        customIcon,
                                        size: 38,
                                        color: iconColor,
                                      )
                                    : Image.asset(
                                        customIcon.toString(),
                                        width: 40,
                                        height: 40,
                                        errorBuilder:
                                            (context, error, stackTrace) {
                                              return Icon(
                                                Icons.broken_image,
                                                size: 38,
                                                color: iconColor,
                                              );
                                            },
                                      ))
                              : Icon(defaultIcon, size: 38, color: iconColor),
                        ),
                        const SizedBox(height: 16),
                        Padding(
                          padding: const EdgeInsets.symmetric(horizontal: 10.0),
                          child: Text(
                            title,
                            maxLines: 2,
                            overflow: TextOverflow.ellipsis,
                            style: const TextStyle(
                              fontFamily: 'Tajawal',
                              fontSize: 16,
                              fontWeight: FontWeight.bold,
                              color: Colors.black87,
                              height: 1.3,
                            ),
                            textAlign: TextAlign.center,
                          ),
                        ),
                      ],
                    ),
                  ),
                );
              },
            ),
    );
  }

  IconData _getCategoryIcon(String title) {
    if (title.contains('الصباح')) {
      return Icons.wb_sunny_rounded;
    }
    if (title.contains('المساء')) {
      return Icons.nights_stay_rounded;
    }
    if (title.contains('نوم') ||
        title.contains('الاستيقاظ') ||
        title.contains('رأى الرؤيا')) {
      return Icons.bed_rounded;
    }
    if (title.contains('مسجد')) {
      return Icons.mosque_rounded;
    }
    if (title.contains('وضوء')) {
      return Icons.water_drop_rounded;
    }
    if (title.contains('طعام') ||
        title.contains('شراب') ||
        title.contains('الضيف')) {
      return Icons.restaurant_rounded;
    }
    if (title.contains('المنزل')) {
      return Icons.home_rounded;
    }
    if (title.contains('الثوب') || title.contains('لبس')) {
      return Icons.checkroom_rounded;
    }
    if (title.contains('الخلاء')) {
      return Icons.wash_rounded;
    }
    if (title.contains('سفر') || title.contains('ركوب')) {
      return Icons.directions_car_rounded;
    }
    if (title.contains('الهم') ||
        title.contains('كرب') ||
        title.contains('حزن')) {
      return Icons.favorite_rounded;
    }
    if (title.contains('صلاة') || title.contains('الاستخارة')) {
      return Icons.volunteer_activism_rounded; // Or generic prayer icon
    }

    return Icons.stars_rounded;
  }

  Color _getIconColor(String title) {
    if (title.contains('الصباح')) {
      return Colors.orange;
    }
    if (title.contains('المساء')) {
      return Colors.deepPurple;
    }
    if (title.contains('نوم') || title.contains('الاستيقاظ')) {
      return Colors.indigo;
    }
    if (title.contains('مسجد')) {
      return Colors.green;
    }
    if (title.contains('وضوء')) {
      return Colors.cyan;
    }
    if (title.contains('طعام')) {
      return Colors.brown;
    }
    if (title.contains('المنزل')) {
      return Colors.teal;
    }
    if (title.contains('الثوب')) {
      return Colors.pink;
    }
    if (title.contains('سفر')) {
      return Colors.blueAccent;
    }
    if (title.contains('الهم')) {
      return Colors.redAccent;
    }

    return const Color(0xFF1B5E20); // Default Islamic Green
  }

  void _showAddZikrSheet() {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (sheetContext) => AddCategorySheet(
        onSave: (title, items) async {
          Map<String, dynamic> newCard = {
            'category': title, // "عنوان الذكر أو الدعاء"
            'icon': Icons.bookmark_added, // Default Offline Icon
            'array': items, // The list of items created in the sheet
          };

          // A. Save to Storage (Permanent)
          await AzkarService().saveCustomCategory(newCard);

          // B. Update UI (Immediate Feedback)
          if (mounted) {
            setState(() {
              _azkarCategories.add({...newCard, 'isCustom': true});
            });

            ScaffoldMessenger.of(context).showSnackBar(
              const SnackBar(
                content: Text("تمت الإضافة (اضغط مطولاً على البطاقة لحذفها)"),
                duration: Duration(seconds: 3),
                behavior: SnackBarBehavior.floating,
              ),
            );
          }
        },
      ),
    );
  }

  void _showDeleteDialog(String title) {
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text("حذف المجموعة"),
        content: Text("هل أنت متأكد من حذف '$title'؟"),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text("إلغاء", style: TextStyle(color: Colors.grey)),
          ),
          TextButton(
            onPressed: () async {
              // 1. Delete from Storage
              await AzkarService().removeCustomCategory(title);
              // 2. Refresh UI
              _loadData(); // Reloads both lists to reflect changes

              if (mounted) {
                // 3. Close Dialog using state context
                Navigator.of(context).pop();
                // 4. Confirm
                ScaffoldMessenger.of(
                  context,
                ).showSnackBar(const SnackBar(content: Text("تم الحذف")));
              }
            },
            child: const Text("حذف", style: TextStyle(color: Colors.red)),
          ),
        ],
      ),
    );
  }
}

class AddCategorySheet extends StatefulWidget {
  final Function(String, List<Map<String, dynamic>>) onSave;

  const AddCategorySheet({super.key, required this.onSave});

  @override
  State<AddCategorySheet> createState() => _AddCategorySheetState();
}

class _AddCategorySheetState extends State<AddCategorySheet> {
  String title = '';
  List<Map<String, dynamic>> items = [];

  String currentText = '';
  int currentCount = 0;

  final TextEditingController textCtrl = TextEditingController();

  @override
  void dispose() {
    textCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      height: MediaQuery.of(context).size.height * 0.85,
      decoration: const BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.vertical(top: Radius.circular(25)),
      ),
      child: Column(
        children: [
          // 1. FIXED HEADER
          Padding(
            padding: const EdgeInsets.all(20),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text(
                  "مجموعة أذكار جديدة",
                  style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
                ),
                IconButton(
                  icon: const Icon(Icons.close, color: Colors.grey),
                  onPressed: () => Navigator.pop(context),
                ),
              ],
            ),
          ),
          const Divider(height: 1),

          // 2. SCROLLABLE BODY
          Expanded(
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  TextField(
                    decoration: InputDecoration(
                      labelText: "عنوان الذكر أو الدعاء",
                      prefixIcon: Icon(
                        Icons.title,
                        color: Theme.of(context).primaryColor,
                      ),
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(12),
                      ),
                      focusedBorder: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(12),
                        borderSide: BorderSide(
                          color: Theme.of(context).primaryColor,
                          width: 2,
                        ),
                      ),
                      contentPadding: const EdgeInsets.symmetric(
                        horizontal: 16,
                        vertical: 12,
                      ),
                    ),
                    onChanged: (val) => setState(() => title = val),
                  ),
                  const SizedBox(height: 16),

                  Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: Colors.grey[50],
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: Colors.grey[200]!),
                    ),
                    child: Column(
                      children: [
                        TextField(
                          controller: textCtrl,
                          maxLines: 2,
                          decoration: const InputDecoration(
                            labelText: "نص الذكر",
                            hintText: "اكتب الذكر هنا...",
                            border: InputBorder.none,
                          ),
                          onChanged: (val) => currentText = val,
                        ),
                        Row(
                          children: [
                            const Text("التكرار: "),
                            IconButton(
                              icon: Icon(
                                Icons.remove_circle,
                                color: currentCount <= 0
                                    ? Colors.grey
                                    : Colors.red,
                              ),
                              onPressed: () {
                                if (currentCount > 0) {
                                  setState(() => currentCount--);
                                }
                              },
                            ),
                            Text(
                              currentCount == 0 ? "قراءة فقط" : "$currentCount",
                              style: TextStyle(
                                fontWeight: FontWeight.bold,
                                color: currentCount == 0
                                    ? Colors.blue
                                    : Colors.black,
                              ),
                            ),
                            IconButton(
                              icon: const Icon(
                                Icons.add_circle,
                                color: Colors.green,
                              ),
                              onPressed: () => setState(() => currentCount++),
                            ),
                            const Spacer(),
                            ElevatedButton.icon(
                              icon: const Icon(Icons.check, size: 18),
                              label: const Text("حفظ"),
                              style: ElevatedButton.styleFrom(
                                backgroundColor: Colors.white,
                                foregroundColor: Theme.of(context).primaryColor,
                                elevation: 0,
                                side: BorderSide(
                                  color: Theme.of(context).primaryColor,
                                ),
                                shape: RoundedRectangleBorder(
                                  borderRadius: BorderRadius.circular(8),
                                ),
                              ),
                              onPressed: () {
                                if (currentText.isNotEmpty) {
                                  setState(() {
                                    items.add({
                                      'text': currentText,
                                      'count': currentCount == 0
                                          ? 1
                                          : currentCount,
                                      'hideCounter': (currentCount == 0),
                                      'fadl': '',
                                    });
                                    currentText = '';
                                    textCtrl.clear();
                                    currentCount = 1;
                                  });
                                }
                              },
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 20),
                  if (items.isNotEmpty) ...[
                    const Text(
                      "الأذكار المضافة:",
                      style: TextStyle(
                        fontWeight: FontWeight.bold,
                        color: Colors.grey,
                      ),
                    ),
                    const SizedBox(height: 10),
                    ListView.builder(
                      shrinkWrap: true,
                      physics: const NeverScrollableScrollPhysics(),
                      itemCount: items.length,
                      itemBuilder: (ctx, index) {
                        final item = items[index];
                        return ListTile(
                          leading: CircleAvatar(
                            backgroundColor: Colors.teal.withValues(alpha: 0.1),
                            child: Text("${index + 1}"),
                          ),
                          title: Text(
                            item['text'],
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                          subtitle: Text(
                            item['hideCounter']
                                ? "قراءة فقط"
                                : "العدد: ${item['count']}",
                          ),
                          trailing: IconButton(
                            icon: const Icon(
                              Icons.delete,
                              color: Colors.red,
                              size: 20,
                            ),
                            onPressed: () =>
                                setState(() => items.removeAt(index)),
                          ),
                        );
                      },
                    ),
                  ],
                  const SizedBox(height: 30),
                  ElevatedButton(
                    onPressed: items.isNotEmpty && title.isNotEmpty
                        ? () {
                            widget.onSave(title, items);
                            Navigator.pop(context);
                          }
                        : null,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: Theme.of(context).primaryColor,
                      foregroundColor: Colors.white,
                      padding: const EdgeInsets.symmetric(vertical: 16),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(16),
                      ),
                      elevation: 4,
                      disabledBackgroundColor: Colors.grey[300],
                    ),
                    child: Text(
                      items.isEmpty
                          ? "أضف أذكاراً أولاً"
                          : "حفظ الذكر (${items.length})",
                      style: const TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
                  SizedBox(
                    height: MediaQuery.of(context).viewInsets.bottom + 20,
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
