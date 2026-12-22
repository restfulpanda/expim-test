# Этап 0: каркас — план

**Цель:** `npm start` на чистой копии открывает страницу, которая получает ответ FastAPI из SQLite.
**Спека:** [дизайн системы](../specs/2026-12-22-system-design.md), разделы 7 и 8.
**Выполнение:** координирующая сессия, сразу после утверждения спеки. Планы backend и frontend пишут их сессии.

## Ограничения

- Python ≥ 3.12, Node.js ≥ 22.12, TypeScript 5.9: генератор типов не поддерживает 7.x.
- Без bash и Make в командах запуска.
- База создаётся из `contracts/schema.sql` и `contracts/demo/seed.json`, копий этих данных в `backend/` нет.

## Задача 1. Backend

Файлы: `backend/pyproject.toml`, `backend/app/db.py`, `backend/app/main.py`, `backend/tests/test_skeleton.py`.

Даёт другим сессиям:
- `db.connect() -> sqlite3.Connection` — `isolation_level=None`, `Row`, внешние ключи включены;
- `db.ensure_db() -> None` — создаёт файл, если его нет; прерванное создание не оставляет половину базы;
- `db.seed(conn) -> None` — факты из `seed.json`; **распределения FIFO добавляет backend-сессия**;
- `main.app` — маршруты API подключаются до раздачи интерфейса.

- [x] Тесты: `/api/health` отвечает `{"status": "ok"}`; в новой базе 3 поступления, 3 продажи, 9 расходов; повторный `ensure_db` не стирает введённое; внешние ключи действуют; неизвестный `/api/...` — 404, а не страница; путь вне сборки не раскрывает файлы.
- [x] Реализация до прохождения тестов, `ruff check`.

## Задача 2. Frontend

Файлы: `frontend/package.json`, `vite.config.ts`, `src/main.tsx`, `src/App.tsx`, `src/api/schema.ts` (генерируется командой `npm run gen:api`).

- [x] Страница показывает состояние `/api/health`: загрузка, ответ, ошибка.
- [x] `npm run build` без ошибок типов; сервер разработки перенаправляет `/api` на порт 8000.

## Задача 3. Запуск одной командой

Файлы: `package.json`, `.claude/launch.json`.

- [x] `npm start` на свежем `git clone` во временной папке: страница и `/api/health` отвечают.
