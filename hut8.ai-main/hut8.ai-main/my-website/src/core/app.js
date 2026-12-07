import { appConfig } from '../config/app-config.js';
import { pageRegistry, routes } from '../data/page-registry.js';
import { requireSession } from './route-guard.js';
import { createSessionApi } from '../services/session-api.js';
import { createLogger } from './logger.js';
import { createErrorHandler } from './error-handler.js';
import { createStyleManager } from './style-manager.js';
import { createPageManager } from './page-manager.js';
import { createRouter, parseHash } from './router.js';

const logger = createLogger({ debug: appConfig.debug });
const errors = createErrorHandler(logger, () => parseHash(location.hash).path);
errors.install();
const app = document.getElementById('app');
const errorBox = document.getElementById('global-error');
const styles = createStyleManager({ logger });
const session = createSessionApi({ apiOrigin: appConfig.apiOrigin });
let router;
let guardController;
const legacyUrl = path => new URL(path, appConfig.legacySiteOrigin || location.origin).href;
const manager = createPageManager({ app, styles, globalStyles: ['./src/styles/app.css'], reportError: errors.report,
  context: {
    session, logger, reportError: errors.report, legacyUrl,
    openDashboard: () => { void router.navigate(routes.DASHBOARD, { replace: true }); }
  }
});
function showError(error, context) {
  errors.report(error, context);
  errorBox.textContent = 'This page could not be loaded. Please try again or return to sign in.';
  errorBox.hidden = false;
  document.getElementById('app-loader')?.remove();
}
router = createRouter({ routes: pageRegistry,
  async onRoute({ route, isCurrent, path }) {
    logger.debug('Loading route', { module: 'app', route: path });
    guardController?.abort();
    guardController = new AbortController();
    if (route?.protected) {
      const allowed = await requireSession(session, guardController.signal);
      if (!isCurrent()) return;
      if (!allowed) { await router.navigate(routes.AUTH, { replace: true }); return; }
    }
    const load = route?.load || (() => import('../pages/not-found/page.js'));
    if (await manager.show({ load, isCurrent })) errorBox.hidden = true;
  },
  onError: showError
});
router.start();
