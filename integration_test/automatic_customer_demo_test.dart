import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:mechi/app/mechi_app.dart';
import 'package:mechi/features/account/backend.dart';
import 'package:mechi/features/account/session.dart';
import 'package:mechi/features/garage/garage_state.dart';
import 'package:mechi/main.dart' as app;
import 'package:shared_preferences/shared_preferences.dart';

import '../test/support/journey.dart';
import 'connected_driver_test.dart' as fixture;

void main() {
  final binding = IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  testWidgets('account registration and sign-in, then the simulated paid job', (
    tester,
  ) async {
    expect(fixture.project, 'demo-mechi-test');
    expect(fixture.emulatorPort, 9199);
    final email =
        'demo-${DateTime.now().microsecondsSinceEpoch}@example.invalid';

    Future<void> capture(String name) async {
      await tester.pumpAndSettle();
      await binding.takeScreenshot(name);
      await Future<void>.delayed(const Duration(seconds: 1));
    }

    Future<void> tap(String label) async {
      final target = find.text(label).last;
      if (target.evaluate().isEmpty) {
        await tester.scrollUntilVisible(
          target,
          140,
          scrollable: find.byType(Scrollable).first,
        );
      }
      await fixture.tap(tester, label);
    }

    await app.main();
    await tester.pumpAndSettle();
    final container = ProviderScope.containerOf(
      tester.element(find.byType(MechiApp)),
    );
    final api = container.read(apiProvider)!;
    await api.auth.signOut();
    await fixture.wait(tester, find.text('Welcome to Mechi'));
    await capture('01-welcome');
    await tap('Sign up');
    await capture('02-create-account');
    await fixture.enter(tester, 'Name', 'Mechi Demo Driver');
    await fixture.enter(tester, 'Email', email);
    await fixture.enter(tester, 'Contact number', '0770123456');
    await fixture.enter(tester, 'Password', fixture.fictionalPassword);
    await fixture.enter(tester, 'Confirm password', fixture.fictionalPassword);
    await tap('Create account');
    await fixture.wait(tester, find.text('I verified my email'));
    await capture('03-verify-email');

    String? code;
    for (var attempt = 0; attempt < 30 && code == null; attempt++) {
      final response =
          await fixture.emulator(
                'GET',
                'emulator/v1/projects/${fixture.project}/oobCodes',
              )
              as Json;
      for (final item in (response['oobCodes'] as List).cast<Json>()) {
        if (item['email'] == email && item['requestType'] == 'VERIFY_EMAIL') {
          code = item['oobCode'] as String;
        }
      }
      if (code == null) {
        await Future<void>.delayed(const Duration(milliseconds: 150));
      }
    }
    expect(code, isNotNull);
    await fixture.emulator(
      'POST',
      'identitytoolkit.googleapis.com/v1/accounts:update?key=fixture',
      {'oobCode': code},
    );
    await tap('I verified my email');
    await fixture.wait(tester, find.text('Enrol as Driver'));
    await container.read(sessionProvider.notifier).signOut();
    await fixture.wait(tester, find.text('Welcome to Mechi'));
    await fixture.enter(tester, 'Email', email);
    await fixture.enter(tester, 'Password', fixture.fictionalPassword);
    await tap('Sign in');
    await fixture.wait(tester, find.text('Enrol as Driver'));
    expect((await api.request<Json>('GET', 'auth/me'))['email'], email);
    await capture('04-signed-in');

    // Payment and service movement are explicit local fixtures.
    await container.read(sessionProvider.notifier).signOut();
    await tester.pumpWidget(const SizedBox.shrink());
    SharedPreferences.setMockInitialValues({});
    final preferences = await SharedPreferences.getInstance();
    await tester.pumpWidget(
      ProviderScope(
        overrides: [preferencesProvider.overrideWithValue(preferences)],
        child: const MechiApp(),
      ),
    );
    await tester.pumpAndSettle();
    await capture('05-demo-dashboard');
    await bookRepair(tester, capture: capture, captureProfiles: true);
    await payAndReview(tester, capture: capture);
    await capture('06-finished');
  });
}
