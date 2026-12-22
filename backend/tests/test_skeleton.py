import sqlite3

import pytest
from fastapi.testclient import TestClient

from app import db
from app.main import app


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("EXPIM_DB", str(tmp_path / "nested" / "test.db"))
    with TestClient(app) as client:
        yield client


def count(table: str) -> int:
    conn = db.connect()
    try:
        return conn.execute(f"SELECT COUNT(*) FROM {table}").fetchone()[0]
    finally:
        conn.close()


def test_health(client):
    response = client.get("/api/health")
    assert (response.status_code, response.json()) == (200, {"status": "ok"})


def test_new_database_has_brief_data(client):
    assert {t: count(t) for t in ("receipts", "sales", "expenses")} == {
        "receipts": 3,
        "sales": 3,
        "expenses": 9,
    }


def test_restart_keeps_entered_data(client):
    conn = db.connect()
    conn.execute(
        "INSERT INTO receipts (product_id, received_on, qty, unit_cost)"
        " VALUES (1, '2026-12-02', 1, 90000)"
    )
    conn.close()
    db.ensure_db()
    assert count("receipts") == 4


def test_foreign_keys_enforced(client):
    conn = db.connect()
    with pytest.raises(sqlite3.IntegrityError):
        conn.execute(
            "INSERT INTO receipts (product_id, received_on, qty, unit_cost)"
            " VALUES (999, '2026-12-02', 1, 90000)"
        )
    conn.close()


def test_unknown_api_path_is_not_the_page(client):
    assert client.get("/api/nope").status_code == 404


def test_static_does_not_leak_files(client):
    response = client.get("/..%2f..%2fbackend%2fpyproject.toml")
    assert "expim-backend" not in response.text
