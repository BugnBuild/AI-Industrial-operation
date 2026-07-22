"""Generate sample PDF documents for PlantMind AI demo."""

from pathlib import Path

from fpdf import FPDF

OUTPUT_DIR = Path(__file__).resolve().parent.parent.parent / "sample-documents"
OUTPUT_DIR.mkdir(exist_ok=True)

DOCUMENTS = [
    {
        "filename": "Lubrication SOP - Centrifugal Pumps.pdf",
        "title": "Standard Operating Procedure",
        "subtitle": "Centrifugal Pump Lubrication — Process Area A",
        "body": [
            "Document ID: SOP-MECH-0042 | Revision: 3.1 | Effective: 2024-01-15",
            "Applicable Equipment: P101, P102, P103",
            "Reference Standard: OISD-117",
            "",
            "1. PURPOSE",
            "Define lubrication intervals and procedures for centrifugal pumps P101-P103.",
            "",
            "2. LUBRICATION INTERVAL",
            "Standard interval: 30 days for all centrifugal pumps.",
            "Maximum bearing operating temperature: 75 degC.",
            "Use NLGI Grade 2 grease for bearing housing.",
            "",
            "3. PROCEDURE FOR PUMP P101",
            "Engineer: Rahul Sharma",
            "Location: Process Area A, downstream of Tank T201",
            "Operating pressure: 4.2 bar | Design temperature: 85 degC",
            "",
            "Step 1: Lock out / tag out pump P101.",
            "Step 2: Inspect bearing housing for leaks.",
            "Step 3: Apply NLGI 2 grease via grease nipple — 5 pumps.",
            "Step 4: Record date and Engineer name in maintenance log.",
            "",
            "4. ALARMS",
            "Bearing temperature > 75 degC: Warning alarm",
            "Bearing temperature > 82 degC: Critical alarm — stop pump immediately",
            "Vibration > 6.0 mm/s: Schedule inspection within 48 hours",
            "",
            "5. COMPLIANCE",
            "This SOP complies with Factory Act Section 38 and OISD-117.",
            "Last audit: 2025-06-10 | Next review: 2026-06-10",
        ],
    },
    {
        "filename": "Inspection Report Q4 2025.pdf",
        "title": "Quarterly Inspection Report",
        "subtitle": "Process Area A & Tank Farm — Q4 2025",
        "body": [
            "Report ID: INS-2025-Q4-PA-A | Inspector: Priya Nair",
            "Inspection Date: 2025-12-15",
            "",
            "EQUIPMENT FINDINGS",
            "",
            "Pump P101 — Centrifugal Pump",
            "  Bearing temperature: 82 degC (EXCEEDS alarm threshold of 75 degC)",
            "  Vibration: 7.8 mm/s (limit: 6.0 mm/s) — ELEVATED",
            "  Pressure: 4.2 bar — Normal",
            "  Recommendation: URGENT bearing inspection within 7 days",
            "  Engineer assigned: Rahul Sharma",
            "",
            "Valve V102 — Control Valve",
            "  Leak test: PASSED",
            "  Pressure test: Due 2026-02-01 (PESO requirement)",
            "  Status: Healthy",
            "",
            "Tank T201 — Storage Tank",
            "  Level sensor: Calibrated",
            "  External inspection: No corrosion detected",
            "  Temperature: 45 degC — Normal",
            "",
            "Heat Exchanger HX401",
            "  Fouling detected on tube bundle — schedule cleaning",
            "  Temperature: 95 degC — elevated",
            "",
            "SUMMARY: 1 critical finding (P101), 1 warning (HX401)",
        ],
    },
    {
        "filename": "Incident Report INC-2025-014.pdf",
        "title": "Incident Investigation Report",
        "subtitle": "INC-2025-014 — Pump P101 Bearing Overheating",
        "body": [
            "Incident ID: INC-2025-014",
            "Date: 2025-01-12 | Severity: Major",
            "Equipment: Pump P101 | Location: Process Area A",
            "Engineer on duty: Rahul Sharma",
            "",
            "EVENT DESCRIPTION",
            "At 14:32 hrs, bearing temperature alarm triggered on Pump P101.",
            "Temperature recorded: 82 degC (critical threshold).",
            "Production stopped for 4 hours.",
            "",
            "ROOT CAUSE ANALYSIS",
            "Primary: Lubrication interval exceeded by 14 days",
            "Contributing: Scheduled maintenance postponed in Dec 2024",
            "Contributing: Technician unavailable during planned window",
            "Similar incident: INC-2022-089 (August 2022 — same failure mode)",
            "",
            "CORRECTIVE ACTIONS",
            "1. Emergency bearing inspection completed",
            "2. Lubrication schedule reset per SOP-MECH-0042",
            "3. Work order raised for bearing replacement",
            "",
            "REFERENCES",
            "Maintenance Log 2025.xlsx — overdue entry confirmed",
            "Lubrication SOP Section 4.2 — 30-day interval",
            "OISD-117 — bearing temperature limits",
        ],
    },
    {
        "filename": "Factory Act Compliance Checklist.pdf",
        "title": "Regulatory Compliance Checklist",
        "subtitle": "Factory Act 1948 & OISD Standards — January 2026",
        "body": [
            "Audit Date: 2026-01-05 | Auditor: Compliance Team",
            "",
            "COMPLIANCE SCORE: 94%",
            "",
            "OPEN ISSUES:",
            "1. Fire Extinguisher Expired — Area C (Factory Act Sec. 38) — HIGH",
            "2. Emergency Exit Blocked — Area B (OISD-118) — CRITICAL",
            "3. Pressure Test Missing — Valve V102 (PESO) — MEDIUM",
            "",
            "PASSED CHECKS: 47 of 50",
            "",
            "Equipment P101: Safety guard in place — PASS",
            "Equipment C301: Pressure relief valve tested — PASS",
            "ISO 45001 certificate: Renewal in progress — DUE 2026-03-15",
        ],
    },
]


def _clean(text: str) -> str:
    """Sanitize text to ASCII-safe characters for Helvetica core font."""
    return (
        text.replace("\u2014", "--")    # em dash
            .replace("\u2013", "-")     # en dash
            .replace("\u2019", "'")     # right single quote
            .replace("\u2018", "'")     # left single quote
            .replace("\u201c", '"')     # left double quote
            .replace("\u201d", '"')     # right double quote
            .replace("\u00b0", " degC") # degree sign -> degC
            .replace("\u00e9", "e")     # e acute
            .encode("ascii", errors="replace")
            .decode("ascii")
    )


def create_pdf(doc: dict) -> Path:
    from fpdf.enums import XPos, YPos

    pdf = FPDF()
    pdf.set_auto_page_break(auto=True, margin=15)
    pdf.add_page()

    pdf.set_font("Helvetica", "B", 16)
    pdf.cell(0, 10, _clean(doc["title"]), new_x=XPos.LMARGIN, new_y=YPos.NEXT)

    pdf.set_font("Helvetica", "I", 12)
    pdf.cell(0, 8, _clean(doc["subtitle"]), new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    pdf.ln(5)

    pdf.set_font("Helvetica", "", 10)
    for line in doc["body"]:
        if line == "":
            pdf.ln(4)
        else:
            pdf.multi_cell(0, 5, _clean(line.strip()), new_x=XPos.LMARGIN, new_y=YPos.NEXT)

    out_path = OUTPUT_DIR / doc["filename"]
    pdf.output(str(out_path))
    return out_path


def main():
    print(f"Generating sample PDFs in {OUTPUT_DIR}...")
    for doc in DOCUMENTS:
        path = create_pdf(doc)
        print(f"  Created: {path.name}")
    print(f"\nDone — {len(DOCUMENTS)} files ready for demo upload.")


if __name__ == "__main__":
    main()
