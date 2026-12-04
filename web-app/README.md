# Mechi Web

The responsive Next.js application lives alongside Flutter in the same repository. Its layouts are grouped under `src/app`, reusable public components under `src/components`, authenticated forms and workspaces under `src/features`, API and Firebase code under `src/lib`, and shared tokens under `src/styles`. Images and fonts are in `public`, and Playwright tests are in `tests`.

## Local development

Use Node.js 24 LTS and npm. The public website also works without Firebase configuration. Port 3100 is used because the existing development API can occupy 3000.

```sh
cd web-app
npm ci
npm run dev -- --port 3100
```

Open [localhost:3100](http://localhost:3100). For local emulator sign-in, set these variables in your ignored `.env.local` file.

```dotenv
NEXT_PUBLIC_MECHI_API_URL=http://localhost:3101/api/v1
NEXT_PUBLIC_FIREBASE_PROJECT_ID=demo-mechi-dev
NEXT_PUBLIC_FIREBASE_API_KEY=<emulator-only-placeholder>
NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_URL=http://localhost:9099
```

 For connected workspaces, start the existing PostgreSQL and Redis development services, then run the existing Firebase Auth emulator and a web-specific local API process from the backend checkout. Use the development database and its existing migrations.

```sh
# Backend shell 1
npx firebase emulators:start --only auth --project demo-mechi-dev

# Backend shell 2
MECHI_ENV_FILE=.env PORT=3101 CORS_ALLOWED_ORIGINS=http://localhost:3100 npm run start:dev
```

The Firebase project must match on web, emulator, and API. To use live Firebase later, register a **Web app** in the existing Firebase project, configure its public client settings in `.env.local`, remove `NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_URL`, and allow only the actual web origin in Firebase and the API. Public `NEXT_PUBLIC_*` variables are visible to the browser. Keep Admin credentials in the backend environment. Use HTTPS for remote APIs. This change requires no backend source edits.

```sh
npm run build
npm run lint
npm run typecheck
npm test                                             # Chrome installed locally
MECHI_WEB_EMULATOR_E2E=true npm test                  # with emulator and API running
npm run screenshots                                  # with web preview running
```

The opt-in emulator test creates a synthetic verified email account, enrolls it in both roles, saves a test vehicle, and verifies sign-out and sign-in. Run it only against the local development services.

## Routes and capabilities

- Public: `/`, `/services`, `/services/breakdown-assistance`, `/services/vehicle-servicing`, `/services/diagnostics`, `/drivers`, `/mechanics`, `/how-it-works`, `/safety`, `/about`, `/contact`, `/help`, `/privacy`, `/terms`.
- Authentication: `/login`, `/register`. Firebase handles email and password, email verification and password reset. Existing Mechi endpoints handle account bootstrap, verified identity sync, role enrolment, role selection and session revocation.
- Driver: `/app/driver`, `/app/driver/vehicles`, `/app/driver/requests`, `/app/driver/history`, `/app/driver/profile`. Vehicle add and edit, profile updates, and request and history reads use the existing API.
- Mechanic: `/app/mechanic`, `/app/mechanic/onboarding`, `/app/mechanic/verification`, `/app/mechanic/services`, `/app/mechanic/availability`, `/app/mechanic/profile`. The web app supports profile and qualification entry, verification status, service and area selection, and going offline. Mobile handles evidence uploads, application submission and location-based dispatch.
- `/app` opens the role chooser. Firebase state and the API's granted roles gate the workspace, and the backend authorizes each private request using the Firebase ID token. Dispatch, tracking, mobile-money payments, reviews, and app store downloads are outside the web pilot. Privacy, terms and support pages describe local preview status until public content is approved.

## Design and assets

| Web CSS tokens | Flutter source |
| --- | --- |
| `--navy`, `--ink`, `--hero`, `--canvas`, `--pale`, `--paper`, `--line`, `--error`, `--muted`, `--scrim` | Identically named Mechi foundation colors |
| Inter and IBM Plex Mono | The same fonts bundled under `assets/fonts` |
| `--pad`, `--gap`, `--item-gap`, `--control`, `--compact` | `Mechi.pad`, `gap`, `pageItemGap`, `controlHeight`, `compactControlHeight` |
| `--radius`, `--sheet-radius`, `--control-radius`, `--pill` | Mechi card, sheet, input, and pill geometry |
| `--motion` | 300 ms ease-out cubic, with reduced-motion support |
| Page widths, responsive gutters, and menu shadow | Browser adaptations in the shared stylesheet |

The homepage follows the [Mechi Motion Edition reference](../docs/design/mechi-motion-website.html). See the [motion implementation and verification notes](../docs/design/MECHI_WEB_MOTION_IMPLEMENTATION.md) for the homepage components, motion behavior and screenshot sources. The earlier Figma-layout work remains in the checkout.

- `garage.jpg` · [Source](https://images.unsplash.com/photo-1486262715619-67b85e0b08d3)
- `service.jpg` · [Source](https://images.unsplash.com/photo-1487754180451-c456f719a1fc)
- `car.jpg` · [Source](https://images.unsplash.com/photo-1492144534655-ae79c964c9d7)
- `team.jpg` · [Source](https://images.unsplash.com/photo-1530046339160-ce3e530c7d2f)

To regenerate the phone screens from the Flutter widgets, run this from the repository root.

```sh
flutter test test/support/capture_web_previews.dart
```

The frame uses the iPhone 14 Pro Max body and display proportions. [Apple iPhone 14 Pro Max specifications](https://support.apple.com/en-us/111846)

Screenshots: [Desktop](../docs/screenshots/web-app/homepage-desktop.jpg) · [Mobile](../docs/screenshots/web-app/homepage-mobile.jpg)
