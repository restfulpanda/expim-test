"""Подключение к SQLite и создание базы из contracts/."""

import json
import logging
import sqlite3
from collections.abc import Callable, Iterator
from contextlib import contextmanager
from pathlib import Path

logger = logging.getLogger(__name__)

EXPENSE_KINDS = ("commission", "logistics", "ads")


def connect(path: Path) -> sqlite3.Connection:
    # FastAPI может открыть и закрыть соединение в разных потоках одного запроса.
    conn = sqlite3.connect(path, isolation_level=None, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


@contextmanager
def transaction(conn: sqlite3.Connection) -> Iterator[None]:
    conn.execute("BEGIN IMMEDIATE")
    try:
        yield
        conn.execute("COMMIT")
    except BaseException:
        if conn.in_transaction:
            conn.execute("ROLLBACK")
        raise


def ensure_db(path: Path, contracts_dir: Path, fill: Callable[[sqlite3.Connection], None]) -> None:
    """Создаёт базу, если файла нет. fill наполняет её до того, как файл появится на месте."""
    if path.exists():
        return
    path.parent.mkdir(parents=True, exist_ok=True)
    # Собираем рядом и переименовываем: прерванный запуск не оставит половину базы.
    draft = path.with_name(path.name + ".draft.db")
    draft.unlink(missing_ok=True)
    conn = connect(draft)
    try:
        conn.executescript((contracts_dir / "schema.sql").read_text(encoding="utf-8"))
        fill(conn)
    finally:
        conn.close()
    draft.replace(path)
    logger.info("Создана база с демоданными: %s", path)


def clear(conn: sqlite3.Connection) -> None:
    """Удаляет все строки. Порядок таблиц — от зависимых к справочникам."""
    for table in (
        "marketplace_events",
        "sync_runs",
        "fifo_allocations",
        "expenses",
        "returns",
        "sales",
        "receipts",
        "listings",
        "products",
        "marketplaces",
    ):
        conn.execute(f"DELETE FROM {table}")


def seed(conn: sqlite3.Connection, contracts_dir: Path) -> None:
    """Записывает факты из ТЗ. Транзакцией управляет вызывающий код."""
    data = json.loads((contracts_dir / "demo" / "seed.json").read_text(encoding="utf-8"))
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
