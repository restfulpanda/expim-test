"""Подключение к SQLite и создание базы из contracts/."""

import json
import os
import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CONTRACTS = ROOT / "contracts"
EXPENSE_KINDS = ("commission", "logistics", "ads")


def db_path() -> Path:
    return Path(os.environ.get("EXPIM_DB") or ROOT / "backend" / "data" / "expim.db")


def connect(path: Path | None = None) -> sqlite3.Connection:
    # FastAPI может открыть и закрыть соединение в разных потоках одного запроса.
    conn = sqlite3.connect(path or db_path(), isolation_level=None, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def ensure_db() -> None:
    path = db_path()
    if path.exists():
        return
    path.parent.mkdir(parents=True, exist_ok=True)
    # Собираем рядом и переименовываем: прерванный запуск не оставит половину базы.
    draft = path.with_name(path.name + ".draft.db")
    draft.unlink(missing_ok=True)
    conn = connect(draft)
    try:
        conn.executescript((CONTRACTS / "schema.sql").read_text(encoding="utf-8"))
        conn.execute("BEGIN IMMEDIATE")
        seed(conn)
        conn.execute("COMMIT")
    finally:
        conn.close()
    draft.replace(path)


def seed(conn: sqlite3.Connection) -> None:
    """Записывает факты из ТЗ. Транзакцией управляет вызывающий код."""
    data = json.loads((CONTRACTS / "demo" / "seed.json").read_text(encoding="utf-8"))
    for table in ("marketplaces", "products", "listings", "receipts"):
        for row in data[table]:
            _insert(conn, table, row)
    for row in data["sales"]:
        _insert(conn, "sales", {k: v for k, v in row.items() if k not in EXPENSE_KINDS})
        for kind in EXPENSE_KINDS:
            _insert(conn, "expenses", {"sale_id": row["id"], "kind": kind, "amount": row[kind]})


def _insert(conn: sqlite3.Connection, table: str, row: dict) -> None:
    # Имена таблиц и колонок берутся только из кода и seed.json, не из запросов.
    marks = ", ".join("?" * len(row))
    conn.execute(f"INSERT INTO {table} ({', '.join(row)}) VALUES ({marks})", tuple(row.values()))
