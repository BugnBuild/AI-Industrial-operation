"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  MessageSquare,
  Upload,
  Network,
  Map,
  Shield,
  AlertTriangle,
  Brain,
  Wrench,
  Database,
  Cpu,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/chat", label: "AI Chat", icon: MessageSquare },
  { href: "/documents", label: "Documents", icon: Upload },
  { href: "/knowledge-graph", label: "Knowledge Graph", icon: Network },
  { href: "/plant-map", label: "Plant Map", icon: Map },
  { href: "/compliance", label: "Compliance", icon: Shield },
  { href: "/incidents", label: "Incidents", icon: AlertTriangle },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [health, setHealth] = useState<{ neo4j: string; llm_provider: string; llm_live: boolean } | null>(null);

  useEffect(() => {
    api.health().then(setHealth).catch(() => {});
    const interval = setInterval(() => api.health().then(setHealth).catch(() => {}), 30000);
    return () => clearInterval(interval);
  }, []);

  function handleLogout() {
    logout();
    router.replace("/login");
  }

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r border-slate-800 bg-slate-950">
      <div className="border-b border-slate-800 p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 ring-1 ring-emerald-500/40">
            <Brain className="h-5 w-5 text-emerald-400" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white">PlantMind AI</h1>
            <p className="text-xs text-slate-500">Industrial Operations Brain</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 p-3">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== "/" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20"
                  : "text-slate-400 hover:bg-slate-800/50 hover:text-white"
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-800 p-4 space-y-3">
        {health && (
          <div className="rounded-lg bg-slate-900/80 p-3 ring-1 ring-slate-800 space-y-2">
            <div className="flex items-center gap-2 text-[10px] text-slate-400">
              <Database className="h-3 w-3" />
              <span>Neo4j</span>
              <span className={cn(
                "ml-auto rounded px-1.5 py-0.5",
                health.neo4j.includes("connected") ? "bg-emerald-500/20 text-emerald-400" : "bg-amber-500/20 text-amber-400"
              )}>
                {health.neo4j.includes("connected") ? "Live" : "Fallback"}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[10px] text-slate-400">
              <Cpu className="h-3 w-3" />
              <span>LLM</span>
              <span className={cn(
                "ml-auto rounded px-1.5 py-0.5",
                health.llm_live ? "bg-emerald-500/20 text-emerald-400" : "bg-slate-700 text-slate-400"
              )}>
                {health.llm_live ? health.llm_provider : `${health.llm_provider} (demo)`}
              </span>
            </div>
          </div>
        )}
        <div className="rounded-lg bg-slate-900/80 p-3 ring-1 ring-slate-800">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Wrench className="h-3.5 w-3.5 text-emerald-500" />
            <span>Multi-Agent System Active</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1">
            {["Maintenance", "Compliance", "Knowledge", "RCA"].map((agent) => (
              <span key={agent} className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-500">
                {agent}
              </span>
            ))}
          </div>
        </div>

        {/* Logged-in user strip */}
        {user && (
          <div className="flex items-center gap-3 rounded-lg bg-slate-900/80 px-3 py-2.5 ring-1 ring-slate-800">
            <div className={cn(
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold",
              user.avatar_color === "emerald"
                ? "bg-emerald-500/20 text-emerald-300"
                : "bg-cyan-500/20 text-cyan-300"
            )}>
              {user.initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="truncate text-xs font-medium text-slate-300">{user.name}</p>
              <p className="text-[10px] text-slate-600 capitalize">{user.role}</p>
            </div>
            <button
              onClick={handleLogout}
              title="Sign out"
              className="rounded p-1 text-slate-600 hover:bg-red-500/10 hover:text-red-400 transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
