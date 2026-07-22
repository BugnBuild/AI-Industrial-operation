"use client";

import { useEffect, useRef, useState } from "react";
import type { GraphNode, GraphEdge } from "@/lib/types";

const NODE_COLORS: Record<string, string> = {
  equipment: "#10b981",
  person: "#06b6d4",
  failure: "#ef4444",
  document: "#8b5cf6",
  regulation: "#f59e0b",
  incident: "#f97316",
};

interface KnowledgeGraphProps {
  nodes: GraphNode[];
  edges: GraphEdge[];
  highlightId?: string;
  compact?: boolean;
}

export function KnowledgeGraph({ nodes, edges, highlightId, compact }: KnowledgeGraphProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const positionsRef = useRef<Map<string, { x: number; y: number; vx: number; vy: number }>>(new Map());

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    const W = rect.width;
    const H = rect.height;

    const positions = positionsRef.current;
    if (positions.size === 0) {
      nodes.forEach((n, i) => {
        const angle = (i / nodes.length) * Math.PI * 2;
        const r = Math.min(W, H) * 0.32;
        positions.set(n.id, {
          x: W / 2 + Math.cos(angle) * r,
          y: H / 2 + Math.sin(angle) * r,
          vx: 0,
          vy: 0,
        });
      });
    }

    let frame: number;
    const simulate = () => {
      const centerX = W / 2;
      const centerY = H / 2;

      nodes.forEach((n) => {
        const p = positions.get(n.id)!;
        p.vx += (centerX - p.x) * 0.002;
        p.vy += (centerY - p.y) * 0.002;
      });

      edges.forEach((e) => {
        const a = positions.get(e.source);
        const b = positions.get(e.target);
        if (!a || !b) return;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const force = (dist - 120) * 0.005;
        a.vx += (dx / dist) * force;
        a.vy += (dy / dist) * force;
        b.vx -= (dx / dist) * force;
        b.vy -= (dy / dist) * force;
      });

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = positions.get(nodes[i].id)!;
          const b = positions.get(nodes[j].id)!;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          if (dist < 80) {
            const force = (80 - dist) * 0.05;
            a.vx -= (dx / dist) * force;
            a.vy -= (dy / dist) * force;
            b.vx += (dx / dist) * force;
            b.vy += (dy / dist) * force;
          }
        }
      }

      nodes.forEach((n) => {
        const p = positions.get(n.id)!;
        p.vx *= 0.85;
        p.vy *= 0.85;
        p.x += p.vx;
        p.y += p.vy;
        p.x = Math.max(40, Math.min(W - 40, p.x));
        p.y = Math.max(40, Math.min(H - 40, p.y));
      });

      ctx.clearRect(0, 0, W, H);

      edges.forEach((e) => {
        const a = positions.get(e.source);
        const b = positions.get(e.target);
        if (!a || !b) return;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = "rgba(100, 116, 139, 0.3)";
        ctx.lineWidth = 1;
        ctx.stroke();

        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        if (!compact) {
          ctx.fillStyle = "rgba(148, 163, 184, 0.5)";
          ctx.font = "9px sans-serif";
          ctx.fillText(e.label, mx, my);
        }
      });

      nodes.forEach((n) => {
        const p = positions.get(n.id)!;
        const isHighlight = n.id === highlightId || n.id === hovered;
        const color = NODE_COLORS[n.type] || "#64748b";
        const radius = isHighlight ? 14 : 10;

        if (isHighlight) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, radius + 6, 0, Math.PI * 2);
          ctx.fillStyle = color + "33";
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.strokeStyle = isHighlight ? "#fff" : color;
        ctx.lineWidth = isHighlight ? 2 : 1;
        ctx.stroke();

        ctx.fillStyle = "#e2e8f0";
        ctx.font = `${compact ? 9 : 11}px sans-serif`;
        ctx.textAlign = "center";
        ctx.fillText(n.label, p.x, p.y + radius + 14);
      });

      frame = requestAnimationFrame(simulate);
    };

    simulate();
    return () => cancelAnimationFrame(frame);
  }, [nodes, edges, highlightId, hovered, compact]);

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    let found: string | null = null;
    positionsRef.current.forEach((p, id) => {
      const dx = mx - p.x;
      const dy = my - p.y;
      if (Math.sqrt(dx * dx + dy * dy) < 16) found = id;
    });
    setHovered(found);
  };

  return (
    <div className="relative h-full w-full overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
      <canvas
        ref={canvasRef}
        className="h-full w-full cursor-pointer"
        style={{ minHeight: compact ? 280 : 480 }}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHovered(null)}
      />
      {!compact && (
        <div className="absolute bottom-3 left-3 flex flex-wrap gap-2">
          {Object.entries(NODE_COLORS).map(([type, color]) => (
            <span key={type} className="flex items-center gap-1 rounded bg-slate-900/90 px-2 py-1 text-[10px] text-slate-400">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
              {type}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
