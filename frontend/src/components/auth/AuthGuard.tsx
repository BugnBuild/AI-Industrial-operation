"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Brain } from "lucide-react";
import { useAuth } from "@/lib/auth";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    // Small delay so localStorage hydration completes
    const t = setTimeout(() => {
      setChecking(false);
      if (!user && pathname !== "/login") {
        router.replace("/login");
      }
    }, 80);
    return () => clearTimeout(t);
  }, [user, pathname, router]);

  if (checking) {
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

  if (!user && pathname !== "/login") return null;

  return <>{children}</>;
}
