import 'dart:async';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import '../../core/design_system/design_system.dart';
import '../account/backend.dart';
import '../account/session.dart';
import '../garage/garage_state.dart';
import '../job_execution/native_job_actions.dart';
import 'driver_marketplace_screens.dart';
import 'marketplace_data.dart';

class MechanicInvitations extends ConsumerStatefulWidget {
  const MechanicInvitations({
    super.key,
    this.alertOnly = false,
    this.onCalloutAccepted,
    this.waitingRequest,
    this.onAssigned,
    this.onWaitingEnded,
  });

  final bool alertOnly;
  final ValueChanged<String>? onCalloutAccepted, onAssigned;
  final String? waitingRequest;
  final VoidCallback? onWaitingEnded;
  @override
  ConsumerState<MechanicInvitations> createState() =>
      _MechanicInvitationsState();
}

class _MechanicInvitationsState extends ConsumerState<MechanicInvitations>
    with WidgetsBindingObserver, ForegroundPoll<MechanicInvitations> {
  List<Json>? invitations;
  Json? selected;
  String? error, mutationError;
  bool busy = false, quoting = false;
  final key = SubmissionKey();
  final alerted = <String>{};
  bool alertOpen = false;

  String? get fixedMinor => mechanicFixedCalloutPrice(ref);

  Future<void> editPricing() => openMechanicCalloutPricing(context);

  Future<void> showCallout(Json invitation) async {
    if (!mounted ||
        alertOpen ||
        busy ||
        WidgetsBinding.instance.lifecycleState != AppLifecycleState.resumed) {
      return;
    }
    final id = invitation['id'] as String;
    if (!alerted.add(id)) return;
    alertOpen = true;
    final fixed = fixedMinor;
    final fee = minorLabel(
      'USD',
      fixed ?? invitation['defaultCalloutMinor'],
      2,
    );
    unawaited(ringForCallout());
    BuildContext? ringDialog;
    final expires = DateTime.parse(invitation['expiresAt'] as String);
    final ringing = Timer.periodic(const Duration(seconds: 3), (timer) {
      if (!mounted || !expires.isAfter(DateTime.now())) {
        timer.cancel();
        final dialog = ringDialog;
        if (dialog != null &&
            dialog.mounted &&
            ModalRoute.of(dialog)?.isCurrent == true) {
          Navigator.of(dialog).pop();
        }
        return;
      }
      if (mounted &&
          WidgetsBinding.instance.lifecycleState == AppLifecycleState.resumed) {
        unawaited(ringForCallout());
      }
    });
    try {
      final accepted = await showDialog<bool>(
        context: context,
        barrierDismissible: false,
        builder: (dialog) {
          ringDialog = dialog;
          return AlertDialog(
            scrollable: true,
            title: const Text('New assistance request'),
            content: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                InfoRow(
                  'Service area',
                  (invitation['service'] as Json)['area'] as String,
                ),
                if (invitation['distanceMetres'] case final num distance)
                  InfoRow(
                    'Distance to driver',
                    '${(distance / 1000).toStringAsFixed(1)} km',
                  ),
                const Divider(color: Mechi.line),
                const SectionTitle('Your call-out fee'),
                Text(fee, style: Theme.of(dialog).textTheme.headlineMedium),

                const InformationNotice(
                  'The customer must confirm this fee before you head out.',
                ),
              ],
            ),
            actions: [
              ActionButton(
                'Decline',
                () => Navigator.pop(dialog, false),
                secondary: true,
              ),
              const SizedBox(height: Mechi.gap),
              ActionButton('Accept · $fee', () => Navigator.pop(dialog, true)),
            ],
          );
        },
      );
      ringing.cancel();
      if (!mounted || accepted == null) return;
      if (accepted) {
        final request = invitation['requestId'] as String;
        if (await change(
              'service-requests/$request/callout',
              payload: {'fixedMinor': ?fixed},
            ) &&
            mounted) {
          widget.onCalloutAccepted?.call(request);
        }
      } else {
        await change('mechanics/me/incoming-requests/$id/decline');
      }
    } finally {
      ringing.cancel();
      alertOpen = false;
    }
  }

  @override
  String get marketplaceScope => 'mechanic';

  @override
  MarketplaceRepository get marketplaceConnection =>
      ref.read(marketplaceProvider);

  @override
  Future<void> poll() async {
    if (busy) return;
    final repository = ref.read(marketplaceProvider);
    final waiting = widget.waitingRequest;
    final id = selected?['id'];
    final rows = await repository.get<List<dynamic>>(
      'mechanics/me/incoming-requests',
    );
    if (widget.alertOnly && waiting != null) {
      final jobs = await repository.get<List<dynamic>>(
        'jobs',
        query: {'role': 'MECHANIC'},
      );
      final assignment = jobs
          .cast<Json>()
          .where(
            (job) =>
                job['requestId'] == waiting && job['status'] == 'CONFIRMED',
          )
          .firstOrNull;
      if (mounted && assignment != null && widget.waitingRequest == waiting) {
        widget.onAssigned?.call(assignment['id'] as String);
        return;
      }
    }
    final detail = id == null
        ? null
        : await repository.get<Json>('mechanics/me/incoming-requests/$id');
    if (!mounted) return;
    setState(() {
      invitations = rows.cast<Json>();
      if (selected?['id'] == id) selected = detail;
      error = null;
    });
    if (widget.alertOnly &&
        waiting != null &&
        widget.waitingRequest == waiting &&
        !invitations!.any((row) => row['requestId'] == waiting)) {
      widget.onWaitingEnded?.call();
    }
    final incoming = invitations
        ?.where(
          (row) =>
              row['status'] == 'PENDING' &&
              row['defaultCalloutMinor'] is String &&
              !alerted.contains(row['id']),
        )
        .firstOrNull;
    if (widget.alertOnly && incoming != null) unawaited(showCallout(incoming));
  }

  @override
  void pollError(Object failure) =>
      setState(() => error = marketplaceError(failure));

  Future<bool> change(String path, {Json? payload}) async {
    if (busy) return false;
    setState(() {
      busy = true;
      mutationError = null;
    });
    try {
      await ref
          .read(marketplaceProvider)
          .post(
            path,
            body: payload,
            key: payload == null
                ? null
                : key.forPayload({'path': path, ...payload}),
          );
      if (!mounted) return false;
      key.reset();
      setState(() {
        busy = false;
        quoting = false;
        error = null;
      });
      await refresh();
      return true;
    } catch (failure) {
      if (!mounted) return false;
      setState(() {
        busy = false;
        mutationError = marketplaceError(failure);
      });
      return false;
    }
  }

  @override
  Widget build(BuildContext context) {
    ref.watch(marketplaceProvider);
    if (widget.alertOnly) return const SizedBox.shrink();
    final invitation = selected;
    final feedback = mutationError ?? error;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      spacing: Mechi.gap,
      children: [
        if (feedback != null) ...[
          InformationNotice(feedback),
          ActionButton('Refresh', refresh),
        ],
        if (invitation == null) ...[
          ActionButton('Call-out pricing', editPricing, secondary: true),
          if (invitations == null && error == null)
            const ContentSkeleton(
              label: 'Loading incoming requests…',
              layout: SkeletonLayout.list,
            ),
          if (invitations?.isEmpty == true)
            const InformationNotice('No incoming requests.'),
          for (final row in invitations ?? const <Json>[])
            Panel.grouped(
              child: SettingsRow(
                title: (row['service'] as Json)['name'] as String,
                subtitle: (row['service'] as Json)['area'] as String,
                icon: LucideIcons.wrench,
                onTap: () => setState(() => selected = row),
              ),
            ),
        ] else ...[
          ActionButton(
            'Back to incoming requests',
            busy
                ? null
                : () => setState(() {
                    selected = null;
                    quoting = false;
                    mutationError = null;
                  }),
            secondary: true,
          ),
          Panel(
            child: Column(
              children: [
                const SectionTitle('Request details'),
                InfoRow(
                  'Vehicle',
                  "${invitation['vehicle']['make']} ${invitation['vehicle']['model']}",
                ),
                InfoRow(
                  'Service area',
                  invitation['service']['area'] as String,
                ),
                if (invitation['distanceMetres'] case final num metres)
                  InfoRow('Geographic distance', "${metres.round()} m"),
                if (invitation['scheduledStart'] case final String start)
                  InfoRow('Appointment starts', start),
                InfoRow(
                  'Respond by',
                  DateTime.parse(
                    invitation['expiresAt'] as String,
                  ).toLocal().toString().split('.').first,
                ),
                InfoRow('Status', statusLabel(invitation['status'])),
                Text(invitation['issue'] as String),
              ],
            ),
          ),
          if (invitation['quotation'] case final Json quote) ...[
            quotePanel(quote),
            if (quote['status'] == 'PENDING')
              ActionButton(
                'Withdraw quotation',
                busy
                    ? null
                    : () => change('quotations/${quote['id']}/withdraw'),
                secondary: true,
              ),
          ],
          if (openRequestStatuses.contains(invitation['requestStatus']) &&
              DateTime.parse(
                invitation['expiresAt'] as String,
              ).isAfter(DateTime.now()) &&
              ['PENDING', 'QUOTED'].contains(invitation['status'])) ...[
            if (invitation['defaultCalloutMinor'] is String) ...[
              if (invitation['status'] == 'PENDING')
                ActionButton(
                  'Accept call-out',
                  busy
                      ? null
                      : () {
                          alerted.remove(invitation['id']);
                          unawaited(showCallout(invitation));
                        },
                ),
            ] else if (quoting)
              _QuotationForm(
                key: ValueKey(invitation['id']),
                busy: busy,
                onSubmit: (value) => change(
                  'service-requests/${invitation['requestId']}/quotations',
                  payload: value,
                ),
              )
            else
              ActionButton(
                invitation['quotation'] == null
                    ? 'Prepare quotation'
                    : 'Replace quotation',
                busy ? null : () => setState(() => quoting = true),
              ),
            if (invitation['status'] == 'PENDING')
              ActionButton(
                'Decline invitation',
                busy
                    ? null
                    : () => change(
                        'mechanics/me/incoming-requests/${invitation['id']}/decline',
                      ),
                secondary: true,
              ),
          ],
        ],
      ],
    );
  }
}

class _QuotationForm extends StatefulWidget {
  const _QuotationForm({super.key, required this.busy, required this.onSubmit});
  final bool busy;
  final ValueChanged<Json> onSubmit;
  @override
  State<_QuotationForm> createState() => _QuotationFormState();
}

class _Charge {
  _Charge();
  final description = TextEditingController();
  final amount = TextEditingController();
  String category = 'CALL_OUT';
  void dispose() {
    description.dispose();
    amount.dispose();
  }
}

class _QuotationFormState extends State<_QuotationForm> {
  static const categories = {
    'CALL_OUT': 'Call-out',
    'DIAGNOSTIC': 'Diagnostic',
    'LABOUR': 'Labour',
    'PARTS_ESTIMATE': 'Parts estimate',
    'OTHER': 'Other',
  };
  final charges = [_Charge()];
  final currency = TextEditingController();
  final notes = TextEditingController();
  final form = GlobalKey<FormState>();

  @override
  void dispose() {
    for (final charge in charges) {
      charge.dispose();
    }
    currency.dispose();
    notes.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Form(
    key: form,
    child: Panel(
      child: Column(
        spacing: Mechi.gap,
        children: [
          const SectionTitle('Itemised quotation'),
          MechiFormField(
            controller: currency,
            label: 'Currency code',
            maxLength: 3,
            validator: (value) =>
                RegExp(
                  r'^[A-Z]{3}$',
                ).hasMatch(value?.trim().toUpperCase() ?? '')
                ? null
                : 'Enter a three-letter currency code',
          ),
          for (final charge in charges) ...[
            SelectionField<String>(
              icon: LucideIcons.wrench,
              title: 'Charge category',
              options: categories.keys.toList(),
              value: charge.category,
              labelFor: (value) => categories[value]!,
              onChanged: (value) => charge.category = value,
            ),
            MechiFormField(
              controller: charge.description,
              label: 'Description',
              maxLength: 120,
              validator: (value) => value?.trim().isNotEmpty == true
                  ? null
                  : 'Enter a description',
            ),
            MechiFormField(
              controller: charge.amount,
              label: 'Amount in minor units',
              keyboardType: TextInputType.number,
              validator: (value) =>
                  RegExp(r'^[1-9][0-9]{0,8}$').hasMatch(value?.trim() ?? '')
                  ? null
                  : 'Enter a positive whole number',
            ),
          ],
          ActionButton(
            'Add charge',
            widget.busy || charges.length == 12
                ? null
                : () => setState(() => charges.add(_Charge())),
            secondary: true,
          ),
          MechiFormField(
            controller: notes,
            label: 'Quotation notes (optional)',
            maxLength: 500,
          ),
          ActionButton(
            widget.busy ? 'Submitting…' : 'Submit quotation',
            widget.busy
                ? null
                : () {
                    if (!form.currentState!.validate()) return;
                    widget.onSubmit({
                      'currency': currency.text.trim().toUpperCase(),
                      if (notes.text.trim().isNotEmpty)
                        'notes': notes.text.trim(),
                      'items': [
                        for (final charge in charges)
                          {
                            'category': charge.category,
                            'description': charge.description.text.trim(),
                            'amountMinor': charge.amount.text.trim(),
                          },
                      ],
                    });
                  },
          ),
        ],
      ),
    ),
  );
}

String _calloutPricingKey(String owner) => 'mechi.callout.price.$owner';

String? mechanicFixedCalloutPrice(WidgetRef ref) {
  final owner = ref.read(sessionProvider).account?.id;
  return owner == null
      ? null
      : ref.read(preferencesProvider).getString(_calloutPricingKey(owner));
}

Future<void> openMechanicCalloutPricing(BuildContext context) =>
    Navigator.of(context).push<void>(
      MaterialPageRoute(builder: (_) => const _MechanicCalloutPricing()),
    );

class _MechanicCalloutPricing extends ConsumerStatefulWidget {
  const _MechanicCalloutPricing();

  @override
  ConsumerState<_MechanicCalloutPricing> createState() =>
      _MechanicCalloutPricingState();
}

class _MechanicCalloutPricingState
    extends ConsumerState<_MechanicCalloutPricing> {
  final form = GlobalKey<FormState>();
  late final TextEditingController input;
  late bool fixed;
  bool saving = false;
  String? error;

  @override
  void initState() {
    super.initState();
    final saved = mechanicFixedCalloutPrice(ref);
    fixed = saved != null;
    input = TextEditingController(
      text: saved == null ? '' : (int.parse(saved) / 100).toStringAsFixed(2),
    );
  }

  @override
  void dispose() {
    input.dispose();
    super.dispose();
  }

  Future<void> save() async {
    if (!form.currentState!.validate() || saving) return;
    final owner = ref.read(sessionProvider).account?.id;
    if (owner == null) return;
    final key = _calloutPricingKey(owner);
    setState(() {
      saving = true;
      error = null;
    });
    try {
      final prefs = ref.read(preferencesProvider);
      final saved = fixed
          ? await prefs.setString(key, fixedCalloutMinor(input.text.trim())!)
          : await prefs.remove(key);
      if (!saved) throw StateError('Pricing could not be saved.');
      if (mounted && ref.read(sessionProvider).account?.id == owner) {
        Navigator.of(context).pop();
      }
    } catch (_) {
      if (mounted) {
        setState(() => error = 'Could not save your pricing. Try again.');
      }
    } finally {
      if (mounted) setState(() => saving = false);
    }
  }

  @override
  Widget build(BuildContext context) => Form(
    key: form,
    child: Screen(
      title: 'Assistance pricing',
      onBack: saving ? null : () => Navigator.of(context).pop(),
      footer: ActionButton('Save pricing', saving ? null : save),
      children: [
        Text(
          'Set your price.',
          style: Theme.of(context).textTheme.headlineMedium,
        ),
        const Text('Drivers see the call-out fee before confirming.'),
        const Panel(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              SectionTitle('Default call-out rate'),
              InfoRow('Each started 500 m', 'USD 5.00', bold: true),
              InfoRow('Minimum fee', 'USD 5.00'),
            ],
          ),
        ),
        const SectionTitle('Pricing preference'),
        Panel.grouped(
          child: SelectionField<bool>(
            title: 'Call-out pricing',
            icon: LucideIcons.banknote,
            options: const [false, true],
            value: fixed,
            labelFor: (value) =>
                value ? 'Use my fixed fee' : 'Use the default distance rate',
            onChanged: (value) {
              if (!saving) setState(() => fixed = value);
            },
          ),
        ),
        if (fixed)
          MechiFormField(
            controller: input,
            label: 'Fixed fee (USD)',
            maxLength: 10,
            keyboardType: const TextInputType.numberWithOptions(decimal: true),
            validator: (value) => fixedCalloutMinor(value?.trim() ?? '') == null
                ? 'Enter a positive USD amount.'
                : null,
          ),
        if (error case final message?) InformationNotice(message),
      ],
    ),
  );
}
