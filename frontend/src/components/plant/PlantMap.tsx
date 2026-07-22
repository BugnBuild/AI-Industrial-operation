"use client";

import Link from "next/link";
import type { PlantMapData } from "@/lib/types";
import { cn, riskColor } from "@/lib/utils";

interface PlantMapProps {
  data: PlantMapData;
  selectedId?: string;
  onSelect?: (id: string) => void;
}

const TYPE_ICONS: Record<string, string> = {
  Pump: "⬡",
  Tank: "▣",
  Valve: "◆",
  Compressor: "◎",
  "Heat Exchanger": "▤",
};

export function PlantMap({ data, selectedId, onSelect }: PlantMapProps) {
  const eqPositions = Object.fromEntries(data.equipment.map((e) => [e.id, e]));

  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
      <svg viewBox="0 0 680 480" className="h-full w-full" style={{ minHeight: 420 }}>
        <defs>
          <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="680" height="480" fill="url(#grid)" />

        {data.zones.map((zone) => (
          <g key={zone.id}>
            <rect
              x={zone.x}
              y={zone.y}
              width={zone.width}
              height={zone.height}
              rx="8"
              fill="#111827"
              stroke="#334155"
              strokeWidth="1"
              strokeDasharray="4 2"
            />
            <text x={zone.x + 10} y={zone.y + 20} fill="#64748b" fontSize="11" fontWeight="600">
              {zone.name}
            </text>
          </g>
        ))}

        {data.pipelines.map((pipe, i) => {
          const from = eqPositions[pipe.from];
          const to = eqPositions[pipe.to];
          if (!from || !to) return null;
          return (
            <line
              key={i}
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
              stroke="#475569"
              strokeWidth="3"
              strokeLinecap="round"
            />
          );
        })}

        {data.equipment.map((eq) => {
          const isSelected = eq.id === selectedId;
          const isCritical = eq.risk >= 70;
          const fill = eq.risk >= 70 ? "#ef4444" : eq.risk >= 40 ? "#f59e0b" : "#10b981";

          return (
            <g
              key={eq.id}
              className="cursor-pointer"
              onClick={() => onSelect?.(eq.id)}
            >
              {isCritical && (
                <circle cx={eq.x} cy={eq.y} r="28" fill={fill} opacity="0.15">
                  <animate attributeName="r" values="24;32;24" dur="2s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.2;0.05;0.2" dur="2s" repeatCount="indefinite" />
                </circle>
              )}
              <circle
                cx={eq.x}
                cy={eq.y}
                r={isSelected ? 22 : 18}
                fill={fill + "33"}
                stroke={fill}
                strokeWidth={isSelected ? 3 : 2}
              />
              <text x={eq.x} y={eq.y + 4} textAnchor="middle" fill="#e2e8f0" fontSize="10" fontWeight="bold">
                {TYPE_ICONS[eq.type] || "●"}
              </text>
              <text x={eq.x} y={eq.y + 34} textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="600">
                {eq.name}
              </text>
              <text x={eq.x} y={eq.y + 46} textAnchor="middle" fill={fill} fontSize="9">
                Risk {eq.risk}%
              </text>
            </g>
          );
        })}
      </svg>

      <div className="absolute right-3 top-3 rounded-lg bg-slate-900/90 p-3 text-xs ring-1 ring-slate-800">
        <p className="mb-2 font-medium text-slate-400">Legend</p>
        <div className="space-y-1">
          <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Healthy (&lt;40%)</div>
          <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-amber-500" /> Warning (40-70%)</div>
          <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-red-500" /> Critical (&gt;70%)</div>
        </div>
      </div>
    </div>
  );
}

export function PlantMapWithPanel({ data }: { data: PlantMapData }) {
  return (
    <PlantMap data={data} />
  );
}

export function EquipmentMiniPanel({ id }: { id: string }) {
  return (
    <Link
      href={`/equipment/${id}`}
      className="mt-3 block rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300 hover:bg-emerald-500/20"
    >
      View {id} details →
    </Link>
  );
}
