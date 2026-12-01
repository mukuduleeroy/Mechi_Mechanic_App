import 'dart:convert';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import '../../core/design_system/design_system.dart';
import '../account/backend.dart';
import '../account/session.dart';
import '../assistance/domain.dart';
import '../assistance/mechanic_components.dart';
import '../assistance/mechanic_reviews.dart';
import '../assistance/payment_components.dart';
import '../garage/garage_state.dart';
import '../marketplace/marketplace_data.dart';

enum _Page { payment, receipt, review }

class DriverCheckout extends ConsumerStatefulWidget {
  const DriverCheckout({super.key, required this.job, required this.price});

  final Json job, price;
  static bool get simulationEnabled =>
      BackendConfiguration.current.environment == 'staging';

  @override
  ConsumerState<DriverCheckout> createState() => _DriverCheckoutState();
}

class _DriverCheckoutState extends ConsumerState<DriverCheckout> {
  final comment = TextEditingController();
  PaymentMethod method = PaymentMethod.ecoCash;
  _Page page = _Page.payment;
  Json? payment;
  int printCount = 0, rating = 0;
  bool reviewed = false, busy = false;
  final feedback = <String>{};
  String? error;
  late final String owner;
  String get jobId => widget.job['id'] as String;
  String get key => 'mechi.staging.checkout.$owner.$jobId';

  @override
  void initState() {
    super.initState();
    owner = ref.read(sessionProvider).account?.id ?? '';
    if (owner.isEmpty || !DriverCheckout.simulationEnabled) return;
    final prefs = ref.read(preferencesProvider);
    final stored = prefs.getString(key);
    if (stored != null) {
      payment = jsonDecode(stored) as Json;
      page = _Page.receipt;
      reviewed = prefs.containsKey('$key.review');
    }
  }

  @override
  void dispose() {
    comment.dispose();
    super.dispose();
  }

  Future<void> save({required bool review}) async {
    if (busy ||
        owner.isEmpty ||
        ref.read(sessionProvider).account?.id != owner) {
      return;
    }
    setState(() {
      busy = true;
      error = null;
    });
    try {
      final record = review
          ? {
              'rating': rating,
              'comment': comment.text.trim(),
              'feedback': feedback.toList(),
            }
          : {'method': method.label, 'date': DateTime.now().toIso8601String()};
      final ok = await ref
          .read(preferencesProvider)
          .setString(review ? '$key.review' : key, jsonEncode(record));
      if (!ok) throw StateError('Could not save the staging record.');
      if (!mounted) return;
      setState(() {
        if (review) {
          reviewed = true;
        } else {
          payment = record;
        }
        page = _Page.receipt;
      });
    } catch (_) {
      if (mounted) setState(() => error = 'Could not save. Try again.');
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final job = widget.job;
    final type = Theme.of(context).textTheme;
    final vehicle = job['vehicleSnapshot'] as Json;
    final service = (job['serviceSnapshot'] as Json)['name'] as String;
    final mechanic = (job['mechanic'] as Json)['displayName'] as String;
    final price = widget.price;
    final total = minorLabel(
      price['currency'],
      price['totalMinor'],
      price['minorDigits'],
    );
    final costs = [
      for (final item in (price['items'] as List? ?? const []).cast<Json>())
        InfoRow(
          item['description'] as String,
          minorLabel(
            price['currency'],
            item['amountMinor'],
            price['minorDigits'],
          ),
        ),
      const Divider(color: Mechi.line),
      InfoRow('Total', total, bold: true),
    ];
    final notice = [if (error case final message?) InformationNotice(message)];
    void back() => Navigator.of(context).pop();
    if (!DriverCheckout.simulationEnabled ||
        owner.isEmpty ||
        job['status'] != 'COMPLETED') {
      return Screen(
        title: 'Payment',
        onBack: back,
        children: [
          const InformationNotice(
            'In-app payment is unavailable in this environment.',
          ),
          Panel(child: Column(children: costs)),
        ],
      );
    }
    return switch (page) {
      _Page.payment => Screen(
        title: 'Payment',
        onBack: back,
        footer: ActionButton(
          'Simulate payment',
          busy ? null : () => save(review: false),
        ),
        children: [
          ...notice,
          Panel(
            child: Column(
              children: [
                const ChipLabel(
                  'Simulated payment',
                  icon: LucideIcons.shieldCheck,
                ),
                InfoRow('Service', service),
                InfoRow('Job reference', jobId),
              ],
            ),
          ),
          Panel(child: Column(children: costs)),
          const SectionTitle('Payment method'),
          if ((job['serviceSnapshot'] as Json)['flow'] == 'CALLOUT')
            const Panel(child: InfoRow('Mobile money', 'EcoCash · simulation'))
          else
            PaymentMethodPicker(
              method: method,
              simulatedOnly: true,
              onChanged: busy
                  ? null
                  : (value) => setState(() => method = value),
            ),
        ],
      ),
      _Page.receipt => Theme(
        data: Theme.of(context).copyWith(
          textTheme: type.copyWith(
            titleMedium: type.titleMedium?.copyWith(color: Mechi.white),
          ),
        ),
        child: Screen(
          title: 'Your receipt',
          onBack: back,
          backgroundColor: Mechi.navy,
          footer: Column(
            spacing: Mechi.gap,
            children: [
              ActionButton(
                reviewed ? 'Review saved on this device' : 'Rate mechanic',
                reviewed ? null : () => setState(() => page = _Page.review),
              ),
              Row(
                children: [
                  Expanded(
                    child: ActionButton(
                      'Print again',
                      () => setState(() => printCount++),
                      secondary: true,
                    ),
                  ),
                  const SizedBox(width: Mechi.gap),
                  Expanded(child: ActionButton('Done', back, secondary: true)),
                ],
              ),
            ],
          ),
          children: [
            ...notice,
            ServiceReceipt.simulated(
              printCount: printCount,
              rows: [
                InfoRow(
                  'Receipt',
                  'SIM-${jobId.substring(0, 8).toUpperCase()}',
                ),
                InfoRow('Job', jobId),
                InfoRow('Date', (payment!['date'] as String).split('T').first),
                InfoRow('Mechanic', mechanic),
                InfoRow('Vehicle', "${vehicle['make']} ${vehicle['model']}"),
                InfoRow('Service', service),
                ...costs,
                InfoRow('Method', payment!['method'] as String),
                const InfoRow('Status', 'SIMULATED', bold: true),
              ],
            ),
          ],
        ),
      ),
      _Page.review => Screen(
        title: 'Rate mechanic',
        backgroundColor: Mechi.white,
        onBack: () => setState(() => page = _Page.receipt),
        footer: ActionButton(
          'Save pilot review',
          busy || rating == 0 ? null : () => save(review: true),
        ),
        children: [
          ...notice,
          Panel(
            color: Mechi.canvas,
            child: MechanicIdentity.summary(name: mechanic, specialty: service),
          ),
          Text('How was your service?', style: type.headlineMedium),
          const InformationNotice('This pilot review is saved on this device.'),
          RatingPicker(
            rating: rating,
            onChanged: (value) => setState(() => rating = value),
          ),
          const SectionTitle('What went well?'),
          Wrap(
            spacing: Mechi.gap,
            children: [
              for (final label in [
                'Arrived on time',
                'Professional',
                'Fair pricing',
                'Quality repair',
              ])
                FilterChip(
                  label: Text(label),
                  selected: feedback.contains(label),
                  onSelected: (value) => setState(() {
                    if (value) {
                      feedback.add(label);
                    } else {
                      feedback.remove(label);
                    }
                  }),
                ),
            ],
          ),
          const SectionTitle('Your review'),
          MechiFormField.description(
            controller: comment,
            label: 'Review (optional)',
            maxLength: 240,
          ),
        ],
      ),
    };
  }
}
