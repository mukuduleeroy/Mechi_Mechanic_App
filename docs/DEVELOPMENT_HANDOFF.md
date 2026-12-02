# Mechi development handoff

## Baseline

The Flutter checkout is `mechi-app`. Its baseline before this handoff was `998412f` on `main`, with the connected mobile implementation introduced at `a0450b6` and four follow-up authentication commits. The backend is a separate checkout at `../mechi-backend`. Its initial local commit is `35bc652`, and it has no configured remote. The last confirmed frontend push in this session was `a0450b6`. Check the remote and branch history before publishing later commits.

This work covered Phase 07.1 operations and a subsequent mobile-only welcome and authentication update. Phase 08 and Phase 07.2 backend work are outside this baseline. Use [the design system catalogue](design-system/README.md) and [brand assets](design-system/VEHICLE_AND_BRAND_ASSETS.md) before editing UI. The current implementation takes precedence over older video frames and screenshots.

## Welcome and authentication

| Area | Current implementation |
| --- | --- |
| Startup | [lib/main.dart](../lib/main.dart) owns configuration. [MechiApp](../lib/app/mechi_app.dart) owns redirects and presents the splash on cold launch for connected and welcome-preview builds. The welcome hold starts after the first frame. |
| Shared layout | [welcome_layout.dart](../lib/features/account/welcome_layout.dart) owns the navy hero, upper-left mark, silver Corolla overlap, rounded white panel, scrolling form and footer. The auth modes supply copy, fields and actions to this one layout. |
| Branding | [mechi-welcome-mark.png](../assets/branding/mechi-welcome-mark.png) is the transparent orange-and-navy symbol generated from the supplied Mechi reference. Keep the faint, wide white radial fade behind it. The iOS native [WelcomeLogo](../ios/Runner/Assets.xcassets/WelcomeLogo.imageset/) uses the same PNG. Keep both copies in sync and preserve the separate full-colour lockup used elsewhere. |
| Sign In | Email, password with visibility toggle, Forgot password, Sign In, Use Phone, and Sign Up. Signing out through the existing session flow returns to the signed-out view. |
| Sign Up | Name, Email, Contact number, Password, and Confirm password. The form checks name, phone format and matching passwords. The name is submitted as the Firebase display name. Contact entry is unverified and stays in the form state for reuse in the phone flow. |
| Phone and verification | Use Phone initially shows the mobile number. After code delivery it shows the verification-code field. Email verification also shares the welcome layout. [AccountScreen](../lib/features/account/account_screen.dart) owns these modes and [SessionController](../lib/features/account/session.dart) owns Firebase authentication and role routing. |

For future changes, compose the existing welcome layout and shared `MechiFormField`. Keep authentication callbacks in the account and session layers, preserve the verification boundary for contact numbers, and avoid broad theme changes. The [earlier video-comparison screenshots](screenshots/welcome/) predate the latest transparent mark and expanded sign-up form.

## Build modes and device installation

- **Connected simulator** uses the development API at `http://127.0.0.1:3000/api/v1`, Firebase project `demo-mechi-dev` and the loopback Auth Emulator. The isolated integration runs use the test project and ports described in [driver integration](PHASE_04_DRIVER_INTEGRATION.md).
- **Live Firebase on the iPhone simulator** uses an iOS debug build with `MECHI_ENV=staging` and `MECHI_API_URL=http://127.0.0.1:3001/api/v1`. Start the backend with `MECHI_ENV_FILE=.env.live npm run start:dev` and omit the Auth Emulator and preview flags from Flutter. This loopback URL is available to iOS debug builds. Release builds require HTTPS.
- **Physical iPhone welcome preview** builds the normal `lib/main.dart` with `MECHI_WELCOME_PREVIEW=true`. It opens the splash and shared forms without contacting Firebase. Demo Sign Up and Sign In lead to the role chooser. Driver uses the existing offline workspace, and Mechanic uses the preview workspace in `lib/features/mechanic/demo_workspace.dart` with local availability and empty jobs. Demo sign-in does not verify credentials, and credentials are neither stored nor sent. The session resets when the app process exits. Password reset and phone verification still require connected authentication. The last preview was installed on the iPhone 14 Pro Max.
- **Connected device release** uses the generated FlutterFire options for `mechi-app-fd87f`. Set `MECHI_ENV` to `staging` or `production` and `MECHI_API_URL` to that environment's HTTPS base URL ending in `/api/v1`. Omit the emulator, fixture and preview flags. The backend must verify Firebase tokens in live mode for the same project. Use a verified email account to test profile bootstrap.
- **Private iPhone staging on Wi-Fi** can use an HTTPS API on the Mac's private IPv4 address. Provide `MECHI_STAGING_CA_PEM` only in that iOS staging build, as the base64-encoded PEM public CA certificate. The API certificate must match the private IP. Keep private keys on the Mac. The phone must be on the same network and allow Mechi local-network access.
- **Disconnected prototype** uses `MECHI_FIXTURES=true` in a local debug build. Keep it separate from the device welcome preview and connected authentication.

Regenerate Flutter’s Xcode configuration before building because Xcode can reuse the previous `DART_DEFINES`. For the preview, use:

```sh
flutter build ios --release --config-only --no-pub --target lib/main.dart \
  --dart-define=MECHI_WELCOME_PREVIEW=true
```

Then build and sign the `Runner` Release scheme for the connected iPhone. Verify the app signature before installing. iOS may deny a remote launch while the phone is locked. Keep build configuration, live credentials and emulator data out of commits.

## Phase 07.1 integration boundaries

The existing implementation covers scoped live tracking and stale/recovery states, native navigation and verified-contact actions, backend-derived appointment windows, scheduled activation, cancellation recovery, failed service, disputes, and durable notifications. REST holds authoritative state, Socket.IO signals changes and cursor recovery, and existing idempotency and availability constraints protect mutations.

See [mobile Phase 07 integration](PHASE_07_JOB_INTEGRATION.md) and the backend report at `../mechi-backend/docs/development/PHASE_07_RESULTS.md` for contracts, fixtures and verification. Phase 07 remains NO-GO for full local and production sign-off. Remaining work includes recurring availability, proactive overrun handling, broader outage coverage, live maps and push, and connected verification on physical hardware. A physical welcome preview does not establish backend or provider readiness.

## Before the next change

1. Check both worktrees and the intended branch. Keep reference-media edits under `docs/refrences/` out of unrelated feature commits.
2. Use `lib/main.dart` for interactive builds. Keep integration targets explicit and restore the normal target after test executions.
3. For auth UI, run `flutter analyze` and `flutter test`, and use `test/welcome_authentication_test.dart` for focused checks. The last full suite passed 52 tests after adding the five sign-up fields. Static analysis and the three focused tests also passed after the transparent-mark update.
4. Use `integration_test/emulator_identity_test.dart` with the isolated test API and Auth Emulator for connected auth work. The iOS journey passed with the five-field signup, valid and invalid email sign-in, identity bootstrap and sync, session revocation, password reset and phone verification.
5. Review fresh splash and form captures before claiming visual parity. Keep local preview checks separate from verification of live Firebase and backend behavior.

### Local Firebase build files

Before building from a fresh checkout, generate Firebase app configuration
locally for your authorized Mechi project. The existing iOS bundle ID and
Android application ID are both `com.mechi.mechi`.

```sh
flutterfire configure --project=mechi-app-fd87f --platforms=ios,android
```

Verify that `lib/firebase_options.dart`, `ios/Runner/GoogleService-Info.plist`
and `android/app/google-services.json` are present. Restore them from private
build configuration when running CI. Keep local environment files, Firebase
Admin credentials and Apple signing keys outside version control.
