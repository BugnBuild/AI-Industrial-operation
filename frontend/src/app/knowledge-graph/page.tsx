"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/layout/Header";
import { KnowledgeGraph } from "@/components/graph/KnowledgeGraph";
import { api } from "@/lib/api";
import type { GraphNode, GraphEdge } from "@/lib/types";

export default function KnowledgeGraphPage() {
  const [graph, setGraph] = useState<{ nodes: GraphNode[]; edges: GraphEdge[] }>({ nodes: [], edges: [] });

  useEffect(() => {
    api.graph().then(setGraph).catch(() => {});
  }, []);

  return (
    <>
      <Header
        title="Industrial Knowledge Graph"
        subtitle="Equipment → Process → Worker → Failure → Regulation relationships (Neo4j)"
      />
      <div className="p-8">
        <div className="mb-6 grid grid-cols-3 gap-4">
          {[
            { label: "Equipment Nodes", value: graph.nodes.filter((n) => n.type === "equipment").length },
            { label: "Document Links", value: graph.nodes.filter((n) => n.type === "document").length },
            { label: "Relationships", value: graph.edges.length },
          ].map((s) => (
            <div key={s.label} className="rounded-xl border border-slate-800 bg-slate-950 p-4 text-center">
              <p className="text-2xl font-bold text-white">{s.value}</p>
              <p className="text-xs text-slate-500">{s.label}</p>
            </div>
          ))}
        </div>
        <div className="h-[calc(100vh-16rem)]">
          <KnowledgeGraph nodes={graph.nodes} edges={graph.edges} highlightId="P101" />
        </div>
      </div>
    </>
  );
}
