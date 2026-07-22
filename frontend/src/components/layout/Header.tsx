"use client";

import { useState, useEffect, useCallback } from "react";
import { Bell, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import { buildNotifications } from "@/lib/notifications";
import type { Notification } from "@/lib/notifications";
import { NotificationsPanel } from "@/components/notifications/NotificationsPanel";
import { ProfileDropdown } from "@/components/profile/ProfileDropdown";

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export function Header({ title, subtitle }: HeaderProps) {
  const { user } = useAuth();

  const [showNotifs, setShowNotifs] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Load notifications from live backend data
  const loadNotifications = useCallback(async () => {
    try {
      const [equipment, compliance, incidents] = await Promise.all([
        api.equipment(),
        api.compliance(),
        api.incidents(),
      ]);
      const built = buildNotifications(equipment, compliance, incidents);
      setNotifications((prev) => {
        // Preserve read/dismissed state from previous load
        const readSet = new Set(prev.filter((n) => n.read).map((n) => n.id));
        const dismissedSet = new Set(prev.filter((n) => (n as any)._dismissed).map((n) => n.id));
        return built
          .filter((n) => !dismissedSet.has(n.id))
          .map((n) => ({ ...n, read: readSet.has(n.id) ? true : n.read }));
      });
    } catch {
      // backend offline — use empty list
    }
  }, []);

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 60_000);
    return () => clearInterval(interval);
  }, [loadNotifications]);

  const unread = notifications.filter((n) => !n.read).length;

  function markRead(id: string) {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }

  function markAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }

  function dismiss(id: string) {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }

  function toggleNotifs() {
    setShowNotifs((v) => !v);
    setShowProfile(false);
  }

  function toggleProfile() {
    setShowProfile((v) => !v);
    setShowNotifs(false);
  }

  const isEmerald = user?.avatar_color === "emerald";

  return (
    <>
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-800 bg-slate-950/80 px-8 py-4 backdrop-blur-md">
        <div>
          <h2 className="text-xl font-semibold text-white">{title}</h2>
          {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-3">
          {/* Search */}
          <div className="relative hidden md:block">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Search equipment, documents, incidents…"
              className="w-72 rounded-lg border border-slate-800 bg-slate-900 py-2 pl-10 pr-4 text-sm text-slate-300 placeholder:text-slate-600 focus:border-emerald-500/50 focus:outline-none focus:ring-1 focus:ring-emerald-500/30"
            />
          </div>

          {/* Notifications bell */}
          <button
            onClick={toggleNotifs}
            aria-label={`Notifications — ${unread} unread`}
            className={cn(
              "relative rounded-lg border p-2 transition-colors",
              showNotifs
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400"
                : "border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700 hover:text-white"
            )}
          >
            <Bell className="h-5 w-5" />
            {unread > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white shadow-lg">
                {unread > 9 ? "9+" : unread}
              </span>
            )}
          </button>

          {/* Avatar / Profile */}
          <button
            onClick={toggleProfile}
            aria-label="Profile menu"
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ring-2 transition-all",
              showProfile ? "scale-105" : "hover:scale-105",
              isEmerald
                ? "bg-emerald-500/20 text-emerald-300 ring-emerald-500/50"
                : "bg-cyan-500/20 text-cyan-300 ring-cyan-500/50"
            )}
          >
            {user?.initials ?? "??"}
          </button>
        </div>
      </header>

      {/* Panels */}
      {showNotifs && (
        <NotificationsPanel
          notifications={notifications}
          onClose={() => setShowNotifs(false)}
          onMarkRead={markRead}
          onMarkAllRead={markAllRead}
          onDismiss={dismiss}
        />
      )}

      {showProfile && (
        <ProfileDropdown onClose={() => setShowProfile(false)} />
      )}
    </>
  );
}
