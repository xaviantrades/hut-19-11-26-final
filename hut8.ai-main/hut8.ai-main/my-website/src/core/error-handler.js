export function createErrorHandler(logger, getRoute = () => undefined) {
  function report(error, context = {}) {
    const cause = error instanceof Error ? error : new Error(String(error));
    logger.error(cause.message, {
      module: context.module || 'unknown', operation: context.operation || 'unknown',
      route: getRoute(), stack: cause.stack
    });
    return cause;
  }

  function install(target = window) {
    const onError = event => report(event.error || new Error(event.message || 'Resource failed to load'), {
      module: event.filename || event.target?.tagName || 'window', operation: 'runtime error'
    });
    const onRejection = event => report(event.reason, { module: 'window', operation: 'unhandled rejection' });
    target.addEventListener('error', onError, true);
    target.addEventListener('unhandledrejection', onRejection);
    return () => {
      target.removeEventListener('error', onError, true);
      target.removeEventListener('unhandledrejection', onRejection);
    };
  }
  return { report, install };
}
