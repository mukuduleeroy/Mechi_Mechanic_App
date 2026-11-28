import 'package:material_ui/material_ui.dart';

import '../../core/design_system/design_system.dart';
import '../garage/dashboard_components.dart';
import '../garage/profile_components.dart';

class DemoMechanicWorkspace extends StatefulWidget {
  const DemoMechanicWorkspace({
    super.key,
    required this.name,
    required this.chooseRole,
    required this.signOut,
  });

  final String name;
  final VoidCallback chooseRole, signOut;

  @override
  State<DemoMechanicWorkspace> createState() => _DemoMechanicWorkspaceState();
}

class _DemoMechanicWorkspaceState extends State<DemoMechanicWorkspace> {
  bool available = false;
  int tab = 0;

  void open(int index) => setState(() => tab = index);

  @override
  Widget build(BuildContext context) => Screen(
    title: switch (tab) {
      1 => 'Jobs',
      2 => 'Earnings',
      3 => 'Professional profile',
      _ => 'Mechanic dashboard',
    },
    footer: LayoutBuilder(
      builder: (_, constraints) => Center(
        child: DashboardNavigation.mechanic(
          availableWidth: constraints.maxWidth,
          selectedIndex: tab,
          onHome: () => open(0),
          onJobs: () => open(1),
          onEarnings: () => open(2),
          onProfile: () => open(3),
        ),
      ),
    ),
    children: [
      if (tab == 0) ...[
        ProfileHeader(name: 'Hello, ${widget.name}', subtitle: 'Demo mechanic'),
        DashboardMetric(
          LucideIcons.shieldCheck,
          available ? 'Available' : 'Offline',
          'Demo availability',
        ),
        ActionButton(
          available ? 'Go offline' : 'Go available',
          () => setState(() => available = !available),
        ),
        const SectionTitle('Incoming requests'),
        const InformationNotice('There are no assigned jobs in this demo.'),
      ],
      if (tab == 1) const InformationNotice('No demo jobs are assigned.'),
      if (tab == 2)
        const InformationNotice('Live earnings require a connected account.'),
      if (tab == 3) ProfileHeader(name: widget.name, subtitle: 'Demo mechanic'),
      if (tab == 0 || tab == 3) ...[
        ActionButton('Choose role', widget.chooseRole, secondary: true),
        ActionButton('Sign out', widget.signOut, secondary: true),
      ],
    ],
  );
}
