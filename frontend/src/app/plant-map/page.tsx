"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { PlantMap } from "@/components/plant/PlantMap";
import { api } from "@/lib/api";
import type { PlantMapData, Equipment } from "@/lib/types";
import { cn, riskBg, riskColor, statusBadge } from "@/lib/utils";
import { Thermometer, Gauge, Activity, User, Calendar } from "lucide-react";

export default function PlantMapPage() {
  const [mapData, setMapData] = useState<PlantMapData | null>(null);
  const [selectedId, setSelectedId] = useState<string>("P101");
  const [equipment, setEquipment] = useState<Equipment | null>(null);

  useEffect(() => {
    api.plantMap().then(setMapData).catch(() => {});
  }, []);

  useEffect(() => {
    if (selectedId) {
      api.equipmentById(selectedId).then(setEquipment).catch(() => setEquipment(null));
    }
  }, [selectedId]);

  return (
    <>
      <Header title="Plant Digital Twin" subtitle="Interactive plant map — click equipment for full intelligence" />
      <div className="p-8">
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            {mapData ? (
              <PlantMap data={mapData} selectedId={selectedId} onSelect={setSelectedId} />
            ) : (
              <div className="flex h-[420px] items-center justify-center rounded-xl border border-slate-800 text-slate-500">
                Loading plant map...
              </div>
            )}
          </div>

          <div className="space-y-4">
            {equipment && !("error" in equipment) ? (
              <div className={cn("rounded-xl border p-5", riskBg(equipment.risk_score))}>
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-white">{equipment.name}</h3>
                    <p className="text-sm text-slate-400">{equipment.type} · {equipment.location}</p>
                  </div>
                  <span className={cn("rounded border px-2 py-0.5 text-xs", statusBadge(equipment.status))}>
                    {equipment.status}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-lg bg-slate-900/80 p-3 text-center">
                    <p className={cn("text-2xl font-bold", riskColor(equipment.risk_score))}>{equipment.failure_probability}%</p>
                    <p className="text-[10px] text-slate-500">Failure Probability</p>
                  </div>
                  <div className="rounded-lg bg-slate-900/80 p-3 text-center">
                    <p className="text-2xl font-bold text-white">{equipment.remaining_life_days}</p>
                    <p className="text-[10px] text-slate-500">Days RUL</p>
                  </div>
                </div>

                <div className="mt-4 space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-slate-400"><Thermometer className="h-4 w-4" /> {equipment.temperature_c}°C</div>
                  <div className="flex items-center gap-2 text-slate-400"><Gauge className="h-4 w-4" /> {equipment.pressure_bar} bar</div>
                  <div className="flex items-center gap-2 text-slate-400"><Activity className="h-4 w-4" /> {equipment.vibration_mm_s} mm/s vibration</div>
                  <div className="flex items-center gap-2 text-slate-400"><User className="h-4 w-4" /> {equipment.engineer}</div>
                  <div className="flex items-center gap-2 text-slate-400"><Calendar className="h-4 w-4" /> Next maint: {equipment.next_maintenance}</div>
                </div>

                <Link
                  href={`/equipment/${equipment.id}`}
                  className="mt-4 block w-full rounded-lg bg-emerald-600 py-2.5 text-center text-sm font-medium text-white hover:bg-emerald-500"
                >
                  Full Equipment Intelligence →
                </Link>
              </div>
            ) : (
              <div className="rounded-xl border border-slate-800 p-5 text-center text-slate-500">
                Click equipment on the map
              </div>
            )}

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
              <p className="text-xs font-medium text-slate-400 mb-2">P&ID Vision AI Detected</p>
              <div className="flex flex-wrap gap-1">
                {["Pump", "Valve", "Tank", "Pipeline", "Heat Exchanger"].map((t) => (
                  <span key={t} className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-500">{t}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
