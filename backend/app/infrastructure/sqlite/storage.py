from contextlib import AbstractContextManager
from pathlib import Path
from sqlite3 import Connection

from app.infrastructure.sqlite.database import clear, seed, transaction
from app.infrastructure.sqlite.products import SqliteProductRepository
from app.infrastructure.sqlite.receipts import SqliteReceiptRepository
from app.infrastructure.sqlite.reports import SqliteReportRepository
from app.infrastructure.sqlite.sales import SqliteSaleRepository
from app.infrastructure.sqlite.sync_log import SqliteSyncLog


class SqliteStorage:
    """Реализация порта application.ports.Storage на одном соединении."""

    def __init__(self, conn: Connection, contracts_dir: Path) -> None:
        self._conn = conn
        self._contracts_dir = contracts_dir
        self.products = SqliteProductRepository(conn)
        self.receipts = SqliteReceiptRepository(conn)
        self.sales = SqliteSaleRepository(conn)
        self.reports = SqliteReportRepository(conn)
        self.sync_log = SqliteSyncLog(conn)

    def restore_demo_facts(self) -> None:
        clear(self._conn)
        seed(self._conn, self._contracts_dir)

    def transaction(self) -> AbstractContextManager[None]:
        return transaction(self._conn)
