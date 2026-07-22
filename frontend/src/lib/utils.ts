import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function riskColor(score: number): string {
  if (score >= 70) return "text-red-400";
  if (score >= 40) return "text-amber-400";
  return "text-emerald-400";
}

export function riskBg(score: number): string {
  if (score >= 70) return "bg-red-500/20 border-red-500/40";
  if (score >= 40) return "bg-amber-500/20 border-amber-500/40";
  return "bg-emerald-500/20 border-emerald-500/40";
}

export function statusBadge(status: string): string {
  switch (status) {
    case "At Risk":
    case "Critical":
      return "bg-red-500/20 text-red-300 border-red-500/30";
    case "Warning":
    case "Major":
      return "bg-amber-500/20 text-amber-300 border-amber-500/30";
    case "Healthy":
    case "Processed":
      return "bg-emerald-500/20 text-emerald-300 border-emerald-500/30";
    default:
      return "bg-slate-500/20 text-slate-300 border-slate-500/30";
  }
}
