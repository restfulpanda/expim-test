from collections.abc import Iterable
from dataclasses import asdict
from sqlite3 import Connection

from app.domain.operations import Allocation, NewSale, Sale
from app.domain.report import Period

EXPENSE_KINDS = ("commission", "logistics", "ads")

FILTER = """
WHERE (:start IS NULL OR s.sold_on >= :start)
  AND (:end IS NULL OR s.sold_on <= :end)
  AND (:product_id IS NULL OR s.product_id = :product_id)
  AND (:marketplace IS NULL OR s.marketplace = :marketplace)
"""

SALES_SQL = f"""
SELECT s.id, s.product_id, p.name AS product_name, s.marketplace, s.sold_on, s.qty, s.unit_price,
       s.external_id, s.updated_at IS NOT NULL AS corrected,
       COALESCE(SUM(e.amount) FILTER (WHERE e.kind = 'commission'), 0) AS commission,
       COALESCE(SUM(e.amount) FILTER (WHERE e.kind = 'logistics'), 0) AS logistics,
       COALESCE(SUM(e.amount) FILTER (WHERE e.kind = 'ads'), 0) AS ads
FROM sales AS s
JOIN products AS p ON p.id = s.product_id
LEFT JOIN expenses AS e ON e.sale_id = s.id
{FILTER}
GROUP BY s.id
ORDER BY s.sold_on DESC, s.id DESC
"""

ALLOCATIONS_SQL = f"""
SELECT a.sale_id, a.receipt_id, r.received_on, a.qty, r.unit_cost
FROM fifo_allocations AS a
JOIN receipts AS r ON r.id = a.receipt_id
JOIN sales AS s ON s.id = a.sale_id
{FILTER}
ORDER BY r.received_on, r.id
"""


class SqliteSaleRepository:
    def __init__(self, conn: Connection) -> None:
        self._conn = conn

    def find(
        self,
        period: Period | None = None,
        product_id: int | None = None,
        marketplace: str | None = None,
    ) -> list[Sale]:
        params = {
            "start": period and period.start,
            "end": period and period.end,
            "product_id": product_id,
            "marketplace": marketplace,
        }
        allocations: dict[int, list[Allocation]] = {}
        for row in self._conn.execute(ALLOCATIONS_SQL, params):
            allocations.setdefault(row["sale_id"], []).append(Allocation(**row))
        return [
            Sale(
                **{**row, "corrected": bool(row["corrected"])},
                allocations=tuple(allocations.get(row["id"], ())),
            )
            for row in self._conn.execute(SALES_SQL, params)
        ]

    def add(self, sale: NewSale) -> int:
        values = asdict(sale)
        sale_id = self._conn.execute(
            "INSERT INTO sales (product_id, marketplace, sold_on, qty, unit_price, external_id)"
            " VALUES (:product_id, :marketplace, :sold_on, :qty, :unit_price, :external_id)",
            values,
        ).lastrowid
        self._conn.executemany(
            "INSERT INTO expenses (sale_id, kind, amount) VALUES (?, ?, ?)",
            [(sale_id, kind, values[kind]) for kind in EXPENSE_KINDS],
        )
        return sale_id

    def correct(self, sale_id: int, sale: NewSale) -> None:
        values = asdict(sale)
        self._conn.execute(
            "UPDATE sales SET sold_on = :sold_on, qty = :qty, unit_price = :unit_price,"
            " updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = :id",
            {**values, "id": sale_id},
        )
        self._conn.executemany(
            "UPDATE expenses SET amount = ? WHERE sale_id = ? AND kind = ?",
            [(values[kind], sale_id, kind) for kind in EXPENSE_KINDS],
        )

    def replace_allocations(self, product_id: int, allocations: Iterable[Allocation]) -> None:
        self._conn.execute(
            "DELETE FROM fifo_allocations"
            " WHERE sale_id IN (SELECT id FROM sales WHERE product_id = ?)",
            (product_id,),
        )
        self._conn.executemany(
            "INSERT INTO fifo_allocations (sale_id, receipt_id, qty) VALUES (?, ?, ?)",
            [(a.sale_id, a.receipt_id, a.qty) for a in allocations],
        )
