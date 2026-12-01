import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../core/design_system/design_system.dart';
import '../account/backend.dart';
import '../assistance/domain.dart';
import '../assistance/mechanic_components.dart';
import '../garage/vehicle_image.dart';
import '../job_execution/execution_panel.dart';
import '../job_execution/appointment_panel.dart';
import 'driver_marketplace_screens.dart';
import 'marketplace_data.dart';

class MarketplaceAssignments extends ConsumerStatefulWidget {
  const MarketplaceAssignments({super.key, this.mechanic = false, this.id});
  final bool mechanic;
  final String? id;

  @override
  ConsumerState<MarketplaceAssignments> createState() =>
      _MarketplaceAssignmentsState();
}

class _MarketplaceAssignmentsState extends ConsumerState<MarketplaceAssignments>
    with WidgetsBindingObserver, ForegroundPoll<MarketplaceAssignments> {
  Json? detail;
  List<Json>? jobs, requests;
  String? error;
  late String? active = widget.mechanic ? widget.id : null;
  String? get selectedJob => widget.mechanic ? active : widget.id;

  @override
  bool get keepPolling => selectedJob == null || detail == null;

  @override
  Future<void> poll() async {
    final repository = ref.read(marketplaceProvider);
    final query = {'role': widget.mechanic ? 'MECHANIC' : 'DRIVER'};
    final id = selectedJob;
    if (id != null) {
      final result = await repository.get<Json>('jobs/$id', query: query);
      if (mounted && id == selectedJob) {
        setState(() {
          detail = result;
          error = null;
        });
      }
    } else {
      final rows = await repository.get<List<dynamic>>('jobs', query: query);
      final pending = widget.mechanic
          ? const []
          : await repository.get<List<dynamic>>('service-requests');
      if (mounted) {
        setState(() {
          jobs = rows.cast<Json>();
          requests = pending.cast<Json>();
          error = null;
        });
      }
    }
  }

  @override
  void pollError(Object failure) =>
      setState(() => error = marketplaceError(failure));

  @override
  Widget build(BuildContext context) {
    ref.watch(marketplaceProvider);
    final record = detail;
    final simpleCallout =
        widget.mechanic &&
        (record?['serviceSnapshot'] as Json?)?['flow'] == 'CALLOUT' &&
        const {
          'CONFIRMED',
          'EN_ROUTE',
          'COMPLETED',
        }.contains(record?['status']);
    final content = <Widget>[
      if (error != null) ...[
        InformationNotice(error!),
        ActionButton('Refresh', refresh),
      ],
      if (record != null) ...[
        if (!widget.mechanic) _DriverAssignmentHeader(record),
        if (widget.mechanic && !simpleCallout)
          ChipLabel(operationalStatus(record['status'])),
        if (widget.mechanic && !simpleCallout)
          Panel(
            child: Column(
              children: [
                InfoRow('Job reference', record['id'] as String),
                InfoRow(
                  'Mechanic',
                  record['mechanic']['displayName'] as String,
                ),
                InfoRow(
                  'Vehicle',
                  "${record['vehicleSnapshot']['make']} ${record['vehicleSnapshot']['model']}",
                ),
                InfoRow('Service', record['serviceSnapshot']['name'] as String),
                InfoRow(
                  'Service area',
                  record['serviceSnapshot']['area'] as String,
                ),
                if (record['interventionRequired'] == true)
                  const InformationNotice(
                    'This assignment requires operational review.',
                  ),
              ],
            ),
          ),
        if (widget.mechanic && !simpleCallout)
          quotePanel(record['priceSnapshot'] as Json),
        JobExecutionPanel(
          key: ValueKey(record['id']),
          id: record['id'] as String,
          mechanic: widget.mechanic,
          job: record,
          refreshJob: poll,
        ),
      ] else if (selectedJob != null) ...[
        const ContentSkeleton(
          label: 'Loading assignment…',
          layout: SkeletonLayout.card,
        ),
      ] else ...[
        if (jobs == null && error == null)
          const ContentSkeleton(
            label: 'Loading assignments…',
            layout: SkeletonLayout.list,
          ),
        if (jobs?.isEmpty == true)
          const InformationNotice('No confirmed assignments.'),
        for (final job in jobs ?? const <Json>[])
          Panel.grouped(
            child: SettingsRow(
              title: job['serviceSnapshot']['name'] as String,
              subtitle: operationalStatus(job['status']),
              icon: LucideIcons.wrench,
              onTap: widget.mechanic
                  ? () {
                      setState(() => active = job['id'] as String);
                      refresh();
                    }
                  : () => context.push('/assignments/${job['id']}'),
            ),
          ),
        AppointmentPanel(
          mechanic: widget.mechanic,
          openJob: (id) {
            if (widget.mechanic) {
              setState(() => active = id);
              refresh();
            } else {
              context.push('/assignments/$id');
            }
          },
        ),
        for (final request in requests ?? const <Json>[])
          if (request['status'] != 'ASSIGNED')
            Panel.grouped(
              child: SettingsRow(
                title: request['serviceSnapshot']['name'] as String,
                subtitle: statusLabel(request['status']),
                icon: LucideIcons.history,
                onTap: () => context.push('/requests/${request['id']}'),
              ),
            ),
      ],
    ];
    if (!widget.mechanic) {
      return Screen(
        title: widget.id == null
            ? 'Job history'
            : switch (record?['status']) {
                'ARRIVED' ||
                'DIAGNOSING' ||
                'AWAITING_APPROVAL' ||
                'IN_PROGRESS' => 'Repair status',
                'COMPLETED'
                    when (record?['serviceSnapshot'] as Json?)?['flow'] ==
                        'CALLOUT' =>
                  'Call-out complete',
                'COMPLETION_SUBMITTED' || 'COMPLETED' => 'Job summary',
                _ => 'Confirmed assignment',
              },
        onBack: context.pop,
        children: content,
      );
    }
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      spacing: Mechi.gap,
      children: [
        if (active != null)
          ActionButton('Back to jobs', () {
            setState(() {
              active = null;
              detail = null;
            });
            refresh();
          }, secondary: true),
        ...content,
      ],
    );
  }
}

class _DriverAssignmentHeader extends StatelessWidget {
  const _DriverAssignmentHeader(this.job);

  final Json job;

  @override
  Widget build(BuildContext context) {
    final snapshot = job['vehicleSnapshot'] as Json;
    final service = job['serviceSnapshot'] as Json;
    final status = job['status'];
    final repair = const {
      'ARRIVED',
      'DIAGNOSING',
      'AWAITING_APPROVAL',
      'IN_PROGRESS',
    }.contains(status);
    final complete = const {
      'COMPLETION_SUBMITTED',
      'COMPLETED',
    }.contains(status);
    final make = snapshot['make'] as String?;
    final model = snapshot['model'] as String?;
    final vehicle = make != null && model != null && snapshot['year'] is int
        ? Vehicle(
            job['vehicleId'] as String? ?? '',
            make,
            model,
            snapshot['year'] as int,
            snapshot['registration'] as String? ?? '',
            colour: snapshot['colour'] as String?,
            generation: snapshot['generation'] as String?,
            variantId: snapshot['variantId'] as String?,
          )
        : null;
    final mechanic = (job['mechanic'] as Json)['displayName'] as String;
    return Panel(
      child: Column(
        spacing: Mechi.pageItemGap,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          MechanicIdentity.summary(
            name: mechanic,
            specialty: service['name'] as String,
          ),
          ChipLabel(
            operationalStatus(status),
            icon: complete ? LucideIcons.shieldCheck : LucideIcons.wrench,
          ),
          if (vehicle != null && !complete) VehicleImage(vehicle, height: 100),
          if (repair) ...[
            const Divider(height: 1, color: Mechi.line),
            const SectionTitle('Service milestones'),
            SettingsRow(
              title: 'Inspection',
              icon: LucideIcons.locateFixed,
              subtitle: switch (status) {
                'ARRIVED' => 'Awaiting inspection',
                'DIAGNOSING' => 'In progress',
                _ => 'Completed',
              },
            ),
            SettingsRow(
              title: 'Repair',
              icon: LucideIcons.wrench,
              subtitle: switch (status) {
                'IN_PROGRESS' => 'In progress',
                'AWAITING_APPROVAL' => 'Awaiting approval',
                _ => 'Pending inspection',
              },
            ),
            const SettingsRow(
              title: 'Customer review',
              icon: LucideIcons.shieldCheck,
              subtitle: 'Pending completion',
            ),
          ],
          const Divider(height: 1, color: Mechi.line),
          InfoRow(
            'Vehicle',
            vehicle?.name ?? [make, model].whereType<String>().join(' '),
          ),
          InfoRow('Service area', service['area'] as String),
          if (complete) InfoRow('Job reference', job['id'] as String),
          if (job['interventionRequired'] == true)
            const InformationNotice(
              'This assignment requires operational review.',
            ),
        ],
      ),
    );
  }
}
