"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Bot, User, FileText, Sparkles, Wrench } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ChatResponse, Citation } from "@/lib/types";
import Link from "next/link";

const SUGGESTED_QUERIES = [
  "Which pumps are most likely to fail this month?",
  "Why did Pump P101 fail last year?",
  "Show equipment needing maintenance next week",
  "Show similar incidents",
];

interface Message {
  role: "user" | "assistant";
  content: string;
  agents?: string[];
  citations?: Citation[];
  equipment_highlight?: string | null;
  llm_provider?: string;
}

interface AIChatProps {
  onQuery?: (message: string) => Promise<ChatResponse>;
  compact?: boolean;
}

export function AIChat({ onQuery, compact }: AIChatProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "I'm PlantMind AI — your industrial operations brain. I reason across maintenance logs, SOPs, P&IDs, incidents, and the knowledge graph. What would you like to know?",
      agents: ["Knowledge Agent"],
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", content: text }]);
    setLoading(true);

    try {
      const response = onQuery
        ? await onQuery(text)
        : await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/api/chat`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: text }),
          }).then((r) => r.json());

      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          content: response.answer,
          agents: response.agents,
          citations: response.citations,
          equipment_highlight: response.equipment_highlight,
        },
      ]);
    } catch {
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          content: "Backend unavailable. Start the FastAPI server (`uvicorn main:app --reload` in /backend) or use the demo dashboard.",
          agents: ["System"],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={cn("flex flex-col rounded-xl border border-slate-800 bg-slate-950", compact ? "h-[420px]" : "h-[calc(100vh-12rem)]")}>
      <div className="flex items-center gap-2 border-b border-slate-800 px-4 py-3">
        <Sparkles className="h-4 w-4 text-emerald-400" />
        <span className="text-sm font-medium text-white">GraphRAG Chat</span>
        <span className="ml-auto text-xs text-slate-500">Multi-Agent Orchestrator</span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, i) => (
          <div key={i} className={cn("flex gap-3 animate-fade-in", msg.role === "user" ? "flex-row-reverse" : "")}>
            <div className={cn(
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
              msg.role === "user" ? "bg-slate-800" : "bg-emerald-500/20"
            )}>
              {msg.role === "user" ? <User className="h-4 w-4 text-slate-400" /> : <Bot className="h-4 w-4 text-emerald-400" />}
            </div>
            <div className={cn("max-w-[85%] space-y-2", msg.role === "user" ? "text-right" : "")}>
              {msg.agents && msg.agents.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {msg.agents.map((a) => (
                    <span key={a} className="inline-flex items-center gap-1 rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-400">
                      <Wrench className="h-2.5 w-2.5" /> {a}
                    </span>
                  ))}
                </div>
              )}
              <div className={cn(
                "rounded-xl px-4 py-3 text-sm leading-relaxed",
                msg.role === "user"
                  ? "bg-emerald-500/10 text-emerald-100"
                  : "bg-slate-900 text-slate-300"
              )}>
                <div className="whitespace-pre-wrap">{msg.content}</div>
              </div>
              {msg.citations && msg.citations.length > 0 && (
                <div className="space-y-1">
                  {msg.citations.map((c, j) => (
                    <div key={j} className="flex items-start gap-2 rounded-lg border border-slate-800 bg-slate-900/50 px-3 py-2 text-xs">
                      <FileText className="mt-0.5 h-3 w-3 shrink-0 text-violet-400" />
                      <div>
                        <span className="font-medium text-violet-300">{c.source}</span>
                        {c.page > 0 && <span className="text-slate-500"> — p.{c.page}</span>}
                        <p className="text-slate-500">{c.excerpt}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {msg.equipment_highlight && (
                <Link
                  href={`/equipment/${msg.equipment_highlight}`}
                  className="inline-flex items-center gap-1 rounded-lg bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-300 ring-1 ring-red-500/30 hover:bg-red-500/20"
                >
                  View {msg.equipment_highlight} →
                </Link>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/20">
              <Bot className="h-4 w-4 text-emerald-400 animate-pulse" />
            </div>
            <div className="rounded-xl bg-slate-900 px-4 py-3 text-sm text-slate-500">
              Agents collaborating across knowledge graph...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {!compact && messages.length <= 1 && (
        <div className="border-t border-slate-800 px-4 py-2">
          <p className="mb-2 text-xs text-slate-500">Suggested queries for demo:</p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_QUERIES.map((q) => (
              <button
                key={q}
                onClick={() => sendMessage(q)}
                className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-slate-400 hover:border-emerald-500/30 hover:text-emerald-400"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="border-t border-slate-800 p-4">
        <form
          onSubmit={(e) => { e.preventDefault(); sendMessage(input); }}
          className="flex gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything about equipment, maintenance, compliance..."
            className="flex-1 rounded-lg border border-slate-800 bg-slate-900 px-4 py-2.5 text-sm text-slate-300 placeholder:text-slate-600 focus:border-emerald-500/50 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-emerald-600 px-4 py-2.5 text-white hover:bg-emerald-500 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
