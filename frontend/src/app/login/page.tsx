"use client";

import Link from "next/link";

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[#0b0f19] flex items-center justify-center p-4">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-1/3 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-500/5 blur-3xl" />
        <div className="absolute right-1/4 bottom-1/4 h-64 w-64 rounded-full bg-cyan-500/5 blur-3xl" />
      </div>

      <div className="relative w-full max-w-3xl">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-10 shadow-2xl">
            <div className="space-y-6 text-slate-300">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-emerald-400">PlantMind AI</p>
                <h1 className="mt-4 text-3xl font-bold text-white">Choose your secure login path</h1>
                <p className="mt-3 text-sm text-slate-500">Use the appropriate login for your role. Admin access enables data ingestion and platform controls.</p>
              </div>
              <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 space-y-3">
                <div>
                  <h2 className="text-base font-semibold text-white">Administrator</h2>
                  <p className="text-sm text-slate-500">Full platform access for import, monitoring, and settings.</p>
                </div>
                <div>
                  <h2 className="text-base font-semibold text-white">Maintenance User</h2>
                  <p className="text-sm text-slate-500">Equipment dashboards, incidents, and work orders.</p>
                </div>
                <p className="text-xs text-slate-600">Demo backend auth uses stored tokens and secures protected routes.</p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <Link href="/login/admin" className="block rounded-3xl border border-emerald-500/20 bg-emerald-500/5 p-8 text-center text-white transition hover:bg-emerald-500/10">
              <p className="text-sm uppercase tracking-[0.2em] text-emerald-300">Admin Login</p>
              <p className="mt-4 text-xl font-semibold">admin / admin123</p>
            </Link>
            <Link href="/login/user" className="block rounded-3xl border border-cyan-500/20 bg-cyan-500/5 p-8 text-center text-white transition hover:bg-cyan-500/10">
              <p className="text-sm uppercase tracking-[0.2em] text-cyan-300">User Login</p>
              <p className="mt-4 text-xl font-semibold">tom / user123</p>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

