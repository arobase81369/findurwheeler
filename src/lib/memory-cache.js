/** One shared result per process. Concurrent callers wait on the same request. */
export function memo(ttlMs) {
  let value = null;
  let at = 0;
  let pending = null;

  return function load(fn) {
    if (value && Date.now() - at < ttlMs) return Promise.resolve(value);
    if (pending) return pending;
    pending = Promise.resolve()
      .then(fn)
      .then((next) => {
        value = next;
        at = Date.now();
        pending = null;
        return next;
      })
      .catch((error) => {
        pending = null;
        if (value) return value;
        throw error;
      });
    return pending;
  };
}
