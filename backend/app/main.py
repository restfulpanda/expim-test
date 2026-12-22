from collections.abc import Iterator
from contextlib import asynccontextmanager
from sqlite3 import Connection
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException
from fastapi.responses import FileResponse

from app import db

DIST = db.ROOT / "frontend" / "dist"


@asynccontextmanager
async def lifespan(_: FastAPI):
    db.ensure_db()
    yield


app = FastAPI(title="EXPIM — управленческая аналитика", lifespan=lifespan)


def get_conn() -> Iterator[Connection]:
    conn = db.connect()
    try:
        yield conn
    finally:
        conn.close()


Conn = Annotated[Connection, Depends(get_conn)]


@app.get("/api/health")
def health(conn: Conn) -> dict[str, str]:
    conn.execute("SELECT 1 FROM products LIMIT 1").fetchone()
    return {"status": "ok"}


# Маршруты API подключаются выше: обработчик ниже перехватывает все остальные адреса.
@app.get("/{path:path}", include_in_schema=False)
def frontend(path: str) -> FileResponse:
    if path == "api" or path.startswith("api/"):
        raise HTTPException(404, "Такого адреса API нет")
    file = (DIST / path).resolve()
    if file.is_relative_to(DIST) and file.is_file():
        return FileResponse(file)
    if not (DIST / "index.html").is_file():
        raise HTTPException(404, "Интерфейс не собран: запустите npm start из корня проекта")
    return FileResponse(DIST / "index.html")
