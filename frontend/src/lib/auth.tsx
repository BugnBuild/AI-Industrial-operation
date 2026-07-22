"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";

export interface User {
  id: string;
  name: string;
  initials: string;
  role: "admin" | "user";
  email: string;
  department: string;
  avatar_color: string;
}

const USERS: User[] = [
  {
    id: "admin-1",
    name: "Rahul Sharma",
    initials: "RS",
    role: "admin",
    email: "rahul.sharma@plantmind.ai",
    department: "Plant Operations",
    avatar_color: "emerald",
  },
  {
    id: "user-1",
    name: "Tom Mitchell",
    initials: "TM",
    role: "user",
    email: "tom.mitchell@plantmind.ai",
    department: "Maintenance Engineering",
    avatar_color: "cyan",
  },
];

export const CREDENTIALS: Record<string, { password: string; userId: string }> = {
  admin: { password: "admin123", userId: "admin-1" },
  tom: { password: "user123", userId: "user-1" },
};

interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => { ok: boolean; error?: string };
  loginAs: (userId: string) => void;
  logout: () => void;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);
const STORAGE_KEY = "plantmind_user_id";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const found = USERS.find((u) => u.id === stored);
      if (found) setUser(found);
    }
  }, []);

  const login = useCallback((username: string, password: string) => {
    const cred = CREDENTIALS[username.toLowerCase()];
    if (!cred) return { ok: false, error: "Unknown username" };
    if (cred.password !== password) return { ok: false, error: "Incorrect password" };
    const found = USERS.find((u) => u.id === cred.userId)!;
    setUser(found);
    localStorage.setItem(STORAGE_KEY, found.id);
    return { ok: true };
  }, []);

  const loginAs = useCallback((userId: string) => {
    const found = USERS.find((u) => u.id === userId);
    if (found) {
      setUser(found);
      localStorage.setItem(STORAGE_KEY, found.id);
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, loginAs, logout, isAdmin: user?.role === "admin" }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

export function getUserById(id: string) {
  return USERS.find((u) => u.id === id) ?? null;
}

export { USERS };
