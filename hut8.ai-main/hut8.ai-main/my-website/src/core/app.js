import { appConfig } from '../config/app-config.js';
import { pageRegistry } from '../data/page-registry.js';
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
const manager = createPageManager({ app, styles, globalStyles: ['./src/styles/app.css'], reportError: errors.report,
  context: {
    session, logger, reportError: errors.report,
    openDashboard: () => {
      // Until migrated, retain the existing authenticated server dashboard.
      const origin = appConfig.legacySiteOrigin || location.origin;
      location.replace(new URL('/dashboard', origin).href);
    }
  }
});
function showError(error, context) {
  errors.report(error, context);
  errorBox.textContent = 'This page could not be loaded. Please try again or return to sign in.';
  errorBox.hidden = false;
  document.getElementById('app-loader')?.remove();
}
const router = createRouter({ routes: pageRegistry,
  async onRoute({ route, isCurrent, path }) {
    logger.debug('Loading route', { module: 'app', route: path });
    const load = route?.load || (() => import('../pages/not-found/page.js'));
    if (await manager.show({ load, isCurrent })) errorBox.hidden = true;
  },
  onError: showError
});
router.start();
