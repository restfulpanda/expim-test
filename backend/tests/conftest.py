import pytest
from fastapi.testclient import TestClient

from app.core.config import Settings
from app.main import create_app


@pytest.fixture
def settings(tmp_path, monkeypatch) -> Settings:
    for name in ("EXPIM_DB_PATH", "EXPIM_LOG__LEVEL", "EXPIM_LOG__FORMAT"):
        monkeypatch.delenv(name, raising=False)
    return Settings(_env_file=None, db_path=tmp_path / "nested" / "test.db")


@pytest.fixture
def client(settings):
    with TestClient(create_app(settings)) as client:
        yield client
