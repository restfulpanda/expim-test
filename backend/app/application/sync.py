import logging
from collections.abc import Iterable

from app.application.fifo import rebuild_fifo, take_snapshot
from app.application.ports import ReportSource, Storage
from app.domain.errors import UnknownListingError
from app.domain.impact import compare
from app.domain.operations import SALE_FIELDS, NewSale
from app.domain.products import Product
from app.domain.sync import FieldChange, MarketplaceReport, SaleChange, SyncResult, SyncRun

logger = logging.getLogger(__name__)


def sync_reports(storage: Storage, sources: Iterable[ReportSource]) -> SyncResult:
    """Загружает отчёты всех площадок одной транзакцией; правила — раздел 5 спеки."""
    reports = [source.fetch() for source in sources]
    with storage.transaction():
        before = take_snapshot(storage)
        products = {
            (listing.marketplace, listing.external_id): product
            for product in storage.products.list_all()
            for listing in product.listings
        }
        runs, changes, touched = [], [], set()
        for report in reports:
            run, report_changes, product_ids = _load(storage, report, products)
            runs.append(run)
            changes += report_changes
            touched |= product_ids
        # Один раз после обеих площадок: на промежуточном состоянии партий могло бы не хватить.
        rebuild_fifo(storage, touched)
        after = take_snapshot(storage)
    for run in runs:
        logger.info(
            "Синхронизация %s: создано %s, исправлено %s, без изменений %s",
            run.marketplace,
            run.created,
            run.updated,
            run.unchanged,
        )
    return SyncResult(runs, changes, compare(before, after))


def _load(
    storage: Storage, report: MarketplaceReport, products: dict[tuple[str, str], Product]
) -> tuple[SyncRun, list[SaleChange], set[int]]:
    known = _sales_by_external_id(storage, report.marketplace)
    changes, events, touched = [], [], set()
    for row in report.sales:
        product = products.get((report.marketplace, row.listing_id))
        if product is None:
            raise UnknownListingError(
                f"Товар с идентификатором {row.listing_id} не найден. Отчёты не загружены."
            )
        new = NewSale(
            product_id=product.id,
            marketplace=report.marketplace,
            external_id=row.external_id,
            **{name: getattr(row, name) for name in SALE_FIELDS},
        )
        old = known.get(row.external_id)
        # shortcut: смена товара у известной операции не видна, в контракте нет такого поля;
        # понадобится при подключении настоящих отчётов.
        fields = tuple(
            FieldChange(name, getattr(old, name), getattr(new, name))
            for name in SALE_FIELDS
            if old and getattr(old, name) != getattr(new, name)
        )
        if old and not fields:
            continue
        if old:
            sale_id = old.id
            storage.sales.correct(sale_id, new)
        else:
            sale_id = storage.sales.add(new)
        # Строка может повториться внутри отчёта, поэтому сравниваем со свежим состоянием.
        known = _sales_by_external_id(storage, report.marketplace)
        action = "updated" if old else "created"
        changes.append(
            SaleChange(action, sale_id, row.external_id, report.marketplace, product.name, fields)
        )
        events.append((row.external_id, row.raw))
        touched.add(old.product_id if old else product.id)

    created = sum(c.action == "created" for c in changes)
    run = SyncRun(
        marketplace=report.marketplace,
        received=len(report.sales),
        created=created,
        updated=len(changes) - created,
        unchanged=len(report.sales) - len(changes),
        control_total=report.control_total,
        loaded_total=sum(
            known[external_id].metrics.revenue
            for external_id in {row.external_id for row in report.sales}
        ),
    )
    storage.sync_log.add(run, events)
    return run, changes, touched


def _sales_by_external_id(storage: Storage, marketplace: str) -> dict:
    return {s.external_id: s for s in storage.sales.find(marketplace=marketplace)}
