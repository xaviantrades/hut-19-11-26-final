import test from 'node:test';
import assert from 'node:assert/strict';
import { parseHash, createRouter } from '../src/core/router.js';
import { createLifecycle } from '../src/core/lifecycle.js';
import { createStyleManager } from '../src/core/style-manager.js';
import { createLogger } from '../src/core/logger.js';
import { createErrorHandler } from '../src/core/error-handler.js';

test('hash routes preserve queries and use repository-independent paths', () => {
  assert.equal(parseHash('').path, '/');
  const route = parseHash('#/account/history/?page=2&filter=all');
  assert.equal(route.path, '/account/history');
  assert.equal(route.query.get('page'), '2');
  assert.equal(parseHash('#chats').path, '/chats');
});

function fakeWindow() {
  const listeners = new Map();
  const location = { pathname: '/repo/', search: '?outer=yes', hash: '#/' };
  return {
    location,
    history: Object.fromEntries(['pushState', 'replaceState'].map(method => [method, (_, __, url) => {
      const parsed = new URL(url, 'https://example.test');
      Object.assign(location, { pathname: parsed.pathname, search: parsed.search, hash: parsed.hash });
    }])),
    addEventListener(name, callback) { listeners.set(name, callback); },
    removeEventListener(name) { listeners.delete(name); },
    emit(name) { listeners.get(name)?.(); }
  };
}

test('router handles push, Back/Forward events, duplicate events and unknown routes', async () => {
  const window = fakeWindow();
  const seen = [];
  const errors = [];
  const router = createRouter({ routes: [{ path: '/' }, { path: '/account' }], window,
    onRoute: ctx => seen.push([ctx.path, ctx.query.get('page'), ctx.route?.path]),
    onError: e => errors.push(e) });
  await router.start();
  await router.navigate('/account?page=3');
  assert.equal(window.location.pathname, '/repo/');
  assert.equal(window.location.search, '?outer=yes');
  window.location.hash = '#/missing';
  window.emit('popstate'); window.emit('hashchange');
  assert.deepEqual(seen, [['/', null, '/'], ['/account', '3', '/account'], ['/missing', null, undefined]]);
  assert.equal(errors.length, 0);
  router.stop();
  window.location.hash = '#/'; window.emit('popstate');
  assert.equal(seen.length, 3);
});

test('router exposes staleness and reports failed transitions', async () => {
  const window = fakeWindow();
  const contexts = [];
  const errors = [];
  const router = createRouter({ window, routes: [{ path: '/' }], onRoute(ctx) {
    contexts.push(ctx);
    if (ctx.path === '/bad') throw Error('import failed');
  }, onError: e => errors.push(e.message) });
  await router.start();
  await router.navigate('/bad');
  assert.equal(contexts[0].isCurrent(), false);
  assert.deepEqual(errors, ['import failed']);
  router.stop();
});

test('router rejects duplicate paths and invalid navigation', () => {
  const window = fakeWindow();
  assert.throws(() => createRouter({ window, routes: [{ path: '/' }, { path: '/' }] }), /duplicate/);
  const router = createRouter({ window, routes: [], onRoute() {}, onError() {} });
  assert.throws(() => router.navigate('https://example.com'), /absolute hash route/);
});

test('lifecycle aborts and runs every cleanup in reverse order even when one fails', async () => {
  const scope = createLifecycle();
  const calls = [];
  scope.onDispose(() => calls.push(1));
  scope.onDispose(() => { calls.push(2); throw Error('failure'); });
  scope.onDispose(() => calls.push(3));
  await assert.rejects(scope.dispose(), AggregateError);
  assert.equal(scope.signal.aborted, true);
  assert.deepEqual(calls, [3, 2, 1]);
  await scope.dispose();
  assert.throws(() => scope.onDispose(() => {}), /disposed/);
});

function fakeDocument() {
  const links = [];
  return { baseURI: 'https://example.test/repo/', links,
    createElement() { return { dataset: {}, removed: false, remove() { this.removed = true; } }; },
    head: { appendChild(link) { links.push(link); } } };
}

test('styles load once, stay disabled until activated, and switch without leaking', async () => {
  const doc = fakeDocument();
  const styles = createStyleManager({ document: doc });
  const first = styles.load(['css/shared.css', 'css/one.css']);
  const alsoFirst = styles.load(['css/shared.css']);
  assert.equal(doc.links.length, 2);
  assert.equal(doc.links[0].media, 'not all');
  assert.throws(() => styles.activate([doc.links[0].href]), /not prepared/);
  doc.links.forEach(link => link.onload());
  const urls = await first;
  await alsoFirst;
  styles.activate(urls);
  assert.equal(doc.links[0].media, 'all');
  const second = styles.load(['css/shared.css', 'css/two.css']);
  doc.links[2].onload();
  styles.activate(await second);
  assert.equal(doc.links[0].media, 'all');
  assert.equal(doc.links[1].media, 'not all');
  assert.equal(doc.links[2].media, 'all');
  styles.dispose();
  assert.ok(doc.links.every(link => link.removed));
});

test('failed styles can be retried; disposal rejects pending loads', async () => {
  const doc = fakeDocument();
  const styles = createStyleManager({ document: doc });
  const failure = styles.load(['missing.css']);
  doc.links[0].onerror();
  await assert.rejects(failure, /Failed to load stylesheet/);
  const retry = styles.load(['missing.css']);
  assert.equal(doc.links.length, 2);
  styles.dispose();
  await assert.rejects(retry, /cancelled/);
});

test('logging levels and global error handlers are installable and removable', () => {
  const logs = [];
  const sink = Object.fromEntries(['debug', 'info', 'warn', 'error'].map(k => [k, (...args) => logs.push([k, ...args])]));
  const logger = createLogger({ sink });
  logger.debug('hidden'); logger.info('visible');
  const listeners = new Map();
  const target = { addEventListener: (name, cb) => listeners.set(name, cb), removeEventListener: name => listeners.delete(name) };
  const errors = createErrorHandler(logger, () => '/account');
  const uninstall = errors.install(target);
  listeners.get('unhandledrejection')({ reason: Error('oops') });
  assert.equal(logs.length, 2);
  assert.equal(logs[1][2].route, '/account');
  assert.equal(logs[1][2].message, 'oops');
  uninstall();
  assert.equal(listeners.size, 0);
});
