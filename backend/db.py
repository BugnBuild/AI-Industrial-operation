from __future__ import annotations

import json
import secrets
import sqlite3
from datetime import datetime
from pathlib import Path
from typing import Any

from config import BASE_DIR, get_settings
from services.auth_service import hash_password, verify_password

DB_PATH = Path(get_settings().database_path)
DB_PATH.parent.mkdir(parents=True, exist_ok=True)

DEFAULT_USERS = [
    {
        "id": "admin-1",
        "username": "admin",
        "password": "admin123",
        "name": "Rahul Sharma",
        "initials": "RS",
        "role": "admin",
        "email": "rahul.sharma@plantmind.ai",
        "department": "Plant Operations",
        "avatar_color": "emerald",
    },
    {
        "id": "user-1",
        "username": "tom",
        "password": "user123",
        "name": "Tom Mitchell",
        "initials": "TM",
        "role": "user",
        "email": "tom.mitchell@plantmind.ai",
        "department": "Maintenance Engineering",
        "avatar_color": "cyan",
    },
]


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn


def _row_to_dict(row: sqlite3.Row | None) -> dict[str, Any] | None:
    if row is None:
        return None
    return {k: row[k] for k in row.keys()}


def init_db() -> None:
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            username TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            name TEXT NOT NULL,
            initials TEXT NOT NULL,
            role TEXT NOT NULL,
            email TEXT NOT NULL,
            department TEXT NOT NULL,
            avatar_color TEXT NOT NULL,
            created_at TEXT NOT NULL
        )
        """
    )

    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS work_orders (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            equipment_id TEXT NOT NULL,
            equipment_name TEXT NOT NULL,
            priority TEXT NOT NULL,
            description TEXT,
            assigned_to TEXT NOT NULL,
            due_date TEXT NOT NULL,
            status TEXT NOT NULL,
            created_at TEXT NOT NULL,
            estimated_hours INTEGER NOT NULL,
            parts_required TEXT NOT NULL,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )
        """
    )

    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS documents (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            type TEXT NOT NULL,
            status TEXT NOT NULL,
            uploaded_at TEXT NOT NULL,
            extracted_entities TEXT NOT NULL,
            extracted_text_preview TEXT NOT NULL,
            pages INTEGER NOT NULL,
            uploaded_by TEXT,
            FOREIGN KEY(uploaded_by) REFERENCES users(id)
        )
        """
    )

    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS uploaded_files (
            id TEXT PRIMARY KEY,
            filename TEXT NOT NULL,
            path TEXT NOT NULL,
            uploaded_at TEXT NOT NULL,
            uploaded_by TEXT,
            FOREIGN KEY(uploaded_by) REFERENCES users(id)
        )
        """
    )

    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS kaggle_equipment (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            data TEXT NOT NULL
        )
        """
    )

    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS kaggle_records (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            source TEXT NOT NULL,
            data TEXT NOT NULL
        )
        """
    )

    conn.commit()
    _seed_default_users(conn)
    conn.commit()
    conn.close()


def _seed_default_users(conn: sqlite3.Connection) -> None:
    cursor = conn.cursor()
    for user in DEFAULT_USERS:
        cursor.execute(
            "SELECT id FROM users WHERE username = ?",
            (user["username"],),
        )
        if cursor.fetchone() is None:
            password_hash = hash_password(user["password"])
            cursor.execute(
                """
                INSERT INTO users (id, username, password_hash, name, initials, role, email, department, avatar_color, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    user["id"],
                    user["username"],
                    password_hash,
                    user["name"],
                    user["initials"],
                    user["role"],
                    user["email"],
                    user["department"],
                    user["avatar_color"],
                    datetime.utcnow().isoformat(),
                ),
            )


def get_user_by_username(username: str) -> dict[str, Any] | None:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE username = ?", (username.lower(),))
    row = cursor.fetchone()
    conn.close()
    return _row_to_dict(row)


def get_user_by_id(user_id: str) -> dict[str, Any] | None:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
    row = cursor.fetchone()
    conn.close()
    return _row_to_dict(row)


def verify_user_credentials(username: str, password: str) -> dict[str, Any] | None:
    user = get_user_by_username(username)
    if not user:
        return None
    if verify_password(password, user["password_hash"]):
        return user
    return None


def create_work_order(
    user_id: str,
    equipment_id: str,
    equipment_name: str,
    priority: str,
    description: str | None,
    assigned_to: str,
    due_date: str,
    estimated_hours: int,
    parts_required: list[str],
) -> dict[str, Any]:
    order_id = f"WO-{datetime.utcnow().strftime('%Y%m%d')}-{secrets.token_hex(4).upper()}"
    created_at = datetime.utcnow().isoformat()
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        """
        INSERT INTO work_orders (id, user_id, equipment_id, equipment_name, priority, description, assigned_to, due_date, status, created_at, estimated_hours, parts_required)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            order_id,
            user_id,
            equipment_id,
            equipment_name,
            priority,
            description or "",
            assigned_to,
            due_date,
            "Created",
            created_at,
            estimated_hours,
            json.dumps(parts_required),
        ),
    )
    conn.commit()
    conn.close()
    return {
        "id": order_id,
        "user_id": user_id,
        "equipment_id": equipment_id,
        "equipment_name": equipment_name,
        "priority": priority,
        "description": description or "",
        "assigned_to": assigned_to,
        "due_date": due_date,
        "status": "Created",
        "created_at": created_at,
        "estimated_hours": estimated_hours,
        "parts_required": parts_required,
    }


def list_work_orders(user_id: str) -> list[dict[str, Any]]:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM work_orders WHERE user_id = ? ORDER BY created_at DESC", (user_id,))
    rows = cursor.fetchall()
    conn.close()
    orders = []
    for row in rows:
        order = _row_to_dict(row)
        order["parts_required"] = json.loads(order["parts_required"])
        orders.append(order)
    return orders


def save_document_metadata(
    doc_id: str,
    name: str,
    doc_type: str,
    status: str,
    uploaded_at: str,
    extracted_entities: list[str],
    extracted_text_preview: str,
    pages: int,
    uploaded_by: str | None = None,
) -> None:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        """
        INSERT OR REPLACE INTO documents (id, name, type, status, uploaded_at, extracted_entities, extracted_text_preview, pages, uploaded_by)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            doc_id,
            name,
            doc_type,
            status,
            uploaded_at,
            json.dumps(extracted_entities),
            extracted_text_preview,
            pages,
            uploaded_by,
        ),
    )
    conn.commit()
    conn.close()


def load_saved_documents() -> list[dict[str, Any]]:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM documents ORDER BY uploaded_at DESC")
    rows = cursor.fetchall()
    conn.close()
    docs = []
    for row in rows:
        doc = _row_to_dict(row)
        doc["extracted_entities"] = json.loads(doc["extracted_entities"])
        docs.append(doc)
    return docs


def save_uploaded_file(
    file_id: str,
    filename: str,
    path: str,
    uploaded_by: str | None = None,
    uploaded_at: str | None = None,
) -> None:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        """
        INSERT OR REPLACE INTO uploaded_files (id, filename, path, uploaded_at, uploaded_by)
        VALUES (?, ?, ?, ?, ?)
        """,
        (
            file_id,
            filename,
            path,
            uploaded_at or datetime.utcnow().isoformat(),
            uploaded_by,
        ),
    )
    conn.commit()
    conn.close()


def list_kaggle_equipment() -> list[dict[str, Any]]:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT data FROM kaggle_equipment")
    rows = cursor.fetchall()
    conn.close()
    return [json.loads(row["data"]) for row in rows]


def list_kaggle_records() -> list[dict[str, Any]]:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT source, data FROM kaggle_records")
    rows = cursor.fetchall()
    conn.close()
    return [
        {"source": row["source"], **json.loads(row["data"]) }
        for row in rows
    ]


def save_uploaded_file(file_id: str, filename: str, path: str, uploaded_by: str | None = None) -> None:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        """
        INSERT OR REPLACE INTO uploaded_files (id, filename, path, uploaded_at, uploaded_by)
        VALUES (?, ?, ?, ?, ?)
        """,
        (file_id, filename, path, datetime.utcnow().isoformat(), uploaded_by),
    )
    conn.commit()
    conn.close()


def list_kaggle_equipment() -> list[dict[str, Any]]:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT data FROM kaggle_equipment ORDER BY id DESC")
    rows = cursor.fetchall()
    conn.close()
    return [json.loads(row["data"]) for row in rows]


def list_kaggle_records() -> list[dict[str, Any]]:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT source, data FROM kaggle_records ORDER BY id DESC")
    rows = cursor.fetchall()
    conn.close()
    return [{"source": row["source"], **json.loads(row["data"])} for row in rows]
