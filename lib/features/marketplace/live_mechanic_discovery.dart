import 'dart:math' as math;

import 'package:material_ui/material_ui.dart';

import '../../core/design_system/design_system.dart';
import '../account/backend.dart';
import '../assistance/demo_map.dart';
import '../assistance/domain.dart';
import '../assistance/mechanic_components.dart';
import '../garage/vehicle_image.dart';

typedef _Point = ({double latitude, double longitude});

_Point? _point(Json data) {
  final lat = data['latitude'] as num?;
  final lon = data['longitude'] as num?;
  return lat == null || lon == null
      ? null
      : (latitude: lat.toDouble(), longitude: lon.toDouble());
}

class MatchedMechanic {
  MatchedMechanic.fromJson(Json data)
    : id = data['mechanicId'] as String,
      name = data['displayName'] as String,
      distance = data['distanceMetres'] as num?,
      experience = data['experienceYears'] as int?,
      _position = _point(data);

  final String id, name;
  final num? distance;
  final int? experience;
  final _Point? _position;
  String? get distanceLabel =>
      distance == null ? null : '${(distance! / 1000).toStringAsFixed(1)} km';
}

class MatchDiscovery {
  MatchDiscovery.fromJson(Json data)
    : _origin = _point(data['origin'] as Json)!,
      mechanics = (data['mechanics'] as List)
          .cast<Json>()
          .map(MatchedMechanic.fromJson)
          .toList();

  final _Point _origin;
  final List<MatchedMechanic> mechanics;

  Map<String, Offset> get markers {
    final offsets = <String, Offset>{};
    final longitudeScale = math.cos(_origin.latitude * math.pi / 180);
    double span = .004;
    for (final mechanic in mechanics) {
      final point = mechanic._position;
      if (point == null) continue;
      final offset = Offset(
        (point.longitude - _origin.longitude) * longitudeScale,
        _origin.latitude - point.latitude,
      );
      offsets[mechanic.id] = offset;
      span = math.max(span, math.max(offset.dx.abs(), offset.dy.abs()));
    }
    return offsets.map(
      (id, offset) =>
          MapEntry(id, const Offset(.5, .56) + offset * (.29 / span)),
    );
  }
}

class LiveMechanicDiscovery extends StatefulWidget {
  const LiveMechanicDiscovery({
    super.key,
    required this.data,
    required this.area,
    required this.service,
    required this.status,
    required this.onBack,
    required this.onProfile,
    required this.onManage,
    this.error,
    this.onRefresh,
  });

  final MatchDiscovery data;
  final String area, service, status;
  final VoidCallback onBack, onManage;
  final ValueChanged<MatchedMechanic> onProfile;
  final String? error;
  final VoidCallback? onRefresh;

  @override
  State<LiveMechanicDiscovery> createState() => _LiveMechanicDiscoveryState();
}

class _LiveMechanicDiscoveryState extends State<LiveMechanicDiscovery> {
  final _pages = PageController(viewportFraction: .88);
  String? _selected;
  double _zoom = 1;

  @override
  void dispose() {
    _pages.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final mechanics = widget.data.mechanics;
    final selected =
        mechanics.where((m) => m.id == _selected).firstOrNull ??
        mechanics.firstOrNull;
    final markers = widget.data.markers;
    final type = Theme.of(context).textTheme;
    final usable =
        MediaQuery.sizeOf(context).height -
        MediaQuery.paddingOf(context).vertical;
    final growth = MediaQuery.textScalerOf(context).scale(16) - 16;
    final cardHeight = (200 + growth * 5).clamp(
      152.0,
      math.max(152.0, usable * .44),
    );

    return Scaffold(
      body: Stack(
        fit: StackFit.expand,
        children: [
          DemoMap(
            zoom: _zoom,
            discoveryMarkers: [
              for (final (index, mechanic) in mechanics.indexed)
                if (markers[mechanic.id] case final position?)
                  (
                    position: position,
                    name: mechanic.name,
                    selected: selected?.id == mechanic.id,
                    onTap: () {
                      setState(() => _selected = mechanic.id);
                      if (_pages.hasClients) _pages.jumpToPage(index);
                    },
                  ),
            ],
          ),
          SafeArea(
            child: Column(
              children: [
                Padding(
                  padding: const EdgeInsets.all(Mechi.pad),
                  child: Row(
                    children: [
                      Flexible(
                        child: _MapBack(
                          'Nearby mechanics',
                          onBack: widget.onBack,
                        ),
                      ),
                      const Spacer(),
                      IconButton.filled(
                        tooltip: 'Manage request',
                        style: IconButton.styleFrom(
                          backgroundColor: Mechi.white,
                          foregroundColor: Mechi.ink,
                        ),
                        onPressed: widget.onManage,
                        icon: const Icon(LucideIcons.slidersHorizontal),
                      ),
                    ],
                  ),
                ),
                Align(
                  alignment: Alignment.centerRight,
                  child: Padding(
                    padding: const EdgeInsets.only(right: Mechi.pad),
                    child: MapControls(
                      onZoomIn: _zoom >= 1.5
                          ? null
                          : () => setState(() => _zoom += .25),
                      onZoomOut: _zoom <= 1
                          ? null
                          : () => setState(() => _zoom -= .25),
                      onRecenter: () => setState(() => _zoom = 1),
                    ),
                  ),
                ),
                const Spacer(),
                if (widget.area.isNotEmpty)
                  ChipLabel(
                    widget.area,
                    icon: LucideIcons.mapPin,
                    background: Mechi.ink,
                    ink: Mechi.white,
                  ),
                const SizedBox(height: Mechi.gap),
                if (mechanics.isEmpty || widget.error != null)
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: Mechi.pad),
                    child: Panel(
                      child: Column(
                        spacing: Mechi.gap,
                        children: [
                          InformationNotice(widget.error ?? widget.status),
                          if (widget.error != null)
                            ActionButton(
                              'Refresh',
                              widget.onRefresh,
                              secondary: true,
                            ),
                          ActionButton(
                            'Manage request',
                            widget.onManage,
                            secondary: true,
                          ),
                        ],
                      ),
                    ),
                  )
                else
                  SizedBox(
                    height: cardHeight.toDouble(),
                    child: PageView.builder(
                      controller: _pages,
                      itemCount: mechanics.length,
                      onPageChanged: (index) =>
                          setState(() => _selected = mechanics[index].id),
                      itemBuilder: (context, index) {
                        final mechanic = mechanics[index];
                        return Padding(
                          padding: const EdgeInsets.symmetric(horizontal: 5),
                          child: Panel(
                            child: SingleChildScrollView(
                              child: Column(
                                spacing: Mechi.gap,
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  MechanicIdentity.summary(
                                    name: mechanic.name,
                                    specialty: widget.service,
                                  ),
                                  Text(
                                    'Verified mechanic',
                                    style: type.bodySmall?.copyWith(
                                      color: Mechi.navy,
                                    ),
                                  ),
                                  if (mechanic.distanceLabel
                                      case final distance?)
                                    Text(
                                      '$distance away',
                                      style: type.bodySmall,
                                    ),
                                  const Divider(height: 1, color: Mechi.line),
                                  ActionButton(
                                    'View profile',
                                    () => widget.onProfile(mechanic),
                                  ),
                                ],
                              ),
                            ),
                          ),
                        );
                      },
                    ),
                  ),
                const SizedBox(height: Mechi.gap),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class LiveMechanicOverview extends StatelessWidget {
  const LiveMechanicOverview({
    super.key,
    required this.mechanic,
    required this.data,
    required this.service,
    required this.area,
    required this.onBack,
    this.vehicle,
    this.total,
    this.onQuotation,
    this.calloutOnly = false,
  });

  final MatchedMechanic mechanic;
  final MatchDiscovery data;
  final String service, area;
  final VoidCallback onBack;
  final String? total;
  final Vehicle? vehicle;
  final VoidCallback? onQuotation;
  final bool calloutOnly;

  @override
  Widget build(BuildContext context) {
    final type = Theme.of(context).textTheme;
    return Scaffold(
      backgroundColor: Mechi.white,
      body: SafeArea(
        child: Column(
          children: [
            Expanded(
              child: ListView(
                children: [
                  SizedBox(
                    height: 258,
                    child: Stack(
                      fit: StackFit.expand,
                      children: [
                        DemoMap(
                          discoveryMarkers: [
                            if (data.markers[mechanic.id] case final position?)
                              (
                                position: position,
                                name: mechanic.name,
                                selected: true,
                                onTap: null,
                              ),
                          ],
                        ),
                        Align(
                          alignment: Alignment.topLeft,
                          child: Padding(
                            padding: const EdgeInsets.all(Mechi.pad),
                            child: _MapBack('Details', onBack: onBack),
                          ),
                        ),
                      ],
                    ),
                  ),
                  Panel(
                    color: Mechi.ink,
                    child: Column(
                      spacing: Mechi.gap,
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const ChipLabel(
                          'Verified',
                          icon: LucideIcons.shieldCheck,
                        ),
                        Text(
                          mechanic.name,
                          style: type.titleLarge?.copyWith(color: Mechi.white),
                        ),
                        Row(
                          children: [
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  if (mechanic.distanceLabel
                                      case final distance?) ...[
                                    Text(
                                      distance,
                                      style: type.titleLarge?.copyWith(
                                        color: Mechi.white,
                                      ),
                                    ),
                                    Text(
                                      'Distance',
                                      style: type.bodySmall?.copyWith(
                                        color: Mechi.paper,
                                      ),
                                    ),
                                  ],
                                ],
                              ),
                            ),
                            if (vehicle case final car?)
                              Flexible(child: VehicleImage(car, height: 100)),
                          ],
                        ),
                      ],
                    ),
                  ),
                  Padding(
                    padding: const EdgeInsets.all(Mechi.pad),
                    child: Column(
                      spacing: Mechi.pageItemGap,
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('Overview', style: type.titleLarge),
                        if (area.isNotEmpty)
                          SettingsRow(title: area, icon: LucideIcons.mapPin),
                        if (mechanic.experience case final years?)
                          Panel(
                            color: Mechi.canvas,
                            child: InfoRow('Experience', '$years years'),
                          ),
                        const SectionTitle('Services'),
                        ChipLabel(
                          service,
                          background: Mechi.canvas,
                          ink: Mechi.ink,
                        ),
                        const SectionTitle('Reviews'),
                        const InformationNotice(
                          'Reviews are not available for this profile.',
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            const Divider(height: 1, color: Mechi.line),
            MechanicPricingBar.quotation(
              total: total,
              onPressed: onQuotation,
              calloutOnly: calloutOnly,
            ),
          ],
        ),
      ),
    );
  }
}

class _MapBack extends StatelessWidget {
  const _MapBack(this.title, {required this.onBack});
  final String title;
  final VoidCallback onBack;

  @override
  Widget build(BuildContext context) => FilledButton.icon(
    style: FilledButton.styleFrom(
      backgroundColor: Mechi.white,
      foregroundColor: Mechi.ink,
      shape: const StadiumBorder(),
    ),
    onPressed: onBack,
    icon: const Icon(LucideIcons.arrowLeft, size: 16),
    label: Text(title, textAlign: TextAlign.center),
  );
}
