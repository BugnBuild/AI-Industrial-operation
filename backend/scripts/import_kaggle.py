from __future__ import annotations

import csv
import json
from pathlib import Path
from typing import Any

from db import get_connection
from config import get_settings

SUPPORTED_NAMES = ["equipment", "incident", "maintenance", "documents"]


def _load_csv(path: Path) -> list[dict[str, Any]]:
    with path.open("r", encoding="utf-8", errors="ignore") as handle:
        reader = csv.DictReader(handle)
        return [dict(row) for row in reader]


def import_kaggle_data(data_path: str | None = None) -> dict[str, Any]:
    settings = get_settings()
    source = Path(data_path or settings.kaggle_data_dir or "")
    if not source.exists():
        return {"imported": False, "reason": "kaggle_data_dir_not_found"}

    imported = 0
    errors: list[str] = []

    for file_path in source.glob("*.csv"):
        if file_path.stem.lower() not in SUPPORTED_NAMES:
            continue
        try:
            rows = _load_csv(file_path)
            if not rows:
                continue
            imported += len(rows)
            conn = get_connection()
            cursor = conn.cursor()
            if file_path.stem.lower() == "equipment":
                for row in rows:
                    cursor.execute(
                        "INSERT OR REPLACE INTO kaggle_equipment (data) VALUES (?)",
                        (json.dumps(row),),
                    )
            else:
                for row in rows:
                    cursor.execute(
                        "INSERT OR REPLACE INTO kaggle_records (source, data) VALUES (?, ?)",
                        (file_path.stem.lower(), json.dumps(row)),
                    )
            conn.commit()
            conn.close()
        except Exception as exc:
            errors.append(f"{file_path.name}: {exc}")

    return {"imported": imported, "errors": errors}


if __name__ == "__main__":
    result = import_kaggle_data()
    print(result)
