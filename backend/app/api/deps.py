from collections.abc import Iterator
from typing import Annotated

from fastapi import Depends, Query, Request

from app.api.schemas import IsoDate
from app.application.ports import ReportSource, Storage
from app.infrastructure.marketplaces.demo_reports import OzonDemoReport, WbDemoReport
from app.infrastructure.sqlite.database import connect
from app.infrastructure.sqlite.storage import SqliteStorage


def get_storage(request: Request) -> Iterator[Storage]:
    settings = request.app.state.settings
    conn = connect(settings.db_path)
    try:
        yield SqliteStorage(conn, settings.contracts_dir)
    finally:
        conn.close()


def get_report_sources(request: Request) -> list[ReportSource]:
    demo_dir = request.app.state.settings.contracts_dir / "demo"
    return [OzonDemoReport(demo_dir), WbDemoReport(demo_dir)]


ReportSourcesDep = Annotated[list[ReportSource], Depends(get_report_sources)]
StorageDep = Annotated[Storage, Depends(get_storage)]

FromDate = Annotated[IsoDate | None, Query(alias="from")]
ToDate = Annotated[IsoDate | None, Query(alias="to")]
# Граница SQLite: число больше не помещается в INTEGER.
ProductId = Annotated[int | None, Query(ge=-(2**63), lt=2**63)]
