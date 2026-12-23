import 'package:flutter/material.dart';

// Global variable to manage the current toast entry allows removing it before showing a new one
OverlayEntry? _currentToastEntry;

void showNoInternetToast(BuildContext context) {
  _showOverlay(
    context,
    icon: Icons.wifi_off,
    text: "تأكد من اتصالك بالإنترنت",
    color: const Color(0xFF26A69A),
  );
}

void showToast(BuildContext context, String message, {bool isError = false}) {
  _showOverlay(
    context,
    icon: isError ? Icons.error_outline : Icons.check_circle_outline,
    text: message,
    color: isError ? Colors.redAccent : const Color(0xFF26A69A),
  );
}

void _showOverlay(
  BuildContext context, {
  required IconData icon,
  required String text,
  required Color color,
}) {
  // 1. Remove any existing toast immediately
  _currentToastEntry?.remove();
  _currentToastEntry = null;

  // 2. Create the OverlayEntry
  final overlayState = Overlay.of(context);
  _currentToastEntry = OverlayEntry(
    builder: (context) => _ToastWidget(
      icon: icon,
      text: text,
      color: color,
      onDismiss: () {
        _currentToastEntry?.remove();
        _currentToastEntry = null;
      },
    ),
  );

  // 3. Insert it
  overlayState.insert(_currentToastEntry!);
}

/// A StatefulWidget to handle the slide animation internally
class _ToastWidget extends StatefulWidget {
  final IconData icon;
  final String text;
  final Color color;
  final VoidCallback onDismiss;

  const _ToastWidget({
    required this.icon,
    required this.text,
    required this.color,
    required this.onDismiss,
  });

  @override
  State<_ToastWidget> createState() => _ToastWidgetState();
}

class _ToastWidgetState extends State<_ToastWidget>
    with SingleTickerProviderStateMixin {
  late AnimationController _controller;
  late Animation<Offset> _offsetAnimation;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      duration: const Duration(milliseconds: 500),
      vsync: this,
    );

    _offsetAnimation = Tween<Offset>(
      begin: const Offset(0.0, -1.0), // Start above screen
      end: const Offset(0.0, 0.0), // End at position
    ).animate(CurvedAnimation(parent: _controller, curve: Curves.easeOutBack));

    // Start Enter Animation
    _controller.forward();

    // Schedule Exit
    Future.delayed(const Duration(seconds: 2), () {
      if (mounted) {
        // Start Exit Animation
        _controller.reverse().then((_) {
          widget.onDismiss();
        });
      }
    });
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Positioned(
      top: 60, // Top margin
      left: 24,
      right: 24,
      child: Material(
        color: Colors.transparent,
        child: SlideTransition(
          position: _offsetAnimation,
          child: Container(
            padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 12),
            decoration: BoxDecoration(
              color: widget.color,
              borderRadius: BorderRadius.circular(30),
              boxShadow: [
                BoxShadow(
                  color: Colors.black.withOpacity(0.2),
                  blurRadius: 10,
                  offset: const Offset(0, 4),
                ),
              ],
            ),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                Icon(widget.icon, color: Colors.white, size: 20),
                const SizedBox(width: 12),
                Flexible(
                  child: Text(
                    widget.text,
                    textAlign: TextAlign.start,
                    softWrap: true,
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 14,
                      fontFamily: 'Tajawal',
                      fontWeight: FontWeight.bold,
                      height: 1.4,
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
