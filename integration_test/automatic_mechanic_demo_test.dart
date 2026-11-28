import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';
import 'package:mechi/app/mechi_app.dart';
import 'package:mechi/features/account/backend.dart';
import 'package:mechi/main.dart' as app;

import 'connected_driver_test.dart' as fixture;
import 'connected_marketplace_test.dart' show base, email;

void main() {
  final binding = IntegrationTestWidgetsFlutterBinding.ensureInitialized();
  testWidgets('Mechanic completes an assigned job from the workspace', (
    tester,
  ) async {
    expect(fixture.project, 'demo-mechi-test');
    await app.main();
    await tester.pump();
    final api = ProviderScope.containerOf(
      tester.element(find.byType(MechiApp)),
    ).read(apiProvider)!;
    await api.auth.signOut();
    await tester.pump(const Duration(milliseconds: 1400));
    await tester.pumpAndSettle();
    await fixture.signIn(tester, email('farther'));
    await fixture.wait(tester, find.text('Mechanic dashboard'));

    Future<void> capture(String name) async {
      await binding.takeScreenshot(name);
      await Future<void>.delayed(const Duration(seconds: 1));
    }

    await tester.tap(find.byTooltip('Jobs'));
    await fixture.wait(tester, find.text('Confirmed assignment'));
    await fixture.tap(tester, 'Confirmed assignment');
    await fixture.wait(tester, find.text('Start journey'));
    await capture('01-assigned-job');
    await fixture.tap(tester, 'Start journey');
    await fixture.wait(tester, find.text('Share foreground location'));
    await fixture.tap(tester, 'Share foreground location');
    await fixture.wait(tester, find.text('Current observation'));
    await fixture.tap(tester, 'Request directions');
    await fixture.wait(tester, find.text('Test route'));
    await capture('02-journey');
    await fixture.tap(tester, 'Confirm arrival');
    await fixture.enter(
      tester,
      'Reason',
      'Arrived at the test service location',
    );
    await fixture.tap(tester, 'Submit');
    await fixture.wait(tester, find.text('Start diagnosis'));
    await fixture.tap(tester, 'Start diagnosis');
    await fixture.wait(tester, find.text('Record diagnosis'));
    await fixture.tap(tester, 'Record diagnosis');
    await fixture.enter(tester, 'Findings', 'Loose battery connector');
    await fixture.enter(
      tester,
      'Recommended work',
      'Secure and test the connector',
    );
    await fixture.tap(tester, 'Submit');
    await fixture.wait(tester, find.text('Start service'));
    await fixture.tap(tester, 'Start service');
    await fixture.wait(tester, find.text('Submit completion'));
    await capture('03-service-in-progress');
    await fixture.tap(tester, 'Submit completion');
    await fixture.enter(
      tester,
      'Work performed',
      'Secured and tested the battery connector',
    );
    await fixture.tap(tester, 'Submit');
    await fixture.wait(tester, find.text('Completion submitted'));
    await capture('04-submitted-for-confirmation');

    final credentials =
        await fixture.emulator(
              'POST',
              'identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=fixture',
              {
                'email': email('driver'),
                'password': fixture.fictionalPassword,
                'returnSecureToken': true,
              },
            )
            as Json;
    final driver = Dio(
      BaseOptions(
        baseUrl: '$base/',
        headers: {'Authorization': "Bearer ${credentials['idToken']}"},
      ),
    );
    addTearDown(driver.close);
    final jobs = (await driver.get<List<dynamic>>('jobs')).data!.cast<Json>();
    final job = jobs.single;
    await driver.post<Json>(
      "jobs/${job['id']}/confirm-completion",
      options: Options(headers: {'Idempotency-Key': vehicleRequestId()}),
      data: {'version': job['version']},
    );
    await fixture.wait(tester, find.text('Service completed'));
    await capture('05-completed');
    await api.auth.signOut();
  });
}
