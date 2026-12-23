import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/settings_provider.dart';
import '../utils/app_share_helper.dart';
import '../utils/update_helper.dart';
import '../widgets/settings/contact_us_dialog.dart';
import '../widgets/settings/about_app_dialog.dart';
import '../widgets/settings/content_sources_dialog.dart';

class SettingsScreen extends StatefulWidget {
  const SettingsScreen({super.key});

  @override
  State<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends State<SettingsScreen> {
  // --- متغيرات مؤقتة للتجربة (UI Only) ---
  // bool _notificationsEnabled = true; // Was previously local
  // --- متغيرات مؤقتة للتجربة (UI Only) ---
  // double _fontSize = 24.0;
  // int _selectedBgIndex = 0;

  final List<Color> _pageColors = [
    const Color(0xFFFFF9F0), // كريمي (راحة العين)
    const Color(0xFFFFFFFF), // أبيض
    const Color(0xFF202020), // داكن
  ];

  final List<String> _colorNames = ["راحة العين", "أبيض ناصع", "ليلي"];

  @override
  Widget build(BuildContext context) {
    final settingsProvider = Provider.of<SettingsProvider>(context);

    return Scaffold(
      backgroundColor: const Color(0xFFF5F5F5), // خلفية رمادية فاتحة للقوائم
      appBar: AppBar(
        title: const Text(
          'الإعدادات',
          style: TextStyle(fontFamily: 'Tajawal', fontWeight: FontWeight.bold),
        ),
        centerTitle: true,
        elevation: 0,
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          // 1. قسم التنبيهات
          _buildSectionHeader("التنبيهات والإشعارات"),
          _buildCard(
            child: SwitchListTile(
              title: const Text(
                "تفعيل التنبيهات والأذان",
                style: TextStyle(
                  fontFamily: 'Tajawal',
                  fontWeight: FontWeight.bold,
                ),
              ),
              subtitle: const Text(
                "السماح للتطبيق بإرسال إشعارات الأذكار وتشغيل منبه الصلاة",
                style: TextStyle(fontFamily: 'Tajawal', fontSize: 12),
              ),
              secondary: Icon(
                settingsProvider.notificationsEnabled
                    ? Icons.notifications_active
                    : Icons.notifications_off,
                color: settingsProvider.notificationsEnabled
                    ? Theme.of(context).primaryColor
                    : Colors.grey,
              ),
              activeColor: Theme.of(context).primaryColor,
              value: settingsProvider.notificationsEnabled,
              onChanged: (val) {
                settingsProvider.toggleNotifications(val);
              },
            ),
          ),

          const SizedBox(height: 24),

          // 2. قسم إعدادات المصحف
          Padding(
            padding: const EdgeInsets.only(bottom: 8, right: 4),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  "إعدادات المصحف",
                  style: TextStyle(
                    fontFamily: 'Tajawal',
                    fontSize: 14,
                    fontWeight: FontWeight.bold,
                    color: Theme.of(context).primaryColor,
                  ),
                ),
                TextButton.icon(
                  onPressed: () {
                    settingsProvider.resetQuranSettings();
                  },
                  icon: const Icon(Icons.refresh, size: 18),
                  label: const Text(
                    "الوضع الافتراضي",
                    style: TextStyle(fontFamily: 'Tajawal', fontSize: 12),
                  ),
                  style: TextButton.styleFrom(
                    foregroundColor: Theme.of(context).primaryColor,
                    padding: EdgeInsets.zero,
                    minimumSize: const Size(50, 30),
                    alignment: Alignment.centerLeft,
                  ),
                ),
              ],
            ),
          ),
          _buildCard(
            child: Column(
              children: [
                // أ. لون الخلفية (وضع القراءة)
                Padding(
                  padding: const EdgeInsets.all(16.0),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text(
                        "لون الخلفية (وضع القراءة)",
                        style: TextStyle(
                          fontFamily: 'Tajawal',
                          fontWeight: FontWeight.bold,
                          fontSize: 16,
                        ),
                      ),
                      const SizedBox(height: 12),
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceAround,
                        children: List.generate(3, (index) {
                          final isSelected =
                              settingsProvider.quranBgIndex == index;
                          return GestureDetector(
                            onTap: () =>
                                settingsProvider.setQuranBgIndex(index),
                            child: Column(
                              children: [
                                Container(
                                  width: 50,
                                  height: 50,
                                  decoration: BoxDecoration(
                                    color: _pageColors[index],
                                    shape: BoxShape.circle,
                                    border: Border.all(
                                      color: isSelected
                                          ? Theme.of(context).primaryColor
                                          : Colors.grey.shade300,
                                      width: isSelected ? 3 : 1,
                                    ),
                                    boxShadow: [
                                      if (isSelected)
                                        BoxShadow(
                                          color: Theme.of(
                                            context,
                                          ).primaryColor.withOpacity(0.3),
                                          blurRadius: 8,
                                          spreadRadius: 1,
                                        ),
                                    ],
                                  ),
                                  child: isSelected
                                      ? Icon(
                                          Icons.check,
                                          color: index == 2
                                              ? Colors.white
                                              : Colors.black,
                                        )
                                      : null,
                                ),
                                const SizedBox(height: 8),
                                Text(
                                  _colorNames[index],
                                  style: TextStyle(
                                    fontFamily: 'Tajawal',
                                    fontSize: 12,
                                    fontWeight: isSelected
                                        ? FontWeight.bold
                                        : FontWeight.normal,
                                    color: isSelected
                                        ? Theme.of(context).primaryColor
                                        : Colors.grey,
                                  ),
                                ),
                              ],
                            ),
                          );
                        }),
                      ),
                    ],
                  ),
                ),

                const Divider(height: 1),

                // ب. حجم الخط
                Padding(
                  padding: const EdgeInsets.all(16.0),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          const Text(
                            "حجم الخط",
                            style: TextStyle(
                              fontFamily: 'Tajawal',
                              fontWeight: FontWeight.bold,
                              fontSize: 16,
                            ),
                          ),
                          Text(
                            "${settingsProvider.quranFontSize.toInt()}",
                            style: TextStyle(
                              fontFamily: 'Tajawal',
                              color: Theme.of(context).primaryColor,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                        ],
                      ),
                      Slider(
                        value: settingsProvider.quranFontSize,
                        min: 18,
                        max: 38,
                        divisions: 10,
                        activeColor: Theme.of(context).primaryColor,
                        label: settingsProvider.quranFontSize
                            .round()
                            .toString(),
                        onChanged: (val) {
                          settingsProvider.setQuranFontSize(val);
                        },
                      ),
                      // معاينة النص
                      Container(
                        width: double.infinity,
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(
                          color: settingsProvider.currentQuranBgColor,
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(color: Colors.grey.shade300),
                        ),
                        child: Text(
                          "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
                          textAlign: TextAlign.center,
                          style: TextStyle(
                            fontFamily: 'UthmanTaha',
                            fontSize: settingsProvider.quranFontSize,
                            color: settingsProvider.quranBgIndex == 2
                                ? Colors.white
                                : Colors.black,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),

          const SizedBox(height: 24),

          // 3. قسم حول التطبيق
          _buildSectionHeader("الدعم والتواصل"),
          _buildCard(
            child: Column(
              children: [
                _buildListTile(
                  icon: Icons.share,
                  title: "مشاركة التطبيق",
                  subtitle: "شارك الأجر مع أصدقائك",
                  onTap: () {
                    AppShareHelper.showShareOptions(context);
                  },
                ),
                const Divider(height: 1, indent: 50),
                _buildListTile(
                  icon: Icons.mail_outline,
                  title: "تواصل معنا",
                  subtitle: "للاقتراحات والشكاوى",
                  onTap: () {
                    showDialog(
                      context: context,
                      barrierDismissible: false,
                      builder: (context) => const ContactUsDialog(),
                    );
                  },
                ),
                const Divider(height: 1, indent: 50),
                ListTile(
                  leading: Container(
                    padding: const EdgeInsets.all(8),
                    decoration: BoxDecoration(
                      color: Theme.of(context).primaryColor.withOpacity(0.1),
                      shape: BoxShape.circle,
                    ),
                    child: Icon(
                      Icons.library_books,
                      color: Theme.of(context).primaryColor,
                    ),
                  ),
                  title: const Text(
                    "مصادر المحتوى",
                    style: TextStyle(
                      fontFamily: 'Tajawal',
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  subtitle: const Text(
                    "القرآن، الحديث، والأذكار",
                    style: TextStyle(fontFamily: 'Tajawal', fontSize: 12),
                  ),
                  trailing: const Icon(Icons.arrow_forward_ios, size: 16),
                  onTap: () {
                    showDialog(
                      context: context,
                      builder: (context) => const ContentSourcesDialog(),
                    );
                  },
                ),
                const Divider(height: 1, indent: 50),
                _buildListTile(
                  icon: Icons.sync,
                  title: "التحقق من التحديثات",
                  subtitle: "البحث عن أحدث إصدار متاح",
                  onTap: () {
                    UpdateHelper.checkForUpdates(context, manualCheck: true);
                  },
                ),
                const Divider(height: 1, indent: 50),
                _buildListTile(
                  icon: Icons.info_outline,
                  title: "لمحة عن التطبيق",
                  subtitle: "الإصدار 2.1.1",
                  onTap: () {
                    showDialog(
                      context: context,
                      builder: (context) => const AboutAppDialog(),
                    );
                  },
                ),
              ],
            ),
          ),

          const SizedBox(height: 40),
          // Footer Text
          Padding(
            padding: const EdgeInsets.symmetric(vertical: 24.0),
            child: Center(
              child: Text(
                "هذا التطبيق إهداء منا لعموم المسلمين،\nفلا تنسوننا من صالح دعائكم",
                textAlign: TextAlign.center,
                style: TextStyle(
                  fontFamily: 'Tajawal',
                  fontSize: 12,
                  color: Colors.grey[500],
                  height: 1.6,
                ),
              ),
            ),
          ),
          const SizedBox(height: 20),
        ],
      ),
    );
  }

  // --- Helper Widgets ---

  Widget _buildSectionHeader(String title) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8, right: 4),
      child: Text(
        title,
        style: TextStyle(
          fontFamily: 'Tajawal',
          fontSize: 14,
          fontWeight: FontWeight.bold,
          color: Theme.of(context).primaryColor,
        ),
      ),
    );
  }

  Widget _buildCard({required Widget child}) {
    return Container(
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.05),
            blurRadius: 10,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: ClipRRect(borderRadius: BorderRadius.circular(16), child: child),
    );
  }

  Widget _buildListTile({
    required IconData icon,
    required String title,
    required String subtitle,
    required VoidCallback onTap,
  }) {
    return ListTile(
      leading: Container(
        padding: const EdgeInsets.all(8),
        decoration: BoxDecoration(
          color: Theme.of(context).primaryColor.withOpacity(0.1),
          shape: BoxShape.circle,
        ),
        child: Icon(icon, color: Theme.of(context).primaryColor),
      ),
      title: Text(
        title,
        style: const TextStyle(
          fontFamily: 'Tajawal',
          fontWeight: FontWeight.bold,
        ),
      ),
      subtitle: Text(
        subtitle,
        style: const TextStyle(fontFamily: 'Tajawal', fontSize: 12),
      ),
      trailing: const Icon(Icons.arrow_forward_ios, size: 16),
      onTap: onTap,
    );
  }
}
