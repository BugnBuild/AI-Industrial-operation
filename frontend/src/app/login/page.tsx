"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Brain, Eye, EyeOff, Shield, Wrench, AlertTriangle, CheckCircle } from "lucide-react";
import { useAuth, USERS, CREDENTIALS } from "@/lib/auth";
import { cn } from "@/lib/utils";

const QUICK_USERS = [
  {
    id: "admin-1",
    label: "Admin — Rahul Sharma",
    sublabel: "Plant Operations · Full access",
    icon: Shield,
    hint: "admin / admin123",
    color: "emerald",
  },
  {
    id: "user-1",
    label: "User — Tom Mitchell",
    sublabel: "Maintenance Engineering · Read + Work Orders",
    icon: Wrench,
    hint: "tom / user123",
    color: "cyan",
  },
];

export default function LoginPage() {
  const { user, login, loginAs } = useAuth();
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Already logged in → go to dashboard
  useEffect(() => {
    if (user) router.replace("/");
  }, [user, router]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    setTimeout(() => {
      const result = login(username.trim(), password);
      if (result.ok) {
        setSuccess(true);
        setTimeout(() => router.replace("/"), 600);
      } else {
        setError(result.error ?? "Login failed");
        setLoading(false);
      }
    }, 400);
  }

  function handleQuickLogin(userId: string) {
    setLoading(true);
    setTimeout(() => {
      loginAs(userId);
      setSuccess(true);
      setTimeout(() => router.replace("/"), 500);
    }, 300);
  }

  return (
    <div className="min-h-screen bg-[#0b0f19] flex items-center justify-center p-4">
      {/* Background glow */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-1/3 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-500/5 blur-3xl" />
        <div className="absolute right-1/4 bottom-1/4 h-64 w-64 rounded-full bg-cyan-500/5 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="mb-8 flex flex-col items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/20 ring-2 ring-emerald-500/40">
            <Brain className="h-7 w-7 text-emerald-400" />
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-bold text-white tracking-tight">PlantMind AI</h1>
            <p className="text-sm text-slate-500 mt-1">Industrial Operations Brain</p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-950/80 backdrop-blur-md p-8 shadow-2xl">
          {success ? (
            <div className="flex flex-col items-center gap-3 py-6">
              <CheckCircle className="h-12 w-12 text-emerald-400" />
              <p className="text-white font-medium">Signed in — redirecting…</p>
            </div>
          ) : (
            <>
              <h2 className="text-lg font-semibold text-white mb-1">Sign in</h2>
              <p className="text-sm text-slate-500 mb-6">Access your plant operations dashboard</p>

              {/* Quick login cards */}
              <div className="space-y-3 mb-6">
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Quick Access</p>
                {QUICK_USERS.map((u) => (
                  <button
                    key={u.id}
                    onClick={() => handleQuickLogin(u.id)}
                    disabled={loading}
                    className={cn(
                      "w-full flex items-center gap-4 rounded-xl border p-4 text-left transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50",
                      u.color === "emerald"
                        ? "border-emerald-500/30 bg-emerald-500/5 hover:bg-emerald-500/10"
                        : "border-cyan-500/30 bg-cyan-500/5 hover:bg-cyan-500/10"
                    )}
                  >
                    <div className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                      u.color === "emerald" ? "bg-emerald-500/20" : "bg-cyan-500/20"
                    )}>
                      <u.icon className={cn("h-5 w-5", u.color === "emerald" ? "text-emerald-400" : "text-cyan-400")} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={cn("text-sm font-semibold", u.color === "emerald" ? "text-emerald-300" : "text-cyan-300")}>
                        {u.label}
                      </p>
                      <p className="text-xs text-slate-500 truncate">{u.sublabel}</p>
                    </div>
                    <span className="text-xs text-slate-600 font-mono shrink-0">{u.hint}</span>
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3 mb-6">
                <div className="flex-1 h-px bg-slate-800" />
                <span className="text-xs text-slate-600">or sign in manually</span>
                <div className="flex-1 h-px bg-slate-800" />
              </div>

              {/* Manual form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">Username</label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => { setUsername(e.target.value); setError(""); }}
                    placeholder="admin or tom"
                    autoComplete="username"
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-emerald-500/50 focus:outline-none focus:ring-1 focus:ring-emerald-500/30"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">Password</label>
                  <div className="relative">
                    <input
                      type={showPw ? "text" : "password"}
                      value={password}
                      onChange={(e) => { setPassword(e.target.value); setError(""); }}
                      placeholder="••••••••"
                      autoComplete="current-password"
                      className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2.5 pr-10 text-sm text-white placeholder:text-slate-600 focus:border-emerald-500/50 focus:outline-none focus:ring-1 focus:ring-emerald-500/30"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw(!showPw)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                    >
                      {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="flex items-center gap-2 rounded-lg bg-red-500/10 border border-red-500/20 px-3 py-2">
                    <AlertTriangle className="h-4 w-4 text-red-400 shrink-0" />
                    <p className="text-sm text-red-300">{error}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading || !username || !password}
                  className="w-full rounded-lg bg-emerald-600 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  {loading ? "Signing in…" : "Sign In"}
                </button>
              </form>
            </>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-slate-600">
          PlantMind AI · Prototype v2.0 · Demo credentials only
        </p>
      </div>
    </div>
  );
}
