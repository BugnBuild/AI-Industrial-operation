"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/layout/Header";
import { api } from "@/lib/api";
import type { ComplianceIssue } from "@/lib/types";
import { cn, statusBadge } from "@/lib/utils";
import { Shield, CheckCircle, XCircle, AlertTriangle } from "lucide-react";

export default function CompliancePage() {
  const [data, setData] = useState<{ score: number; issues: ComplianceIssue[]; checks_passed: number; checks_total: number } | null>(null);

  useEffect(() => {
    api.compliance().then(setData).catch(() => {});
  }, []);

  const severityIcon = (s: string) => {
    if (s === "Critical") return <XCircle className="h-4 w-4 text-red-400" />;
    if (s === "High") return <AlertTriangle className="h-4 w-4 text-red-400" />;
    if (s === "Medium") return <AlertTriangle className="h-4 w-4 text-amber-400" />;
    return <AlertTriangle className="h-4 w-4 text-slate-400" />;
  };

  return (
    <>
      <Header title="Compliance Agent" subtitle="Factory Act, OISD, PESO, ISO — automated compliance monitoring" />
      <div className="p-8 space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-cyan-500/20 bg-gradient-to-br from-cyan-500/10 to-transparent p-6">
            <div className="flex items-center gap-2 text-cyan-400">
              <Shield className="h-5 w-5" />
              <span className="text-sm font-medium">Compliance Score</span>
            </div>
            <p className="mt-2 text-4xl font-bold text-white">{data?.score ?? 94}%</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-6">
            <p className="text-sm text-slate-500">Checks Passed</p>
            <p className="mt-2 text-3xl font-bold text-emerald-400">{data?.checks_passed ?? 47}/{data?.checks_total ?? 50}</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-6">
            <p className="text-sm text-slate-500">Open Issues</p>
            <p className="mt-2 text-3xl font-bold text-red-400">{data?.issues.filter((i) => i.status === "Open").length ?? 3}</p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950">
          <div className="border-b border-slate-800 px-5 py-4">
            <h3 className="font-semibold text-white">Compliance Issues</h3>
            <p className="text-xs text-slate-500">AI cross-references uploaded regulations against plant inspection data</p>
          </div>
          <div className="divide-y divide-slate-800">
            {data?.issues.map((issue) => (
              <div key={issue.id} className="flex items-center gap-4 px-5 py-4">
                {severityIcon(issue.severity)}
                <div className="flex-1">
                  <p className="font-medium text-white">{issue.title}</p>
                  <p className="text-xs text-slate-500">{issue.regulation} · Due: {issue.due_date}</p>
                </div>
                <span className={cn("rounded border px-2 py-0.5 text-xs", statusBadge(issue.severity))}>
                  {issue.severity}
                </span>
                <span className={cn("rounded border px-2 py-0.5 text-xs", issue.status === "Open" ? "bg-red-500/10 text-red-300 border-red-500/20" : "bg-amber-500/10 text-amber-300 border-amber-500/20")}>
                  {issue.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950 p-5">
          <h3 className="mb-3 font-semibold text-white">Regulations Indexed</h3>
          <div className="flex flex-wrap gap-2">
            {["Factory Act 1948", "OISD-117", "OISD-118", "PESO", "ISO 45001", "ISO 14001", "Company SOP"].map((r) => (
              <span key={r} className="flex items-center gap-1 rounded-lg bg-slate-800 px-3 py-1.5 text-xs text-slate-400">
                <CheckCircle className="h-3 w-3 text-emerald-500" /> {r}
              </span>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
