import 'package:material_ui/material_ui.dart';
import '../../core/design_system/design_system.dart';
import 'domain.dart';

class MechanicIdentity extends StatelessWidget {
  const MechanicIdentity(this.mechanic, {super.key})
    : name = null,
      specialty = null;
  const MechanicIdentity.summary({
    super.key,
    required this.name,
    required this.specialty,
  }) : mechanic = null;
  final Mechanic? mechanic;
  final String? name, specialty;
  @override
  Widget build(BuildContext context) => Row(
    children: [
      CircleAvatar(
        backgroundColor: Mechi.pale,
        foregroundColor: Mechi.navy,
        child: Text(
          mechanic?.initials ??
              name!
                  .trim()
                  .split(RegExp(r'\s+'))
                  .where((word) => word.isNotEmpty)
                  .take(2)
                  .map((word) => word.characters.first)
                  .join(),
        ),
      ),
      const SizedBox(width: 10),
      Expanded(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              mechanic?.name ?? name!,
              style: Theme.of(context).textTheme.titleMedium,
            ),
            Text(
              mechanic?.specialty ?? specialty!,
              style: Theme.of(context).textTheme.bodySmall,
            ),
          ],
        ),
      ),
    ],
  );
}

/// Call-out estimate and the existing quote action. A null callback disables it.
class MechanicPricingBar extends StatelessWidget {
  const MechanicPricingBar({
    super.key,
    required this.callout,
    required this.onPressed,
  }) : total = null,
       calloutOnly = false;
  const MechanicPricingBar.quotation({
    super.key,
    required this.total,
    required this.onPressed,
    this.calloutOnly = false,
  }) : callout = null;

  final int? callout;
  final String? total;
  final bool calloutOnly;
  final VoidCallback? onPressed;

  @override
  Widget build(BuildContext context) {
    final type = Theme.of(context).textTheme;
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 10, 16, 8),
      child: Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  total ?? (callout == null ? 'Awaiting quote' : usd(callout!)),
                  style: type.titleLarge,
                ),
                if (callout != null || total != null)
                  Text(
                    calloutOnly
                        ? 'Call-out fee'
                        : (callout == null
                              ? 'Quotation total'
                              : 'Call-out estimate'),
                    style: type.bodySmall,
                  ),
              ],
            ),
          ),
          FilledButton.icon(
            style: FilledButton.styleFrom(shape: const StadiumBorder()),
            onPressed: onPressed,
            icon: const Icon(LucideIcons.navigation, size: 15),
            label: Text(
              callout != null
                  ? 'Get quote'
                  : (calloutOnly ? 'View call-out fee' : 'View quotation'),
            ),
          ),
        ],
      ),
    );
  }
}
