// Context must not contain passwords, tokens, full URLs with credentials, or user data.
export function createLogger({ debug = false, sink = console } = {}) {
  function log(level, message, context = {}) {
    if (level === 'DEBUG' && !debug) return;
    const method = { DEBUG: 'debug', INFO: 'info', WARN: 'warn', ERROR: 'error' }[level];
    (sink[method] || sink.log).call(sink, `[HUT8 ${level}]`, {
      timestamp: new Date().toISOString(), message, ...context
    });
  }
  return {
    debug: (message, context) => log('DEBUG', message, context),
    info: (message, context) => log('INFO', message, context),
    warn: (message, context) => log('WARN', message, context),
    error: (message, context) => log('ERROR', message, context)
  };
}
