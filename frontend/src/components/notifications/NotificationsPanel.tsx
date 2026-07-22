"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import {
  X, Bell, AlertTriangle, CheckCircle, Info, Zap,
  Cpu, ShieldAlert, Wrench, Settings, ChevronRight
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Notification, NotifLevel } from "@/lib/notifications";
import { timeAgo } from "@/lib/notifications";

interface NotificationsPanelProps {
  notifications: Notification[];
  onClose: () => void;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onDismiss: (id: string) => void;
}

function levelIcon(level: NotifLevel) {
  switch (level) {
    case "critical": return <AlertTriangle className="h-4 w-4 text-red-400" />;
    case "warning":  return <Zap className="h-4 w-4 text-amber-400" />;
    case "success":  return <CheckCircle className="h-4 w-4 text-emerald-400" />;
    default:         return <Info className="h-4 w-4 text-cyan-400" />;
  }
}

function levelRing(level: NotifLevel) {
  switch (level) {
    case "critical": return "ring-red-500/30 bg-red-500/5";
    case "warning":  return "ring-amber-500/30 bg-amber-500/5";
    case "success":  return "ring-emerald-500/30 bg-emerald-500/5";
    default:         return "ring-cyan-500/20 bg-cyan-500/5";
  }
}

function categoryIcon(cat: Notification["category"]) {
  switch (cat) {
    case "equipment":   return <Cpu className="h-3 w-3" />;
    case "compliance":  return <ShieldAlert className="h-3 w-3" />;
    case "maintenance": return <Wrench className="h-3 w-3" />;
    case "system":      return <Settings className="h-3 w-3" />;
    default:            return <Bell className="h-3 w-3" />;
  }
}

export function NotificationsPanel({
  notifications,
  onClose,
  onMarkRead,
  onMarkAllRead,
  onDismiss,
}: NotificationsPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const unread = notifications.filter((n) => !n.read).length;

  // Close on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        onClose();
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onClose]);

  // Close on Escape
  useEffect(() => {
    function handler(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  const groups: Record<string, Notification[]> = {};
  for (const n of notifications) {
    const key = n.read ? "Earlier" : "New";
    (groups[key] ??= []).push(n);
  }
  const order = ["New", "Earlier"];

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[1px]" onClick={onClose} />

      {/* Panel */}
      <div
        ref={panelRef}
        className="fixed right-4 top-16 z-50 flex w-96 max-h-[calc(100vh-5rem)] flex-col rounded-2xl border border-slate-700/60 bg-slate-950 shadow-2xl shadow-black/60 animate-in slide-in-from-top-2 duration-200"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-slate-400" />
            <h3 className="font-semibold text-white">Notifications</h3>
            {unread > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1.5 text-[10px] font-bold text-white">
                {unread}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {unread > 0 && (
              <button
                onClick={onMarkAllRead}
                className="text-xs text-emerald-400 hover:text-emerald-300 transition-colors"
              >
                Mark all read
              </button>
            )}
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-800 hover:text-white transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-800/60">
          {notifications.length === 0 && (
            <div className="flex flex-col items-center gap-3 py-14 text-slate-500">
              <CheckCircle className="h-10 w-10 text-emerald-500/40" />
              <p className="text-sm">All caught up!</p>
            </div>
          )}

          {order.map((group) => {
            const items = groups[group];
            if (!items?.length) return null;
            return (
              <div key={group}>
                <div className="sticky top-0 z-10 bg-slate-950/95 backdrop-blur-sm px-5 py-2 border-b border-slate-800/60">
                  <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                    {group}
                  </span>
                </div>
                {items.map((notif) => (
                  <NotifItem
                    key={notif.id}
                    notif={notif}
                    onMarkRead={onMarkRead}
                    onDismiss={onDismiss}
                    onClose={onClose}
                  />
                ))}
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="border-t border-slate-800 px-5 py-3">
          <p className="text-center text-xs text-slate-600">
            Auto-refreshed from plant sensors · last update just now
          </p>
        </div>
      </div>
    </>
  );
}

function NotifItem({
  notif,
  onMarkRead,
  onDismiss,
  onClose,
}: {
  notif: Notification;
  onMarkRead: (id: string) => void;
  onDismiss: (id: string) => void;
  onClose: () => void;
}) {
  const content = (
    <div
      className={cn(
        "group relative flex gap-3 px-5 py-4 transition-colors hover:bg-slate-900/60",
        !notif.read && "bg-slate-900/30"
      )}
      onClick={() => { if (!notif.read) onMarkRead(notif.id); }}
    >
      {/* Unread dot */}
      {!notif.read && (
        <span className="absolute left-2 top-1/2 -translate-y-1/2 h-1.5 w-1.5 rounded-full bg-emerald-400" />
      )}

      {/* Icon */}
      <div className={cn("mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ring-1", levelRing(notif.level))}>
        {levelIcon(notif.level)}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className={cn("text-sm font-medium leading-snug", notif.read ? "text-slate-300" : "text-white")}>
            {notif.title}
          </p>
          <button
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onDismiss(notif.id); }}
            className="shrink-0 rounded p-0.5 text-slate-600 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-slate-800 hover:text-slate-400"
            aria-label="Dismiss"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
        <p className="mt-0.5 text-xs text-slate-500 leading-relaxed line-clamp-2">{notif.body}</p>
        <div className="mt-2 flex items-center gap-2">
          <span className="flex items-center gap-1 text-[10px] text-slate-600">
            {categoryIcon(notif.category)}
            <span className="capitalize">{notif.category}</span>
          </span>
          <span className="text-slate-700">·</span>
          <span className="text-[10px] text-slate-600">{timeAgo(notif.time)}</span>
          {notif.link && (
            <>
              <span className="text-slate-700">·</span>
              <span className="flex items-center gap-0.5 text-[10px] text-emerald-500">
                View <ChevronRight className="h-2.5 w-2.5" />
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );

  if (notif.link) {
    return (
      <Link href={notif.link} onClick={() => { onMarkRead(notif.id); onClose(); }}>
        {content}
      </Link>
    );
  }
  return content;
}
