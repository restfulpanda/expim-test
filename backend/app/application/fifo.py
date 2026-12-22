from collections.abc import Iterable

from app.application.ports import Storage
from app.domain.fifo import allocate
from app.domain.impact import Snapshot


def rebuild_fifo(storage: Storage, product_ids: Iterable[int]) -> None:
    """Пересобирает распределения товаров по всей истории. Вызывать внутри транзакции."""
    for product_id in sorted(set(product_ids)):
        receipts = storage.receipts.find(product_id=product_id)
        sales = storage.sales.find(product_id=product_id)
        storage.sales.replace_allocations(product_id, allocate(receipts, sales))


def take_snapshot(storage: Storage) -> Snapshot:
    return Snapshot(storage.sales.find(), storage.receipts.find())
