import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const cwd = resolve(import.meta.dirname, '..');
const fields = ['FIREBASE_API_KEY', 'FIREBASE_AUTH_DOMAIN', 'FIREBASE_PROJECT_ID', 'FIREBASE_STORAGE_BUCKET', 'FIREBASE_MESSAGING_SENDER_ID', 'FIREBASE_APP_ID', 'FIREBASE_MEASUREMENT_ID', 'SESSION_API_ORIGIN', 'LEGACY_SITE_ORIGIN'];
const clean = { ...process.env };
fields.forEach(field => delete clean[field]);
const run = (args, extra = {}) => spawnSync(process.execPath, ['scripts/build-static.mjs', ...args], { cwd, env: { ...clean, ...extra }, encoding: 'utf8' });
test('static build has one entry and no backend or private legacy HTML', () => {
  const result = run([]); assert.equal(result.status, 0, result.stderr);
  function files(dir) { return readdirSync(dir, { withFileTypes: true }).flatMap(entry => entry.isDirectory() ? files(resolve(dir, entry.name)) : [resolve(dir, entry.name)]); }
  const output = files(resolve(cwd, 'dist'));
  assert.deepEqual(output.filter(path => path.endsWith('.html')).map(path => path.slice(cwd.length)), ['/dist/index.html']);
  assert.equal(existsSync(resolve(cwd, 'dist/server.js')), false);
  assert.equal(existsSync(resolve(cwd, 'dist/src/pages/protected/chats/page.js')), true);
});
test('deployment build rejects incomplete config and emits validated browser config', () => {
  assert.notEqual(run(['--require-config']).status, 0);
  const config = { FIREBASE_API_KEY: 'example', FIREBASE_AUTH_DOMAIN: 'example.test', FIREBASE_PROJECT_ID: 'example',
    FIREBASE_STORAGE_BUCKET: 'example.test', FIREBASE_MESSAGING_SENDER_ID: '123', FIREBASE_APP_ID: 'example',
    SESSION_API_ORIGIN: 'https://api.example.test', LEGACY_SITE_ORIGIN: 'https://legacy.example.test' };
  assert.notEqual(run(['--require-config'], { ...config, SESSION_API_ORIGIN: 'http://example.test' }).status, 0);
  const result = run(['--require-config'], config); assert.equal(result.status, 0, result.stderr);
  assert.match(readFileSync(resolve(cwd, 'dist/src/config/firebase-config.js'), 'utf8'), /example\.test/);
  assert.match(readFileSync(resolve(cwd, 'dist/src/config/app-config.js'), 'utf8'), /https:\/\/api\.example\.test/);
});
