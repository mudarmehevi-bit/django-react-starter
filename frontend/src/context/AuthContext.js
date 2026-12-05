import React, { createContext, useCallback, useEffect, useMemo, useState } from "react";
import {
  authFetch,
  clearAuthSession,
  getStoredUser,
  getToken,
  setStoredUser,
  setToken,
} from "../authService";

const API_BASE = process.env.REACT_APP_API_URL || "http://127.0.0.1:8000";

export const AuthContext = createContext(undefined);

export const AuthProvider = ({ children }) => {
  const [token, setTokenState] = useState(() => getToken());
  const [user, setUser] = useState(() => getStoredUser());
  const [loading, setLoading] = useState(false);

  const getAuthToken = useCallback(() => token || getToken(), [token]);

  const loadCurrentUser = useCallback(async (activeToken, signal) => {
    if (!activeToken) {
      setUser(null);
      return;
    }
    try {
      const response = await authFetch(`${API_BASE}/api/auth/me/`, {
        token: activeToken,
        signal,
      });
      if (response.ok && !signal?.aborted) {
        const profile = await response.json();
        if (!signal?.aborted) {
          setUser(profile);
          setStoredUser(profile);
        }
      }
    } catch (err) {
      if (err?.name !== "AbortError") {
        // Keep stored user if offline or unreachable
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadCurrentUser(token, controller.signal);
    return () => controller.abort();
  }, [token, loadCurrentUser]);

  const login = useCallback(async ({ username, password }) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/api/token/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || `Login failed (${response.status})`);
      }

      const jwtToken = data.access || data.token || data.access_token;
      if (!jwtToken) {
        throw new Error("Token missing in server response");
      }

      setToken(jwtToken);
      setTokenState(jwtToken);

      const resolvedUser = data.user || { username };
      setStoredUser(resolvedUser);
      setUser(resolvedUser);
      return resolvedUser;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    clearAuthSession();
    setTokenState(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(token),
      login,
      logout,
      getToken: getAuthToken,
    }),
    [user, token, loading, login, logout, getAuthToken]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};