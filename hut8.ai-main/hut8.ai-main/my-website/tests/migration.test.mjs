import test from 'node:test';
import assert from 'node:assert/strict';
import { createPageManager } from '../src/core/page-manager.js';
import { createSessionApi } from '../src/services/session-api.js';

test('session API preserves server endpoints and sends cookies and JSON', async () => {
  const calls = [];
  const api = createSessionApi({ fetcher: async (path, options) => {
    calls.push({ path, options });
    return { ok: true, status: 200, json: async () => ({ success: true }) };
  }});
  await api.current(); await api.signup('123', 'password123'); await api.login('123', 'password123'); await api.logout();
  assert.deepEqual(calls.map(x => x.path), ['/api/me', '/api/signup', '/api/login', '/api/logout']);
  assert.equal(calls[1].options.credentials, 'same-origin');
  assert.deepEqual(JSON.parse(calls[1].options.body), { phone: '123', password: 'password123' });
  assert.equal(calls[2].options.method, 'POST');
  assert.throws(() => createSessionApi({ apiOrigin: 'http://example.com' }), /HTTPS/);
});

test('session API surfaces invalid responses instead of treating them as logged out', async () => {
  const api = createSessionApi({ fetcher: async () => ({ ok: false, status: 404, json: async () => { throw Error('bad JSON'); } }) });
  await assert.rejects(api.current(), /invalid response \(404\)/);
});

function harness() {
  const roots = [];
  const app = { appendChild(root) { roots.push(root); }, querySelector() { return null; } };
  const document = { title: '', createElement() { return {
    dataset: {}, style: {}, remove() { const i = roots.indexOf(this); if (i >= 0) roots.splice(i, 1); }
  }; } };
  const activeStyles = [];
  const styles = { load: async paths => paths, activate: paths => activeStyles.push(paths) };
  const reported = [];
  const manager = createPageManager({ app, styles, document, globalStyles: ['global'], context: {}, reportError: error => reported.push(error) });
  return { manager, roots, activeStyles, reported, document };
}
function page(id, extra = {}) {
  return { id, title: id, styles: [id], render: () => id, mount() {}, unmount() {}, ...extra };
}
const loader = page => async () => ({ default: page });

test('page manager shows styled page and cleans up old page on transition', async () => {
  const h = harness(); const cleanups = [];
  const first = page('first', { mount({ scope }) { scope.onDispose(() => cleanups.push('scope')); }, unmount() { cleanups.push('page'); } });
  await h.manager.show({ load: loader(first) });
  assert.equal(h.roots.length, 1);
  assert.deepEqual(h.activeStyles.at(-1), ['global', 'first']);
  assert.equal(h.roots[0].style.visibility, '');
  await h.manager.show({ load: loader(page('second')) });
  assert.deepEqual(cleanups, ['page', 'scope']);
  assert.equal(h.roots.length, 1);
  assert.equal(h.roots[0].dataset.page, 'second');
  await h.manager.dispose(); assert.equal(h.roots.length, 0);
});

test('page manager restores previous page and styles if mount fails', async () => {
  const h = harness();
  await h.manager.show({ load: loader(page('first')) });
  await assert.rejects(h.manager.show({ load: loader(page('broken', { mount() { throw Error('failed mount'); } })) }), /failed mount/);
  assert.equal(h.roots.length, 1);
  assert.equal(h.roots[0].style.visibility, '');
  assert.deepEqual(h.activeStyles.at(-1), ['global', 'first']);
});

test('a superseded asynchronous page cannot overwrite a later route', async () => {
  const h = harness(); let release;
  await h.manager.show({ load: loader(page('first')) });
  const slow = h.manager.show({ load: async () => { await new Promise(resolve => { release = resolve; }); return { default: page('slow') }; } });
  await new Promise(resolve => setImmediate(resolve));
  const fast = h.manager.show({ load: loader(page('fast')) });
  release();
  assert.equal(await slow, false); assert.equal(await fast, true);
  assert.equal(h.roots.length, 1); assert.equal(h.roots[0].dataset.page, 'fast');
});

test('protected route checks the server session and fails closed', async () => {
  const { requireSession } = await import('../src/core/route-guard.js');
  assert.equal(await requireSession({ current: async () => ({ ok: false, status: 401, data: { authenticated: false } }) }), false);
  assert.equal(await requireSession({ current: async () => ({ ok: true, status: 200, data: { authenticated: true } }) }), true);
  assert.equal(await requireSession({ current: async () => ({ ok: true, status: 200, data: {} }) }), false);
  await assert.rejects(requireSession({ current: async () => ({ ok: false, status: 500, data: {} }) }), /500/);
});
