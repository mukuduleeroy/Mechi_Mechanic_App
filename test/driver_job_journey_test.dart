import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:mechi/core/design_system/design_system.dart';
import 'package:mechi/features/account/backend.dart';
import 'package:mechi/features/account/session.dart';
import 'package:mechi/features/garage/garage_state.dart';
import 'package:mechi/features/job_execution/driver_checkout.dart';
import 'package:mechi/features/job_execution/job_conversation.dart';
import 'package:shared_preferences/shared_preferences.dart';

class _DriverSession extends SessionController {
  @override
  Session build() => Session(
    SessionStage.ready,
    account: Account.fromJson({
      'id': 'driver',
      'status': 'ACTIVE',
      'grantedRoles': ['DRIVER'],
      'roleContexts': [],
    }),
  );
}

void main() {
  testWidgets(
    'conversation shows scoped presence and sends through the composer',
    (tester) async {
      final online = ValueNotifier<bool?>(true);
      final messages = ValueNotifier<AsyncSnapshot<List<Json>>>(
        const AsyncSnapshot.waiting(),
      );
      final initialMessages = <Json>[
        {
          'actorId': 'mechanic',
          'createdAt': '2026-12-01T08:00:00Z',
          'payload': {'text': 'I have arrived.'},
        },
      ];
      addTearDown(online.dispose);
      addTearDown(messages.dispose);
      await tester.pumpWidget(
        MaterialApp(
          theme: Mechi.theme,
          home: JobConversation(
            name: 'Pilot Mechanic',
            owner: 'driver',
            messages: messages,
            online: online,
            onSend: (text) async {
              messages.value = AsyncSnapshot.withData(ConnectionState.done, [
                ...messages.value.data!,
                {
                  'actorId': 'driver',
                  'payload': {'text': text},
                },
              ]);
            },
          ),
        ),
      );
      expect(find.byType(ContentSkeleton), findsOneWidget);
      messages.value = AsyncSnapshot.withData(
        ConnectionState.done,
        initialMessages,
      );
      await tester.pump();
      expect(find.text('Online in this job'), findsOneWidget);
      final mechanicMessage = find.text('I have arrived.');
      expect(mechanicMessage, findsOneWidget);
      await tester.enterText(find.byType(TextField), 'Thank you.');
      await tester.pump();
      await tester.tap(find.text('Send message'));
      await tester.pumpAndSettle();
      expect(find.text('Thank you.'), findsOneWidget);
      expect(find.text('You'), findsOneWidget);
      expect(
        tester.getTopLeft(find.text('Thank you.')).dx,
        greaterThan(tester.getTopLeft(mechanicMessage).dx),
      );
      online.value = false;
      await tester.pump();
      expect(find.text('Offline'), findsOneWidget);
    },
  );

  testWidgets('staging checkout saves a simulated receipt and local review', (
    tester,
  ) async {
    SharedPreferences.setMockInitialValues({});
    final prefs = await SharedPreferences.getInstance();
    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          sessionProvider.overrideWith(_DriverSession.new),
          preferencesProvider.overrideWithValue(prefs),
        ],
        child: MaterialApp(
          theme: Mechi.theme,
          home: const DriverCheckout(
            job: {
              'id': 'staging-job',
              'status': 'COMPLETED',
              'vehicleSnapshot': {'make': 'Toyota', 'model': 'Corolla'},
              'serviceSnapshot': {'name': 'Battery and starting'},
              'mechanic': {'displayName': 'Pilot Mechanic'},
            },
            price: {'currency': 'USD', 'totalMinor': '3500', 'minorDigits': 2},
          ),
        ),
      ),
    );
    await tester.tap(find.text('Simulate payment'));
    await tester.pumpAndSettle();
    expect(find.text('DEMONSTRATION SERVICE RECEIPT'), findsOneWidget);
    expect(
      prefs.containsKey('mechi.staging.checkout.driver.staging-job'),
      true,
    );
    await tester.tap(find.text('Rate mechanic'));
    await tester.pumpAndSettle();
    expect(find.text('How was your service?'), findsOneWidget);
    expect(find.text('Save pilot review'), findsOneWidget);
    await tester.tap(find.byTooltip('5 stars'));
    await tester.pump();
    await tester.tap(find.text('Save pilot review'));
    await tester.pumpAndSettle();
    expect(
      prefs.containsKey('mechi.staging.checkout.driver.staging-job.review'),
      true,
    );
  }, skip: !DriverCheckout.simulationEnabled);
}
