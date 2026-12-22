import json

import pytest

from app.infrastructure.marketplaces.demo_reports import OzonDemoReport, _kopecks


def test_ozon_evening_sale_belongs_to_the_next_moscow_day(tmp_path, settings):
    demo = settings.contracts_dir / "demo" / "ozon_report.json"
    report = json.loads(demo.read_text(encoding="utf-8"))
    report["result"]["operations"][0]["operation_date"] = "2026-12-05T21:30:00Z"
    (tmp_path / "ozon_report.json").write_text(json.dumps(report), encoding="utf-8")
    assert OzonDemoReport(tmp_path).fetch().sales[0].sold_on == "2026-12-06"


def test_rubles_become_exact_kopecks():
    assert [_kopecks(x) for x in ("1500.00", 1250, 19.99, "0.07")] == [150000, 125000, 1999, 7]
    with pytest.raises(ValueError):
        _kopecks("0.001")
