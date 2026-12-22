import logging

from app.application.fifo import rebuild_fifo, take_snapshot
from app.application.periods import resolve_period
from app.application.ports import Storage
from app.domain.errors import NotFoundError
from app.domain.impact import Impact, compare
from app.domain.operations import NewReceipt, NewSale, Receipt, Sale

logger = logging.getLogger(__name__)


def list_receipts(
    storage: Storage, start: str | None, end: str | None, product_id: int | None
) -> list[Receipt]:
    with storage.transaction():
        return storage.receipts.find(resolve_period(storage, start, end), product_id)


def list_sales(
    storage: Storage,
    start: str | None,
    end: str | None,
    product_id: int | None,
    marketplace: str | None,
) -> list[Sale]:
    with storage.transaction():
        return storage.sales.find(resolve_period(storage, start, end), product_id, marketplace)


def add_receipt(storage: Storage, new: NewReceipt) -> tuple[Receipt, Impact]:
    with storage.transaction():
        _check_product(storage, new.product_id)
        before = take_snapshot(storage)
        receipt_id = storage.receipts.add(new)
        rebuild_fifo(storage, [new.product_id])
        after = take_snapshot(storage)
    logger.info("Добавлено поступление %s", receipt_id)
    return next(r for r in after.receipts if r.id == receipt_id), compare(before, after)


def add_sale(storage: Storage, new: NewSale) -> tuple[Sale, Impact]:
    with storage.transaction():
        _check_product(storage, new.product_id)
        before = take_snapshot(storage)
        sale_id = storage.sales.add(new)
        rebuild_fifo(storage, [new.product_id])
        after = take_snapshot(storage)
    logger.info("Добавлена продажа %s", sale_id)
    return next(s for s in after.sales if s.id == sale_id), compare(before, after)


def _check_product(storage: Storage, product_id: int) -> None:
    if all(p.id != product_id for p in storage.products.list_all()):
        raise NotFoundError("Товар не найден.", {"product_id": "Такого товара нет"})
