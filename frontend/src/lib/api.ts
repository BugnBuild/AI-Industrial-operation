import type { AuthUser } from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const STORAGE_KEY = "plantmind_auth_token";

export const isMockMode =
  typeof window !== "undefined" &&
  !process.env.NEXT_PUBLIC_API_URL &&
  typeof fetch !== "undefined";

function getSavedToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(STORAGE_KEY);
}

async function fetchAPI<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getSavedToken();
  const headers = new Headers(options.headers || {});
  headers.set("Content-Type", "application/json");
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const errorText = await res.text().catch(() => "");
    throw new Error(errorText || `API error: ${res.status}`);
  }
  return res.json();
}

async function fetchAPIWithAuth<T>(path: string, token: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {});
  headers.set("Authorization", `Bearer ${token}`);
  headers.set("Content-Type", "application/json");

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const errorText = await res.text().catch(() => "");
    throw new Error(errorText || `API error: ${res.status}`);
  }
  return res.json();
}

export const api = {
  authLogin: (username: string, password: string) =>
    fetchAPI<{ token: string; user: AuthUser }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),
  authMe: (token: string) =>
    fetchAPIWithAuth<AuthUser>("/api/auth/me", token),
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
    const token = getSavedToken();
    const headers = token ? { Authorization: `Bearer ${token}` } : undefined;

    const res = await fetch(`${API_BASE}/api/documents/upload`, {
      method: "POST",
      headers,
      body: form,
    });

    if (!res.ok) {
      const errorText = await res.text().catch(() => "");
      throw new Error(errorText || "Upload failed");
    }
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
  kaggleEquipment: () =>
    fetchAPI<import("./types").KaggleEquipment[]>("/api/kaggle/equipment"),
  kaggleRecords: () =>
    fetchAPI<import("./types").KaggleRecord[]>("/api/kaggle/records"),
  importKaggle: () =>
    fetchAPI<{ imported: number; errors: string[] }>("/api/admin/kaggle/import", {
      method: "POST",
    }),
};
