"""Точка сборки: единственное место, где встречаются все слои."""

from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.api import frontend
from app.api.errors import add_error_handlers
from app.api.routes import demo, health, operations, products, reports
from app.application.demo import reset_demo
from app.core.config import Settings, get_settings
from app.core.log import setup_logging
from app.infrastructure.sqlite.database import ensure_db
from app.infrastructure.sqlite.storage import SqliteStorage


def create_app(settings: Settings | None = None) -> FastAPI:
    settings = settings or get_settings()
    setup_logging(settings.log)

    @asynccontextmanager
    async def lifespan(_: FastAPI):
        ensure_db(
            settings.db_path,
            settings.contracts_dir,
            fill=lambda conn: reset_demo(SqliteStorage(conn, settings.contracts_dir)),
        )
        yield

    app = FastAPI(title="EXPIM — управленческая аналитика", lifespan=lifespan)
    app.state.settings = settings
    add_error_handlers(app)
    for module in (health, products, reports, operations, demo):
        app.include_router(module.router, prefix="/api")
    app.include_router(frontend.router)  # последним: перехватывает все остальные адреса
    return app
