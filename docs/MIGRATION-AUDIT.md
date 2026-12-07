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

## Migration status: partial static application

The static entry at `my-website/index.html` boots `src/core/app.js`, which wires the router, style manager, page manager, lifecycle, logger and error handler. Migrated UI routes are authentication, dashboard, announcements, raffle, crypto income and referrals. The shared bottom navigation is assembled from one component. Authenticated routes currently require the legacy session API; Firebase access control still needs a secure integration independent of client-side navigation guards.

Dashboard finance values are explicitly shown as unavailable because they are not wired to a data source. The legacy raffle page had no purchase handler and the crypto page had no working balance calculation or purchase handler; the migrated screens do not invent transactions. The raffle draw and referral earnings ticker were already random browser-generated simulations and are now labelled as such. The crypto market WebSocket is ported with cleanup on unmount. Announcements use the existing `broadcasts` query through a lazy centralized Firebase client. No real Firebase, session or payment operation was exercised during this migration.

AI models/investment writes, account, utilities, withdrawals, transaction history, payment forms and crypto confirmation remain on the legacy implementation. Legacy navigation remains for AI and account. The existing server and original HTML have **not** been removed; there are multiple HTML files in the repository. `npm run build` generates a separate artifact with a single `index.html` and no server, but it is not a complete site without the remaining migration and external backend. The GitHub Pages workflow is manual only and has not been run or deployed.

Local Node tests cover routing, build configuration and page transitions. Chromium smoke tests cover the migrated UI, mock API responses, a mock Firestore SDK and mock WebSocket, direct hash navigation, failure screens and cleanup. They are not evidence that authentication, Firestore rules, market feeds, money movement or external payment services work. The `my-website/README.md` contains setup and the exact outstanding work.
