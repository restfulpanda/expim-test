from collections import defaultdict
from collections.abc import Iterable

from app.application.periods import resolve_period
from app.application.ports import Storage
from app.domain.fifo import stock_on
from app.domain.metrics import Metrics, total
from app.domain.operations import Receipt, Sale
from app.domain.report import (
    DayRow,
    MarketplaceRow,
    ProductRow,
    Reconciliation,
    StockTotal,
    Summary,
)
from app.domain.stock import ProductStock, Stock


def get_summary(storage: Storage, start: str | None, end: str | None) -> Summary:
    with storage.transaction():  # все запросы отчёта видят одно состояние базы
        period = resolve_period(storage, start, end)
        rows = storage.reports.by_product_marketplace(period)
        receipts = storage.receipts.find()
        sales = storage.sales.find()

    stock = _stock_by_product(receipts, sales, period.end)
    stock_value = sum(lot.value for lots in stock.values() for lot in lots)
    by_product = _group(((r.product_id, r.product_name), r.metrics) for r in rows)
    by_marketplace = _group((r.marketplace, r.metrics) for r in rows)
    by_day = _group(
        (s.sold_on, s.metrics) for s in sales if period.start <= s.sold_on <= period.end
    )
    return Summary(
        period=period,
        totals=total(r.metrics for r in rows),
        stock=StockTotal(sum(lot.qty_left for lots in stock.values() for lot in lots), stock_value),
        by_product=_by_profit(ProductRow(*key, metrics) for key, metrics in by_product.items()),
        by_marketplace=_by_profit(MarketplaceRow(*item) for item in by_marketplace.items()),
        by_product_marketplace=_by_profit(rows),
        by_day=[DayRow(day, m.revenue, m.profit) for day, m in sorted(by_day.items())],
        reconciliation=Reconciliation(
            purchases=sum(r.cost for r in receipts if r.received_on <= period.end),
            cogs=sum(s.metrics.cogs for s in sales if s.sold_on <= period.end),
            stock=stock_value,
        ),
    )


def get_stock(storage: Storage, as_of: str | None) -> Stock:
    with storage.transaction():
        day = as_of or storage.reports.full_period().end
        products = storage.products.list_all()
        receipts = storage.receipts.find()
        sales = storage.sales.find()
    lots = _stock_by_product(receipts, sales, day)
    return Stock(
        day,
        tuple(
            ProductStock(p.id, p.name, tuple(lot for lot in lots[p.id] if lot.qty_left))
            for p in products
        ),
    )


def _stock_by_product(
    receipts: list[Receipt], sales: list[Sale], day: str
) -> dict[int, list[Receipt]]:
    result = defaultdict(list)
    for product_id in sorted({r.product_id for r in receipts}):
        result[product_id] = stock_on(
            (r for r in receipts if r.product_id == product_id),
            (s for s in sales if s.product_id == product_id),
            day,
        )
    return result


def _group(items: Iterable[tuple]) -> dict:
    groups = defaultdict(Metrics)
    for key, metrics in items:
        groups[key] += metrics
    return groups


def _by_profit(rows: Iterable) -> list:
    return sorted(rows, key=lambda r: -r.metrics.profit)
