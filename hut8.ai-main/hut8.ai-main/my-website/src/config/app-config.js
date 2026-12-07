// This application still requires the trusted legacy session API. When hosted
// separately, configure an HTTPS API and a compatible CORS/cookie policy.
// Never put credentials or service-account keys in this public file.
export const appConfig = Object.freeze({
  debug: false,
  apiOrigin: '', // Empty uses the current origin, as the original site did.
  legacySiteOrigin: '' // Empty uses the current origin for the legacy dashboard.
});
