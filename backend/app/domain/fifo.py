"""FIFO по одному товару: чистые функции, раздел 3.1 спеки."""

from collections.abc import Iterable
from dataclasses import replace

from app.domain.dates import russian_date
from app.domain.errors import InsufficientStockError
from app.domain.operations import Allocation, Receipt, Sale


def allocate(receipts: Iterable[Receipt], sales: Iterable[Sale]) -> list[Allocation]:
    """Закрывает продажи партиями. Первая необеспеченная продажа — InsufficientStockError."""
    lots = sorted(receipts, key=lambda r: (r.received_on, r.id))
    left = [lot.qty for lot in lots]
    current = 0
    result = []
    for sale in sorted(sales, key=lambda s: (s.sold_on, s.id)):
        need = sale.qty
        while need and current < len(lots) and lots[current].received_on <= sale.sold_on:
            lot = lots[current]
            taken = min(need, left[current])
            if taken:
                result.append(Allocation(sale.id, lot.id, lot.received_on, taken, lot.unit_cost))
                left[current] -= taken
                need -= taken
            if not left[current]:
                current += 1
        if need:
            raise InsufficientStockError(
                f"{sale.product_name}: на {russian_date(sale.sold_on)} не хватает {need} шт."
            )
    return result


def stock_on(receipts: Iterable[Receipt], sales: Iterable[Sale], day: str) -> list[Receipt]:
    """Партии и их остаток на конец дня — новым прогоном FIFO, без сохранённых распределений."""
    received = sorted(
        (r for r in receipts if r.received_on <= day), key=lambda r: (r.received_on, r.id)
    )
    used: dict[int, int] = {}
    for a in allocate(received, (s for s in sales if s.sold_on <= day)):
        used[a.receipt_id] = used.get(a.receipt_id, 0) + a.qty
    return [replace(r, qty_left=r.qty - used.get(r.id, 0)) for r in received]
