# Mechi

Mechi is a Flutter driver application for automotive assistance. Phase 04 connects Firebase authentication, driver profiles, emergency contacts and the vehicle garage to the backend. The disconnected design prototype remains available for local testing.

## Run

Install Flutter stable 3.50.1 or a compatible Flutter release, then set up Xcode with an iOS simulator or Android Studio with an Android SDK and emulator.

```sh
flutter doctor -v
flutter pub get
flutter devices
flutter run -d <device-id> --dart-define-from-file=<environment-defines.json>
```

Select a simulator or emulator ID from `flutter devices`. To launch an Android emulator first, use `flutter emulators` and `flutter emulators --launch <id>`. On macOS, start an iOS device in Simulator through Xcode. This project uses Flutter’s Swift Package Manager integration on iOS.

See [driver integration and simulator setup](docs/PHASE_04_DRIVER_INTEGRATION.md) for the required defines, backend startup and offline behaviour.

## Install on a physical iPhone

Pair the iPhone with this Mac and enable Developer Mode on the phone. Open `ios/Runner.xcworkspace` in Xcode, select **Runner → Signing & Capabilities**, and use automatic signing with your Apple development team. Select the iPhone as the run destination so Xcode can register it and create a provisioning profile. [Apple device setup](https://developer.apple.com/documentation/xcode/running-your-app-on-simulated-or-physical-devices) · [Developer Mode](https://developer.apple.com/documentation/xcode/enabling-developer-mode-on-a-device/)

Once the device is provisioned, build and install Mechi from the repository root. Use the physical device ID shown by `flutter devices`.

```sh
flutter pub get
flutter devices
flutter run --release -d <iphone-device-id> --dart-define-from-file=<live-defines.json>
```

Release mode lets you launch the installed app from its Home Screen on later runs.

## Verify

```sh
dart format .
flutter analyze
flutter test
flutter test integration_test/customer_journey_test.dart -d <device-id> \
  --dart-define=MECHI_ENV=development --dart-define=MECHI_FIXTURES=true
flutter build ios --simulator
flutter build apk --debug
```

Goldens use a 390 × 844 logical viewport with the locally bundled fonts. Regenerate them with `flutter test --update-goldens` after reviewing intentional visual changes.

## Disconnected demo

Run a local debug build with MECHI_ENV=development and MECHI_FIXTURES=true. Choose Request assistance, select a problem and an example Harare location, then open a mechanic’s profile and accept the itemized quote. Use the simulation controls to advance arrival and repair. Review and confirm completion, choose a payment method, and open the receipt. Submit a rating and revisit the job in Job history.

See the [demo guide](docs/PROTOTYPE_DEMO_GUIDE.md), [architecture](docs/architecture/ARCHITECTURE.md), [design system and component catalogue](docs/design-system/README.md), [reference mapping](docs/design-system/REFERENCE_MAPPING.md), and [implementation report](docs/IMPLEMENTATION_REPORT.md).

The map is schematic. Job tracking runs on explicit demo controls. Payments, identity verification, dispatch, and communications require production integrations. Demo records and preferences live on the device and are suitable only for fictional data.

## Mechi Web

The independent Next.js website and workspaces live in [web-app/](web-app/README.md). Start the local preview on port 3100 with `npm --prefix web-app run dev -- --port 3100`.
