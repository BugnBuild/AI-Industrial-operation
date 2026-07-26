"""PlantMind AI – FastAPI backend with Neo4j, LLM, and document intelligence."""

from contextlib import asynccontextmanager
from datetime import datetime
from pathlib import Path
from typing import Optional
from uuid import uuid4

from fastapi import Depends, FastAPI, File, Header, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel

from config import SAMPLE_DOCS_DIR, UPLOAD_DIR, get_settings
from data.demo_data import (
    COMPLIANCE_ISSUES,
    DOCUMENTS,
    EQUIPMENT,
    INCIDENTS,
    MAINTENANCE_HISTORY,
)
from db import (
    init_db,
    get_user_by_username,
    verify_user_credentials,
    save_document_metadata,
    save_uploaded_file,
    create_work_order as db_create_work_order,
    list_work_orders,
    list_kaggle_equipment,
    list_kaggle_records,
    load_saved_documents,
)
from services.document_service import process_upload
from services.graphrag_service import build_graphrag_context, detect_entities
from services.llm_service import get_llm
from services.neo4j_service import get_neo4j
from services.auth_service import create_auth_token, verify_auth_token
from scripts.import_kaggle import import_kaggle_data


documents_store: list[dict] = list(DOCUMENTS)


def get_current_username(authorization: str | None = Header(None)) -> str:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Authorization header missing or invalid")
    token = authorization.split("Bearer ", 1)[1]
    username = verify_auth_token(token)
    if not username:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    return username


def require_admin(username: str = Depends(get_current_username)) -> dict[str, str]:
    user = get_user_by_username(username)
    if not user or user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Administrator access required")
    return user


class ChatRequest(BaseModel):
    message: str


class WorkOrderRequest(BaseModel):
    equipment_id: str
    priority: str = "High"
    description: str | None = None
    due_date: str | None = None


class LoginRequest(BaseModel):
    username: str
    password: str


app = FastAPI(title="PlantMind AI", version="2.0.0")

settings = get_settings()
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup_event():
    init_db()
    global documents_store
    try:
        documents_store = load_saved_documents() or list(DOCUMENTS)
    except Exception:
        documents_store = list(DOCUMENTS)


@app.get("/api/health")
def health():
    settings = get_settings()
    neo4j = get_neo4j()
    llm = get_llm()
    return {
        "status": "ok",
        "service": "PlantMind AI",
        "neo4j": "connected" if neo4j.is_connected else "fallback (in-memory)",
        "llm_provider": settings.llm_provider,
        "llm_live": llm.is_live,
    }


@app.post("/api/auth/login")
def login(request: LoginRequest):
    user = verify_user_credentials(request.username, request.password)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid username or password")

    token = create_auth_token(user["username"])
    return {
        "token": token,
        "user": {
            "id": user["id"],
            "username": user["username"],
            "name": user["name"],
            "role": user["role"],
            "email": user["email"],
            "department": user["department"],
            "avatar_color": user["avatar_color"],
        },
    }


@app.get("/api/auth/me")
def me(username: str = Depends(get_current_username)):
    user = get_user_by_username(username)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return {
        "id": user["id"],
        "username": user["username"],
        "name": user["name"],
        "role": user["role"],
        "email": user["email"],
        "department": user["department"],
        "avatar_color": user["avatar_color"],
    }


@app.get("/api/dashboard")
def dashboard(username: str = Depends(get_current_username)):
    neo4j = get_neo4j()
    stats = neo4j.get_stats()
    at_risk = [e for e in EQUIPMENT if e["risk_score"] >= 50]
    return {
        "plant_health_score": 78,
        "compliance_score": 94,
        "equipment_at_risk": len(at_risk),
        "maintenance_due": 3,
        "document_coverage": 92,
        "incident_trends": {"open": 2, "resolved_30d": 5, "near_miss": 1},
        "knowledge_graph_stats": {
            "nodes": stats["nodes"],
            "relationships": stats["relationships"],
            "documents_indexed": len(documents_store),
            "source": stats.get("source", "neo4j"),
        },
        "top_risks": sorted(EQUIPMENT, key=lambda x: x["risk_score"], reverse=True)[:3],
    }


@app.get("/api/equipment")
def list_equipment(username: str = Depends(get_current_username)):
    return EQUIPMENT


@app.get("/api/equipment/{equipment_id}")
def get_equipment(equipment_id: str, username: str = Depends(get_current_username)):
    for eq in EQUIPMENT:
        if eq["id"] == equipment_id:
            history = MAINTENANCE_HISTORY.get(equipment_id, [])
            related_incidents = [i for i in INCIDENTS if i["equipment_id"] == equipment_id]
            related_docs = [d for d in documents_store if equipment_id in str(d.get("extracted_entities", []))]
            rca_chain = []
            if equipment_id == "P101":
                rca_chain = [
                    "Pump P101 Failure",
                    "High bearing temperature (82°C)",
                    "Bearing wear accelerated",
                    "Poor lubrication",
                    "Maintenance delayed 14 days",
                    "Technician unavailable (Dec 2024)",
                ]
            return {
                **eq,
                "maintenance_history": history,
                "incidents": related_incidents,
                "documents": related_docs,
                "rca_chain": rca_chain,
            }
    raise HTTPException(status_code=404, detail="Equipment not found")


@app.get("/api/graph")
def knowledge_graph(username: str = Depends(get_current_username)):
    neo4j = get_neo4j()
    return neo4j.get_graph()


@app.get("/api/documents")
def list_documents(username: str = Depends(get_current_username)):
    return documents_store


@app.get("/api/documents/samples")
def list_sample_documents(username: str = Depends(get_current_username)):
    if not SAMPLE_DOCS_DIR.exists():
        return []
    return [
        {"filename": f.name, "size_kb": round(f.stat().st_size / 1024, 1)}
        for f in sorted(SAMPLE_DOCS_DIR.glob("*.pdf"))
    ]


@app.get("/api/documents/samples/{filename}")
def download_sample_document(filename: str):
    path = SAMPLE_DOCS_DIR / filename
    if not path.exists() or not path.suffix == ".pdf":
        raise HTTPException(status_code=404, detail="File not found")
    return FileResponse(path, filename=filename, media_type="application/pdf")


@app.post("/api/documents/upload")
async def upload_document(file: UploadFile = File(...), username: str = Depends(get_current_username)):
    content = await file.read()
    filename = file.filename or "uploaded_file"

    save_path = UPLOAD_DIR / f"{uuid4().hex[:8]}_{filename}"
    save_path.write_bytes(content)
    user = get_user_by_username(username)
    save_uploaded_file(uuid4().hex, filename, str(save_path), user["id"] if user else None)

    processed = process_upload(filename, content)

    new_doc = {
        "id": f"doc-{uuid4().hex[:8]}",
        "name": filename,
        "type": processed["type"],
        "status": "Processed",
        "uploaded_at": datetime.utcnow().isoformat(),
        "extracted_entities": processed["extracted_entities"],
        "extracted_text_preview": processed.get("extracted_text_preview", ""),
        "pages": processed["pages"],
    }
    documents_store.insert(0, new_doc)
    save_document_metadata(
        new_doc["id"],
        new_doc["name"],
        new_doc["type"],
        new_doc["status"],
        new_doc["uploaded_at"],
        new_doc["extracted_entities"],
        new_doc["extracted_text_preview"],
        new_doc["pages"],
        user["id"] if user else None,
    )

    neo4j = get_neo4j()
    neo4j.add_document_entities(new_doc["id"], filename, processed["extracted_entities"])

    entity_count = len(processed["extracted_entities"])
    return {
        "document": new_doc,
        "message": f"Document processed: {entity_count} entities extracted via OCR/NLP and linked to knowledge graph.",
    }


@app.post("/api/chat")
def chat(request: ChatRequest, username: str = Depends(get_current_username)):
    neo4j = get_neo4j()
    llm = get_llm()

    entities = detect_entities(request.message)
    graph_context = ""
    for eq_id in entities or ["P101"]:
        graph_context += neo4j.query_context_for_entity(eq_id) + "\n"

    context = build_graphrag_context(request.message, documents_store, graph_context)
    response = llm.generate(request.message, context)

    return {"query": request.message, **response}


@app.get("/api/compliance")
def compliance(username: str = Depends(get_current_username)):
    return {
        "score": 94,
        "issues": COMPLIANCE_ISSUES,
        "checks_passed": 47,
        "checks_total": 50,
    }


@app.get("/api/incidents")
def list_incidents(username: str = Depends(get_current_username)):
    return INCIDENTS


@app.get("/api/incidents/similar/{incident_id}")
def similar_incidents(incident_id: str, username: str = Depends(get_current_username)):
    for inc in INCIDENTS:
        if inc["id"] == incident_id:
            similar = [i for i in INCIDENTS if i["id"] in inc.get("similar_to", [])]
            return {"incident": inc, "similar": similar}
    return {"incident": None, "similar": []}


@app.get("/api/work-orders")
def get_work_orders(username: str = Depends(get_current_username)):
    user = get_user_by_username(username)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return list_work_orders(user["id"])


@app.post("/api/work-orders")
def create_work_order(request: WorkOrderRequest, username: str = Depends(get_current_username)):
    user = get_user_by_username(username)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    eq = next((e for e in EQUIPMENT if e["id"] == request.equipment_id), None)
    assigned_to = eq["engineer"] if eq else "Maintenance Team"
    due_date = request.due_date or datetime.utcnow().strftime("%Y-%m-%d")

    return db_create_work_order(
        user_id=user["id"],
        equipment_id=request.equipment_id,
        equipment_name=eq["name"] if eq else request.equipment_id,
        priority=request.priority,
        description=request.description or f"Bearing replacement and lubrication service for {request.equipment_id}",
        assigned_to=assigned_to,
        due_date=due_date,
        estimated_hours=8,
        parts_required=["Bearing SKF 6310", "NLGI 2 Grease", "Seal kit"],
    )


@app.post("/api/admin/kaggle/import")
def import_kaggle(username: str = Depends(require_admin)):
    result = import_kaggle_data()
    return result


@app.get("/api/kaggle/equipment")
def kaggle_equipment(username: str = Depends(get_current_username)):
    return list_kaggle_equipment()


@app.get("/api/kaggle/records")
def kaggle_records(username: str = Depends(get_current_username)):
    return list_kaggle_records()


@app.get("/api/plant-map")
def plant_map(username: str = Depends(get_current_username)):
    return {
        "zones": [
            {"id": "area-a", "name": "Process Area A", "x": 120, "y": 80, "width": 280, "height": 200},
            {"id": "tank-farm", "name": "Tank Farm", "x": 450, "y": 60, "width": 180, "height": 160},
            {"id": "utility", "name": "Utility Block", "x": 120, "y": 320, "width": 200, "height": 140},
            {"id": "area-b", "name": "Process Area B", "x": 380, "y": 280, "width": 250, "height": 180},
        ],
        "equipment": [
            {"id": "P101", "name": "P101", "type": "Pump", "zone": "area-a", "x": 200, "y": 150, "risk": 87},
            {"id": "V102", "name": "V102", "type": "Valve", "zone": "area-a", "x": 320, "y": 180, "risk": 15},
            {"id": "T201", "name": "T201", "type": "Tank", "zone": "tank-farm", "x": 520, "y": 130, "risk": 23},
            {"id": "C301", "name": "C301", "type": "Compressor", "zone": "utility", "x": 180, "y": 380, "risk": 64},
            {"id": "HX401", "name": "HX401", "type": "Heat Exchanger", "zone": "area-b", "x": 480, "y": 350, "risk": 52},
        ],
        "pipelines": [
            {"from": "T201", "to": "P101"},
            {"from": "P101", "to": "V102"},
            {"from": "V102", "to": "HX401"},
            {"from": "C301", "to": "area-a"},
        ],
    }
