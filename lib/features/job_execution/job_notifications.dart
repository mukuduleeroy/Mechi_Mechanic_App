import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../core/design_system/design_system.dart';
import '../account/backend.dart';
import '../account/push_registration.dart';
import '../marketplace/marketplace_data.dart';

final _notificationRevision = NotifierProvider<_NotificationRevision, int>(
  _NotificationRevision.new,
);

class _NotificationRevision extends Notifier<int> {
  @override
  int build() => 0;

  void refresh() => state++;
}

class ConnectedNotificationBell extends ConsumerStatefulWidget {
  const ConnectedNotificationBell({
    super.key,
    required this.onPressed,
    this.filled = false,
  });

  final VoidCallback onPressed;
  final bool filled;

  @override
  ConsumerState<ConnectedNotificationBell> createState() =>
      _ConnectedNotificationBellState();
}

class _ConnectedNotificationBellState
    extends ConsumerState<ConnectedNotificationBell>
    with WidgetsBindingObserver, ForegroundPoll<ConnectedNotificationBell> {
  int count = 0;

  @override
  Future<void> poll() async {
    final result = await ref
        .read(marketplaceProvider)
        .get<Json>('notifications/unread-count');
    final next = result['count'];
    if (mounted && next is int && next >= 0 && count != next) {
      setState(() => count = next);
    }
  }

  @override
  void pollError(Object error) {
    // Retain the last confirmed count when the connection drops.
  }

  @override
  Widget build(BuildContext context) {
    ref.listen(_notificationRevision, (_, _) => refresh());
    return NotificationBell(
      onPressed: widget.onPressed,
      filled: widget.filled,
      unread: count,
    );
  }
}

class JobNotifications extends ConsumerStatefulWidget {
  const JobNotifications({super.key, this.openJob});
  final ValueChanged<String>? openJob;

  @override
  ConsumerState<JobNotifications> createState() => _JobNotificationsState();
}

class _JobNotificationsState extends ConsumerState<JobNotifications> {
  List<Json>? notices;
  String? error;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => load());
  }

  Future<void> load() async {
    if (!mounted) return;
    try {
      final rows = await ref
          .read(marketplaceProvider)
          .get<List<dynamic>>('notifications');
      if (mounted) {
        setState(() {
          notices = rows.cast<Json>();
          error = null;
        });
      }
    } catch (failure) {
      if (mounted) setState(() => error = marketplaceError(failure));
    }
  }

  @override
  Widget build(BuildContext context) {
    final store = ref.watch(marketplaceProvider);
    final push = ref.watch(pushRegistrationProvider);
    return SafeArea(
      child: ListView(
        shrinkWrap: true,
        padding: const EdgeInsets.all(Mechi.pad),
        children: [
          const SectionTitle('Notifications'),
          if (push.enabled)
            ActionButton('Enable push notifications', () async {
              try {
                if (!await push.register()) {
                  if (mounted) {
                    setState(
                      () => error =
                          'Allow Mechi notifications in device settings.',
                    );
                  }
                  return;
                }
                await load();
              } catch (_) {
                if (mounted) {
                  setState(() => error = 'Push registration is unavailable.');
                }
              }
            }, secondary: true),
          if (error != null) ...[
            InformationNotice(error!),
            if (notices == null) ActionButton('Retry', load, secondary: true),
          ],
          if (notices == null && error == null)
            const ContentSkeleton(
              label: 'Loading notifications…',
              layout: SkeletonLayout.list,
            ),
          if (notices?.isEmpty == true)
            const InformationNotice('You’re all caught up.'),
          for (final notice in notices ?? const <Json>[])
            Panel.grouped(
              child: SettingsRow(
                icon: LucideIcons.bell,
                title: notice['title'] as String,
                subtitle: notice['readAt'] == null ? 'Unread' : null,
                onTap: () async {
                  final router = GoRouter.of(context);
                  try {
                    final revision = ref.read(_notificationRevision.notifier);
                    await store.post("notifications/${notice['id']}/read");
                    revision.refresh();
                    if (context.mounted) {
                      Navigator.pop(context);
                      final id = notice['event']['jobId'] as String;
                      final open = widget.openJob;
                      if (open == null) {
                        router.push('/assignments/$id');
                      } else {
                        open(id);
                      }
                    }
                  } catch (failure) {
                    if (mounted) {
                      setState(() => error = marketplaceError(failure));
                    }
                  }
                },
              ),
            ),
        ],
      ),
    );
  }
}
