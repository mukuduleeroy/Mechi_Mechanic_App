import 'dart:io';

import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'app/mechi_app.dart';
import 'features/garage/garage_state.dart';
import 'features/account/backend.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  const welcomePreview = bool.fromEnvironment('MECHI_WELCOME_PREVIEW');
  if (welcomePreview) {
    final preferences = await SharedPreferences.getInstance();
    runApp(
      ProviderScope(
        overrides: [preferencesProvider.overrideWithValue(preferences)],
        child: const MechiApp(welcomePreview: true),
      ),
    );
    return;
  }
  late final MechiApi? api;
  const privateStaging = bool.hasEnvironment('MECHI_STAGING_CA_PEM');
  try {
    api = await BackendConfiguration.current.initialize();
  } catch (error) {
    if (privateStaging) {
      stderr.writeln(
        'Mechi staging initialization failed (${error.runtimeType})',
      );
    }
    runApp(const MechiConfigurationUnavailable());
    return;
  }
  final prefs = await SharedPreferences.getInstance();
  if (privateStaging) {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      stderr.writeln('Mechi staging rendered its first frame');
    });
  }
  runApp(
    ProviderScope(
      overrides: [
        preferencesProvider.overrideWithValue(prefs),
        apiProvider.overrideWithValue(api),
      ],
      child: const MechiApp(),
    ),
  );
}
