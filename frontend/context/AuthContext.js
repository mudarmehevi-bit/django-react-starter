import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import apiClient, { setAuthToken, setRefreshHandler } from "../services/apiClient";

const AuthContext = createContext(null);

const ACCESS_KEY = "access_token";
const REFRESH_KEY = "refresh_token";

export function AuthProvider({ children }) {
  const [accessToken, setAccessToken] = useState(null);
  const [refreshToken, setRefreshToken] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const refreshPromiseRef = useRef(null);

  const persistSession = useCallback((nextAccess, nextRefresh) => {
    setAccessToken(nextAccess);
    setRefreshToken(nextRefresh);
    setIsAuthenticated(Boolean(nextAccess));
    setAuthToken(nextAccess);

    if (typeof window !== "undefined") {
      if (nextAccess) window.localStorage.setItem(ACCESS_KEY, nextAccess);
      else window.localStorage.removeItem(ACCESS_KEY);

      if (nextRefresh) window.localStorage.setItem(REFRESH_KEY, nextRefresh);
      else window.localStorage.removeItem(REFRESH_KEY);
    }
  }, []);

  const logout = useCallback(() => {
    persistSession(null, null);
  }, [persistSession]);

  const refreshAccessToken = useCallback(async () => {
    if (refreshPromiseRef.current) {
      return refreshPromiseRef.current;
    }

    const currentRefresh =
      refreshToken || (typeof window !== "undefined" ? window.localStorage.getItem(REFRESH_KEY) : null);

    if (!currentRefresh) {
      logout();
      return null;
    }

    refreshPromiseRef.current = (async () => {
      try {
        // Silent refresh endpoint matching your Django SimpleJWT setup
        const response = await apiClient.post(
          "/api/auth/token/refresh/",
          { refresh: currentRefresh },
          { _skipAuthRefresh: true }
        );
        const nextAccess = response.data?.access;
        const nextRefresh = response.data?.refresh || currentRefresh;

        if (!nextAccess) {
          throw new Error("Missing access token in refresh response");
        }

        persistSession(nextAccess, nextRefresh);
        return nextAccess;
      } catch (err) {
        logout();
        return null;
      } finally {
        refreshPromiseRef.current = null;
      }
    })();

    return refreshPromiseRef.current;
  }, [refreshToken, persistSession, logout]);

  useEffect(() => {
    setRefreshHandler(refreshAccessToken);
  }, [refreshAccessToken]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const savedAccess = window.localStorage.getItem(ACCESS_KEY);
    const savedRefresh = window.localStorage.getItem(REFRESH_KEY);
    if (savedAccess) {
      setAccessToken(savedAccess);
      setIsAuthenticated(true);
      setAuthToken(savedAccess);
    }
    if (savedRefresh) {
      setRefreshToken(savedRefresh);
    }
    setIsLoading(false);
  }, []);

  const login = useCallback(
    async (credentials) => {
      const response = await apiClient.post("/api/auth/token/", credentials, {
        _skipAuthRefresh: true,
      });
      const { access, refresh } = response.data;
      persistSession(access, refresh);
      return response.data;
    },
    [persistSession]
  );

  return (
    <AuthContext.Provider
      value={{
        accessToken,
        refreshToken,
        isAuthenticated,
        isLoading,
        login,
        logout,
        refreshAccessToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}