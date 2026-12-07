// A page owns one scope. Listeners registered with signal are removed on dispose.
export function createLifecycle() {
  const controller = new AbortController();
  const disposers = [];
  let disposed = false;
  return {
    signal: controller.signal,
    onDispose(disposer) {
      if (typeof disposer !== 'function') throw new TypeError('Cleanup must be a function');
      if (disposed) throw new Error('Cannot register cleanup on a disposed lifecycle');
      disposers.push(disposer);
    },
    async dispose() {
      if (disposed) return;
      disposed = true;
      controller.abort();
      const errors = [];
      while (disposers.length) {
        try { await disposers.pop()(); } catch (error) { errors.push(error); }
      }
      if (errors.length) throw new AggregateError(errors, 'Page cleanup failed');
    }
  };
}
