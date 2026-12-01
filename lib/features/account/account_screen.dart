import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';
import '../../core/design_system/design_system.dart';
import 'backend.dart';
import 'session.dart';
import 'welcome_layout.dart';

class AccountScreen extends ConsumerStatefulWidget {
  const AccountScreen({super.key, this.preview = false, this.onDemoAccount});

  final bool preview;
  final ValueChanged<String>? onDemoAccount;

  @override
  ConsumerState<AccountScreen> createState() => _AccountScreenState();
}

class _AccountScreenState extends ConsumerState<AccountScreen> {
  final name = TextEditingController();
  final confirmPassword = TextEditingController();
  final email = TextEditingController();
  final password = TextEditingController();
  final phone = TextEditingController();
  final otp = TextEditingController();
  final firstName = TextEditingController();
  final lastName = TextEditingController();
  final workshop = TextEditingController();
  bool busy = false, phoneMode = false, register = false;
  String? error, notice, verificationId;
  bool revealPassword = false;
  AccountRole? enrolment;

  Future<void> _run(Future<void> Function() action) async {
    if (busy) return;
    setState(() {
      busy = true;
      error = null;
      notice = null;
    });
    try {
      await action();
    } catch (failure) {
      if (mounted) setState(() => error = ApiFailure.of(failure).message);
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  @override
  void dispose() {
    for (final controller in [
      name,
      confirmPassword,
      email,
      password,
      phone,
      otp,
      firstName,
      lastName,
      workshop,
    ]) {
      controller.dispose();
    }
    super.dispose();
  }

  bool _showPreviewNotice() {
    if (!widget.preview) return false;
    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(
        const SnackBar(
          content: Text('Preview only. Account services are unavailable.'),
        ),
      );
    return true;
  }

  String? get _contactNumber {
    var value = phone.text.replaceAll(RegExp(r'[ ()-]'), '');
    if (RegExp(r'^07[0-9]{8}$').hasMatch(value)) {
      value = '+263${value.substring(1)}';
    }
    return RegExp(r'^\+[1-9][0-9]{1,14}$').hasMatch(value) ? value : null;
  }

  Future<void> _phoneAuth(SessionController controller) async {
    if (_showPreviewNotice()) return;
    final verification = verificationId;
    if (verification != null) {
      await controller.signInPhone(verification, otp.text.trim());
      return;
    }
    final value = _contactNumber;
    if (value == null) {
      setState(
        () => error = 'Enter a Zimbabwean mobile or international number.',
      );
      return;
    }
    await controller.auth.verifyPhoneNumber(
      phoneNumber: value,
      verificationCompleted: (credential) async {
        try {
          await controller.auth.signInWithCredential(credential);
        } on FirebaseAuthException catch (failure) {
          if (mounted) setState(() => error = ApiFailure.of(failure).message);
        }
      },
      verificationFailed: (failure) {
        if (mounted) setState(() => error = ApiFailure.of(failure).message);
      },
      codeSent: (id, _) {
        if (mounted) {
          setState(() {
            verificationId = id;
            notice = 'Enter the verification code.';
          });
        }
      },
      codeAutoRetrievalTimeout: (_) {},
    );
  }

  @override
  Widget build(BuildContext context) {
    ref.listen(sessionProvider.select((session) => session.stage), (
      previous,
      stage,
    ) {
      if (stage != SessionStage.signedOut ||
          previous == SessionStage.signedOut ||
          !mounted) {
        return;
      }
      for (final field in [
        name,
        confirmPassword,
        email,
        password,
        phone,
        otp,
        firstName,
        lastName,
        workshop,
      ]) {
        field.clear();
      }
      setState(() {
        register = false;
        revealPassword = false;
        phoneMode = false;
        verificationId = null;
        enrolment = null;
        error = null;
        notice = null;
      });
    });
    final session = ref.watch(sessionProvider);
    final controller = ref.read(sessionProvider.notifier);
    final stage = session.stage;
    final signingIn =
        stage == SessionStage.signedOut ||
        (stage == SessionStage.failed && controller.auth.currentUser == null);
    final choosing = stage == SessionStage.roleSelection;
    final mechanic = stage == SessionStage.mechanicOnboarding;
    final account = session.account;
    final actions = <Widget>[];
    void button(
      String label,
      Future<void> Function() action, {
      bool secondary = false,
    }) => actions.add(
      ActionButton(
        label,
        busy ? null : () => _run(action),
        secondary: secondary,
      ),
    );
    Future<void> emailAuth() async {
      if (register) {
        final problem = switch ((
          name.text.trim().isEmpty,
          _contactNumber == null,
          password.text != confirmPassword.text,
        )) {
          (true, _, _) => 'Enter your name.',
          (_, true, _) =>
            'Enter a Zimbabwean mobile or international contact number.',
          (_, _, true) => 'Passwords do not match.',
          _ => null,
        };
        if (problem != null) {
          setState(() => error = problem);
          return;
        }
      }
      if (email.text.trim().isEmpty || password.text.isEmpty) {
        setState(() => error = 'Enter an email address and password.');
        return;
      }
      if (widget.onDemoAccount case final open?) {
        open(name.text.trim().isEmpty ? 'Demo user' : name.text.trim());
        return;
      }
      if (_showPreviewNotice()) return;
      try {
        await controller.signIn(
          email.text.trim(),
          password.text,
          register: register,
          displayName: register ? name.text.trim() : null,
        );
      } finally {
        if (mounted) {
          password.clear();
          confirmPassword.clear();
        }
      }
    }

    void changeForm({bool signUp = false, bool usePhone = false}) {
      FocusScope.of(context).unfocus();
      password.clear();
      confirmPassword.clear();
      otp.clear();
      setState(() {
        register = signUp;
        phoneMode = usePhone;
        revealPassword = false;
        verificationId = null;
        error = null;
        notice = null;
      });
    }

    final feedback = [
      if (error != null || session.failure != null)
        InformationNotice(error ?? session.failure!.message),
      if (notice != null) InformationNotice(notice!),
    ];

    if (signingIn && phoneMode) {
      final verifying = verificationId != null;
      final submit = busy ? null : () => _run(() => _phoneAuth(controller));
      return WelcomeAuthentication(
        title: verifying ? 'Verify your phone' : 'Sign in with your phone',
        description: verifying
            ? 'Enter the verification code sent to your phone.'
            : 'Enter your mobile number to receive a verification code.',
        footerPrompt: null,
        footerAction: 'Use email',
        onFooterAction: busy ? null : () => changeForm(),
        children: [
          ...feedback,
          MechiFormField(
            key: ValueKey(verifying),
            controller: verifying ? otp : phone,
            label: verifying ? 'Verification code' : 'Phone number',
            leadingIcon: verifying ? MechiIcons.lock : MechiIcons.phone,
            fill: Mechi.paper,
            keyboardType: verifying
                ? TextInputType.number
                : TextInputType.phone,
            onSubmitted: submit == null ? null : (_) => submit(),
          ),
          const SizedBox(height: Mechi.pad),
          ActionButton(
            verifying ? 'Verify phone' : 'Send verification code',
            submit,
          ),
        ],
      );
    }

    if (signingIn) {
      return WelcomeAuthentication(
        title: register ? 'Create your account' : 'Welcome to Mechi',
        description: register
            ? 'Create a Mechi account for roadside assistance and mechanic services.'
            : 'Sign in for roadside assistance and mechanic services.',
        footerPrompt: register
            ? 'Already have an account?'
            : 'Don’t have an account?',
        footerAction: register ? 'Return to sign in' : 'Sign up',
        onFooterAction: busy ? null : () => changeForm(signUp: !register),
        children: [
          ...feedback,
          if (widget.onDemoAccount != null)
            const InformationNotice(
              'Demo mode. Use fictional details to explore the app.',
            ),

          if (register) ...[
            MechiFormField(
              controller: name,
              label: 'Name',
              leadingIcon: LucideIcons.user,
              fill: Mechi.paper,
              keyboardType: TextInputType.name,
              textInputAction: TextInputAction.next,
            ),
            const SizedBox(height: Mechi.gap),
          ],
          MechiFormField(
            controller: email,
            label: 'Email',
            leadingIcon: MechiIcons.mail,
            fill: Mechi.paper,
            keyboardType: TextInputType.emailAddress,
            textInputAction: TextInputAction.next,
          ),
          const SizedBox(height: Mechi.gap),
          if (register) ...[
            MechiFormField(
              controller: phone,
              label: 'Contact number',
              leadingIcon: MechiIcons.phone,
              fill: Mechi.paper,
              keyboardType: TextInputType.phone,
              textInputAction: TextInputAction.next,
            ),
            const SizedBox(height: Mechi.gap),
          ],
          MechiFormField(
            controller: password,
            label: 'Password',
            leadingIcon: MechiIcons.lock,
            fill: Mechi.paper,
            obscureText: !revealPassword,
            textInputAction: register
                ? TextInputAction.next
                : TextInputAction.done,
            onSubmitted: register ? null : (_) => _run(emailAuth),
            trailing: IconButton(
              tooltip: revealPassword ? 'Hide password' : 'Show password',
              onPressed: () => setState(() => revealPassword = !revealPassword),
              icon: Icon(
                revealPassword
                    ? MechiIcons.hidePassword
                    : MechiIcons.showPassword,
              ),
            ),
          ),
          if (register) ...[
            const SizedBox(height: Mechi.gap),
            MechiFormField(
              controller: confirmPassword,
              label: 'Confirm password',
              leadingIcon: MechiIcons.lock,
              fill: Mechi.paper,
              obscureText: !revealPassword,
              textInputAction: TextInputAction.done,
              onSubmitted: (_) => _run(emailAuth),
            ),
          ],
          if (!register)
            Align(
              alignment: AlignmentDirectional.centerEnd,
              child: TextButton(
                onPressed: busy
                    ? null
                    : () => _run(() async {
                        if (_showPreviewNotice()) return;
                        await controller.auth.sendPasswordResetEmail(
                          email: email.text.trim(),
                        );
                        if (mounted) {
                          setState(
                            () => notice =
                                'If that account exists, check your email for reset instructions.',
                          );
                        }
                      }),
                child: const Text('Forgot password?'),
              ),
            ),
          if (register) const SizedBox(height: Mechi.pad),
          ActionButton(
            register ? 'Create account' : 'Sign in',
            busy ? null : () => _run(emailAuth),
          ),
          if (!register) ...[
            const Padding(
              padding: EdgeInsets.symmetric(vertical: Mechi.gap),
              child: Row(
                children: [
                  Expanded(child: Divider(color: Mechi.line)),
                  Padding(
                    padding: EdgeInsets.symmetric(horizontal: Mechi.gap),
                    child: Text('Or sign in with'),
                  ),
                  Expanded(child: Divider(color: Mechi.line)),
                ],
              ),
            ),
            ActionButton(
              'Use phone',
              busy ? null : () => changeForm(usePhone: true),
              secondary: true,
            ),
            const SizedBox(height: Mechi.gap),
          ],
        ],
      );
    }
    if (stage == SessionStage.verification) {
      actions.add(
        const InformationNotice(
          'Open the verification link in your email, then continue.',
        ),
      );
      button('I verified my email', controller.retry);
      button('Send verification email', () async {
        await controller.auth.currentUser?.sendEmailVerification();
        if (mounted) {
          setState(
            () => notice = 'Check your email for the verification link.',
          );
        }
      }, secondary: true);
      return WelcomeAuthentication(
        title: 'Verify your email',
        description:
            'Confirm your email address to finish creating your account.',
        footerPrompt: null,
        footerAction: 'Sign out',
        onFooterAction: busy ? null : () => _run(controller.signOut),
        children: [...feedback, ...actions],
      );
    } else if (choosing) {
      for (final role in [AccountRole.driver, AccountRole.mechanic]) {
        final label = role == AccountRole.driver ? 'Driver' : 'Mechanic';
        if (account?.contexts.any((context) => context.role == role) == true) {
          button(label, () => controller.select(role));
        } else {
          button(
            'Enrol as $label',
            () async => setState(() => enrolment = role),
          );
        }
      }
      if (enrolment == AccountRole.driver) {
        actions.add(
          MechiFormField(
            controller: firstName,
            label: 'First name',
            maxLength: 80,
          ),
        );
        actions.add(
          MechiFormField(
            controller: lastName,
            label: 'Last name',
            maxLength: 80,
          ),
        );
        button(
          'Save Driver role',
          () => controller.enrol(AccountRole.driver, {
            'firstName': firstName.text.trim(),
            'lastName': lastName.text.trim(),
          }),
        );
      } else if (enrolment == AccountRole.mechanic) {
        actions.add(
          MechiFormField(
            controller: workshop,
            label: 'Display name',
            maxLength: 100,
          ),
        );
        button(
          'Save Mechanic role',
          () => controller.enrol(AccountRole.mechanic, {
            'displayName': workshop.text.trim(),
          }),
        );
      }
      button('Sign out', controller.signOut, secondary: true);
    } else if (mechanic) {
      actions.add(
        InformationNotice(
          'Mechanic verification: ${session.role?.verificationStatus?.name ?? 'pending'}. Mechanic operations are unavailable in this release.',
        ),
      );
      button('Choose role', () async => controller.chooseRole());
      button('Sign out', controller.signOut, secondary: true);
    } else if (stage == SessionStage.restricted ||
        stage == SessionStage.retry ||
        stage == SessionStage.failed) {
      actions.add(
        InformationNotice(
          stage == SessionStage.restricted
              ? 'Your Mechi account is restricted. Contact support if you need help.'
              : 'Your account could not be loaded.',
        ),
      );
      button('Retry', controller.retry);
      button('Sign out', controller.signOut, secondary: true);
    } else {
      actions.add(
        const ContentSkeleton(
          label: 'Connecting to Mechi…',
          layout: SkeletonLayout.form,
        ),
      );
    }

    return Screen(
      title: choosing
          ? 'Choose role'
          : mechanic
          ? 'Mechanic onboarding'
          : 'Mechi account',
      children: [
        const Center(child: MechiLogo(height: 42)),
        if (error != null || session.failure != null)
          InformationNotice(error ?? session.failure!.message),
        if (notice != null) InformationNotice(notice!),
        ...actions,
      ],
    );
  }
}
