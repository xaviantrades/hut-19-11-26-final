// Native links preserve CSS-relative url() and @import resolution. Call activate
// only when old content is hidden; page CSS is not necessarily scoped yet.
export function createStyleManager({ document: doc = document, baseURL = doc.baseURI, logger } = {}) {
  const entries = new Map();
  let active = new Set();
  function prepare(path) {
    const url = new URL(path, baseURL).href;
    if (entries.has(url)) return entries.get(url).promise;
    const link = doc.createElement('link');
    link.rel = 'stylesheet';
    link.media = 'not all';
    link.href = url;
    link.dataset.managedStyle = url;
    const entry = { link };
    entry.promise = new Promise((resolve, reject) => {
      entry.cancel = () => reject(new Error(`Stylesheet loading cancelled: ${url}`));
      link.onload = () => { entry.ready = true; logger?.debug('Stylesheet loaded', { module: 'style-manager' }); resolve(url); };
      link.onerror = () => {
        link.remove();
        if (entries.get(url) === entry) entries.delete(url);
        reject(new Error(`Failed to load stylesheet: ${url}`));
      };
    });
    entries.set(url, entry);
    doc.head.appendChild(link);
    return entry.promise;
  }
  async function load(paths = []) { return Promise.all([...new Set(paths)].map(prepare)); }
  function activate(urls) {
    const next = new Set(urls);
    for (const url of next) if (!entries.get(url)?.ready) throw new Error(`Stylesheet was not prepared: ${url}`);
    for (const url of active) if (!next.has(url)) entries.get(url).link.media = 'not all';
    for (const url of next) entries.get(url).link.media = 'all';
    active = next;
  }
  function dispose() {
    for (const { link, cancel } of entries.values()) {
      link.onload = null;
      link.onerror = null;
      cancel();
      link.remove();
    }
    entries.clear();
    active.clear();
  }
  return { load, activate, dispose };
}
