import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { apiClient, setUnauthorizedHandler } from "../services/api";
import type { AuthUser } from "../types/license";

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  sessionMessage: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: (message?: string) => void;
  clearSessionMessage: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const TOKEN_STORAGE_KEY = "medipass_token";
const USER_STORAGE_KEY = "medipass_user";

export function AuthProvider({ children }: { children: ReactNode }) {
  // Restaura la sesión desde localStorage si existe
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem(TOKEN_STORAGE_KEY)
  );
  const [user, setUser] = useState<AuthUser | null>(() => {
    const rawUser = localStorage.getItem(USER_STORAGE_KEY);
    if (!rawUser) return null;
    try {
      return JSON.parse(rawUser) as AuthUser;
    } catch {
      return null;
    }
  });
  const [sessionMessage, setSessionMessage] = useState<string | null>(null);

  const logout = useCallback((message?: string) => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    setToken(null);
    setUser(null);
    if (message) {
      setSessionMessage(message);
    }
  }, []);

  // Vincula el cierre de sesión automático cuando la API responde 401
  useEffect(() => {
    setUnauthorizedHandler(() => {
      logout("Tu sesión ha expirado. Inicia sesión nuevamente.");
    });
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  const login = async (email: string, password: string) => {
    const response = await apiClient.login(email, password);
    localStorage.setItem(TOKEN_STORAGE_KEY, response.token);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(response.user));
    setToken(response.token);
    setUser(response.user);
    setSessionMessage(null);
  };

  const clearSessionMessage = () => setSessionMessage(null);

  return (
    <AuthContext.Provider
      value={{ user, token, sessionMessage, login, logout, clearSessionMessage }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}