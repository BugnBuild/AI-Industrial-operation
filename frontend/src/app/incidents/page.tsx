"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/layout/Header";
import { api } from "@/lib/api";
import type { Incident } from "@/lib/types";
import { cn, statusBadge } from "@/lib/utils";
import Link from "next/link";
import { AlertTriangle, GitBranch, ExternalLink } from "lucide-react";

export default function IncidentsPage() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [selected, setSelected] = useState<Incident | null>(null);

  useEffect(() => {
    api.incidents().then((data) => {
      setIncidents(data);
      if (data.length > 0) setSelected(data[0]);
    }).catch(() => {});
  }, []);

  const similar = selected
    ? incidents.filter((i) => selected.similar_to.includes(i.id))
    : [];

  return (
    <>
      <Header title="Incident Intelligence" subtitle="Similar case search, root causes, and corrective actions via GraphRAG" />
      <div className="p-8">
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-1 space-y-3">
            {incidents.map((inc) => (
              <button
                key={inc.id}
                onClick={() => setSelected(inc)}
                className={cn(
                  "w-full rounded-xl border p-4 text-left transition-colors",
                  selected?.id === inc.id
                    ? "border-orange-500/40 bg-orange-500/10"
                    : "border-slate-800 bg-slate-950 hover:border-slate-700"
                )}
              >
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-orange-400" />
                  <span className="text-xs font-mono text-slate-500">{inc.id}</span>
                </div>
                <p className="mt-1 font-medium text-white">{inc.title}</p>
                <p className="text-xs text-slate-500">{inc.date} · {inc.equipment_id}</p>
              </button>
            ))}
          </div>

          <div className="lg:col-span-2 space-y-4">
            {selected && (
              <>
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-xl font-bold text-white">{selected.title}</h3>
                      <p className="text-sm text-slate-500">{selected.id} · {selected.date}</p>
                    </div>
                    <span className={cn("rounded border px-2 py-0.5 text-xs", statusBadge(selected.severity))}>
                      {selected.severity}
                    </span>
                  </div>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-lg bg-slate-900 p-4">
                      <p className="text-xs font-medium text-slate-500">Root Cause</p>
                      <p className="mt-1 text-sm text-white">{selected.root_cause}</p>
                    </div>
                    <div className="rounded-lg bg-slate-900 p-4">
                      <p className="text-xs font-medium text-slate-500">Corrective Action</p>
                      <p className="mt-1 text-sm text-white">{selected.corrective_action}</p>
                    </div>
                  </div>
                  <Link
                    href={`/equipment/${selected.equipment_id}`}
                    className="mt-4 inline-flex items-center gap-1 text-sm text-emerald-400 hover:text-emerald-300"
                  >
                    View equipment {selected.equipment_id} <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>

                {similar.length > 0 && (
                  <div className="rounded-xl border border-violet-500/20 bg-violet-500/5 p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <GitBranch className="h-4 w-4 text-violet-400" />
                      <h3 className="font-semibold text-white">Similar Incidents (GraphRAG)</h3>
                    </div>
                    <div className="space-y-3">
                      {similar.map((s) => (
                        <div key={s.id} className="rounded-lg border border-slate-800 bg-slate-950 p-4">
                          <p className="font-medium text-white">{s.title}</p>
                          <p className="text-xs text-slate-500">{s.date} · Similarity: 94%</p>
                          <p className="mt-1 text-sm text-slate-400">{s.root_cause}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
