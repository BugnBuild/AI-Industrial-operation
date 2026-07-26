export interface Equipment {
  id: string;
  name: string;
  type: string;
  location: string;
  status: string;
  risk_score: number;
  failure_probability: number;
  remaining_life_days: number;
  confidence: number;
  last_maintenance: string;
  next_maintenance: string;
  engineer: string;
  temperature_c: number;
  pressure_bar: number;
  vibration_mm_s: number;
  maintenance_history?: MaintenanceRecord[];
  incidents?: Incident[];
  documents?: Document[];
  rca_chain?: string[];
}

export interface MaintenanceRecord {
  date: string;
  action: string;
  engineer: string;
  notes: string;
}

export interface GraphNode {
  id: string;
  label: string;
  type: string;
  group: number;
}

export interface GraphEdge {
  source: string;
  target: string;
  label: string;
}

export interface Document {
  id: string;
  name: string;
  type: string;
  status: string;
  uploaded_at: string;
  extracted_entities: string[];
  pages: number;
}

export interface Incident {
  id: string;
  equipment_id: string;
  title: string;
  date: string;
  severity: string;
  root_cause: string;
  corrective_action: string;
  similar_to: string[];
}

export interface ComplianceIssue {
  id: string;
  title: string;
  severity: string;
  regulation: string;
  due_date: string;
  status: string;
}

export interface Citation {
  source: string;
  page: number;
  excerpt: string;
}

export interface ChatResponse {
  query: string;
  agents: string[];
  answer: string;
  citations: Citation[];
  equipment_highlight?: string | null;
}

export type KaggleEquipment = Record<string, string>;
export interface KaggleRecord extends Record<string, string> {
  source: string;
}

export interface AuthUser {
  id: string;
  username: string;
  name: string;
  role: "admin" | "user";
  email: string;
  department: string;
  avatar_color: string;
}

export interface DashboardData {
  plant_health_score: number;
  compliance_score: number;
  equipment_at_risk: number;
  maintenance_due: number;
  document_coverage: number;
  incident_trends: { open: number; resolved_30d: number; near_miss: number };
  knowledge_graph_stats: { nodes: number; relationships: number; documents_indexed: number };
  top_risks: Equipment[];
}

export interface WorkOrder {
  id: string;
  equipment_id: string;
  equipment_name: string;
  priority: string;
  description: string;
  assigned_to: string;
  due_date: string;
  status: string;
  created_at: string;
  estimated_hours: number;
  parts_required: string[];
}

export interface PlantMapData {
  zones: { id: string; name: string; x: number; y: number; width: number; height: number }[];
  equipment: { id: string; name: string; type: string; zone: string; x: number; y: number; risk: number }[];
  pipelines: { from: string; to: string }[];
}
