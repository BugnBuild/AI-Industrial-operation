"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Eye, EyeOff, CheckCircle } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

interface LoginFormProps {
  roleLabel: string;
  defaultUsername: string;
  defaultPassword: string;
  subtitle: string;
  hint: string;
}

export function LoginForm({ roleLabel, defaultUsername, defaultPassword, subtitle, hint }: LoginFormProps) {
  const router = useRouter();
  const { user, login } = useAuth();
  const [username, setUsername] = useState(defaultUsername);
  const [password, setPassword] = useState(defaultPassword);
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (user) {
      router.replace("/");
    }
  }, [user, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const result = await login(username.trim(), password);
    if (result.ok) {
      setSuccess(true);
      setTimeout(() => router.replace("/"), 600);
    } else {
      setError(result.error ?? "Unable to sign in. Please check your credentials.");
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/80 backdrop-blur-md p-8 shadow-2xl">
      {success ? (
        <div className="flex flex-col items-center gap-3 py-6">
          <CheckCircle className="h-12 w-12 text-emerald-400" />
          <p className="text-white font-medium">Signed in — redirecting…</p>
        </div>
      ) : (
        <>
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-white mb-1">{roleLabel} Sign in</h2>
            <p className="text-sm text-slate-500">{subtitle}</p>
          </div>

          <div className="space-y-4 mb-6">
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 text-sm text-slate-300">
              <p className="font-semibold text-white">Demo credentials</p>
              <p className="mt-1 text-slate-500">{hint}</p>
            </div>
          </div>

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
                  onClick={() => setShowPw((value) => !value)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-lg bg-red-500/10 border border-red-500/20 px-3 py-2 text-sm text-red-300">
                <AlertTriangle className="h-4 w-4 text-red-400 shrink-0" />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !username || !password}
              className={cn(
                "w-full rounded-lg py-2.5 text-sm font-semibold text-white transition-colors",
                loading ? "bg-slate-700" : "bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed"
              )}
            >
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>
        </>
      )}
    </div>
  );
}
