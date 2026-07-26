"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Brain } from "lucide-react";
import { useAuth } from "@/lib/auth";

function isLoginRoute(path: string) {
  return path === "/login" || path.startsWith("/login/");
}

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;
    if (!user && !isLoginRoute(pathname)) {
      router.replace("/login");
    }
  }, [user, loading, pathname, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0b0f19]">
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/20 ring-2 ring-emerald-500/40 animate-pulse">
            <Brain className="h-7 w-7 text-emerald-400" />
          </div>
          <p className="text-sm text-slate-500">Loading PlantMind AI…</p>
        </div>
      </div>
    );
  }

  if (!user && !isLoginRoute(pathname)) return null;

  return <>{children}</>;
}
