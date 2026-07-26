import type {
  AuthUser,
  DashboardData,
  Equipment,
  GraphNode,
  GraphEdge,
  Document,
  Incident,
  ComplianceIssue,
  ChatResponse,
  WorkOrder,
  PlantMapData,
  KaggleEquipment,
  KaggleRecord,
} from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const STORAGE_KEY = "plantmind_auth_token";

export const isMockMode =
  typeof window !== "undefined" &&
  (!process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_API_URL === "");

const MOCK_USERS: Record<string, { password: string; user: AuthUser; token: string }> = {
  admin: {
    password: "admin123",
    token: "mock-token-admin-xyz",
    user: {
      id: "admin-1",
      username: "admin",
      name: "Rahul Sharma",
      role: "admin",
      email: "rahul.sharma@plantmind.ai",
      department: "Plant Operations",
      avatar_color: "emerald",
    },
  },
  tom: {
    password: "user123",
    token: "mock-token-tom-xyz",
    user: {
      id: "user-1",
      username: "tom",
      name: "Tom Mitchell",
      role: "user",
      email: "tom.mitchell@plantmind.ai",
      department: "Maintenance Engineering",
      avatar_color: "cyan",
    },
  },
};

const MOCK_EQUIPMENT: Equipment[] = [
  {
    id: "P101",
    name: "Centrifugal Pump P101",
    type: "Pump",
    location: "Process Area A",
    status: "Warning",
    risk_score: 87,
    failure_probability: 82,
    remaining_life_days: 10,
    confidence: 91,
    last_maintenance: "2025-02-14",
    next_maintenance: "2025-07-30",
    engineer: "Tom Mitchell",
    temperature_c: 82,
    pressure_bar: 6.4,
    vibration_mm_s: 7.8,
  },
  {
    id: "C301",
    name: "Reciprocating Compressor C301",
    type: "Compressor",
    location: "Utility Block",
    status: "At Risk",
    risk_score: 64,
    failure_probability: 58,
    remaining_life_days: 45,
    confidence: 84,
    last_maintenance: "2025-03-22",
    next_maintenance: "2025-08-15",
    engineer: "Priya Patel",
    temperature_c: 74,
    pressure_bar: 8.2,
    vibration_mm_s: 5.3,
  },
  {
    id: "HX401",
    name: "Shell & Tube HX401",
    type: "Heat Exchanger",
    location: "Process Area B",
    status: "Monitor",
    risk_score: 52,
    failure_probability: 44,
    remaining_life_days: 90,
    confidence: 78,
    last_maintenance: "2025-01-10",
    next_maintenance: "2025-10-10",
    engineer: "Arjun Rao",
    temperature_c: 68,
    pressure_bar: 4.1,
    vibration_mm_s: 2.1,
  },
  {
    id: "V102",
    name: "Control Valve V102",
    type: "Valve",
    location: "Process Area A",
    status: "Healthy",
    risk_score: 15,
    failure_probability: 10,
    remaining_life_days: 365,
    confidence: 95,
    last_maintenance: "2025-04-05",
    next_maintenance: "2026-04-05",
    engineer: "Tom Mitchell",
    temperature_c: 42,
    pressure_bar: 5.8,
    vibration_mm_s: 0.8,
  },
  {
    id: "T201",
    name: "Storage Tank T201",
    type: "Tank",
    location: "Tank Farm",
    status: "Healthy",
    risk_score: 23,
    failure_probability: 18,
    remaining_life_days: 540,
    confidence: 89,
    last_maintenance: "2024-11-20",
    next_maintenance: "2025-11-20",
    engineer: "Priya Patel",
    temperature_c: 31,
    pressure_bar: 1.0,
    vibration_mm_s: 0.2,
  },
  {
    id: "M501",
    name: "Agitator Motor M501",
    type: "Motor",
    location: "Process Area B",
    status: "Healthy",
    risk_score: 31,
    failure_probability: 25,
    remaining_life_days: 180,
    confidence: 82,
    last_maintenance: "2025-03-01",
    next_maintenance: "2025-09-01",
    engineer: "Arjun Rao",
    temperature_c: 55,
    pressure_bar: 0.0,
    vibration_mm_s: 3.4,
  },
];

const MOCK_GRAPH: { nodes: GraphNode[]; edges: GraphEdge[] } = {
  nodes: [
    { id: "P101", label: "Pump P101", type: "Equipment", group: 1 },
    { id: "V102", label: "Valve V102", type: "Equipment", group: 1 },
    { id: "T201", label: "Tank T201", type: "Equipment", group: 1 },
    { id: "C301", label: "Compressor C301", type: "Equipment", group: 1 },
    { id: "HX401", label: "Heat Exchanger HX401", type: "Equipment", group: 1 },
    { id: "INC-2025-014", label: "Bearing Failure Report", type: "Incident", group: 2 },
    { id: "doc-lub-sop", label: "Lubrication SOP", type: "Document", group: 3 },
    { id: "doc-insp-q4", label: "Inspection Report Q4", type: "Document", group: 3 },
    { id: "Tom Mitchell", label: "Tom Mitchell", type: "Engineer", group: 4 },
    { id: "Priya Patel", label: "Priya Patel", type: "Engineer", group: 4 },
    { id: "Bearing SKF 6310", label: "Bearing SKF 6310", type: "Part", group: 5 },
    { id: "Pump P101 Failure", label: "Failure Event", type: "RCA", group: 6 },
  ],
  edges: [
    { source: "P101", target: "V102", label: "feeds to" },
    { source: "T201", target: "P101", label: "supplies" },
    { source: "P101", target: "HX401", label: "feeds to" },
    { source: "INC-2025-014", target: "P101", label: "relates to" },
    { source: "doc-lub-sop", target: "P101", label: "procedure for" },
    { source: "doc-lub-sop", target: "C301", label: "procedure for" },
    { source: "doc-insp-q4", target: "HX401", label: "inspected" },
    { source: "Tom Mitchell", target: "P101", label: "maintains" },
    { source: "Tom Mitchell", target: "V102", label: "maintains" },
    { source: "Priya Patel", target: "C301", label: "maintains" },
    { source: "Priya Patel", target: "T201", label: "maintains" },
    { source: "Bearing SKF 6310", target: "P101", label: "used in" },
    { source: "Pump P101 Failure", target: "P101", label: "affects" },
    { source: "Pump P101 Failure", target: "Bearing SKF 6310", label: "root cause" },
  ],
};

const MOCK_DOCUMENTS: Document[] = [
  {
    id: "doc-001",
    name: "Lubrication SOP - Centrifugal Pumps.pdf",
    type: "SOP",
    status: "Processed",
    uploaded_at: "2025-07-01T10:30:00Z",
    extracted_entities: ["P101", "C301", "Lubrication", "Tom Mitchell"],
    pages: 14,
  },
  {
    id: "doc-002",
    name: "Inspection Report Q4 2025.pdf",
    type: "Inspection",
    status: "Processed",
    uploaded_at: "2025-07-05T14:22:00Z",
    extracted_entities: ["HX401", "HX402", "Corrosion", "Thickness Test"],
    pages: 28,
  },
  {
    id: "doc-003",
    name: "Incident Report INC-2025-014.pdf",
    type: "Incident",
    status: "Processed",
    uploaded_at: "2025-06-18T09:15:00Z",
    extracted_entities: ["P101", "Bearing Failure", "Overheating", "RCA"],
    pages: 9,
  },
  {
    id: "doc-004",
    name: "Factory Act Compliance Checklist.pdf",
    type: "Compliance",
    status: "Processed",
    uploaded_at: "2025-05-12T16:40:00Z",
    extracted_entities: ["Safety", "Compliance", "OSHA", "Factory Act"],
    pages: 42,
  },
  {
    id: "doc-005",
    name: "Preventive Maintenance Schedule FY25.xlsx",
    type: "Schedule",
    status: "Processed",
    uploaded_at: "2025-04-02T11:05:00Z",
    extracted_entities: ["M501", "C301", "P101", "T201", "Calendar"],
    pages: 3,
  },
];

const MOCK_INCIDENTS: Incident[] = [
  {
    id: "INC-2025-014",
    equipment_id: "P101",
    title: "Pump P101 Bearing Overheating Shutdown",
    date: "2025-06-17",
    severity: "High",
    root_cause: "Bearing wear due to delayed lubrication cycle (14 days overdue). Contamination ingress from failing seal.",
    corrective_action: "Replaced SKF 6310 bearing, installed new lip seal, upgraded lubrication schedule to 30-day interval with remote monitoring.",
    similar_to: ["INC-2025-008"],
  },
  {
    id: "INC-2025-008",
    equipment_id: "M501",
    title: "Agitator Motor M501 Vibration Spike",
    date: "2025-05-02",
    severity: "Medium",
    root_cause: "Loose mounting bolts and coupling misalignment after Q4 washdown.",
    corrective_action: "Retorqued foundation bolts, laser-aligned coupling, re-established post-washdown inspection checklist.",
    similar_to: [],
  },
  {
    id: "INC-2025-021",
    equipment_id: "HX401",
    title: "Heat Exchanger HX401 Tube Side Fouling",
    date: "2025-07-08",
    severity: "Medium",
    root_cause: "Hardness spike in cooling water due to ion-exchanger regeneration failure on 2025-06-29.",
    corrective_action: "Mechanical cleaning with hydroblast + chemical descale, added online hardness monitor with auto-divert valve.",
    similar_to: [],
  },
];

const MOCK_COMPLIANCE: {
  score: number;
  issues: ComplianceIssue[];
  checks_passed: number;
  checks_total: number;
} = {
  score: 94,
  checks_passed: 47,
  checks_total: 50,
  issues: [
    {
      id: "COMP-001",
      title: "Machine Guard Missing on Conveyor C-12",
      severity: "High",
      regulation: "Factory Act 1948, Sec 21",
      due_date: "2025-07-30",
      status: "Open",
    },
    {
      id: "COMP-002",
      title: "Pressure Relief Valve Cert Expiring (T201)",
      severity: "Medium",
      regulation: "IS 2825-2015, Clause 9.3",
      due_date: "2025-08-14",
      status: "Scheduled",
    },
    {
      id: "COMP-003",
      title: "Emergency Stop Labeling Gap - Area B",
      severity: "Low",
      regulation: "OSHA 29 CFR 1910.22",
      due_date: "2025-08-01",
      status: "Open",
    },
  ],
};

const MOCK_PLANT_MAP: PlantMapData = {
  zones: [
    { id: "area-a", name: "Process Area A", x: 120, y: 80, width: 280, height: 200 },
    { id: "tank-farm", name: "Tank Farm", x: 450, y: 60, width: 180, height: 160 },
    { id: "utility", name: "Utility Block", x: 120, y: 320, width: 200, height: 140 },
    { id: "area-b", name: "Process Area B", x: 380, y: 280, width: 250, height: 180 },
  ],
  equipment: [
    { id: "P101", name: "P101", type: "Pump", zone: "area-a", x: 200, y: 150, risk: 87 },
    { id: "V102", name: "V102", type: "Valve", zone: "area-a", x: 320, y: 180, risk: 15 },
    { id: "T201", name: "T201", type: "Tank", zone: "tank-farm", x: 520, y: 130, risk: 23 },
    { id: "C301", name: "C301", type: "Compressor", zone: "utility", x: 180, y: 380, risk: 64 },
    { id: "HX401", name: "HX401", type: "Heat Exchanger", zone: "area-b", x: 480, y: 350, risk: 52 },
  ],
  pipelines: [
    { from: "T201", to: "P101" },
    { from: "P101", to: "V102" },
    { from: "V102", to: "HX401" },
    { from: "C301", to: "area-a" },
  ],
};

const MOCK_DASHBOARD: DashboardData = {
  plant_health_score: 78,
  compliance_score: 94,
  equipment_at_risk: 2,
  maintenance_due: 3,
  document_coverage: 92,
  incident_trends: { open: 2, resolved_30d: 5, near_miss: 1 },
  knowledge_graph_stats: { nodes: 847, relationships: 2341, documents_indexed: 5 },
  top_risks: [],
};

function getSavedToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(STORAGE_KEY);
}

async function fetchAPIReal<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getSavedToken();
  const headers = new Headers(options.headers || {});
  if (!options.body || !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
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

async function fetchAPIWithAuthReal<T>(path: string, token: string, options: RequestInit = {}): Promise<T> {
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

function mockAuthLogin(username: string, password: string): { token: string; user: AuthUser } {
  const entry = MOCK_USERS[username.trim().toLowerCase()];
  if (!entry || entry.password !== password) {
    throw new Error("Invalid username or password");
  }
  return { token: entry.token, user: entry.user };
}

function mockAuthMe(token: string): AuthUser {
  for (const entry of Object.values(MOCK_USERS)) {
    if (entry.token === token) return entry.user;
  }
  throw new Error("Invalid token");
}

function mockDashboard(): DashboardData {
  const top_risks = [...MOCK_EQUIPMENT].sort((a, b) => b.risk_score - a.risk_score).slice(0, 3);
  return { ...MOCK_DASHBOARD, top_risks };
}

function mockEquipmentById(id: string): Equipment {
  const eq = MOCK_EQUIPMENT.find((e) => e.id === id);
  if (!eq) throw new Error("Equipment not found");
  const incidents = MOCK_INCIDENTS.filter((i) => i.equipment_id === id);
  const docs = MOCK_DOCUMENTS.filter((d) =>
    d.extracted_entities.some((ent) => ent.includes(id))
  );
  const rca_chain =
    id === "P101"
      ? [
          "Pump P101 Failure",
          "High bearing temperature (82°C)",
          "Bearing wear accelerated",
          "Poor lubrication",
          "Maintenance delayed 14 days",
          "Technician unavailable (Dec 2024)",
        ]
      : [];
  return {
    ...eq,
    incidents,
    documents: docs,
    maintenance_history: [
      {
        date: eq.last_maintenance,
        action: "Scheduled preventive maintenance",
        engineer: eq.engineer,
        notes: "Standard inspection, lubrication, and torque checks performed.",
      },
      {
        date: "2024-12-01",
        action: "Bearing inspection",
        engineer: eq.engineer,
        notes: "Vibration baseline recorded. No anomalies at the time.",
      },
    ],
    rca_chain,
  };
}

function mockChat(message: string): ChatResponse {
  const lower = message.toLowerCase();
  let answer =
    "I analyzed your question using the PlantMind knowledge graph and indexed documents. Here's my multi-agent assessment:\n\n";
  if (lower.includes("p101") || lower.includes("pump")) {
    answer +=
      "• **Maintenance Agent:** Pump P101 is at 87% failure probability. The SKF 6310 inboard bearing shows 7.8 mm/s vibration (ISO 10816 Zone C). Replace bearing + seal within 10 days.\n\n";
    answer +=
      "• **RCA Agent:** Root cause chain traces back to a 14-day lubrication delay in December 2024. Contamination ingress then accelerated wear.\n\n";
    answer +=
      "• **Knowledge Agent:** Cross-referenced Lubrication SOP §4.2, Incident INC-2025-014, and Inspection Report Q4. Recommend upgrading PM interval from 90 to 30 days for P101 class equipment.\n\n";
    answer +=
      "• **Compliance Agent:** Action does not trigger Factory Act §21 concerns provided LOTO is followed during replacement.";
    return {
      query: message,
      agents: ["Maintenance", "RCA", "Knowledge", "Compliance"],
      answer,
      citations: [
        { source: "Lubrication SOP - Centrifugal Pumps.pdf", page: 6, excerpt: "§4.2 Centrifugal pump bearing re-lubrication interval per operating hours." },
        { source: "Incident Report INC-2025-014.pdf", page: 3, excerpt: "Bearing SKF 6310 showed classical fatigue spalling on inner race." },
        { source: "Inspection Report Q4 2025.pdf", page: 14, excerpt: "P101 inboard vibration trending upward 22% QoQ." },
      ],
      equipment_highlight: "P101",
    };
  }
  if (lower.includes("compliance") || lower.includes("safety")) {
    answer +=
      "• **Compliance Agent:** Overall compliance 94% (47/50 checks). Three open items:\n";
    answer += "  1. Machine guard missing (High) — Factory Act §21 — due 2025-07-30\n";
    answer += "  2. PRV cert renewal (Medium) — IS 2825 — due 2025-08-14\n";
    answer += "  3. E-Stop labeling (Low) — OSHA 1910.22 — due 2025-08-01\n\n";
    answer += "• **Knowledge Agent:** Compliance Officer assigned. Audit trail logged.";
    return {
      query: message,
      agents: ["Compliance", "Knowledge"],
      answer,
      citations: [
        { source: "Factory Act Compliance Checklist.pdf", page: 21, excerpt: "Section 21 — Fencing of Machinery." },
      ],
    };
  }
  answer +=
    "The graph traversal identified related entities and the document index produced relevant citations. Use specific equipment IDs (e.g., P101, C301) for deeper multi-agent analysis.";
  return {
    query: message,
    agents: ["Knowledge"],
    answer,
    citations: [
      { source: "Plant Knowledge Base", page: 1, excerpt: "General overview of plant-wide AI agent capabilities." },
    ],
  };
}

function mockWorkOrder(equipment_id: string, priority = "High"): WorkOrder {
  const eq = MOCK_EQUIPMENT.find((e) => e.id === equipment_id);
  return {
    id: `WO-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Math.floor(Math.random() * 9000 + 1000)}`,
    equipment_id,
    equipment_name: eq?.name || equipment_id,
    priority,
    description: `Bearing replacement and lubrication service for ${equipment_id}`,
    assigned_to: eq?.engineer || "Maintenance Team",
    due_date: new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 10),
    status: "Created",
    created_at: new Date().toISOString(),
    estimated_hours: 8,
    parts_required: ["Bearing SKF 6310", "NLGI 2 Grease", "Seal kit"],
  };
}

async function tryRealOrMock<T>(fn: () => Promise<T>, fallback: () => T): Promise<T> {
  try {
    return await fn();
  } catch (e) {
    return fallback();
  }
}

export const api = {
  authLogin: async (username: string, password: string) => {
    return tryRealOrMock(
      () =>
        fetchAPIReal<{ token: string; user: AuthUser }>("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({ username, password }),
        }),
      () => mockAuthLogin(username, password)
    );
  },
  authMe: async (token: string) => {
    return tryRealOrMock(
      () => fetchAPIWithAuthReal<AuthUser>("/api/auth/me", token),
      () => mockAuthMe(token)
    );
  },
  dashboard: () =>
    tryRealOrMock(() => fetchAPIReal<DashboardData>("/api/dashboard"), mockDashboard),
  equipment: () =>
    tryRealOrMock(() => fetchAPIReal<Equipment[]>("/api/equipment"), () => MOCK_EQUIPMENT),
  equipmentById: (id: string) =>
    tryRealOrMock(
      () => fetchAPIReal<Equipment>(`/api/equipment/${id}`),
      () => mockEquipmentById(id)
    ),
  graph: () =>
    tryRealOrMock(
      () =>
        fetchAPIReal<{ nodes: GraphNode[]; edges: GraphEdge[] }>("/api/graph"),
      () => MOCK_GRAPH
    ),
  documents: () =>
    tryRealOrMock(() => fetchAPIReal<Document[]>("/api/documents"), () => MOCK_DOCUMENTS),
  uploadDocument: async (file: File) => {
    try {
      const form = new FormData();
      form.append("file", file);
      const token = getSavedToken();
      const headers = token ? { Authorization: `Bearer ${token}` } : undefined;

      const res = await fetch(`${API_BASE}/api/documents/upload`, {
        method: "POST",
        headers,
        body: form,
      });

      if (!res.ok) throw new Error("Upload failed");
      return res.json();
    } catch {
      const newDoc: Document = {
        id: `doc-${Date.now()}`,
        name: file.name,
        type: file.name.endsWith(".pdf") ? "PDF" : file.name.endsWith(".xlsx") ? "Spreadsheet" : "Document",
        status: "Processed",
        uploaded_at: new Date().toISOString(),
        extracted_entities: ["P101", "C301", "Maintenance"],
        pages: Math.max(1, Math.round(file.size / 20000)),
      };
      return {
        document: newDoc,
        message: `Document processed: ${newDoc.extracted_entities.length} entities extracted and linked to knowledge graph (mock mode).`,
      };
    }
  },
  chat: (message: string) =>
    tryRealOrMock(
      () =>
        fetchAPIReal<ChatResponse>("/api/chat", {
          method: "POST",
          body: JSON.stringify({ message }),
        }),
      () => mockChat(message)
    ),
  compliance: () =>
    tryRealOrMock(
      () =>
        fetchAPIReal<{
          score: number;
          issues: ComplianceIssue[];
          checks_passed: number;
          checks_total: number;
        }>("/api/compliance"),
      () => MOCK_COMPLIANCE
    ),
  incidents: () =>
    tryRealOrMock(() => fetchAPIReal<Incident[]>("/api/incidents"), () => MOCK_INCIDENTS),
  workOrder: (equipment_id: string, priority = "High") =>
    tryRealOrMock(
      () =>
        fetchAPIReal<WorkOrder>("/api/work-orders", {
          method: "POST",
          body: JSON.stringify({ equipment_id, priority }),
        }),
      () => mockWorkOrder(equipment_id, priority)
    ),
  plantMap: () =>
    tryRealOrMock(() => fetchAPIReal<PlantMapData>("/api/plant-map"), () => MOCK_PLANT_MAP),
  health: () =>
    tryRealOrMock(
      () =>
        fetchAPIReal<{
          status: string;
          neo4j: string;
          llm_provider: string;
          llm_live: boolean;
        }>("/api/health"),
      () => ({
        status: "ok (mock)",
        neo4j: "fallback (in-memory)",
        llm_provider: "mock",
        llm_live: true,
      })
    ),
  sampleDocuments: () =>
    tryRealOrMock(
      () => fetchAPIReal<{ filename: string; size_kb: number }[]>("/api/documents/samples"),
      () => [
        { filename: "Factory Act Compliance Checklist.pdf", size_kb: 312 },
        { filename: "Incident Report INC-2025-014.pdf", size_kb: 188 },
        { filename: "Inspection Report Q4 2025.pdf", size_kb: 426 },
        { filename: "Lubrication SOP - Centrifugal Pumps.pdf", size_kb: 204 },
      ]
    ),
  sampleDocumentUrl: (filename: string) =>
    `${API_BASE}/api/documents/samples/${encodeURIComponent(filename)}`,
  kaggleEquipment: () =>
    tryRealOrMock(
      () => fetchAPIReal<KaggleEquipment[]>("/api/kaggle/equipment"),
      () => [] as KaggleEquipment[]
    ),
  kaggleRecords: () =>
    tryRealOrMock(
      () => fetchAPIReal<KaggleRecord[]>("/api/kaggle/records"),
      () => [] as KaggleRecord[]
    ),
  importKaggle: () =>
    tryRealOrMock(
      () =>
        fetchAPIReal<{ imported: number; errors: string[] }>("/api/admin/kaggle/import", {
          method: "POST",
        }),
      () => ({ imported: 0, errors: ["Kaggle data not configured in mock mode."] })
    ),
};
