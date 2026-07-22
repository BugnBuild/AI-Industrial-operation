"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { api } from "@/lib/api";
import type { Equipment, WorkOrder } from "@/lib/types";
import { cn, riskBg, riskColor, statusBadge } from "@/lib/utils";
import {
  Thermometer, Gauge, Activity, User, Calendar, FileText,
  AlertTriangle, GitBranch, Wrench, CheckCircle, ArrowDown,
} from "lucide-react";

export default function EquipmentPage() {
  const params = useParams();
  const id = params.id as string;
  const [equipment, setEquipment] = useState<Equipment | null>(null);
  const [workOrder, setWorkOrder] = useState<WorkOrder | null>(null);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    api.equipmentById(id).then(setEquipment).catch(() => setEquipment(null));
  }, [id]);

  const generateWorkOrder = async () => {
    setGenerating(true);
    try {
      const wo = await api.workOrder(id);
      setWorkOrder(wo);
    } catch {
      setWorkOrder({
        id: `WO-DEMO-${id}`,
        equipment_id: id,
        equipment_name: equipment?.name || id,
        priority: "High",
        description: `Bearing replacement and lubrication service for ${id}`,
        assigned_to: equipment?.engineer || "Maintenance Team",
        due_date: "2026-02-01",
        status: "Created",
        created_at: new Date().toISOString(),
        estimated_hours: 6,
        parts_required: ["Bearing SKF 6310", "NLGI 2 Grease", "Seal kit"],
      });
    } finally {
      setGenerating(false);
    }
  };

  if (!equipment || "error" in equipment) {
    return (
      <>
        <Header title="Equipment Not Found" />
        <div className="p-8 text-center text-slate-500">
          <Link href="/" className="text-emerald-400 hover:underline">← Back to Dashboard</Link>
        </div>
      </>
    );
  }

  return (
    <>
      <Header title={equipment.name} subtitle={`${equipment.type} · ${equipment.location} · Engineer: ${equipment.engineer}`} />
      <div className="p-8 space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className={cn("rounded-xl border p-5", riskBg(equipment.risk_score))}>
            <p className="text-xs text-slate-500">Failure Probability</p>
            <p className={cn("text-3xl font-bold", riskColor(equipment.risk_score))}>{equipment.failure_probability}%</p>
            <p className="text-xs text-slate-500">Confidence: {equipment.confidence}%</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-5">
            <p className="text-xs text-slate-500">Remaining Useful Life</p>
            <p className="text-3xl font-bold text-white">{equipment.remaining_life_days} days</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-5">
            <p className="text-xs text-slate-500">Risk Score</p>
            <p className={cn("text-3xl font-bold", riskColor(equipment.risk_score))}>{equipment.risk_score}%</p>
            <span className={cn("mt-1 inline-block rounded border px-2 py-0.5 text-xs", statusBadge(equipment.status))}>{equipment.status}</span>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-5">
            <p className="text-xs text-slate-500">Live Sensors</p>
            <div className="mt-2 space-y-1 text-sm">
              <div className="flex items-center gap-2 text-slate-400"><Thermometer className="h-3 w-3" /> {equipment.temperature_c}°C</div>
              <div className="flex items-center gap-2 text-slate-400"><Gauge className="h-3 w-3" /> {equipment.pressure_bar} bar</div>
              <div className="flex items-center gap-2 text-slate-400"><Activity className="h-3 w-3" /> {equipment.vibration_mm_s} mm/s</div>
            </div>
          </div>
        </div>

        {equipment.rca_chain && equipment.rca_chain.length > 0 && (
          <div className="rounded-xl border border-violet-500/20 bg-violet-500/5 p-6">
            <div className="flex items-center gap-2 mb-4">
              <GitBranch className="h-5 w-5 text-violet-400" />
              <h3 className="font-semibold text-white">Root Cause Analysis — RCA Agent</h3>
            </div>
            <div className="flex flex-col items-center gap-1">
              {equipment.rca_chain.map((step, i) => (
                <div key={i} className="flex flex-col items-center">
                  <div className={cn(
                    "rounded-lg px-4 py-2 text-sm font-medium",
                    i === 0 ? "bg-red-500/20 text-red-300 ring-1 ring-red-500/30" :
                    i === equipment.rca_chain!.length - 1 ? "bg-slate-800 text-slate-400" :
                    "bg-slate-900 text-slate-300 ring-1 ring-slate-700"
                  )}>
                    {step}
                  </div>
                  {i < equipment.rca_chain!.length - 1 && (
                    <ArrowDown className="h-4 w-4 text-slate-600 my-0.5" />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-slate-950">
            <div className="border-b border-slate-800 px-5 py-4 flex items-center gap-2">
              <Wrench className="h-4 w-4 text-emerald-400" />
              <h3 className="font-semibold text-white">Maintenance History</h3>
            </div>
            <div className="divide-y divide-slate-800">
              {equipment.maintenance_history?.map((m, i) => (
                <div key={i} className="px-5 py-3">
                  <div className="flex justify-between">
                    <p className="text-sm font-medium text-white">{m.action}</p>
                    <p className="text-xs text-slate-500">{m.date}</p>
                  </div>
                  <p className="text-xs text-slate-500">{m.engineer}</p>
                  <p className="text-xs text-slate-400 mt-1">{m.notes}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {equipment.incidents && equipment.incidents.length > 0 && (
              <div className="rounded-xl border border-slate-800 bg-slate-950">
                <div className="border-b border-slate-800 px-5 py-4 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-orange-400" />
                  <h3 className="font-semibold text-white">Incidents</h3>
                </div>
                {equipment.incidents.map((inc) => (
                  <div key={inc.id} className="px-5 py-3 border-b border-slate-800 last:border-0">
                    <p className="text-sm font-medium text-white">{inc.title}</p>
                    <p className="text-xs text-slate-500">{inc.date} · {inc.severity}</p>
                  </div>
                ))}
              </div>
            )}

            {equipment.documents && equipment.documents.length > 0 && (
              <div className="rounded-xl border border-slate-800 bg-slate-950">
                <div className="border-b border-slate-800 px-5 py-4 flex items-center gap-2">
                  <FileText className="h-4 w-4 text-violet-400" />
                  <h3 className="font-semibold text-white">Linked Documents</h3>
                </div>
                {equipment.documents.map((doc) => (
                  <div key={doc.id} className="px-5 py-3 border-b border-slate-800 last:border-0">
                    <p className="text-sm text-white">{doc.name}</p>
                    <p className="text-xs text-slate-500">{doc.type}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-white">AI Recommendation</h3>
              <p className="text-sm text-slate-400 mt-1">
                Replace bearing within 10 days. Lubrication interval exceeded by 14 days. Similar failure in 2022.
              </p>
            </div>
            {!workOrder ? (
              <button
                onClick={generateWorkOrder}
                disabled={generating}
                className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-500 disabled:opacity-50"
              >
                {generating ? "Generating..." : "Auto-Generate Work Order"}
              </button>
            ) : (
              <div className="flex items-center gap-2 text-emerald-400">
                <CheckCircle className="h-5 w-5" />
                Work Order Created
              </div>
            )}
          </div>

          {workOrder && (
            <div className="mt-4 rounded-lg border border-emerald-500/30 bg-slate-950 p-4 animate-fade-in">
              <div className="grid gap-2 sm:grid-cols-2 text-sm">
                <div><span className="text-slate-500">WO ID:</span> <span className="text-white font-mono">{workOrder.id}</span></div>
                <div><span className="text-slate-500">Priority:</span> <span className="text-red-300">{workOrder.priority}</span></div>
                <div><span className="text-slate-500">Assigned:</span> <span className="text-white">{workOrder.assigned_to}</span></div>
                <div><span className="text-slate-500">Due:</span> <span className="text-white">{workOrder.due_date}</span></div>
                <div className="sm:col-span-2"><span className="text-slate-500">Description:</span> <span className="text-white">{workOrder.description}</span></div>
                <div className="sm:col-span-2">
                  <span className="text-slate-500">Parts:</span>{" "}
                  {workOrder.parts_required.map((p) => (
                    <span key={p} className="mr-2 inline-block rounded bg-slate-800 px-2 py-0.5 text-xs text-slate-300">{p}</span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
