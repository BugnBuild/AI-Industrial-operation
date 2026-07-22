"use client";

import { cn, riskBg, riskColor } from "@/lib/utils";
import type { Equipment } from "@/lib/types";
import Link from "next/link";
import { ArrowRight, Thermometer, Gauge, Activity } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  suffix?: string;
  trend?: string;
  color?: "emerald" | "amber" | "red" | "cyan";
}

const colorMap = {
  emerald: "from-emerald-500/20 to-emerald-500/5 border-emerald-500/20 text-emerald-400",
  amber: "from-amber-500/20 to-amber-500/5 border-amber-500/20 text-amber-400",
  red: "from-red-500/20 to-red-500/5 border-red-500/20 text-red-400",
  cyan: "from-cyan-500/20 to-cyan-500/5 border-cyan-500/20 text-cyan-400",
};

export function StatCard({ label, value, suffix, trend, color = "emerald" }: StatCardProps) {
  return (
    <div className={cn("rounded-xl border bg-gradient-to-br p-5", colorMap[color])}>
      <p className="text-sm text-slate-400">{label}</p>
      <div className="mt-2 flex items-baseline gap-1">
        <span className="text-3xl font-bold text-white">{value}</span>
        {suffix && <span className="text-lg text-slate-400">{suffix}</span>}
      </div>
      {trend && <p className="mt-1 text-xs text-slate-500">{trend}</p>}
    </div>
  );
}

export function EquipmentRiskCard({ equipment }: { equipment: Equipment }) {
  const isCritical = equipment.risk_score >= 70;

  return (
    <Link
      href={`/equipment/${equipment.id}`}
      className={cn(
        "group block rounded-xl border p-4 transition-all hover:ring-1 hover:ring-emerald-500/30",
        riskBg(equipment.risk_score),
        isCritical && "risk-pulse"
      )}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="font-semibold text-white">{equipment.name}</p>
          <p className="text-xs text-slate-400">{equipment.location}</p>
        </div>
        <span className={cn("text-2xl font-bold", riskColor(equipment.risk_score))}>
          {equipment.risk_score}%
        </span>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
        <div className="flex items-center gap-1 text-slate-400">
          <Thermometer className="h-3 w-3" />
          {equipment.temperature_c}°C
        </div>
        <div className="flex items-center gap-1 text-slate-400">
          <Gauge className="h-3 w-3" />
          {equipment.pressure_bar} bar
        </div>
        <div className="flex items-center gap-1 text-slate-400">
          <Activity className="h-3 w-3" />
          {equipment.vibration_mm_s} mm/s
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between text-xs">
        <span className="text-slate-500">RUL: {equipment.remaining_life_days} days</span>
        <span className="flex items-center gap-1 text-emerald-400 opacity-0 transition-opacity group-hover:opacity-100">
          View details <ArrowRight className="h-3 w-3" />
        </span>
      </div>
    </Link>
  );
}
