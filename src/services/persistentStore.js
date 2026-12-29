/**
 * A small observable value kept in browser storage.
 * `getStorage` is a function because storage does not exist while a page renders on the server.
 */
export function createPersistentStore(key, initialValue, getStorage = () => window.localStorage) {
  const listeners = new Set();
  let value = initialValue;
  let loaded = false;

  function load() {
    if (loaded || typeof window === "undefined") return;
    loaded = true;
    try {
      const raw = getStorage().getItem(key);
      if (raw) value = JSON.parse(raw);
    } catch {
      value = initialValue;
    }
  }

  return {
    get() {
      load();
      return value;
    },
    getInitial: () => initialValue,
    set(next) {
      load();
      value = typeof next === "function" ? next(value) : next;
      try {
        if (value === null) getStorage().removeItem(key);
        else getStorage().setItem(key, JSON.stringify(value));
      } catch {
        // Storage is full or blocked: the value still works until the page closes.
      }
      listeners.forEach((listener) => listener());
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
