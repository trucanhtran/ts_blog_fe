"use client";

// import next
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

// import lib
import * as authApi from "@/lib/auth";
import { onUnauthorized } from "@/lib/authEvents";
import { getToken } from "@/lib/token";

// import types
import type { CurrentUser } from "@/types/user";

export type AuthStatus = "loading" | "authenticated" | "anonymous";

export interface AuthContextValue {
  user: CurrentUser | null;
  status: AuthStatus;
  signIn: (input: authApi.SignInInput) => Promise<CurrentUser>;
  signUp: (input: authApi.SignUpInput) => Promise<CurrentUser>;
  signOut: () => Promise<void>;
  /** Re-read the session (GET /me). */
  refresh: () => Promise<void>;
  /** Replace the signed-in user after an edit (PATCH /me). */
  setUser: (user: CurrentUser) => void;
}

const missing = () => Promise.reject(new Error("AuthProvider is not mounted"));

export const AuthContext = createContext<AuthContextValue>({
  user: null,
  status: "anonymous",
  signIn: missing,
  signUp: missing,
  signOut: missing,
  refresh: missing,
  setUser: () => undefined,
});

export const useAuth = (): AuthContextValue => useContext(AuthContext);

/**
 * Session state for the whole app. The token lives in localStorage (`token`); on load the
 * provider asks GET /me who it belongs to. A 401 anywhere clears the session.
 */
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");

  const refresh = useCallback(async () => {
    if (!getToken()) {
      setUser(null);
      setStatus("anonymous");
      return;
    }
    try {
      const me = await authApi.getMe();
      setUser(me);
      setStatus("authenticated");
    } catch {
      // A 401 already cleared the token in the axios interceptor; a network error keeps it
      // but treats this page view as signed out.
      setUser(null);
      setStatus("anonymous");
    }
  }, []);

  useEffect(() => {
    void refresh();
    return onUnauthorized(() => {
      setUser(null);
      setStatus("anonymous");
    });
  }, [refresh]);

  const signIn = useCallback(async (input: authApi.SignInInput) => {
    const me = await authApi.signIn(input);
    setUser(me);
    setStatus("authenticated");
    return me;
  }, []);

  const signUp = useCallback(async (input: authApi.SignUpInput) => {
    const me = await authApi.signUp(input);
    setUser(me);
    setStatus("authenticated");
    return me;
  }, []);

  const signOut = useCallback(async () => {
    try {
      await authApi.signOut();
    } finally {
      setUser(null);
      setStatus("anonymous");
    }
  }, []);

  const value = useMemo(
    () => ({ user, status, signIn, signUp, signOut, refresh, setUser }),
    [user, status, signIn, signUp, signOut, refresh]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthProvider;
