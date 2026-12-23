import 'package:flutter/material.dart';
import 'package:islamic_app/models/alert.dart';

class AlertsList extends StatelessWidget {
  final List<Alert> alerts;
  final Function(Alert) onEdit;
  final Function(String id) onDelete;
  final Function(Alert alert, bool isActive) onToggle;
  final ScrollController? scrollController;

  const AlertsList({
    super.key,
    required this.alerts,
    required this.onEdit,
    required this.onDelete,
    required this.onToggle,
    this.scrollController,
  });

  IconData _getIconForAlert(Alert alert) {
    if (alert.isAlarm) return Icons.alarm;
    if (alert.title.contains('الصباح')) return Icons.wb_sunny;
    if (alert.title.contains('المساء')) return Icons.nights_stay;
    if (alert.title.contains('القرآن') ||
        alert.title.contains('سورة') ||
        alert.title.contains('ورد')) {
      return Icons.menu_book;
    }
    return Icons.notifications_active;
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: const BorderRadius.vertical(top: Radius.circular(30)),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.1),
            blurRadius: 10,
            spreadRadius: 2,
          ),
        ],
      ),
      child: Column(
        children: [
          SizedBox(
            height: 80,
            child: ListView(
              controller: scrollController,
              physics: const ClampingScrollPhysics(),
              padding: EdgeInsets.zero,
              children: [
                const SizedBox(height: 15),
                Center(
                  child: Container(
                    width: 50,
                    height: 5,
                    decoration: BoxDecoration(
                      color: Colors.grey[300],
                      borderRadius: BorderRadius.circular(10),
                    ),
                  ),
                ),
                const SizedBox(height: 15),
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 20),
                  child: Row(
                    children: [
                      const Text(
                        "تنبيهاتي",
                        style: TextStyle(
                          fontSize: 20,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      const Spacer(),
                      Text(
                        "${alerts.length} تنبيه",
                        style: TextStyle(color: Colors.grey[600]),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
          Expanded(
            child: alerts.isEmpty
                ? Center(
                    child: Text(
                      "لا توجد تنبيهات",
                      style: TextStyle(color: Colors.grey[600], fontSize: 16),
                    ),
                  )
                : ListView.builder(
                    controller: scrollController != null
                        ? null
                        : ScrollController(), // if no main controller, use default
                    // Actually, if scrollController is passed (from draggable sheet), we MUST NOT use it here if we used it in the header listview?
                    // Wait, in the original code, `sheetController` is passed to the ONE ListView?
                    // No, looking at original code:
                    // ListView( controller: sheetController, ... children: [header stuff] )
                    // AND THEN `Expanded( child: ListView.builder(...) )`
                    // Use of `sheetController` in BOTH usually causes issues if not careful, but `DraggableScrollableSheet` expects one controller attached to the scrolling content.
                    // In original code:
                    // `SizedBox(height: 80, child: ListView(controller: sheetController ...))`
                    // AND
                    // `Expanded(child: ListView.builder( ... ))` - DOES NOT USE sheetController.
                    // This means the draggable sheet primarily drags via the header listview?
                    // Let's re-read the original code carefully.

                    /*
              SizedBox(
                height: 80,
                child: ListView(
                  controller: sheetController, 
                  ...
              */
                    /*
              Expanded(
                 child: ... ListView.builder( ... ) // No controller named.
              */

                    // If `sheetController` is only on the header, then dragging the list won't drag the sheet?
                    // That seems like a bug in original or intentional design (drag handle area only).
                    // I will preserve exactly what was there.
                    physics: const BouncingScrollPhysics(),
                    padding: const EdgeInsets.fromLTRB(16, 0, 16, 100),
                    itemCount: alerts.length,
                    itemBuilder: (context, index) {
                      final alert = alerts[index];
                      return Dismissible(
                        key: Key(alert.id),
                        direction: DismissDirection.endToStart,
                        background: Container(
                          alignment: Alignment.centerLeft,
                          padding: const EdgeInsets.only(left: 20),
                          margin: const EdgeInsets.only(bottom: 12),
                          decoration: BoxDecoration(
                            color: Colors.redAccent,
                            borderRadius: BorderRadius.circular(16),
                          ),
                          child: const Icon(Icons.delete, color: Colors.white),
                        ),
                        onDismissed: (direction) {
                          onDelete(alert.id);
                        },
                        child: Container(
                          margin: const EdgeInsets.only(bottom: 12),
                          decoration: BoxDecoration(
                            color: Colors.grey[50],
                            borderRadius: BorderRadius.circular(16),
                            border: Border.all(
                              color: Colors.grey[200]!,
                              width: 1,
                            ),
                          ),
                          child: ListTile(
                            contentPadding: const EdgeInsets.symmetric(
                              horizontal: 16,
                              vertical: 4,
                            ),
                            isThreeLine: false,
                            onTap: alert.relativePrayer != null
                                ? null
                                : () {
                                    onEdit(alert);
                                  },
                            leading: CircleAvatar(
                              backgroundColor: Theme.of(
                                context,
                              ).primaryColor.withValues(alpha: 0.1),
                              child: Icon(
                                _getIconForAlert(alert),
                                color: Theme.of(context).primaryColor,
                              ),
                            ),
                            title: Text(
                              alert.title,
                              style: const TextStyle(
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                            subtitle: Text(
                              alert.timeDisplay,
                              style: TextStyle(color: Colors.grey[600]),
                            ),
                            trailing: Switch(
                              value: alert.isActive,
                              activeTrackColor: Theme.of(
                                context,
                              ).primaryColor.withValues(alpha: 0.5),
                              activeThumbColor: Theme.of(context).primaryColor,
                              onChanged: (val) {
                                onToggle(alert, val);
                              },
                            ),
                          ),
                        ),
                      );
                    },
                  ),
          ),
        ],
      ),
    );
  }
}
