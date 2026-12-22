"""Имитация отчётов: читает файлы из contracts/demo/. Форматы упрощены и намеренно разные."""

import json
from datetime import datetime
from decimal import Decimal
from pathlib import Path

from app.domain.dates import MOSCOW
from app.domain.sync import MarketplaceReport, ReportedSale


class OzonDemoReport:
    def __init__(self, demo_dir: Path) -> None:
        self._file = demo_dir / "ozon_report.json"

    def fetch(self) -> MarketplaceReport:
        result = _read(self._file)["result"]
        return MarketplaceReport(
            "ozon",
            _kopecks(result["totals"]["accruals_for_sale"]),
            tuple(
                ReportedSale(
                    external_id=row["operation_id"],
                    listing_id=row["offer_id"],
                    # Время в UTC: вечером день в Москве уже следующий.
                    sold_on=datetime.fromisoformat(row["operation_date"])
                    .astimezone(MOSCOW)
                    .date()
                    .isoformat(),
                    qty=row["quantity"],
                    unit_price=_kopecks(row["price"]),
                    commission=_kopecks(row["services"]["commission"]),
                    logistics=_kopecks(row["services"]["delivery"]),
                    ads=_kopecks(row["services"]["advertising"]),
                    raw=_raw(row),
                )
                for row in result["operations"]
            ),
        )


class WbDemoReport:
    def __init__(self, demo_dir: Path) -> None:
        self._file = demo_dir / "wb_report.json"

    def fetch(self) -> MarketplaceReport:
        report = _read(self._file)
        return MarketplaceReport(
            "wb",
            _kopecks(report["totalRetail"]),
            tuple(
                ReportedSale(
                    external_id=row["srid"],
                    listing_id=row["nmId"],
                    sold_on=row["saleDt"],
                    qty=row["quantity"],
                    unit_price=_kopecks(row["retailPrice"]),
                    commission=_kopecks(row["commissionRub"]),
                    logistics=_kopecks(row["deliveryRub"]),
                    ads=_kopecks(row["advertRub"]),
                    raw=_raw(row),
                )
                for row in report["data"]
            ),
        )


def _read(file: Path) -> dict:
    return json.loads(file.read_text(encoding="utf-8"))


def _raw(row: dict) -> str:
    return json.dumps(row, ensure_ascii=False)


def _kopecks(rubles: str | int | float) -> int:
    amount = Decimal(str(rubles)) * 100
    if amount != int(amount):
        raise ValueError(f"Сумма {rubles} точнее копейки")
    return int(amount)
