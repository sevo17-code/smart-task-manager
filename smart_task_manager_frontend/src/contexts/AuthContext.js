import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import api from "../services/api";

const TOKEN_KEY = "stm_access_token";
const USER_KEY = "stm_user";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem(USER_KEY);
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const login = useCallback(async ({ email_or_username, password }) => {
    const response = await api.post("/auth/login", { email_or_username, password });
    const { access_token } = response.data;

    localStorage.setItem(TOKEN_KEY, access_token);
    setToken(access_token);

    const profileResponse = await api.get("/users/me", {
      headers: { Authorization: `Bearer ${access_token}` }
    });
    localStorage.setItem(USER_KEY, JSON.stringify(profileResponse.data));
    setUser(profileResponse.data);
  }, []);

  const register = useCallback(async ({ username, email, password }) => {
    await api.post("/auth/register", { username, email, password });
  }, []);

  useEffect(() => {
    if (!token) {
      return;
    }

    api
      .get("/users/me")
      .then((response) => {
        localStorage.setItem(USER_KEY, JSON.stringify(response.data));
        setUser(response.data);
      })
      .catch(() => {
        logout();
      });
  }, [token, logout]);

  const value = useMemo(
    () => ({
      token,
      user,
      login,
      register,
      logout
    }),
    [token, user, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}

