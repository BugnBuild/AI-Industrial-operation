"""GraphRAG context builder — merges graph, equipment, documents, incidents."""

from __future__ import annotations

import re
from typing import Any

from data.demo_data import COMPLIANCE_ISSUES, DOCUMENTS, EQUIPMENT, INCIDENTS, MAINTENANCE_HISTORY


def detect_entities(message: str) -> list[str]:
    """Extract equipment IDs from user query."""
    patterns = re.findall(r"\b([A-Z]{1,3}\d{2,4})\b", message.upper())
    keywords = ["p101", "pump", "compressor", "t201", "c301"]
    found = list(set(patterns))
    msg_lower = message.lower()
    if "p101" in msg_lower or "pump" in msg_lower:
        if "P101" not in found:
            found.append("P101")
    return found


def build_graphrag_context(
    message: str,
    documents_store: list[dict],
    neo4j_context: str = "",
) -> str:
    entities = detect_entities(message)
    sections: list[str] = []

    # Equipment snapshot
    sections.append("=== EQUIPMENT STATUS ===")
    for eq in sorted(EQUIPMENT, key=lambda x: x["risk_score"], reverse=True):
        sections.append(
            f"{eq['id']} ({eq['name']}): risk={eq['risk_score']}%, "
            f"failure_prob={eq['failure_probability']}%, RUL={eq['remaining_life_days']}d, "
            f"temp={eq['temperature_c']}°C, vibration={eq['vibration_mm_s']}mm/s, "
            f"engineer={eq['engineer']}, status={eq['status']}"
        )

    # Maintenance history for relevant equipment
    sections.append("\n=== MAINTENANCE HISTORY ===")
    target_ids = entities or ["P101"]
    for eq_id in target_ids:
        history = MAINTENANCE_HISTORY.get(eq_id, [])
        for h in history:
            sections.append(f"[{eq_id}] {h['date']}: {h['action']} — {h['notes']} ({h['engineer']})")

    # Incidents
    sections.append("\n=== INCIDENTS ===")
    for inc in INCIDENTS:
        sections.append(
            f"{inc['id']}: {inc['title']} ({inc['date']}, {inc['severity']}) — "
            f"Root cause: {inc['root_cause']}. Action: {inc['corrective_action']}"
        )

    # Documents
    sections.append("\n=== INDEXED DOCUMENTS ===")
    all_docs = documents_store or DOCUMENTS
    for doc in all_docs:
        entities_str = ", ".join(doc.get("extracted_entities", []))
        text_preview = doc.get("extracted_text_preview", "")
        sections.append(f"[Source: {doc['name']}] Type: {doc['type']}. Entities: {entities_str}")
        if text_preview:
            sections.append(f"  Excerpt: {text_preview[:300]}")

    # Compliance
    sections.append("\n=== COMPLIANCE ISSUES ===")
    for issue in COMPLIANCE_ISSUES:
        sections.append(f"{issue['title']} ({issue['severity']}) — {issue['regulation']}, status: {issue['status']}")

    # Knowledge graph neighborhood
    if neo4j_context:
        sections.append("\n=== KNOWLEDGE GRAPH RELATIONSHIPS ===")
        sections.append(neo4j_context)

    return "\n".join(sections)


def enrich_upload_response(doc: dict[str, Any]) -> dict[str, Any]:
    return doc
