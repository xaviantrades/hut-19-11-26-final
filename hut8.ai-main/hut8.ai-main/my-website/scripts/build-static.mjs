import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';

// Only browser-safe files are copied. In particular, never ship server.js,
// service-account credentials, node_modules, or the old HTML documents.
const root = resolve(import.meta.dirname, '..');
const out = join(root, 'dist');
const required = process.argv.includes('--require-config');
const firebaseFields = {
  apiKey: 'FIREBASE_API_KEY', authDomain: 'FIREBASE_AUTH_DOMAIN', projectId: 'FIREBASE_PROJECT_ID',
  storageBucket: 'FIREBASE_STORAGE_BUCKET', messagingSenderId: 'FIREBASE_MESSAGING_SENDER_ID', appId: 'FIREBASE_APP_ID'
};
const firebase = Object.fromEntries(Object.entries(firebaseFields).map(([key, env]) => [key, process.env[env] || '']));
const configured = Object.values(firebase).filter(Boolean).length;
if ((configured && configured !== Object.keys(firebaseFields).length) || (required && !configured)) {
  throw new Error('All Firebase web configuration values are required together');
}
if (process.env.FIREBASE_MEASUREMENT_ID) firebase.measurementId = process.env.FIREBASE_MEASUREMENT_ID;
function origin(name) {
  const value = process.env[name] || '';
  if (required && !value) throw new Error(`${name} must be configured before deployment`);
  if (!value) return '';
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
    throw new Error(`${name} must be a plain HTTPS origin`);
  }
  return url.origin;
}
const apiOrigin = origin('SESSION_API_ORIGIN');
const legacySiteOrigin = origin('LEGACY_SITE_ORIGIN');
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
for (const path of ['index.html', 'src', 'public/wave-background.css', 'protected/wave-background.css',
  'protected/popUpstyle.css', 'protected/allpoups.css', 'protected/btcincom.css', 'protected/images']) {
  const source = join(root, path), destination = join(out, path);
  mkdirSync(resolve(destination, '..'), { recursive: true });
  cpSync(source, destination, { recursive: true });
}
if (configured) writeFileSync(join(out, 'src/config/firebase-config.js'), `// Public Firebase web configuration.\nexport const firebaseConfig = Object.freeze(${JSON.stringify(firebase, null, 2)});\n`);
writeFileSync(join(out, 'src/config/app-config.js'), `// Browser-visible configuration.\nexport const appConfig = Object.freeze(${JSON.stringify({ debug: false, apiOrigin, legacySiteOrigin }, null, 2)});\n`);
console.log('Built static site in dist/ (one HTML entry point).');
