import ast
import json
import logging
from pathlib import Path

import pytest
from pydantic import ValidationError

from app.core.config import LogSettings, Settings
from app.core.log import setup_logging

APP = Path(__file__).resolve().parents[1] / "app"
FORBIDDEN = {
    "domain": (
        "app.application",
        "app.infrastructure",
        "app.api",
        "app.core",
        "fastapi",
        "sqlite3",
    ),
    "application": ("app.infrastructure", "app.api", "app.core", "fastapi", "sqlite3"),
    "infrastructure": ("app.api", "fastapi"),
    "api/routes": ("app.infrastructure", "sqlite3"),
}


def imports(file: Path) -> set[str]:
    names = set()
    for node in ast.walk(ast.parse(file.read_text(encoding="utf-8"))):
        if isinstance(node, ast.Import):
            names |= {alias.name for alias in node.names}
        elif isinstance(node, ast.ImportFrom):
            assert node.level == 0, f"{file}: используйте абсолютный импорт"
            names |= {f"{node.module}.{alias.name}" for alias in node.names}
    return names


@pytest.mark.parametrize("layer", FORBIDDEN)
def test_layers_depend_only_inward(layer):
    files = list((APP / layer).rglob("*.py"))
    assert files
    for file in files:
        bad = {
            n for n in imports(file) if f"{n}.".startswith(tuple(f"{f}." for f in FORBIDDEN[layer]))
        }
        assert not bad, f"{file.relative_to(APP)} импортирует {bad}"


def test_settings_read_environment(monkeypatch, tmp_path):
    monkeypatch.setenv("EXPIM_DB_PATH", str(tmp_path / "x.db"))
    monkeypatch.setenv("EXPIM_LOG__FORMAT", "json")
    settings = Settings(_env_file=None)
    assert (settings.db_path, settings.log.format, settings.log.level) == (
        tmp_path / "x.db",
        "json",
        "INFO",
    )


def test_unknown_log_format_is_rejected(monkeypatch):
    monkeypatch.setenv("EXPIM_LOG__FORMAT", "xml")
    with pytest.raises(ValidationError):
        Settings(_env_file=None)


def test_json_log_line_with_exception(capsys):
    setup_logging(LogSettings(format="json"))
    try:
        raise ValueError("сбой")
    except ValueError:
        logging.getLogger("uvicorn.error").exception("Ошибка %s", 1)
    entry = json.loads(capsys.readouterr().err)
    assert (entry["level"], entry["logger"], entry["message"]) == (
        "ERROR",
        "uvicorn.error",
        "Ошибка 1",
    )
    assert "ValueError: сбой" in entry["exception"]
