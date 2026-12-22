from dataclasses import dataclass

from app.domain.impact import Impact


@dataclass(frozen=True)
class ReportedSale:
    """Продажа из отчёта площадки в общем виде; raw — исходная строка для журнала."""

    external_id: str
    listing_id: str
    sold_on: str
    qty: int
    unit_price: int
    commission: int
    logistics: int
    ads: int
    raw: str


@dataclass(frozen=True)
class MarketplaceReport:
    marketplace: str
    control_total: int
    sales: tuple[ReportedSale, ...]


@dataclass(frozen=True)
class FieldChange:
    name: str
    before: str | int
    after: str | int


@dataclass(frozen=True)
class SaleChange:
    action: str
    sale_id: int
    external_id: str
    marketplace: str
    product_name: str
    fields: tuple[FieldChange, ...]


@dataclass(frozen=True)
class SyncRun:
    marketplace: str
    received: int
    created: int
    updated: int
    unchanged: int
    control_total: int
    loaded_total: int

    @property
    def complete(self) -> bool:
        return self.control_total == self.loaded_total


@dataclass(frozen=True)
class SyncResult:
    runs: list[SyncRun]
    changes: list[SaleChange]
    impact: Impact
