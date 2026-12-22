from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import BaseModel
from pydantic_settings import BaseSettings, SettingsConfigDict

ROOT = Path(__file__).resolve().parents[3]


class LogSettings(BaseModel):
    level: Literal["DEBUG", "INFO", "WARNING", "ERROR"] = "INFO"
    format: Literal["console", "json"] = "console"


class Settings(BaseSettings):
    """Все настройки приложения. Переменные: EXPIM_DB_PATH, EXPIM_LOG__FORMAT и т. д."""

    model_config = SettingsConfigDict(
        env_prefix="EXPIM_",
        env_nested_delimiter="__",
        env_file=ROOT / ".env",
        extra="ignore",
    )

    db_path: Path = ROOT / "backend" / "data" / "expim.db"
    contracts_dir: Path = ROOT / "contracts"
    frontend_dir: Path = ROOT / "frontend" / "dist"
    log: LogSettings = LogSettings()


@lru_cache
def get_settings() -> Settings:
    return Settings()
