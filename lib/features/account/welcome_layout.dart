import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

import '../../core/design_system/design_system.dart';

const _glow = RadialGradient(
  colors: [Mechi.navy, Color(0xff080e1e)],
  radius: .82,
);

const _systemBars = SystemUiOverlayStyle.light;

class _WelcomeMark extends StatelessWidget {
  const _WelcomeMark(this.size);

  final double size;

  @override
  Widget build(BuildContext context) => SizedBox.square(
    dimension: size,
    child: Stack(
      clipBehavior: Clip.none,
      fit: StackFit.expand,
      children: [
        Positioned.fill(
          child: OverflowBox(
            minWidth: size * 1.6,
            maxWidth: size * 1.6,
            minHeight: size * 1.6,
            maxHeight: size * 1.6,
            child: DecoratedBox(
              decoration: BoxDecoration(
                gradient: RadialGradient(
                  colors: [
                    Mechi.white.withValues(alpha: .24),
                    Mechi.white.withValues(alpha: .10),
                    Colors.transparent,
                  ],
                  stops: const [0, .48, 1],
                ),
              ),
            ),
          ),
        ),
        const Image(
          image: AssetImage(MechiAssets.welcomeMark),
          fit: BoxFit.contain,
          semanticLabel: 'Mechi',
        ),
      ],
    ),
  );
}

class WelcomeSplash extends StatelessWidget {
  const WelcomeSplash({super.key});

  @override
  Widget build(BuildContext context) => AnnotatedRegion<SystemUiOverlayStyle>(
    value: _systemBars,
    child: const DecoratedBox(
      decoration: BoxDecoration(gradient: _glow),
      child: Center(
        child: Stack(
          clipBehavior: Clip.none,
          alignment: Alignment.center,
          children: [
            _WelcomeMark(132),
            PositionedDirectional(
              start: 137,
              bottom: 17,
              child: SizedBox(
                width: 35,
                height: 1,
                child: ColoredBox(color: Color(0xff4d88c6)),
              ),
            ),
          ],
        ),
      ),
    ),
  );
}

class WelcomeAuthentication extends StatelessWidget {
  const WelcomeAuthentication({
    super.key,
    required this.children,
    required this.onFooterAction,
    this.title = 'Welcome to Mechi',
    this.description = 'Sign in for roadside assistance and mechanic services.',
    this.footerPrompt = 'Don’t have an account?',
    this.footerAction = 'Sign up',
  });

  final List<Widget> children;
  final VoidCallback? onFooterAction;
  final String title, description, footerAction;
  final String? footerPrompt;

  @override
  Widget build(BuildContext context) => AnnotatedRegion<SystemUiOverlayStyle>(
    value: _systemBars,
    child: Scaffold(
      backgroundColor: Mechi.white,
      body: LayoutBuilder(
        builder: (context, constraints) {
          final screenHeight = MediaQuery.sizeOf(context).height;
          final top = MediaQuery.paddingOf(context).top;
          final width = constraints.maxWidth;
          final heroHeight = (screenHeight * .27).clamp(top + 114, 290.0);
          final vehicleWidth = (width * .53).clamp(0.0, 280.0);
          final text = Theme.of(context).textTheme;
          return CustomScrollView(
            keyboardDismissBehavior: ScrollViewKeyboardDismissBehavior.onDrag,
            slivers: [
              SliverToBoxAdapter(
                child: SizedBox(
                  height: heroHeight + Mechi.sheetRadius,
                  child: Stack(
                    children: [
                      Positioned.fill(
                        child: DecoratedBox(
                          decoration: const BoxDecoration(gradient: _glow),
                          child: Align(
                            alignment: AlignmentDirectional.topStart,
                            child: Padding(
                              padding: EdgeInsetsDirectional.only(
                                start: Mechi.pad + Mechi.gap,
                                top: top + Mechi.gap,
                              ),
                              child: const _WelcomeMark(60),
                            ),
                          ),
                        ),
                      ),
                      const PositionedDirectional(
                        bottom: 0,
                        start: 0,
                        end: 0,
                        child: DecoratedBox(
                          decoration: BoxDecoration(
                            color: Mechi.white,
                            borderRadius: BorderRadius.vertical(
                              top: Radius.circular(Mechi.sheetRadius),
                            ),
                          ),
                          child: SizedBox(height: Mechi.sheetRadius),
                        ),
                      ),
                      PositionedDirectional(
                        top: heroHeight - vehicleWidth * .4,
                        end: Mechi.pad,
                        width: vehicleWidth,
                        height: vehicleWidth * .52,
                        child: const Image(
                          image: AssetImage(MechiAssets.welcomeVehicle),
                          fit: BoxFit.contain,
                          semanticLabel: 'Silver Mechi service vehicle',
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              SliverToBoxAdapter(
                child: SafeArea(
                  top: false,
                  bottom: false,
                  child: Center(
                    child: ConstrainedBox(
                      constraints: const BoxConstraints(maxWidth: 480),
                      child: Padding(
                        padding: const EdgeInsets.fromLTRB(
                          Mechi.pad + Mechi.gap,
                          Mechi.pad,
                          Mechi.pad + Mechi.gap,
                          Mechi.gap,
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.stretch,
                          children: [
                            Text(title, style: text.headlineMedium),
                            const SizedBox(height: Mechi.gap),
                            Text(description),
                            const SizedBox(height: Mechi.pad),
                            ...children,
                          ],
                        ),
                      ),
                    ),
                  ),
                ),
              ),
              SliverFillRemaining(
                hasScrollBody: false,
                child: SafeArea(
                  top: false,
                  child: Padding(
                    padding: const EdgeInsets.all(Mechi.gap),
                    child: Align(
                      alignment: Alignment.bottomCenter,
                      child: Wrap(
                        alignment: WrapAlignment.center,
                        crossAxisAlignment: WrapCrossAlignment.center,
                        children: [
                          if (footerPrompt case final prompt?) Text(prompt),
                          TextButton(
                            onPressed: onFooterAction,
                            child: Text(footerAction),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              ),
            ],
          );
        },
      ),
    ),
  );
}
