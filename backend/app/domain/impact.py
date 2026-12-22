"""Что изменилось после добавления операций: раздел 3.4 спеки."""

from dataclasses import dataclass

from app.domain.metrics import Metrics, total
from app.domain.operations import Receipt, Sale


@dataclass(frozen=True)
class RecostedSale:
    sale_id: int
    product_name: str
    marketplace: str
    sold_on: str
    cogs_before: int
    cogs_after: int


@dataclass(frozen=True)
class Impact:
    before: Metrics
    after: Metrics
    stock_before: int
    stock_after: int
    recosted_sales: list[RecostedSale]


@dataclass(frozen=True)
class Snapshot:
    sales: list[Sale]
    receipts: list[Receipt]


def compare(before: Snapshot, after: Snapshot) -> Impact:
    old_cogs = {s.id: s.metrics.cogs for s in before.sales}
    return Impact(
        before=total(s.metrics for s in before.sales),
        after=total(s.metrics for s in after.sales),
        stock_before=sum(r.value for r in before.receipts),
        stock_after=sum(r.value for r in after.receipts),
        recosted_sales=[
            RecostedSale(
                s.id, s.product_name, s.marketplace, s.sold_on, old_cogs[s.id], s.metrics.cogs
            )
            for s in sorted(after.sales, key=lambda s: s.id)
            if s.id in old_cogs and old_cogs[s.id] != s.metrics.cogs
        ],
    )
