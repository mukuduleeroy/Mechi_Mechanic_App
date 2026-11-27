import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mechi/app/mechi_app.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:mechi/core/design_system/design_system.dart';
import 'package:mechi/features/account/welcome_layout.dart';

void main() {
  testWidgets('device preview presents welcome screens without Firebase', (
    tester,
  ) async {
    await tester.pumpWidget(
      const ProviderScope(child: MechiApp(welcomePreview: true)),
    );
    expect(find.byType(WelcomeSplash), findsOneWidget);
    await tester.pump(const Duration(milliseconds: 1300));
    await tester.pumpAndSettle();
    expect(find.text('Welcome to Mechi'), findsOneWidget);
    await tester.ensureVisible(find.text('Sign in'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Sign in'));
    await tester.pumpAndSettle();
    expect(
      find.text('Preview only. Account services are unavailable.'),
      findsOneWidget,
    );
  });

  testWidgets(
    'sign-up and phone sign-in share the welcome layout and show their own fields',
    (tester) async {
      await tester.pumpWidget(
        const ProviderScope(child: MechiApp(welcomePreview: true)),
      );
      await tester.pump(const Duration(milliseconds: 1300));
      await tester.pumpAndSettle();

      Future<void> open(String label) async {
        final button = find.text(label);
        if (button.evaluate().isEmpty) {
          await tester.scrollUntilVisible(
            button,
            180,
            scrollable: find.byType(Scrollable).first,
          );
        }
        await tester.ensureVisible(button);
        await tester.pumpAndSettle();
        await tester.tap(button);
        await tester.pumpAndSettle();
        expect(find.byType(WelcomeAuthentication), findsOneWidget);
      }

      await open('Sign up');
      expect(find.text('Create your account'), findsOneWidget);
      expect(find.byType(TextField), findsNWidgets(5));
      for (final label in [
        'Name',
        'Email',
        'Contact number',
        'Password',
        'Confirm password',
      ]) {
        expect(find.widgetWithText(TextField, label), findsOneWidget);
      }
      expect(find.text('Forgot password?'), findsNothing);
      expect(find.text('Use phone'), findsNothing);

      await open('Return to sign in');
      await open('Use phone');
      expect(find.text('Sign in with your phone'), findsOneWidget);
      expect(find.byType(TextField), findsOneWidget);
      expect(find.widgetWithText(TextField, 'Phone number'), findsOneWidget);
      expect(find.text('Verification code'), findsNothing);
      await open('Use email');
      expect(find.text('Welcome to Mechi'), findsOneWidget);
    },
  );

  testWidgets(
    'compact welcome form remains reachable with the keyboard and larger text',
    (tester) async {
      tester.view.physicalSize = const Size(320, 568);
      tester.view.devicePixelRatio = 1;
      addTearDown(tester.view.resetPhysicalSize);
      addTearDown(tester.view.resetDevicePixelRatio);
      final password = TextEditingController();
      addTearDown(password.dispose);
      var openedSignup = false;
      await tester.pumpWidget(
        MaterialApp(
          theme: Mechi.theme,
          builder: (context, child) => MediaQuery(
            data: MediaQuery.of(
              context,
            ).copyWith(textScaler: TextScaler.linear(1.5)),
            child: child!,
          ),
          home: WelcomeAuthentication(
            onFooterAction: () => openedSignup = true,
            children: [
              MechiFormField(
                controller: password,
                label: 'Password',
                obscureText: true,
              ),
              ActionButton('Sign in', () {}),
            ],
          ),
        ),
      );
      await tester.ensureVisible(find.text('Password'));
      await tester.showKeyboard(find.byType(TextField));
      tester.view.viewInsets = const FakeViewPadding(bottom: 250);
      addTearDown(tester.view.resetViewInsets);
      await tester.pumpAndSettle();
      await tester.ensureVisible(find.text('Sign in'));
      await tester.pumpAndSettle();
      expect(find.text('Sign in').hitTestable(), findsOneWidget);
      expect(tester.takeException(), isNull);
      tester.view.resetViewInsets();
      await tester.pumpAndSettle();
      await tester.ensureVisible(find.text('Sign up'));
      await tester.tap(find.text('Sign up'));
      expect(openedSignup, isTrue);
    },
  );
}
