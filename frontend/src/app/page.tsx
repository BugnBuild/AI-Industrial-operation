"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/layout/Header";
import { StatCard, EquipmentRiskCard } from "@/components/dashboard/StatCard";
import { KnowledgeGraph } from "@/components/graph/KnowledgeGraph";
import { AIChat } from "@/components/chat/AIChat";
import { api } from "@/lib/api";
import type { DashboardData, GraphNode, GraphEdge } from "@/lib/types";
import Link from "next/link";
import { ArrowRight, Network, AlertTriangle } from "lucide-react";

const FALLBACK_DASHBOARD: DashboardData = {
  plant_health_score: 78,
  compliance_score: 94,
  equipment_at_risk: 2,
  maintenance_due: 3,
  document_coverage: 92,
  incident_trends: { open: 2, resolved_30d: 5, near_miss: 1 },
  knowledge_graph_stats: { nodes: 847, relationships: 2341, documents_indexed: 5 },
  top_risks: [],
};

export default function DashboardPage() {
  const [dashboard, setDashboard] = useState<DashboardData>(FALLBACK_DASHBOARD);
  const [graph, setGraph] = useState<{ nodes: GraphNode[]; edges: GraphEdge[] }>({ nodes: [], edges: [] });

  useEffect(() => {
    api.dashboard().then(setDashboard).catch(() => {});
    api.graph().then(setGraph).catch(() => {});
    api.equipment().then((eq) => {
      setDashboard((d) => ({
        ...d,
        top_risks: eq.sort((a, b) => b.risk_score - a.risk_score).slice(0, 3),
      }));
    }).catch(() => {});
  }, []);

  return (
    <>
      <Header
        title="Executive Dashboard"
        subtitle="Plant-wide health, risk, compliance, and AI insights"
      />
      <div className="p-8 space-y-8">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 xl:grid-cols-6">
          <StatCard label="Plant Health" value={dashboard.plant_health_score} suffix="%" color="emerald" trend="↓ 3% from last month" />
          <StatCard label="Compliance" value={dashboard.compliance_score} suffix="%" color="cyan" trend="3 open issues" />
          <StatCard label="At Risk" value={dashboard.equipment_at_risk} color="red" trend="Equipment flagged" />
          <StatCard label="Maint. Due" value={dashboard.maintenance_due} color="amber" trend="Next 7 days" />
          <StatCard label="Doc Coverage" value={dashboard.document_coverage} suffix="%" color="emerald" trend={`${dashboard.knowledge_graph_stats.documents_indexed} docs indexed`} />
          <StatCard label="Incidents" value={dashboard.incident_trends.open} color="red" trend={`${dashboard.incident_trends.resolved_30d} resolved (30d)`} />
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">Equipment Risk — Top Priority</h3>
              <Link href="/plant-map" className="flex items-center gap-1 text-sm text-emerald-400 hover:text-emerald-300">
                Plant Map <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {dashboard.top_risks.map((eq) => (
                <EquipmentRiskCard key={eq.id} equipment={eq} />
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-5">
              <div className="flex items-center gap-2 mb-4">
                <Network className="h-4 w-4 text-violet-400" />
                <h3 className="font-semibold text-white">Knowledge Graph</h3>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-slate-500">Nodes</span><span className="text-white font-mono">{dashboard.knowledge_graph_stats.nodes.toLocaleString()}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Relationships</span><span className="text-white font-mono">{dashboard.knowledge_graph_stats.relationships.toLocaleString()}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Documents</span><span className="text-white font-mono">{dashboard.knowledge_graph_stats.documents_indexed}</span></div>
              </div>
              <Link href="/knowledge-graph" className="mt-4 block text-center rounded-lg bg-violet-500/10 py-2 text-sm text-violet-300 ring-1 ring-violet-500/20 hover:bg-violet-500/20">
                Explore Graph →
              </Link>
            </div>

            <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-5">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle className="h-4 w-4 text-red-400" />
                <h3 className="font-semibold text-white">Active Alert</h3>
              </div>
              <p className="text-sm text-red-200">Pump P101 — 87% failure probability. Bearing replacement recommended within 10 days.</p>
              <Link href="/equipment/P101" className="mt-3 inline-block text-xs text-red-300 underline">View P101 →</Link>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div>
            <h3 className="mb-4 text-lg font-semibold text-white">Knowledge Graph Preview</h3>
            <div className="h-[320px]">
              {graph.nodes.length > 0 ? (
                <KnowledgeGraph nodes={graph.nodes} edges={graph.edges} highlightId="P101" compact />
              ) : (
                <div className="flex h-full items-center justify-center rounded-xl border border-slate-800 text-slate-500">
                  Loading graph...
                </div>
              )}
            </div>
          </div>
          <div>
            <h3 className="mb-4 text-lg font-semibold text-white">AI Chat — Quick Query</h3>
            <AIChat compact />
          </div>
        </div>
      </div>
    </>
  );
}
