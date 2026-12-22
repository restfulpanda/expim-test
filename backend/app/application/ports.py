from contextlib import AbstractContextManager
from typing import Protocol

from app.domain.products import Product


class ProductRepository(Protocol):
    def list_all(self) -> list[Product]: ...


class Storage(Protocol):
    """Доступ к данным для сценариев. Новые репозитории добавляются полями."""

    @property
    def products(self) -> ProductRepository: ...

    def transaction(self) -> AbstractContextManager[None]:
        """Блокирует запись до первого чтения; исключение откатывает всё."""
        ...
