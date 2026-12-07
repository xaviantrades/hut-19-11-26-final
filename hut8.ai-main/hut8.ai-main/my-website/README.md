# HUT 8 AI — migration in progress

The new static entry point is `index.html`. It currently renders the original sign-up/login screen as a JavaScript page and has a hash-routed not-found page. The existing protected dashboard and other pages have **not** been migrated. After login the new screen redirects to the legacy `/dashboard` on the configured legacy site. The original Express site and HTML are retained until replacements can be verified.

## Preview

From this directory, use any static file server, for example:

```sh
python3 -m http.server 8000 --bind 0.0.0.0
```

Open `http://localhost:8000/`. A static file server **does not implement login**. The screen requires a compatible, trusted session API (`/api/me`, `/api/signup`, `/api/login`, `/api/logout`) and the legacy dashboard service. `src/config/app-config.js` defaults to same-origin requests like the original. For a separately hosted API and dashboard, set `apiOrigin` and `legacySiteOrigin` to their HTTPS origins. Cross-origin cookies require a compatible backend CORS policy, cookie attributes, and browser support; simply setting an origin is not enough, particularly when third-party cookies are blocked. No credentials belong in this public config. The checked-in legacy server was not changed to support cross-origin requests. **Do not deploy this partial app as a replacement for the existing site.**

## Checks

```sh
npm test
```

These tests use Node's built-in test runner and mocks; they do not require installing the server dependencies. An optional real-browser test (`tests/browser-smoke.cjs`) requires `playwright-core`, a compatible Chromium executable, and a running static server. For example, if `playwright-core` is installed locally:

```sh
CHROMIUM_EXECUTABLE_PATH=/path/to/chromium HUT8_TEST_URL=http://127.0.0.1:8000/ node tests/browser-smoke.cjs
```

The browser test mocks session API responses and the legacy dashboard; it does not test real login, Firebase, or payments. See `../../../docs/MIGRATION-AUDIT.md` for the dependency map and remaining migration gates.
