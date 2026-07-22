export type NotifLevel = "critical" | "warning" | "info" | "success";

export interface Notification {
  id: string;
  title: string;
  body: string;
  level: NotifLevel;
  time: string;        // ISO string
  read: boolean;
  category: "equipment" | "compliance" | "incident" | "system" | "maintenance";
  link?: string;
}

// Seed notifications from live backend data.
// Called once on mount; supplements with static ones for demo completeness.
export function buildNotifications(
  equipment: { id: string; name: string; risk_score: number; remaining_life_days: number; status: string }[],
  compliance: { issues: { id: string; title: string; severity: string; due_date: string; regulation: string }[] },
  incidents: { id: string; title: string; severity: string; date: string }[]
): Notification[] {
  const now = new Date();
  const list: Notification[] = [];

  // Equipment alerts
  for (const eq of equipment) {
    if (eq.risk_score >= 80) {
      list.push({
        id: `eq-crit-${eq.id}`,
        title: `Critical Risk — ${eq.id}`,
        body: `${eq.name} has ${eq.risk_score}% failure probability. ${eq.remaining_life_days} days remaining useful life.`,
        level: "critical",
        time: new Date(now.getTime() - 12 * 60000).toISOString(),
        read: false,
        category: "equipment",
        link: `/equipment/${eq.id}`,
      });
    } else if (eq.risk_score >= 50) {
      list.push({
        id: `eq-warn-${eq.id}`,
        title: `Warning — ${eq.id}`,
        body: `${eq.name} at ${eq.risk_score}% risk. Schedule inspection soon.`,
        level: "warning",
        time: new Date(now.getTime() - 45 * 60000).toISOString(),
        read: false,
        category: "equipment",
        link: `/equipment/${eq.id}`,
      });
    }
  }

  // Compliance issues
  for (const issue of (compliance?.issues ?? []).slice(0, 3)) {
    const level: NotifLevel = issue.severity === "Critical" ? "critical" : issue.severity === "High" ? "warning" : "info";
    list.push({
      id: `ci-${issue.id}`,
      title: `Compliance: ${issue.title}`,
      body: `${issue.regulation} — due ${issue.due_date}. Status: Open.`,
      level,
      time: new Date(now.getTime() - 2 * 3600000).toISOString(),
      read: false,
      category: "compliance",
      link: "/compliance",
    });
  }

  // Recent incidents
  for (const inc of incidents.slice(0, 2)) {
    list.push({
      id: `inc-${inc.id}`,
      title: inc.title,
      body: `Severity: ${inc.severity} — recorded ${inc.date}. RCA available.`,
      level: inc.severity === "Critical" ? "critical" : "warning",
      time: new Date(now.getTime() - 6 * 3600000).toISOString(),
      read: true,
      category: "incident",
      link: "/incidents",
    });
  }

  // Static system notifications
  list.push({
    id: "sys-doc-upload",
    title: "Document Indexed",
    body: "Inspection Report Q4 2025.pdf processed — 3 entities extracted.",
    level: "success",
    time: new Date(now.getTime() - 30 * 60000).toISOString(),
    read: true,
    category: "system",
    link: "/documents",
  });

  list.push({
    id: "sys-maint",
    title: "Maintenance Due in 3 Days",
    body: "Scheduled PM for Air Compressor C301 — Utility Block.",
    level: "info",
    time: new Date(now.getTime() - 90 * 60000).toISOString(),
    read: true,
    category: "maintenance",
    link: "/equipment/C301",
  });

  // Sort: unread first, then by time desc
  return list.sort((a, b) => {
    if (a.read !== b.read) return a.read ? 1 : -1;
    return new Date(b.time).getTime() - new Date(a.time).getTime();
  });
}

export function timeAgo(iso: string): string {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}
