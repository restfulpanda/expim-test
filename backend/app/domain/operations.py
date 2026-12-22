"""Поступления и продажи. Даты — строки YYYY-MM-DD: их порядок совпадает с календарным."""

from dataclasses import dataclass

from app.domain.metrics import Metrics

SALE_FIELDS = ("sold_on", "qty", "unit_price", "commission", "logistics", "ads")


@dataclass(frozen=True)
class NewReceipt:
    product_id: int
    received_on: str
    qty: int
    unit_cost: int


@dataclass(frozen=True)
class Receipt(NewReceipt):
    id: int
    product_name: str
    qty_left: int

    @property
    def cost(self) -> int:
        return self.qty * self.unit_cost

    @property
    def value(self) -> int:
        return self.qty_left * self.unit_cost


@dataclass(frozen=True)
class Allocation:
    """Часть продажи, закрытая одной партией."""

    sale_id: int
    receipt_id: int
    received_on: str
    qty: int
    unit_cost: int

    @property
    def cost(self) -> int:
        return self.qty * self.unit_cost


@dataclass(frozen=True)
class NewSale:
    product_id: int
    marketplace: str
    sold_on: str
    qty: int
    unit_price: int
    commission: int
    logistics: int
    ads: int
    external_id: str | None = None


@dataclass(frozen=True, kw_only=True)
class Sale(NewSale):
    id: int
    product_name: str
    corrected: bool = False
    allocations: tuple[Allocation, ...] = ()

    @property
    def metrics(self) -> Metrics:
        return Metrics(
            units=self.qty,
            revenue=self.qty * self.unit_price,
            cogs=sum(a.cost for a in self.allocations),
            commission=self.commission,
            logistics=self.logistics,
            ads=self.ads,
        )
