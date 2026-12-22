"""Точка сборки: единственное место, где встречаются все слои."""

from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.api import frontend
from app.api.routes import health, products
from app.core.config import Settings, get_settings
from app.core.log import setup_logging
from app.infrastructure.sqlite.database import ensure_db


def create_app(settings: Settings | None = None) -> FastAPI:
    settings = settings or get_settings()
    setup_logging(settings.log)

    @asynccontextmanager
    async def lifespan(_: FastAPI):
        ensure_db(settings.db_path, settings.contracts_dir)
        yield

    app = FastAPI(title="EXPIM — управленческая аналитика", lifespan=lifespan)
    app.state.settings = settings
    for module in (health, products):
        app.include_router(module.router, prefix="/api")
    app.include_router(frontend.router)  # последним: перехватывает все остальные адреса
    return app
