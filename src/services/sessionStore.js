// Holds the signed-in session returned by the backend: { token, user }.
// "Remember me" keeps it in localStorage; otherwise it ends when the browser tab closes.
const KEY = "prepmate.session";
const listeners = new Set();
let session;

function read() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY) ?? window.sessionStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return parsed?.token && parsed?.user ? parsed : null;
  } catch {
    return null;
  }
}

export const sessionStore = {
  get() {
    if (session === undefined) {
      const stored = read();
      if (typeof window === "undefined") return null;
      session = stored;
    }
    return session;
  },
  set(next, { remember = false } = {}) {
    session = next;
    try {
      window.localStorage.removeItem(KEY);
      window.sessionStorage.removeItem(KEY);
      if (next) {
        const storage = remember ? window.localStorage : window.sessionStorage;
        storage.setItem(KEY, JSON.stringify(next));
      }
    } catch {
      // Storage is blocked: the session lasts until the page is closed.
    }
    listeners.forEach((listener) => listener());
  },
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};
