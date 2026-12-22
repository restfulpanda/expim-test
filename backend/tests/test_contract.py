"""Ответы приложения против contracts/: схемы openapi.yaml и примеры."""

import json
from contextlib import closing

import pytest
import yaml
from jsonschema import Draft202012Validator, FormatChecker

from app.infrastructure.sqlite.database import connect

BACKDATED = {"product_id": 1, "received_on": "2026-12-02", "qty": 1, "unit_cost": 90000}
SALE = {
    "product_id": 1,
    "marketplace": "ozon",
    "sold_on": "2026-12-05",
    "qty": 2,
    "unit_price": 150000,
    "commission": 0,
    "logistics": 0,
    "ads": 0,
}


@pytest.fixture
def check(settings):
    """Сверяет ответ со схемой его адреса и статуса, а затем с примером."""
    spec = yaml.safe_load((settings.contracts_dir / "openapi.yaml").read_text(encoding="utf-8"))

    def check(response, path, example=None):
        method = response.request.method.lower()
        declared = spec["paths"][path][method]["responses"][str(response.status_code)]
        if "$ref" in declared:
            declared = spec["components"]["responses"][declared["$ref"].split("/")[-1]]
        schema = declared["content"]["application/json"]["schema"]
        Draft202012Validator(
            {**schema, "components": spec["components"]}, format_checker=FormatChecker()
        ).validate(response.json())
        if example:
            file = settings.contracts_dir / "examples" / f"{example}.json"
            assert response.json() == json.loads(file.read_text(encoding="utf-8"))
        return response.json()

    return check


def facts(settings):
    tables = ("receipts", "sales", "expenses", "fifo_allocations", "sync_runs")
    with closing(connect(settings.db_path)) as conn:
        return {t: [tuple(r) for r in conn.execute(f"SELECT * FROM {t}")] for t in tables}


@pytest.mark.parametrize(
    ("path", "query", "example"),
    [
        ("/api/health", "", None),
        ("/api/products", "", "products"),
        ("/api/summary", "", "summary"),
        ("/api/summary", "?from=2026-12-06&to=2026-12-07", "summary-period-06-07"),
        ("/api/summary", "?from=2026-12-06", "summary-period-06-07"),
        ("/api/sales", "", "sales"),
        ("/api/receipts", "", "receipts"),
        ("/api/stock", "", "stock"),
        ("/api/stock", "?as_of=2026-12-07", "stock"),
    ],
)
def test_reading(client, check, path, query, example):
    assert client.get(path + query).status_code == 200
    check(client.get(path + query), path, example)


def test_empty_period(client, check):
    body = check(client.get("/api/summary?from=2026-12-01&to=2026-12-02"), "/api/summary")
    assert (body["totals"]["revenue"], body["totals"]["margin"]) == (0, None)
    assert (body["by_product"], body["by_day"]) == ([], [])
    assert body["stock"] == {"qty": 1, "value": 80000}
    assert body["reconciliation"]["ok"] is True


def test_filters(client, check):
    def ids(query):
        return [s["id"] for s in check(client.get(f"/api/sales?{query}"), "/api/sales")]

    assert ids("product_id=1") == [2, 1]
    assert ids("marketplace=ozon") == [3, 1]
    assert ids("product_id=1&marketplace=ozon&to=2026-12-05") == [1]
    assert ids("product_id=99") == []
    receipts = check(client.get("/api/receipts?product_id=2"), "/api/receipts")
    assert [r["id"] for r in receipts] == [3]


def test_reconciliation_notices_broken_allocations(client, settings):
    with closing(connect(settings.db_path)) as conn:
        conn.execute("UPDATE fifo_allocations SET qty = 2 WHERE sale_id = 2")
    result = client.get("/api/summary").json()["reconciliation"]
    assert (result["stock"], result["difference"], result["ok"]) == (280000, -100000, False)


def test_backdated_receipt(client, check):
    response = client.post("/api/receipts", json=BACKDATED)
    assert response.status_code == 201
    check(response, "/api/receipts", "create-receipt-backdated")
    summary = client.get("/api/summary").json()
    assert summary["totals"]["profit"] == 171000
    assert summary["reconciliation"]["ok"] is True


def test_new_sale(client, check):
    response = client.post("/api/sales", json=SALE | {"sold_on": "2026-12-08", "qty": 1})
    assert response.status_code == 201
    body = check(response, "/api/sales")
    assert (body["sale"]["id"], body["sale"]["external_id"]) == (4, None)
    assert body["sale"]["metrics"]["cogs"] == 100000
    assert body["impact"]["recosted_sales"] == []
    assert (body["impact"]["stock_before"], body["impact"]["stock_after"]) == (280000, 180000)


@pytest.mark.parametrize(("qty", "text"), [(2, "06.12.2026 не хватает 1"), (9, "05.12.2026")])
def test_insufficient_stock_changes_nothing(client, check, settings, qty, text):
    before = facts(settings)
    response = client.post("/api/sales", json=SALE | {"qty": qty})
    assert response.status_code == 409
    error = check(response, "/api/sales")["error"]
    assert (error["code"], error["fields"]) == ("insufficient_stock", {})
    assert text in error["message"]
    assert facts(settings) == before


@pytest.mark.parametrize(
    ("change", "field", "text"),
    [
        ({"qty": 0}, "qty", "Количество должно быть не меньше 1"),
        ({"qty": True}, "qty", "Введите целое число"),
        ({"qty": 1.5}, "qty", "Введите целое число"),
        ({"unit_price": -1}, "unit_price", "Цена продажи должна быть не меньше 0 ₽"),
        ({"ads": 10**10}, "ads", "Реклама должна быть не больше 10 000 000 ₽"),
        ({"ads": None}, "ads", "Введите целое число"),
        ({"marketplace": "amazon"}, "marketplace", "Выберите Ozon или Wildberries"),
        ({"sold_on": "2999-01-01"}, "sold_on", "Дата не может быть позже сегодняшней"),
        ({"sold_on": "2026-02-30"}, "sold_on", "Такой даты нет в календаре"),
        ({"sold_on": 0}, "sold_on", "Укажите дату в формате ГГГГ-ММ-ДД"),
        ({"extra": 1}, "extra", "Неизвестное поле"),
    ],
)
def test_invalid_sale(client, check, change, field, text):
    response = client.post("/api/sales", json=SALE | change)
    assert response.status_code == 422
    error = check(response, "/api/sales")["error"]
    assert (error["code"], error["fields"]) == ("validation_error", {field: text})


def test_missing_field(client, check):
    response = client.post("/api/receipts", json={k: v for k, v in BACKDATED.items() if k != "qty"})
    assert check(response, "/api/receipts")["error"]["fields"] == {"qty": "Заполните поле"}


@pytest.mark.parametrize("content", ["", "{", "[]"])
def test_unreadable_body(client, check, content):
    response = client.post("/api/sales", content=content)
    assert response.status_code == 422
    assert check(response, "/api/sales")["error"]["fields"] == {}


@pytest.mark.parametrize("product_id", [99, 2**70])
def test_unknown_product(client, check, product_id):
    response = client.post("/api/receipts", json=BACKDATED | {"product_id": product_id})
    assert response.status_code == 404
    assert check(response, "/api/receipts")["error"]["code"] == "not_found"


@pytest.mark.parametrize(
    ("path", "query", "field"),
    [
        ("/api/summary", "from=2026-12-07&to=2026-12-01", "from"),
        ("/api/sales", "from=2026-12-07&to=2026-12-01", "from"),
        ("/api/receipts", "to=вчера", "to"),
        ("/api/stock", "as_of=1", "as_of"),
        ("/api/sales", "product_id=x", "product_id"),
        ("/api/sales", f"product_id={2**70}", "product_id"),
    ],
)
def test_invalid_query(client, check, path, query, field):
    response = client.get(f"{path}?{query}")
    assert response.status_code == 422
    assert list(check(response, path)["error"]["fields"]) == [field]


@pytest.mark.parametrize("method", ["GET", "POST", "DELETE"])
def test_unknown_address(client, method):
    response = client.request(method, "/api/nope")
    assert response.status_code == 404
    assert response.json()["error"]["code"] == "not_found"


def test_unexpected_error_is_logged_once(client, monkeypatch, caplog):
    def fail(*_):
        raise RuntimeError("секрет")

    monkeypatch.setattr("app.api.routes.reports.get_summary", fail)
    response = client.get("/api/summary")
    assert response.status_code == 500
    assert response.json()["error"]["code"] == "internal_error"
    assert "секрет" not in response.text
    assert [r.name for r in caplog.records if r.exc_info] == ["app.api.errors"]


def test_reset_restores_brief_data(client, check):
    client.post("/api/receipts", json=BACKDATED)
    response = client.post("/api/demo/reset")
    assert (response.status_code, response.content) == (204, b"")
    check(client.get("/api/summary"), "/api/summary", "summary")
    check(client.get("/api/sales"), "/api/sales", "sales")
    check(client.post("/api/receipts", json=BACKDATED), "/api/receipts", "create-receipt-backdated")


def test_sync_and_repeat(client, check, settings):
    check(client.post("/api/sync/demo"), "/api/sync/demo", "sync-first")
    check(client.get("/api/summary"), "/api/summary", "summary-after-sync")
    corrected = [s["id"] for s in client.get("/api/sales").json() if s["corrected"]]
    assert corrected == [2]
    before = facts(settings)
    check(client.post("/api/sync/demo"), "/api/sync/demo", "sync-repeat")
    after = facts(settings)
    assert len(after.pop("sync_runs")) == len(before.pop("sync_runs")) + 2
    assert after == before


def test_sync_without_stock_changes_nothing(client, check, settings):
    client.post("/api/sales", json=SALE | {"product_id": 2, "sold_on": "2026-12-07", "qty": 3})
    before = facts(settings)
    response = client.post("/api/sync/demo")
    assert response.status_code == 409
    assert check(response, "/api/sync/demo")["error"]["code"] == "insufficient_stock"
    assert facts(settings) == before


def test_sync_unknown_listing_changes_nothing(client, check, settings):
    with closing(connect(settings.db_path)) as conn:
        conn.execute("UPDATE listings SET external_id = 'X' WHERE external_id = 'WB-200002'")
    before = facts(settings)
    response = client.post("/api/sync/demo")
    assert response.status_code == 409
    assert check(response, "/api/sync/demo")["error"]["code"] == "unknown_listing"
    assert facts(settings) == before


@pytest.mark.parametrize("site", ["cross-site", "same-site"])
def test_other_site_cannot_change_data(client, settings, site):
    client.post("/api/receipts", json=BACKDATED)
    before = facts(settings)
    response = client.post("/api/demo/reset", headers={"Sec-Fetch-Site": site})
    assert (response.status_code, response.json()["error"]["fields"]) == (403, {})
    assert facts(settings) == before
    own = client.post("/api/demo/reset", headers={"Sec-Fetch-Site": "same-origin"})
    assert own.status_code == 204
