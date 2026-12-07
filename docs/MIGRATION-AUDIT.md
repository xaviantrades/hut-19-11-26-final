# HUT 8 migration audit and plan

Audit baseline: `78ddae1993ac2c32cf27bdd410e7156ab0551e6e`. This is a migration in progress, not a deployment guide. The running legacy site remains unchanged. Paths below are relative to `hut8.ai-main/hut8.ai-main/my-website/` unless stated otherwise.

## Inventory and page dependencies

The checkout contains 13 HTML documents (12 under my-website, plus `../AIMODELS/ai.html`), 9 CSS paths under my-website, 16 JavaScript paths there (including data files), 12 image assets, and a server. The two wave CSS files and the two wave JS files are byte-for-byte identical. Some CSS and JS may be embedded in HTML or generated in JS; removing a file based only on `<link>` or `<script>` references is unsafe.

| Document / server route | Styles (besides inline) | External scripts (besides inline) | Main responsibility |
| --- | --- | --- | --- |
| `public/index.html` / `/` | `public/wave-background.css` | `public/authication.js`, `public/wave-background.js` | Sign up, login, session check |
| `protected/landing.html` / `/dashboard` | Font Awesome CDN, `popUpstyle.css`, `wave-background.css` | `full-screenlogic.js`, `withdrawals.js`, `firestoreadminlogic.js`, `authication.js`, wave | Dashboard, cards, account overlays, nav |
| `protected/ai.html` | `popUpstyle.css`, wave, `allpoups.css`, `AIMODELS/ai.css` | wave, authication, `AIMODELS/ai.js`, full-screenlogic, withdrawals | AI models and investments |
| `protected/bitcoin-income.html` | `allpoups.css`, wave, `btcincom.css` | `cryptoincome.js`, withdrawals, authication, wave | Bitcoin income |
| `protected/chats.html` | wave | authication, wave; inline Firebase module | Broadcasts |
| `protected/crypto_payment_confirmation.html` | `payment.css` | `firestore-cryp.js`, authication, full-screenlogic, firestoreadminlogic | Crypto payment confirmation |
| `protected/history.html` | inline | withdrawals | History |
| `protected/payment_form_spinner_fixed.html` | inline | firestoreadminlogic | Mobile money payment |
| `protected/raffle.html` | `allpoups.css`, wave | withdrawals, authication, wave | Raffle |
| `protected/reffral.html` | inline | inline | Referrals |
| `protected/signup-login.html` | wave, inline | wave | Alternate authentication UI |
| `protected/user-account.html` | Font Awesome CDN, `allpoups.css`, wave, `UTILITIS/utilities.css`, `styles.css` | full-screenlogic, withdrawals, firestoreadminlogic, authication, `UTILITIS/utilities.js`, wave | Account, deposits, withdrawals, utilities |
| `../AIMODELS/ai.html` | `/wave-background.css` | `/HOME/home.js`, `/images/aiData.js`, `/ACCOUNTUSER/account.js`, `/UTILITIS/utilities.js`, `/wave-background.js`, `/displayLogic.js`, relative `ai.js` | Separate older AI document; several paths are not in checkout. Not served by the current Express route table. |

Styles and scripts in this table under `protected/` are served via `/protected-assets/`, not their physical filesystem paths. Document bodies include malformed/repeated body structure and inline scripts; normalizing them requires testing behavior, not simply copying body children.

The common six-item bottom bar (dashboard, raffle, chats, AI, bitcoin-income, account) appears in landing, raffle, chats, AI, bitcoin-income and account, with per-page active markup and differences. Account links to history, referrals and raffle. Payment flows navigate to account/chats. `signup-login.html` is itself listed as a protected route; it is not the public login page. No standalone utilities HTML exists: utilities are embedded in account. Page-specific `<style>` blocks and JS-generated styles must be inventoried with the target page before consolidation.

## JavaScript and DOM coupling

* `public/authication.js` immediately binds `authTabSignup`, `authTabLogin`, `authSignupForm`, `authLoginForm`, `authSwitchText`, CAPTCHA, messages and field IDs; exposes inline callbacks globally; uses `/api/*` and hard-coded `/dashboard`. It is a separate implementation from `protected/authication.js`.
* `protected/authication.js` also binds auth IDs, uses session endpoints and Firestore, and exports globals. Inspect the original code paths before moving any of them: `signupUser` contains both server signup and a direct `users` read/write path; do not assume these paths are equivalent.
* `withdrawals.js` awaits `/api/user-reference` and a Firestore `users/{userId}` snapshot at module evaluation time and exports user ID and initial balance. `AIMODELS/ai.js` and `UTILITIS/utilities.js` import it. Loading these modules before the DOM or session is ready can block/fail dependent features; snapshot cleanup must be explicitly implemented.
* `AIMODELS/ai.js` uses `List`, `aicat`, `popUp`, `cards`, `.ai-header-content` and data in `images/aiData.js`; it debits `balance` and appends `investments` using `updateDoc`, `increment` and `arrayUnion`.
* `UTILITIS/utilities.js` reads account containers at module evaluation, constructs deposit/withdrawal DOM and handlers, and directly attaches a handler to `deposit-btn`; moving it without lifecycle changes risks missing nodes or duplicate handlers.
* `firestoreadminlogic.js` uses payment form IDs (`paymentForm`, `phone`, `amount`, `payBtn`, `status`, `details`, `reference`, `state`) and balance nodes. `cryptoincome.js`, `full-screenlogic.js`, inline event handlers, timers, and page-specific document-level listeners require per-page tracing during migration. `firestore-cryp.js` transfers a session-stored amount into the confirmation page; despite its name it contains no Firestore calls. `firestore-mm.js` is a multi-step UI script, not Firestore access; it is not directly referenced by the inventoried HTML. `allpoups.js` should likewise not be assumed active merely from its name.
* `wave-background.js` is a classic script and relies on document-wide state. Wave CSS is not scoped despite the legacy `scoped` attribute. Shared styles such as `allpoups.css`, `popUpstyle.css`, `styles.css` and inline page rules overlap; cascade ordering and active breakpoints must be tested before deduplicating.

## Data, authentication and external dependencies

* `server.js` uses Express sessions and Firebase Admin. `/api/signup` creates `users/{encodeURIComponent(trimmed phone)}` with `phone`, SHA-256 `passwordHash`, and `createdAt`; `/api/login` checks this hash and creates an HTTP-only session. `/api/me`, `/api/logout`, `/api/user-reference` and the protected HTML routes depend on this session. There is no Firebase Auth sign-in in this flow. A Firebase web config alone cannot authenticate existing accounts. SHA-256 is not a suitable modern password hashing scheme; any replacement needs a deliberate secure account migration, rate limiting and session design.
* Browser Firestore clients use SDK 12.1.0, 12.16.0, and 10.12.2 (inline chats). The same default app is initialized in multiple modules; versions and config need consolidation with integration testing. Firebase Auth credentials are not established by the Express session, so do not infer that browser Firestore writes are authorized securely. Inspect actual deployed rules and enforce user authorization in a trusted backend or Firebase Rules before moving financial writes.
* `protected/authication.js`: direct `users/{userId}` reads and `setDoc`; signup/login also call session API. `withdrawals.js`: subscribes to `users/{userId}` and creates a `withdrawals` collection reference. `firestoreadminlogic.js`: subscribes to user data and merges `amount: increment(...)` in `users/{userId}`; payment flow requests `/collect-money` and `/payment-status/{ref}` from a Cloudflare Worker. `AIMODELS/ai.js`: updates `users/{userId}` `balance` and `investments`. `chats.html`: subscribes to `broadcasts` ordered by `createdAt` descending. Preserve all existing names and fields until individually verified.
* `UTILITIS/utilities.js` requests `/collect-money` on a separate hard-coded HTTPS IP endpoint. Landing images also use a Supabase public storage host; Font Awesome and Firebase are loaded from CDNs. Availability, CORS, payment verification, certificates and trusted server-side authorization cannot be verified offline. No service-account file is present in the tracked inventory; never deploy `FIREBASE_SERVICE_ACCOUNT_JSON` to a browser.
* The original protected page restriction is enforced by Express before sending HTML. GitHub Pages cannot provide that confidentiality: route guards only protect navigation, and actual sensitive data must be protected by the backend and Security Rules.

## Migration gates

1. Establish a test environment with representative accounts, Firestore rules/data and mock or sandbox payment endpoints. Validate all identified flows and inventory legacy listeners, timeouts and asset URLs per page. No live financial operations should be run without authorization.
2. Decide the trusted identity and API strategy. Either retain an independently hosted compatible session backend and configure same-origin proxy/CORS/cookies for the static frontend, or implement a verified Firebase Auth migration and secured backend for privileged operations. GitHub Pages cannot host Express or reverse proxy `/api`. Preserve account IDs/data and test login, logout, signup and Firestore authorization before retiring the existing backend.
3. Build and test a hash router, error handling, style loading, abortable page lifecycle, and shared navigation in isolation. A CSS transition must prevent unscoped styles from leaking between pages. Avoid executing old scripts as if they were lifecycle-aware modules.
4. Port one page at a time and verify its DOM, styles, event behavior, URLs, data and cleanup against the legacy page. Centralize Firebase only after the individual operations and rules are verified; never expose Admin credentials. Use generated web config (public, not secret once deployed) from CI and document required values.
5. Add GitHub Pages deployment only after the app and its externally hosted backend strategy work at a repository subpath. Test direct hash URLs, refresh, Back/Forward, payment sandbox and error cases. Only then remove legacy documents/server and duplicate CSS.

## Known limits of this audit

Static source inspection is not evidence that login, payments, Firebase operations, CSS or legacy navigation work end to end. The Firebase project, rules, service account, existing user accounts and payment sandbox were not available for this audit; the external service implementations were not inspected. A complete call-graph and page-by-page functional verification remain necessary. Do not interpret this document as a completed migration.

## Migration status: authentication entry point

The new `my-website/index.html` boots `src/core/app.js`. The router, style manager, error handler, lifecycle and new page manager now run in that entry point. It loads a JavaScript-rendered version of the existing public sign-up/login screen on `#/` and `#/auth`, and a not-found page for unknown hashes. The original authentication markup and scoped CSS were extracted into a page module and stylesheet; its wave effect was adapted into a disposable component. Login and signup retain the existing session API contract and currently redirect to the legacy dashboard after login. The old files and server remain unchanged and are still the authoritative production site.

The static preview alone cannot sign in: the trusted session API and legacy dashboard must be available, with an appropriate same-origin or explicitly configured cross-origin cookie/CORS strategy. Firebase is not initialized by the new screen; it remains a dependency of the legacy protected pages. No protected page, financial operation or Firebase integration has been migrated or validated. Do not deploy this partial entry as a replacement site.

`npm test` uses Node's built-in runner. `tests/browser-smoke.cjs` exercises the new UI in Chromium against **mocked** API responses; it also exercises a direct hash URL, navigation, Back/Forward, CSS loading, and the legacy-dashboard handoff. The test was run both at the server root and a nested `/my-website/` path. It does not establish that real authentication, Firebase operations or payments work. Further browser and integration tests with a secure backend and real test accounts are required.
