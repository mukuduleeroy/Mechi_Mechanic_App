import 'package:material_ui/material_ui.dart';
import '../foundations/mechi.dart';
import '../lucide_icons.dart';

class ChipLabel extends StatelessWidget {
  const ChipLabel(
    this.label, {
    super.key,
    this.icon,
    this.background = Mechi.pale,
    this.ink = Mechi.navy,
  });
  final String label;
  final IconData? icon;
  final Color background;
  final Color ink;
  @override
  Widget build(BuildContext context) => DecoratedBox(
    decoration: BoxDecoration(
      color: background,
      borderRadius: BorderRadius.circular(Mechi.pillRadius),
    ),
    child: Padding(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          if (icon != null) ...[
            Icon(icon, size: 13, color: ink),
            const SizedBox(width: 4),
          ],
          Flexible(
            child: Text(
              label,
              style: TextStyle(
                color: ink,
                fontSize: 11,
                fontWeight: FontWeight.w600,
              ),
            ),
          ),
        ],
      ),
    ),
  );
}

class ProgressRing extends StatelessWidget {
  const ProgressRing(this.progress, {super.key, required this.caption});
  final double progress;
  final String caption;
  @override
  Widget build(BuildContext context) => TweenAnimationBuilder<double>(
    tween: Tween(end: progress),
    duration: Mechi.animate(context),
    curve: Mechi.curve,
    builder: (context, value, _) => Semantics(
      label: '${(value * 100).round()} percent, $caption',
      child: ExcludeSemantics(
        child: SizedBox.square(
          dimension: 208,
          child: Stack(
            alignment: Alignment.center,
            children: [
              Container(
                width: 184,
                height: 184,
                decoration: const BoxDecoration(
                  shape: BoxShape.circle,
                  gradient: RadialGradient(
                    colors: [Mechi.white, Mechi.white, Mechi.pale],
                    stops: [0, .55, 1],
                  ),
                ),
              ),
              SizedBox.square(
                dimension: 184,
                child: CircularProgressIndicator(
                  value: value,
                  strokeWidth: 7,
                  strokeCap: StrokeCap.round,
                  backgroundColor: Mechi.pale,
                ),
              ),
              Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text(
                    '${(value * 100).round()}%',
                    style: const TextStyle(
                      fontSize: 46,
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                  Text(caption, style: Theme.of(context).textTheme.bodySmall),
                ],
              ),
            ],
          ),
        ),
      ),
    ),
  );
}

/// Non-interactive placeholders for content that has yet to load.
enum SkeletonLayout { card, list, form, dashboard }

class ContentSkeleton extends StatelessWidget {
  const ContentSkeleton({
    super.key,
    required this.label,
    this.layout = SkeletonLayout.card,
  });

  final String label;
  final SkeletonLayout layout;

  @override
  Widget build(BuildContext context) {
    final sections = switch (layout) {
      SkeletonLayout.card => 1,
      SkeletonLayout.list || SkeletonLayout.form => 3,
      SkeletonLayout.dashboard => 2,
    };
    return Semantics(
      label: label,
      liveRegion: true,
      child: ExcludeSemantics(
        child: Column(
          spacing: Mechi.pageItemGap,
          children: [
            for (var i = 0; i < sections; i++)
              DecoratedBox(
                decoration: BoxDecoration(
                  color: Mechi.white,
                  borderRadius: BorderRadius.circular(Mechi.radius),
                ),
                child: Padding(
                  padding: const EdgeInsets.all(Mechi.pad),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    spacing: Mechi.gap,
                    children: [
                      const FractionallySizedBox(
                        widthFactor: .55,
                        alignment: Alignment.centerLeft,
                        child: _SkeletonBar(height: Mechi.pageItemGap),
                      ),
                      if (layout != SkeletonLayout.form)
                        const FractionallySizedBox(
                          widthFactor: .8,
                          alignment: Alignment.centerLeft,
                          child: _SkeletonBar(height: Mechi.gap),
                        ),
                      if (layout == SkeletonLayout.form ||
                          (layout == SkeletonLayout.dashboard && i == 0))
                        const _SkeletonBar(height: Mechi.controlHeight),
                    ],
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }
}

class _SkeletonBar extends StatelessWidget {
  const _SkeletonBar({required this.height});

  final double height;

  @override
  Widget build(BuildContext context) => SizedBox(
    width: Mechi.controlHeight * 3,
    height: height,
    child: DecoratedBox(
      decoration: BoxDecoration(
        color: Mechi.pale,
        borderRadius: BorderRadius.circular(Mechi.pillRadius),
      ),
    ),
  );
}

/// Notification icon with an accessible unread count.
class NotificationBell extends StatelessWidget {
  const NotificationBell({
    super.key,
    required this.onPressed,
    this.unread = 0,
    this.filled = false,
  });

  final VoidCallback onPressed;
  final int unread;
  final bool filled;

  @override
  Widget build(BuildContext context) {
    final icon = Badge(
      isLabelVisible: unread > 0,
      backgroundColor: Mechi.error,
      textColor: Mechi.white,
      label: ExcludeSemantics(child: Text(unread > 99 ? '99+' : '$unread')),
      child: Icon(LucideIcons.bell, size: filled ? 19 : null),
    );
    final tooltip = unread > 0
        ? 'Notifications, $unread unread'
        : 'Notifications';
    return filled
        ? IconButton.filled(
            tooltip: tooltip,
            style: IconButton.styleFrom(
              backgroundColor: Mechi.ink,
              foregroundColor: Mechi.white,
            ),
            icon: icon,
            onPressed: onPressed,
          )
        : IconButton(tooltip: tooltip, icon: icon, onPressed: onPressed);
  }
}
