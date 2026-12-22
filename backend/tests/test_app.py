import json
import sqlite3
from contextlib import closing

import pytest
from fastapi.testclient import TestClient

from app.infrastructure.sqlite.database import connect, transaction
from app.main import create_app

NEW_RECEIPT = (
    "INSERT INTO receipts (product_id, received_on, qty, unit_cost)"
    " VALUES (?, '2026-12-02', 1, 90000)"
)


def count(settings, table: str) -> int:
    with closing(connect(settings.db_path)) as conn:
        return conn.execute(f"SELECT COUNT(*) FROM {table}").fetchone()[0]


def test_health(client):
    response = client.get("/api/health")
    assert (response.status_code, response.json()) == (200, {"status": "ok"})


def test_products_match_contract_example(client, settings):
    example = settings.contracts_dir / "examples" / "products.json"
    assert client.get("/api/products").json() == json.loads(example.read_text(encoding="utf-8"))


def test_new_database_has_brief_data(client, settings):
    counts = [count(settings, table) for table in ("receipts", "sales", "expenses")]
    assert counts == [3, 3, 9]


def test_restart_keeps_entered_data(client, settings):
    with closing(connect(settings.db_path)) as conn:
        conn.execute(NEW_RECEIPT, (1,))
    with TestClient(create_app(settings)):
        assert count(settings, "receipts") == 4


def test_failed_transaction_rolls_back(client, settings):
    with closing(connect(settings.db_path)) as conn, pytest.raises(RuntimeError):
        with transaction(conn):
            conn.execute(NEW_RECEIPT, (1,))
            raise RuntimeError
    assert count(settings, "receipts") == 3


def test_foreign_keys_enforced(client, settings):
    with closing(connect(settings.db_path)) as conn, pytest.raises(sqlite3.IntegrityError):
        conn.execute(NEW_RECEIPT, (999,))


def test_unknown_api_path_is_not_the_page(client):
    assert client.get("/api/nope").status_code == 404


def test_static_does_not_leak_files(client):
    assert "expim-backend" not in client.get("/..%2f..%2fbackend%2fpyproject.toml").text
