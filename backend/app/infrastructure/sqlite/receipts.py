from dataclasses import asdict
from sqlite3 import Connection

from app.domain.operations import NewReceipt, Receipt
from app.domain.report import Period

LIST_SQL = """
SELECT r.id, r.product_id, p.name AS product_name, r.received_on, r.qty, r.unit_cost,
       r.qty - COALESCE(
           (SELECT SUM(a.qty) FROM fifo_allocations AS a WHERE a.receipt_id = r.id), 0
       ) AS qty_left
FROM receipts AS r
JOIN products AS p ON p.id = r.product_id
WHERE (:start IS NULL OR r.received_on >= :start)
  AND (:end IS NULL OR r.received_on <= :end)
  AND (:product_id IS NULL OR r.product_id = :product_id)
ORDER BY r.received_on DESC, r.id DESC
"""


class SqliteReceiptRepository:
    def __init__(self, conn: Connection) -> None:
        self._conn = conn

    def find(self, period: Period | None = None, product_id: int | None = None) -> list[Receipt]:
        params = {
            "start": period and period.start,
            "end": period and period.end,
            "product_id": product_id,
        }
        return [Receipt(**row) for row in self._conn.execute(LIST_SQL, params)]

    def add(self, receipt: NewReceipt) -> int:
        return self._conn.execute(
            "INSERT INTO receipts (product_id, received_on, qty, unit_cost)"
            " VALUES (:product_id, :received_on, :qty, :unit_cost)",
            asdict(receipt),
        ).lastrowid
