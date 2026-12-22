from contextlib import AbstractContextManager
from sqlite3 import Connection

from app.infrastructure.sqlite.database import transaction
from app.infrastructure.sqlite.products import SqliteProductRepository


class SqliteStorage:
    """Реализация порта application.ports.Storage на одном соединении."""

    def __init__(self, conn: Connection) -> None:
        self._conn = conn
        self.products = SqliteProductRepository(conn)

    def transaction(self) -> AbstractContextManager[None]:
        return transaction(self._conn)
