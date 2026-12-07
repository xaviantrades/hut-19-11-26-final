import { createLifecycle } from './lifecycle.js';

// Transitions are serialized so a late page can never take over from a newer one.
// New page code must query its own root, not document-wide IDs.
export function createPageManager({ app, styles, globalStyles = [], context, reportError, document: doc = document }) {
  let active = null;
  let pending = null;
  let generation = 0;
  let queue = Promise.resolve();

  async function cleanup(page, root, scope) {
    const failures = [];
    try { await page.unmount?.({ ...context, root, scope }); } catch (error) { failures.push(error); }
    try { await scope.dispose(); } catch (error) { failures.push(error); }
    root.remove();
    if (failures.length) reportError(new AggregateError(failures, 'Page cleanup failed'), { module: 'page-manager', operation: 'unmount' });
  }

  function show({ load, isCurrent = () => true }) {
    const token = ++generation;
    pending?.abort();
    const controller = new AbortController();
    pending = controller;
    const current = () => token === generation && !controller.signal.aborted && isCurrent();
    const transition = async () => {
      if (!current()) return false;
      let candidate;
      let previousHidden = false;
      try {
        const page = (await load()).default;
        if (!page || typeof page.render !== 'function' || typeof page.mount !== 'function') throw new Error('Page module must export render and mount');
        if (!current()) return false;
        const styleURLs = await styles.load([...globalStyles, ...(page.styles || [])]);
        if (!current()) return false;
        const html = await page.render(context);
        if (!current()) return false;
        const root = doc.createElement('div');
        root.dataset.page = page.id;
        root.style.visibility = 'hidden';
        root.inert = true;
        root.innerHTML = html;
        const scope = createLifecycle();
        candidate = { page, root, scope, styleURLs };
        app.appendChild(root);
        if (active) { active.root.style.visibility = 'hidden'; active.root.inert = true; previousHidden = true; }
        styles.activate(styleURLs);
        // An aborted transition must cancel the page's listeners and requests.
        controller.signal.addEventListener('abort', () => { void scope.dispose().catch(error => reportError(error, { module: 'page-manager', operation: 'abort' })); }, { once: true });
        await page.mount({ ...context, root, scope });
        if (!current()) {
          await cleanup(page, root, scope);
          candidate = null;
          if (active && previousHidden) { styles.activate(active.styleURLs); active.root.style.visibility = ''; active.root.inert = false; }
          return false;
        }
        const previous = active;
        active = candidate;
        candidate = null;
        root.style.visibility = '';
        root.inert = false;
        doc.title = page.title || 'HUT 8 AI';
        app.querySelector('#app-loader')?.remove();
        if (previous) await cleanup(previous.page, previous.root, previous.scope);
        return true;
      } catch (error) {
        if (candidate) await cleanup(candidate.page, candidate.root, candidate.scope);
        if (active && previousHidden) { styles.activate(active.styleURLs); active.root.style.visibility = ''; active.root.inert = false; }
        if (current()) throw error;
        return false;
      } finally {
        if (pending === controller) pending = null;
      }
    };
    // A failure must not poison subsequent transitions.
    const result = queue.then(transition);
    queue = result.catch(() => {});
    return result;
  }
  async function dispose() {
    generation++;
    pending?.abort();
    await queue;
    if (active) { const previous = active; active = null; await cleanup(previous.page, previous.root, previous.scope); }
  }
  return { show, dispose };
}
