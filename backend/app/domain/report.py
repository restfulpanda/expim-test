from dataclasses import dataclass

from app.domain.metrics import Metrics


@dataclass(frozen=True)
class Period:
    start: str
    end: str


@dataclass(frozen=True)
class ReportRow:
    """Строка основного отчёта: товар × площадка."""

    product_id: int
    product_name: str
    marketplace: str
    metrics: Metrics


@dataclass(frozen=True)
class ProductRow:
    product_id: int
    product_name: str
    metrics: Metrics


@dataclass(frozen=True)
class MarketplaceRow:
    marketplace: str
    metrics: Metrics


@dataclass(frozen=True)
class DayRow:
    date: str
    revenue: int
    profit: int


@dataclass(frozen=True)
class Reconciliation:
    """Закупки = себестоимость + остаток, от первой операции до конца периода."""

    purchases: int
    cogs: int
    stock: int

    @property
    def difference(self) -> int:
        return self.purchases - self.cogs - self.stock

    @property
    def ok(self) -> bool:
        return self.difference == 0


@dataclass(frozen=True)
class StockTotal:
    qty: int
    value: int


@dataclass(frozen=True)
class Summary:
    period: Period
    totals: Metrics
    stock: StockTotal
    by_product: list[ProductRow]
    by_marketplace: list[MarketplaceRow]
    by_product_marketplace: list[ReportRow]
    by_day: list[DayRow]
    reconciliation: Reconciliation
