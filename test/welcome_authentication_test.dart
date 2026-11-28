import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mechi/app/mechi_app.dart';
import 'package:mechi/features/garage/garage_state.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:mechi/core/design_system/design_system.dart';
import 'package:mechi/features/account/welcome_layout.dart';

void main() {
  testWidgets('demo sign-up opens both role dashboards without Firebase', (
    tester,
  ) async {
    SharedPreferences.setMockInitialValues({});
    final preferences = await SharedPreferences.getInstance();
    await tester.pumpWidget(
      ProviderScope(
        overrides: [preferencesProvider.overrideWithValue(preferences)],
        child: const MechiApp(welcomePreview: true),
      ),
    );
    expect(find.byType(WelcomeSplash), findsOneWidget);
    await tester.pump(const Duration(milliseconds: 1300));
    await tester.pumpAndSettle();

    Future<void> tap(String label) async {
      final target = find.text(label);
      if (target.evaluate().isEmpty) {
        await tester.scrollUntilVisible(
          target,
          160,
          scrollable: find.byType(Scrollable).first,
        );
      }
      await tester.ensureVisible(target);
      await tester.pumpAndSettle();
      await tester.tap(target);
      await tester.pumpAndSettle();
    }

    await tap('Sign up');
    for (final (label, value) in [
      ('Name', 'Demo Driver'),
      ('Email', 'demo@example.invalid'),
      ('Contact number', '0770123456'),
      ('Password', 'fictional-password'),
      ('Confirm password', 'fictional-password'),
    ]) {
      final field = find.widgetWithText(TextField, label);
      await tester.ensureVisible(field);
      await tester.enterText(field, value);
      await tester.pumpAndSettle();
    }
    FocusManager.instance.primaryFocus?.unfocus();
    await tap('Create account');
    await tap('Mechanic');
    expect(find.text('Mechanic dashboard'), findsOneWidget);
    await tap('Go available');
    expect(find.text('Available'), findsOneWidget);
    await tap('Choose role');
    await tap('Driver');
    expect(find.text('Hello, Demo Driver'), findsOneWidget);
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
