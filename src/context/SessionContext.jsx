import { useQueryClient } from "@tanstack/react-query";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { authService } from "@/services/authService";
import { sessionStore } from "@/services/sessionStore";

const SessionContext = createContext(null);
const noSessionOnServer = () => null;

export function SessionProvider({ children }) {
  const queryClient = useQueryClient();
  const session = useSyncExternalStore(sessionStore.subscribe, sessionStore.get, noSessionOnServer);
  const [ready, setReady] = useState(false);

  // Browser storage is readable only after the page has loaded. A stored token is then checked
  // with the server, so a session that has ended is not shown as signed in.
  useEffect(() => {
    let active = true;
    async function restore() {
      const stored = sessionStore.get();
      if (stored) {
        try {
          const user = await authService.getCurrentUser();
          const remember = window.localStorage.getItem("prepmate.session") !== null;
          if (active && sessionStore.get()?.token === stored.token) {
            sessionStore.set({ token: stored.token, user }, { remember });
          }
        } catch {
          // A 401 has already cleared the session. When the server is unreachable, keep it:
          // every screen shows its own connection error.
        }
      }
      if (active) setReady(true);
    }
    restore();
    return () => {
      active = false;
    };
  }, []);

  const start = useCallback(
    (response, remember) => {
      queryClient.clear();
      sessionStore.set({ token: response.token, user: response.user }, { remember });
      return response.user;
    },
    [queryClient],
  );

  const value = useMemo(
    () => ({
      ready,
      user: session?.user ?? null,
      login: async ({ email, password, remember }) =>
        start(await authService.login({ email, password }), remember),
      register: async (details) => {
        const response = await authService.register(details);
        if (response.token && response.user) {
          return { user: start(response, false), requiresVerification: false };
        }
        return {
          user: response.user ?? null,
          requiresVerification: Boolean(response.requiresVerification),
          message: response.message,
        };
      },
      updateUser: (nextUser) => {
        const current = sessionStore.get();
        if (!current?.token) return;
        const remember = window.localStorage.getItem("prepmate.session") !== null;
        sessionStore.set({ token: current.token, user: { ...current.user, ...nextUser } }, { remember });
      },
      logout: () => {
        authService.logout().catch(() => null);
        queryClient.clear();
        sessionStore.set(null);
      },
    }),
    [ready, session, start, queryClient],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const value = useContext(SessionContext);
  if (!value) throw new Error("useSession must be used inside SessionProvider");
  return value;
}
