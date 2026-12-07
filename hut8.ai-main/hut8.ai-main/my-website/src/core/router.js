// Hash paths work when the site is hosted under a GitHub Pages repository prefix.
export function parseHash(hash) {
  const value = (hash || '').replace(/^#/, '') || '/';
  const queryIndex = value.indexOf('?');
  let path = queryIndex < 0 ? value : value.slice(0, queryIndex);
  if (!path.startsWith('/')) path = `/${path}`;
  if (path.length > 1) path = path.replace(/\/+$/, '');
  return { path, query: new URLSearchParams(queryIndex < 0 ? '' : value.slice(queryIndex + 1)) };
}

export function createRouter({ routes, onRoute, onError, window: target = window }) {
  const byPath = new Map();
  for (const route of routes) {
    if (!route.path || !route.path.startsWith('/') || byPath.has(route.path)) {
      throw new Error(`Invalid or duplicate route: ${route.path}`);
    }
    byPath.set(route.path, route);
  }
  let sequence = 0;
  let started = false;
  let lastURL;
  const currentURL = () => `${target.location.pathname}${target.location.search}${target.location.hash}`;
  function onHistoryChange() {
    const url = currentURL();
    if (url === lastURL) return;
    lastURL = url;
    void dispatch();
  }
  async function dispatch() {
    const current = ++sequence;
    const location = parseHash(target.location.hash);
    try {
      await onRoute({ ...location, route: byPath.get(location.path) || null, isCurrent: () => current === sequence });
    } catch (error) {
      if (current === sequence) onError(error, { module: 'router', operation: 'dispatch' });
    }
  }
  function navigate(path, { replace = false } = {}) {
    if (typeof path !== 'string' || !path.startsWith('/') || path.includes('#')) throw new Error('Expected an absolute hash route');
    const url = `${target.location.pathname}${target.location.search}#${path}`;
    target.history[replace ? 'replaceState' : 'pushState'](null, '', url);
    lastURL = currentURL();
    return dispatch();
  }
  function start() {
    if (started) return;
    started = true;
    target.addEventListener('popstate', onHistoryChange);
    target.addEventListener('hashchange', onHistoryChange);
    lastURL = currentURL();
    return dispatch();
  }
  function stop() {
    if (!started) return;
    started = false;
    sequence++;
    target.removeEventListener('popstate', onHistoryChange);
    target.removeEventListener('hashchange', onHistoryChange);
  }
  return { start, stop, navigate };
}
