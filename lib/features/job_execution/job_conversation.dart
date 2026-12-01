import 'package:material_ui/material_ui.dart';

import '../../core/design_system/design_system.dart';
import '../account/backend.dart';
import '../marketplace/marketplace_data.dart';

class JobConversation extends StatefulWidget {
  const JobConversation({
    super.key,
    required this.name,
    required this.owner,
    required this.messages,
    required this.online,
    required this.onSend,
  });

  final String name;
  final String? owner;
  final ValueNotifier<AsyncSnapshot<List<Json>>> messages;
  final ValueNotifier<bool?> online;
  final Future<void> Function(String)? onSend;

  @override
  State<JobConversation> createState() => _JobConversationState();
}

class _JobConversationState extends State<JobConversation> {
  final composer = TextEditingController();
  final scroll = ScrollController();
  bool sending = false;
  String? problem;

  @override
  void dispose() {
    composer.dispose();
    scroll.dispose();
    super.dispose();
  }

  Future<void> send() async {
    final message = composer.text.trim();
    if (message.isEmpty || sending || widget.onSend == null) return;
    setState(() {
      sending = true;
      problem = null;
    });
    try {
      await widget.onSend!(message);
      if (mounted) {
        if (composer.text.trim() == message) composer.clear();
        if (scroll.hasClients) scroll.jumpTo(0);
      }
    } catch (error) {
      if (mounted) setState(() => problem = marketplaceError(error));
    } finally {
      if (mounted) setState(() => sending = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final type = Theme.of(context).textTheme;
    return Scaffold(
      body: SafeArea(
        child: Column(
          children: [
            PageHeader(
              title: 'Job conversation',
              onBack: () => Navigator.of(context).pop(),
            ),
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: Mechi.pad),
              child: Panel.grouped(
                child: ValueListenableBuilder<bool?>(
                  valueListenable: widget.online,
                  builder: (context, online, _) => SettingsRow(
                    title: widget.name,
                    subtitle: switch (online) {
                      true => 'Online in this job',
                      false => 'Offline',
                      null => 'Online status unavailable',
                    },
                    icon: LucideIcons.user,
                  ),
                ),
              ),
            ),
            Expanded(
              child: ValueListenableBuilder<AsyncSnapshot<List<Json>>>(
                valueListenable: widget.messages,
                builder: (context, snapshot, _) {
                  if (snapshot.hasError) {
                    return Center(
                      child: InformationNotice(snapshot.error.toString()),
                    );
                  }
                  final messages = snapshot.data;
                  if (messages == null) {
                    return const SingleChildScrollView(
                      padding: EdgeInsets.all(Mechi.pad),
                      child: ContentSkeleton(
                        label: 'Loading messages…',
                        layout: SkeletonLayout.list,
                      ),
                    );
                  }
                  if (messages.isEmpty) {
                    return const Center(child: Text('No messages yet.'));
                  }
                  return ListView.builder(
                    controller: scroll,
                    reverse: true,
                    padding: const EdgeInsets.all(Mechi.pad),
                    itemCount: messages.length,
                    itemBuilder: (context, index) {
                      final entry = messages[messages.length - index - 1];
                      final mine =
                          widget.owner != null &&
                          entry['actorId'] == widget.owner;
                      final sentAt = DateTime.tryParse(
                        entry['createdAt'] as String? ?? '',
                      )?.toLocal();
                      final stamp = sentAt == null
                          ? null
                          : MaterialLocalizations.of(
                              context,
                            ).formatTimeOfDay(TimeOfDay.fromDateTime(sentAt));
                      return Align(
                        alignment: mine
                            ? Alignment.centerRight
                            : Alignment.centerLeft,
                        child: FractionallySizedBox(
                          widthFactor: .82,
                          child: Padding(
                            padding: const EdgeInsets.only(bottom: Mechi.gap),
                            child: Panel(
                              color: mine ? Mechi.pale : Mechi.white,
                              child: Column(
                                spacing: Mechi.gap,
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    mine ? 'You' : widget.name,
                                    style: type.labelLarge,
                                  ),
                                  Text(
                                    (entry['payload'] as Json)['text']
                                        as String,
                                  ),
                                  if (stamp != null)
                                    Text(stamp, style: type.bodySmall),
                                ],
                              ),
                            ),
                          ),
                        ),
                      );
                    },
                  );
                },
              ),
            ),
            if (widget.onSend != null)
              BottomActionBar(
                child: Column(
                  spacing: Mechi.gap,
                  children: [
                    if (problem != null) InformationNotice(problem!),
                    MechiFormField(
                      controller: composer,
                      label: 'Message',
                      maxLength: 1200,
                    ),
                    ValueListenableBuilder<TextEditingValue>(
                      valueListenable: composer,
                      builder: (context, value, _) => ActionButton(
                        sending ? 'Sending…' : 'Send message',
                        sending || value.text.trim().isEmpty ? null : send,
                      ),
                    ),
                  ],
                ),
              ),
          ],
        ),
      ),
    );
  }
}
