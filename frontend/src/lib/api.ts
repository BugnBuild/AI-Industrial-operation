const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// Returns true when running in a browser with no backend configured
// (e.g. Vercel frontend-only deploy with no NEXT_PUBLIC_API_URL set)
export const isMockMode =
  typeof window !== "undefined" &&
  !process.env.NEXT_PUBLIC_API_URL &&
  typeof fetch !== "undefined";

async function fetchAPI<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options?.headers },
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export const api = {
  dashboard: () =>
    fetchAPI<import("./types").DashboardData>("/api/dashboard"),
  equipment: () =>
    fetchAPI<import("./types").Equipment[]>("/api/equipment"),
  equipmentById: (id: string) =>
    fetchAPI<import("./types").Equipment>(`/api/equipment/${id}`),
  graph: () =>
    fetchAPI<{ nodes: import("./types").GraphNode[]; edges: import("./types").GraphEdge[] }>(
      "/api/graph"
    ),
  documents: () =>
    fetchAPI<import("./types").Document[]>("/api/documents"),
  uploadDocument: async (file: File) => {
    const form = new FormData();
    form.append("file", file);
    const res = await fetch(`${API_BASE}/api/documents/upload`, {
      method: "POST",
      body: form,
    });
    if (!res.ok) throw new Error("Upload failed");
    return res.json();
  },
  chat: (message: string) =>
    fetchAPI<import("./types").ChatResponse>("/api/chat", {
      method: "POST",
      body: JSON.stringify({ message }),
    }),
  compliance: () =>
    fetchAPI<{
      score: number;
      issues: import("./types").ComplianceIssue[];
      checks_passed: number;
      checks_total: number;
    }>("/api/compliance"),
  incidents: () =>
    fetchAPI<import("./types").Incident[]>("/api/incidents"),
  workOrder: (equipment_id: string, priority = "High") =>
    fetchAPI<import("./types").WorkOrder>("/api/work-orders", {
      method: "POST",
      body: JSON.stringify({ equipment_id, priority }),
    }),
  plantMap: () =>
    fetchAPI<import("./types").PlantMapData>("/api/plant-map"),
  health: () =>
    fetchAPI<{
      status: string;
      neo4j: string;
      llm_provider: string;
      llm_live: boolean;
    }>("/api/health"),
  sampleDocuments: () =>
    fetchAPI<{ filename: string; size_kb: number }[]>("/api/documents/samples"),
  sampleDocumentUrl: (filename: string) =>
    `${API_BASE}/api/documents/samples/${encodeURIComponent(filename)}`,
};
