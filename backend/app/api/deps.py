from collections.abc import Iterator
from typing import Annotated

from fastapi import Depends, Request

from app.application.ports import Storage
from app.infrastructure.sqlite.database import connect
from app.infrastructure.sqlite.storage import SqliteStorage


def get_storage(request: Request) -> Iterator[Storage]:
    conn = connect(request.app.state.settings.db_path)
    try:
        yield SqliteStorage(conn)
    finally:
        conn.close()


StorageDep = Annotated[Storage, Depends(get_storage)]
