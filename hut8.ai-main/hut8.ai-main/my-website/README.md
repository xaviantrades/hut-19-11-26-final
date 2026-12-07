# HUT 8 AI — static migration in progress

The new browser entry point is `index.html`; `npm run build` produces a static `dist/` with exactly one HTML document and no server. **This is not yet a complete replacement for the original site.** The original HTML and Express backend remain in the repository so unmigrated features are not deleted.

## Implemented routes

| Hash route | Current status |
| --- | --- |
| `#/` and `#/auth` | Sign-up/login UI, using the legacy session API |
| `#/dashboard` | Dashboard layout, shared navigation, message popup and wave; financial totals are not connected |
| `#/chats` | Announcements subscribed from Firestore `broadcasts`, ordered by `createdAt` descending |
| `#/raffle` | Card selection and simulated browser-local draw; the original page had no purchase handler, so purchasing is unavailable |
| `#/bitcoin-income` | Binance WebSocket ticker and selection popup; balance, investment calculation and purchasing are not connected |
| `#/account/referrals` | Referral UI, copy/share and **simulated**, randomly generated earnings ticker |

Protected routes check the legacy `/api/me` session and fail closed. A frontend route check does not secure data: use Firebase Security Rules and trusted backend authorization. AI, account, utilities, transaction history, crypto confirmation and payment forms are **not migrated**; navigation to the AI and account screens uses the configured legacy site. Their existing code has been preserved. The referral page's back button also goes to the legacy account page.

## Build and preview

```sh
npm test
npm run build
cd dist && python3 -m http.server 8000 --bind 0.0.0.0
```

Open the server URL. A static server **does not implement the login API**. The default local configuration uses the current origin; configure `src/config/app-config.js` for a separate API and legacy site, or set the environment variables below during the build. Without a working session API, protected routes are inaccessible. A cross-origin session requires compatible CORS and cookie attributes and may be affected by third-party-cookie restrictions. The checked-in legacy server is not configured for cross-origin requests.

## GitHub Pages (manual, partial deployment)

The repository workflow `.github/workflows/deploy.yml` runs only on manual dispatch to avoid replacing a working site automatically. Enable GitHub Pages with **GitHub Actions** as the source, then configure:

* Repository secrets: `FIREBASE_API_KEY`, `FIREBASE_AUTH_DOMAIN`, `FIREBASE_PROJECT_ID`, `FIREBASE_STORAGE_BUCKET`, `FIREBASE_MESSAGING_SENDER_ID`, `FIREBASE_APP_ID`; optional `FIREBASE_MEASUREMENT_ID`.
* Repository variables: `SESSION_API_ORIGIN` and `LEGACY_SITE_ORIGIN`, each a plain HTTPS origin for the trusted services.

The build validates these values and generates browser configuration inside the artifact. **Firebase web config becomes public when deployed**; it is not a security boundary. Never supply Admin SDK credentials or service-account keys. The local build without environment variables uses the existing checked-in Firebase web configuration. The static artifact includes the legacy images and the CSS required by migrated screens, but no backend or legacy HTML. Migrated routes use hash URLs and support a repository subpath.

This workflow has not been run on GitHub or deployed; it cannot make unfinished pages, authentication or payments work. Do not replace the production site until the remaining migration and backend integration are validated.

## Tests and limitations

`npm test` uses Node's built-in test runner. Optional `tests/browser-smoke.cjs` requires `playwright-core`, a Chromium executable, and a running static server:

```sh
CHROMIUM_EXECUTABLE_PATH=/path/to/chromium HUT8_TEST_URL=http://127.0.0.1:8000/ node tests/browser-smoke.cjs
```

The browser test mocks the session API, Firestore SDK, and Binance WebSocket. It does **not** exercise real credentials, Firestore rules, financial transactions, or external services. See `../../../docs/MIGRATION-AUDIT.md` for the original dependency map and unresolved security and migration work.
