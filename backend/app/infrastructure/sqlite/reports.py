from pathlib import Path
from sqlite3 import Connection

from app.domain.metrics import Metrics
from app.domain.report import Period, ReportRow

REPORT_SQL = (Path(__file__).parent / "sql" / "product_marketplace_report.sql").read_text(
    encoding="utf-8"
)
METRICS = ("units", "revenue", "cogs", "commission", "logistics", "ads")


class SqliteReportRepository:
    def __init__(self, conn: Connection) -> None:
        self._conn = conn

    def by_product_marketplace(self, period: Period) -> list[ReportRow]:
        params = {"period_start": period.start, "period_end": period.end}
        return [
            ReportRow(
                row["product_id"],
                row["product_name"],
                row["marketplace"],
                Metrics(**{name: row[name] for name in METRICS}),
            )
            for row in self._conn.execute(REPORT_SQL, params)
        ]

    def full_period(self) -> Period:
        row = self._conn.execute(
            "SELECT MIN(day), MAX(day) FROM"
            " (SELECT received_on AS day FROM receipts UNION ALL SELECT sold_on FROM sales)"
        ).fetchone()
        return Period(*row)
