"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LogOut, User, Shield, Wrench, ChevronRight,
  Settings, BarChart2, KeyRound,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth";

interface ProfileDropdownProps {
  onClose: () => void;
}

export function ProfileDropdown({ onClose }: ProfileDropdownProps) {
  const { user, logout, isAdmin, loginAs } = useAuth();
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onClose]);

  useEffect(() => {
    function handler(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  function handleLogout() {
    onClose();
    logout();
    router.replace("/login");
  }

  function handleSwitch(userId: string) {
    onClose();
    loginAs(userId);
  }

  if (!user) return null;

  const isEmerald = user.avatar_color === "emerald";

  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} />
      <div
        ref={ref}
        className="fixed right-4 top-16 z-50 w-72 rounded-2xl border border-slate-700/60 bg-slate-950 shadow-2xl shadow-black/60 animate-in slide-in-from-top-2 duration-200"
      >
        {/* User card */}
        <div className={cn(
          "flex items-center gap-4 rounded-t-2xl border-b border-slate-800 p-5",
          isEmerald ? "bg-emerald-500/5" : "bg-cyan-500/5"
        )}>
          <div className={cn(
            "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-base font-bold ring-2",
            isEmerald
              ? "bg-emerald-500/20 text-emerald-300 ring-emerald-500/40"
              : "bg-cyan-500/20 text-cyan-300 ring-cyan-500/40"
          )}>
            {user.initials}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-white truncate">{user.name}</p>
            <p className="text-xs text-slate-500 truncate">{user.email}</p>
            <div className="mt-1.5 flex items-center gap-1.5">
              {user.role === "admin" ? (
                <Shield className="h-3 w-3 text-emerald-400" />
              ) : (
                <Wrench className="h-3 w-3 text-cyan-400" />
              )}
              <span className={cn(
                "rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
                user.role === "admin"
                  ? "bg-emerald-500/20 text-emerald-300"
                  : "bg-cyan-500/20 text-cyan-300"
              )}>
                {user.role === "admin" ? "Administrator" : "Engineer"}
              </span>
              <span className="text-[10px] text-slate-600">· {user.department}</span>
            </div>
          </div>
        </div>

        {/* Menu items */}
        <div className="p-2">
          <MenuSection label="My Account">
            <MenuItem icon={User} label="Profile Settings" onClick={onClose} href="#" />
            <MenuItem icon={BarChart2} label="My Dashboard" onClick={onClose} href="/" />
            {isAdmin && (
              <MenuItem icon={Settings} label="Admin Settings" onClick={onClose} href="#" badge="Admin" />
            )}
            <MenuItem icon={KeyRound} label="Change Password" onClick={onClose} href="#" />
          </MenuSection>

          {/* Switch user — demo convenience */}
          <MenuSection label="Switch Account">
            {user.id !== "admin-1" && (
              <button
                onClick={() => handleSwitch("admin-1")}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-400 hover:bg-slate-800/70 hover:text-white transition-colors"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/20 text-[11px] font-bold text-emerald-300">
                  RS
                </div>
                <div className="flex-1 text-left">
                  <p className="text-sm font-medium text-slate-300">Rahul Sharma</p>
                  <p className="text-[10px] text-slate-600">Admin · Plant Operations</p>
                </div>
                <Shield className="h-3.5 w-3.5 text-emerald-500/60" />
              </button>
            )}
            {user.id !== "user-1" && (
              <button
                onClick={() => handleSwitch("user-1")}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-400 hover:bg-slate-800/70 hover:text-white transition-colors"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-500/20 text-[11px] font-bold text-cyan-300">
                  TM
                </div>
                <div className="flex-1 text-left">
                  <p className="text-sm font-medium text-slate-300">Tom Mitchell</p>
                  <p className="text-[10px] text-slate-600">User · Maintenance Eng.</p>
                </div>
                <Wrench className="h-3.5 w-3.5 text-cyan-500/60" />
              </button>
            )}
          </MenuSection>

          <div className="my-1 h-px bg-slate-800" />

          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </div>
    </>
  );
}

function MenuSection({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-1">
      <p className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-slate-600">
        {label}
      </p>
      {children}
    </div>
  );
}

function MenuItem({
  icon: Icon,
  label,
  href,
  onClick,
  badge,
}: {
  icon: React.ElementType;
  label: string;
  href: string;
  onClick: () => void;
  badge?: string;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-400 hover:bg-slate-800/70 hover:text-white transition-colors"
    >
      <Icon className="h-4 w-4 shrink-0" />
      <span className="flex-1">{label}</span>
      {badge ? (
        <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-400">
          {badge}
        </span>
      ) : (
        <ChevronRight className="h-3.5 w-3.5 opacity-30" />
      )}
    </Link>
  );
}
