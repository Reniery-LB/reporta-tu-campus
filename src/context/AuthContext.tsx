import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  authService,
  sessionStorage,
  setApiAuthToken,
  setUnauthorizedHandler,
} from '../services';
import type { LoginPayload, RegisterPayload, User } from '../types';

export interface AuthContextValue {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isHydrating: boolean;
  sessionMessage: string | null;
  signIn: (payload: LoginPayload) => Promise<void>;
  signUp: (payload: RegisterPayload) => Promise<void>;
  signOut: () => Promise<void>;
  clearSessionMessage: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isHydrating, setIsHydrating] = useState(true);
  const [sessionMessage, setSessionMessage] = useState<string | null>(null);

  const clearAuthState = useCallback(async (message?: string) => {
    setApiAuthToken(null);
    await sessionStorage.clearSession();
    setToken(null);
    setUser(null);
    setSessionMessage(message ?? null);
  }, []);

  useEffect(() => {
    let active = true;

    async function hydrateSession() {
      try {
        const stored = await sessionStorage.getSession();
        if (!active) {
          return;
        }

        if (stored) {
          setApiAuthToken(stored.token);
          setToken(stored.token);
          setUser(stored.user);
        }
      } finally {
        if (active) {
          setIsHydrating(false);
        }
      }
    }

    hydrateSession();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      void clearAuthState('Tu sesión expiró. Inicia sesión nuevamente para continuar.');
    });

    return () => {
      setUnauthorizedHandler(null);
    };
  }, [clearAuthState]);

  const signIn = useCallback(async (payload: LoginPayload) => {
    const response = await authService.login(payload);
    setApiAuthToken(response.token);
    await sessionStorage.saveSession({
      token: response.token,
      user: response.user,
    });
    setSessionMessage(null);
    setToken(response.token);
    setUser(response.user);
  }, []);

  const signUp = useCallback(async (payload: RegisterPayload) => {
    const response = await authService.register(payload);
    setApiAuthToken(response.token);
    await sessionStorage.saveSession({
      token: response.token,
      user: response.user,
    });
    setSessionMessage(null);
    setToken(response.token);
    setUser(response.user);
  }, []);

  const signOut = useCallback(async () => {
    await clearAuthState();
  }, [clearAuthState]);

  const clearSessionMessage = useCallback(() => {
    setSessionMessage(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token && user),
      isHydrating,
      sessionMessage,
      signIn,
      signUp,
      signOut,
      clearSessionMessage,
    }),
    [
      user,
      token,
      isHydrating,
      sessionMessage,
      signIn,
      signUp,
      signOut,
      clearSessionMessage,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe utilizarse dentro de un AuthProvider.');
  }
  return context;
}
