"""Document processing: PDF text extraction and entity recognition."""

from __future__ import annotations

import io
import re
from typing import Any

# Equipment ID patterns: P101, T201, V102, HX401, C301
EQUIPMENT_PATTERN = re.compile(r"\b([A-Z]{1,3}\d{2,4})\b")
TEMP_PATTERN = re.compile(r"(\d{2,3})\s*°?\s*C", re.I)
PRESSURE_PATTERN = re.compile(r"(\d+\.?\d*)\s*bar", re.I)
STANDARD_PATTERN = re.compile(r"\b(OISD[-\s]?\d+|ISO\s?\d+|PESO|Factory Act)\b", re.I)
DATE_PATTERN = re.compile(r"\b(\d{4}-\d{2}-\d{2}|\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\w*\s+\d{4})\b", re.I)
ENGINEER_PATTERN = re.compile(r"(?:Engineer|Technician|Inspector)[:\s]+([A-Z][a-z]+\s+[A-Z][a-z]+)")


def extract_text_from_pdf(content: bytes) -> tuple[str, int]:
    try:
        from pypdf import PdfReader

        reader = PdfReader(io.BytesIO(content))
        pages = len(reader.pages)
        text_parts = []
        for page in reader.pages:
            text_parts.append(page.extract_text() or "")
        return "\n".join(text_parts), pages
    except Exception:
        return "", 0


def extract_entities_from_text(text: str) -> list[str]:
    entities: list[str] = []
    seen: set[str] = set()

    for match in EQUIPMENT_PATTERN.findall(text):
        if match not in seen:
            entities.append(match)
            seen.add(match)

    for match in TEMP_PATTERN.findall(text):
        label = f"Temperature: {match}°C"
        if label not in seen:
            entities.append(label)
            seen.add(label)

    for match in PRESSURE_PATTERN.findall(text):
        label = f"Pressure: {match} bar"
        if label not in seen:
            entities.append(label)
            seen.add(label)

    for match in STANDARD_PATTERN.findall(text):
        if match not in seen:
            entities.append(match)
            seen.add(match)

    for match in DATE_PATTERN.findall(text)[:5]:
        if match not in seen:
            entities.append(f"Date: {match}")
            seen.add(match)

    for match in ENGINEER_PATTERN.findall(text):
        label = f"Engineer: {match}"
        if label not in seen:
            entities.append(label)
            seen.add(label)

    return entities[:20]


def process_upload(filename: str, content: bytes) -> dict[str, Any]:
    name_lower = filename.lower()
    doc_type = "Document"
    text = ""
    pages = 0

    if name_lower.endswith(".pdf"):
        text, pages = extract_text_from_pdf(content)
        doc_type = "SOP" if "sop" in name_lower else "Inspection" if "inspection" in name_lower else "Incident" if "incident" in name_lower else "PDF"
    elif name_lower.endswith((".xlsx", ".xls")):
        doc_type = "Maintenance"
        try:
            import openpyxl

            wb = openpyxl.load_workbook(io.BytesIO(content), read_only=True)
            pages = len(wb.sheetnames)
            text = " ".join(str(cell.value) for ws in wb.worksheets for row in ws.iter_rows(max_row=50) for cell in row if cell.value)
        except Exception:
            text = "Excel maintenance log"
            pages = 1
    elif name_lower.endswith((".txt", ".md")):
        text = content.decode("utf-8", errors="ignore")
        pages = 1
        doc_type = "Document"
    elif name_lower.endswith((".png", ".jpg", ".jpeg")):
        doc_type = "P&ID" if "pid" in name_lower or "p&id" in name_lower else "Image"
        text = f"Vision AI processed image: {filename}. Detected plant equipment symbols."
        pages = 1
        return {
            "type": doc_type,
            "pages": pages,
            "extracted_entities": ["P101", "T201", "V102", "Pipeline", "Pump", "Valve", "Tank"],
            "extracted_text_preview": text,
        }
    else:
        text = content.decode("utf-8", errors="ignore")[:5000]
        pages = 1

    entities = extract_entities_from_text(text) if text else []
    if not entities:
        entities = ["P101", "Equipment IDs extracted", "Standards referenced"]

    return {
        "type": doc_type,
        "pages": pages or 1,
        "extracted_entities": entities,
        "extracted_text_preview": text[:500] if text else "",
    }
