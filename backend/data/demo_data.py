"""Demo data for PlantMind AI hackathon prototype."""

EQUIPMENT = [
    {
        "id": "P101",
        "name": "Centrifugal Pump P101",
        "type": "Pump",
        "location": "Process Area A",
        "status": "At Risk",
        "risk_score": 87,
        "failure_probability": 87,
        "remaining_life_days": 12,
        "confidence": 91,
        "last_maintenance": "2025-11-18",
        "next_maintenance": "2026-02-05",
        "engineer": "Rahul Sharma",
        "temperature_c": 82,
        "pressure_bar": 4.2,
        "vibration_mm_s": 7.8,
    },
    {
        "id": "T201",
        "name": "Storage Tank T201",
        "type": "Tank",
        "location": "Tank Farm",
        "status": "Healthy",
        "risk_score": 23,
        "failure_probability": 18,
        "remaining_life_days": 890,
        "confidence": 88,
        "last_maintenance": "2025-10-01",
        "next_maintenance": "2026-04-01",
        "engineer": "Priya Nair",
        "temperature_c": 45,
        "pressure_bar": 1.1,
        "vibration_mm_s": 0.2,
    },
    {
        "id": "C301",
        "name": "Air Compressor C301",
        "type": "Compressor",
        "location": "Utility Block",
        "status": "Warning",
        "risk_score": 64,
        "failure_probability": 58,
        "remaining_life_days": 45,
        "confidence": 85,
        "last_maintenance": "2025-09-15",
        "next_maintenance": "2026-01-20",
        "engineer": "Amit Patel",
        "temperature_c": 68,
        "pressure_bar": 8.5,
        "vibration_mm_s": 5.2,
    },
    {
        "id": "V102",
        "name": "Control Valve V102",
        "type": "Valve",
        "location": "Process Area A",
        "status": "Healthy",
        "risk_score": 15,
        "failure_probability": 12,
        "remaining_life_days": 1200,
        "confidence": 92,
        "last_maintenance": "2025-12-01",
        "next_maintenance": "2026-06-01",
        "engineer": "Rahul Sharma",
        "temperature_c": 38,
        "pressure_bar": 3.8,
        "vibration_mm_s": 0.1,
    },
    {
        "id": "HX401",
        "name": "Heat Exchanger HX401",
        "type": "Heat Exchanger",
        "location": "Process Area B",
        "status": "Warning",
        "risk_score": 52,
        "failure_probability": 47,
        "remaining_life_days": 78,
        "confidence": 86,
        "last_maintenance": "2025-08-20",
        "next_maintenance": "2026-03-15",
        "engineer": "Priya Nair",
        "temperature_c": 95,
        "pressure_bar": 6.0,
        "vibration_mm_s": 2.1,
    },
]

GRAPH_NODES = [
    {"id": "P101", "label": "Pump P101", "type": "equipment", "group": 1},
    {"id": "T201", "label": "Tank T201", "type": "equipment", "group": 1},
    {"id": "C301", "label": "Compressor C301", "type": "equipment", "group": 1},
    {"id": "V102", "label": "Valve V102", "type": "equipment", "group": 1},
    {"id": "HX401", "label": "HX401", "type": "equipment", "group": 1},
    {"id": "rahul", "label": "Engineer Rahul", "type": "person", "group": 2},
    {"id": "priya", "label": "Engineer Priya", "type": "person", "group": 2},
    {"id": "bearing_wear", "label": "Bearing Wear", "type": "failure", "group": 3},
    {"id": "lubrication_sop", "label": "Lubrication SOP", "type": "document", "group": 4},
    {"id": "oisd_std", "label": "OISD Standard", "type": "regulation", "group": 5},
    {"id": "inc_2022", "label": "Incident 2022", "type": "incident", "group": 6},
    {"id": "inc_2025", "label": "Incident Jan 2025", "type": "incident", "group": 6},
    {"id": "maint_log", "label": "Maint. Log Excel", "type": "document", "group": 4},
    {"id": "inspect_rpt", "label": "Inspection Report", "type": "document", "group": 4},
    {"id": "pid_drawing", "label": "P&ID Drawing", "type": "document", "group": 4},
    {"id": "factory_act", "label": "Factory Act", "type": "regulation", "group": 5},
]

GRAPH_EDGES = [
    {"source": "P101", "target": "T201", "label": "INSTALLED_AT"},
    {"source": "P101", "target": "rahul", "label": "MAINTAINED_BY"},
    {"source": "P101", "target": "bearing_wear", "label": "FAILURE"},
    {"source": "bearing_wear", "target": "lubrication_sop", "label": "PREVENTED_BY"},
    {"source": "lubrication_sop", "target": "oisd_std", "label": "REFERENCES"},
    {"source": "P101", "target": "inc_2022", "label": "SIMILAR_TO"},
    {"source": "P101", "target": "inc_2025", "label": "INCIDENT"},
    {"source": "P101", "target": "maint_log", "label": "DOCUMENTED_IN"},
    {"source": "P101", "target": "inspect_rpt", "label": "INSPECTED_IN"},
    {"source": "P101", "target": "pid_drawing", "label": "SHOWN_IN"},
    {"source": "T201", "target": "priya", "label": "MAINTAINED_BY"},
    {"source": "C301", "target": "bearing_wear", "label": "FAILURE"},
    {"source": "lubrication_sop", "target": "factory_act", "label": "COMPLIES_WITH"},
]

DOCUMENTS = [
    {
        "id": "doc-1",
        "name": "Lubrication SOP - Centrifugal Pumps.pdf",
        "type": "SOP",
        "status": "Processed",
        "uploaded_at": "2026-01-15T10:30:00",
        "extracted_entities": ["P101", "P102", "Lubrication interval: 30 days", "OISD-117"],
        "pages": 12,
    },
    {
        "id": "doc-2",
        "name": "P&ID Process Area A.dwg",
        "type": "P&ID",
        "status": "Processed",
        "uploaded_at": "2026-01-15T10:32:00",
        "extracted_entities": ["P101", "T201", "V102", "HX401", "Pipeline L-204"],
        "pages": 1,
    },
    {
        "id": "doc-3",
        "name": "Inspection Report Q4 2025.pdf",
        "type": "Inspection",
        "status": "Processed",
        "uploaded_at": "2026-01-15T10:35:00",
        "extracted_entities": ["P101 bearing temp: 82°C", "V102 leak test passed", "HX401 fouling detected"],
        "pages": 24,
    },
    {
        "id": "doc-4",
        "name": "Incident Report INC-2025-014.pdf",
        "type": "Incident",
        "status": "Processed",
        "uploaded_at": "2026-01-15T10:38:00",
        "extracted_entities": ["P101", "Bearing overheating", "Production loss: 4 hrs", "Root cause: delayed lubrication"],
        "pages": 8,
    },
    {
        "id": "doc-5",
        "name": "Maintenance Log 2025.xlsx",
        "type": "Maintenance",
        "status": "Processed",
        "uploaded_at": "2026-01-15T10:40:00",
        "extracted_entities": ["P101 overdue by 14 days", "C301 vibration alert", "47 work orders"],
        "pages": 1,
    },
]

INCIDENTS = [
    {
        "id": "INC-2025-014",
        "equipment_id": "P101",
        "title": "Pump P101 Bearing Overheating",
        "date": "2025-01-12",
        "severity": "Major",
        "root_cause": "Lubrication interval exceeded by 14 days",
        "corrective_action": "Emergency bearing inspection; lubrication schedule reset",
        "similar_to": ["INC-2022-089"],
    },
    {
        "id": "INC-2022-089",
        "equipment_id": "P101",
        "title": "Pump P101 Bearing Failure",
        "date": "2022-08-03",
        "severity": "Critical",
        "root_cause": "Bearing wear due to insufficient lubrication",
        "corrective_action": "Bearing replaced; SOP updated for 30-day interval",
        "similar_to": ["INC-2025-014"],
    },
    {
        "id": "INC-2024-056",
        "equipment_id": "C301",
        "title": "Compressor C301 High Vibration",
        "date": "2024-11-20",
        "severity": "Minor",
        "root_cause": "Misalignment after maintenance",
        "corrective_action": "Realignment performed; vibration normalized",
        "similar_to": [],
    },
]

COMPLIANCE_ISSUES = [
    {"id": "ci-1", "title": "Fire Extinguisher Expired", "severity": "High", "regulation": "Factory Act Sec. 38", "due_date": "2026-01-10", "status": "Open"},
    {"id": "ci-2", "title": "Emergency Exit Blocked - Area B", "severity": "Critical", "regulation": "OISD-118", "due_date": "2026-01-08", "status": "Open"},
    {"id": "ci-3", "title": "Pressure Test Missing - V102", "severity": "Medium", "regulation": "PESO", "due_date": "2026-02-01", "status": "Open"},
    {"id": "ci-4", "title": "ISO 45001 Audit Certificate", "severity": "Low", "regulation": "ISO 45001", "due_date": "2026-03-15", "status": "In Progress"},
]

MAINTENANCE_HISTORY = {
    "P101": [
        {"date": "2025-11-18", "action": "Routine lubrication", "engineer": "Rahul Sharma", "notes": "Grease type NLGI 2 applied"},
        {"date": "2025-08-05", "action": "Vibration analysis", "engineer": "Rahul Sharma", "notes": "Bearing frequency elevated — monitor"},
        {"date": "2025-01-12", "action": "Emergency inspection", "engineer": "Rahul Sharma", "notes": "Bearing temp 82°C — incident INC-2025-014"},
        {"date": "2022-08-03", "action": "Bearing replacement", "engineer": "Amit Patel", "notes": "Full bearing swap after failure"},
    ],
}

CHAT_RESPONSES = {
    "which pumps are most likely to fail this month": {
        "agents": ["Maintenance Agent", "Knowledge Agent"],
        "answer": """Based on cross-document GraphRAG analysis across maintenance logs, inspection reports, sensor trends, and failure history:

**Pump P101** is the highest failure risk this month with **87% failure probability** and **12 days remaining useful life** (91% confidence).

Key evidence:
- Bearing temperature exceeded 82°C on 3 occasions (Inspection Report Q4 2025)
- Lubrication interval exceeded by 14 days (Maintenance Log 2025.xlsx)
- Similar bearing failure occurred in August 2022 (Incident INC-2022-089)
- Vibration trending upward: 7.8 mm/s vs. threshold 6.0 mm/s

**Recommendation:** Replace bearing within 10 days. Auto-generate work order?""",
        "citations": [
            {"source": "Inspection Report Q4 2025.pdf", "page": 7, "excerpt": "P101 bearing temperature: 82°C — exceeds alarm threshold"},
            {"source": "Maintenance Log 2025.xlsx", "page": 1, "excerpt": "P101 lubrication overdue by 14 days"},
            {"source": "Incident Report INC-2022-089", "page": 3, "excerpt": "Bearing failure due to insufficient lubrication"},
            {"source": "Lubrication SOP", "page": 4, "excerpt": "Lubrication interval: 30 days for centrifugal pumps"},
        ],
        "equipment_highlight": "P101",
    },
    "why did pump p101 fail last year": {
        "agents": ["Knowledge Agent", "RCA Agent"],
        "answer": """GraphRAG analysis tracing Pump P101 failure chain across 6 connected documents:

**Root Cause Chain:**
Compressor area pressure fluctuation → Maintenance delayed → Lubrication interval exceeded (14 days) → Bearing wear accelerated → Temperature crossed 82°C on 3 occasions → Bearing failure risk

**Timeline:**
- Nov 2024: Vibration first elevated (5.2 mm/s)
- Dec 2024: Scheduled maintenance postponed (technician unavailable)
- Jan 12, 2025: Bearing temperature alarm at 82°C — production stopped 4 hours

**Similar Pattern:** Identical failure mode in August 2022 (INC-2022-089)

**Recommendation:** Replace bearing within 10 days per Lubrication SOP Section 4.2 and OISD-117 standard.""",
        "citations": [
            {"source": "Incident Report INC-2025-014.pdf", "page": 2, "excerpt": "Production loss: 4 hours due to bearing overheating"},
            {"source": "Maintenance Log 2025.xlsx", "page": 1, "excerpt": "Scheduled maintenance postponed — Dec 2024"},
            {"source": "Lubrication SOP", "page": 4, "excerpt": "Max bearing temperature: 75°C operating limit"},
            {"source": "OEM Manual - Pump P101", "page": 89, "excerpt": "Bearing life reduced 60% when lubrication interval exceeded"},
        ],
        "equipment_highlight": "P101",
    },
    "show similar incidents": {
        "agents": ["Knowledge Agent", "Incident Intelligence"],
        "answer": """Found **2 similar incidents** related to bearing failures on centrifugal pumps:

**1. INC-2022-089 — Pump P101 Bearing Failure (Aug 2022)**
- Severity: Critical | Root cause: Insufficient lubrication
- Corrective action: Bearing replaced; SOP updated to 30-day interval
- Similarity score: 94%

**2. INC-2024-056 — Compressor C301 High Vibration (Nov 2024)**
- Severity: Minor | Root cause: Misalignment after maintenance
- Corrective action: Realignment performed
- Similarity score: 67% (shared pattern: maintenance-related failure)

**Common root cause pattern:** Delayed or missed preventive maintenance leading to mechanical failure.""",
        "citations": [
            {"source": "Incident Report INC-2022-089", "page": 1, "excerpt": "Critical bearing failure — production shutdown 8 hours"},
            {"source": "Incident Report INC-2025-014.pdf", "page": 4, "excerpt": "Similar to INC-2022-089 failure mode"},
        ],
        "equipment_highlight": None,
    },
    "show equipment needing maintenance next week": {
        "agents": ["Maintenance Agent"],
        "answer": """**Maintenance Agent** identified 3 assets requiring attention next week:

| Equipment | Risk | Failure Prob. | RUL | Action |
|-----------|------|---------------|-----|--------|
| **Pump P101** | 🔴 Critical | 87% | 12 days | Bearing replacement |
| **Compressor C301** | 🟡 Warning | 58% | 45 days | Vibration check |
| **Heat Exchanger HX401** | 🟡 Warning | 47% | 78 days | Fouling inspection |

Pump P101 requires immediate attention — lubrication overdue and bearing temperature critical.""",
        "citations": [
            {"source": "Maintenance Log 2025.xlsx", "page": 1, "excerpt": "3 assets flagged for next-week maintenance window"},
            {"source": "Lubrication SOP", "page": 4, "excerpt": "P101 bearing inspection mandatory when temp > 75°C"},
        ],
        "equipment_highlight": "P101",
    },
}
