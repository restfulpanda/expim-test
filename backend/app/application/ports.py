from collections.abc import Iterable
from contextlib import AbstractContextManager
from typing import Protocol

from app.domain.operations import Allocation, NewReceipt, NewSale, Receipt, Sale
from app.domain.products import Product
from app.domain.report import Period, ReportRow
from app.domain.sync import MarketplaceReport, SyncRun


class ProductRepository(Protocol):
    def list_all(self) -> list[Product]: ...


class ReceiptRepository(Protocol):
    def find(self, period: Period | None = None, product_id: int | None = None) -> list[Receipt]:
        """По убыванию даты, затем id; qty_left — после всех продаж."""
        ...

    def add(self, receipt: NewReceipt) -> int: ...


class SaleRepository(Protocol):
    def find(
        self,
        period: Period | None = None,
        product_id: int | None = None,
        marketplace: str | None = None,
    ) -> list[Sale]:
        """По убыванию даты, затем id; с сохранёнными распределениями."""
        ...

    def add(self, sale: NewSale) -> int: ...

    def correct(self, sale_id: int, sale: NewSale) -> None:
        """Исправление площадкой: меняет поля продажи и отмечает её исправленной."""
        ...

    def replace_allocations(self, product_id: int, allocations: Iterable[Allocation]) -> None: ...


class ReportRepository(Protocol):
    def by_product_marketplace(self, period: Period) -> list[ReportRow]: ...

    def full_period(self) -> Period:
        """Диапазон дат всех операций."""
        ...


class SyncLog(Protocol):
    def add(self, run: SyncRun, events: Iterable[tuple[str, str]]) -> None:
        """events — пары (external_id, исходная строка) созданных и исправленных продаж."""
        ...


class ReportSource(Protocol):
    def fetch(self) -> MarketplaceReport: ...


class Storage(Protocol):
    """Доступ к данным для сценариев. Новые репозитории добавляются полями."""

    @property
    def products(self) -> ProductRepository: ...

    @property
    def receipts(self) -> ReceiptRepository: ...

    @property
    def sales(self) -> SaleRepository: ...

    @property
    def reports(self) -> ReportRepository: ...

    @property
    def sync_log(self) -> SyncLog: ...

    def restore_demo_facts(self) -> None:
        """Стирает всё и записывает факты из ТЗ, без распределений FIFO."""
        ...

    def transaction(self) -> AbstractContextManager[None]:
        """Блокирует запись до первого чтения; исключение откатывает всё."""
        ...
