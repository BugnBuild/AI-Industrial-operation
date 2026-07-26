"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { api } from "./api";

export interface User {
  id: string;
  name: string;
  username: string;
  role: "admin" | "user";
  email: string;
  department: string;
  avatar_color: string;
  initials: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);
const STORAGE_KEY = "plantmind_auth_token";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const savedToken = localStorage.getItem(STORAGE_KEY);
    if (!savedToken) {
      setLoading(false);
      return;
    }

    api.authMe(savedToken)
      .then((profile) => {
        setToken(savedToken);
        setUser({
          id: profile.id,
          username: profile.username,
          name: profile.name,
          role: profile.role as "admin" | "user",
          email: profile.email,
          department: profile.department,
          avatar_color: profile.avatar_color,
          initials: profile.name
            .split(" ")
            .map((part: string) => part[0]?.toUpperCase() ?? "")
            .join("")
            .slice(0, 2),
        });
      })
      .catch(() => {
        localStorage.removeItem(STORAGE_KEY);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    try {
      const response = await api.authLogin(username, password);
      const { token: receivedToken, user: profile } = response;
      localStorage.setItem(STORAGE_KEY, receivedToken);
      setToken(receivedToken);
      setUser({
        id: profile.id as string,
        username: profile.username as string,
        name: profile.name as string,
        role: profile.role as "admin" | "user",
        email: profile.email as string,
        department: profile.department as string,
        avatar_color: profile.avatar_color as string,
        initials: profile.name
          .split(" ")
          .map((part: string) => part[0]?.toUpperCase() ?? "")
          .join("")
          .slice(0, 2),
      });
      return { ok: true };
    } catch (error) {
      return { ok: false, error: (error as Error).message || "Login failed" };
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, isAdmin: user?.role === "admin" }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
