from collections.abc import Iterable
from dataclasses import asdict
from sqlite3 import Connection

from app.domain.sync import SyncRun


class SqliteSyncLog:
    def __init__(self, conn: Connection) -> None:
        self._conn = conn

    def add(self, run: SyncRun, events: Iterable[tuple[str, str]]) -> None:
        run_id = self._conn.execute(
            "INSERT INTO sync_runs (marketplace, finished_at, received, created, updated,"
            " unchanged, control_total, loaded_total)"
            " VALUES (:marketplace, strftime('%Y-%m-%dT%H:%M:%SZ', 'now'), :received, :created,"
            " :updated, :unchanged, :control_total, :loaded_total)",
            asdict(run),
        ).lastrowid
        self._conn.executemany(
            "INSERT INTO marketplace_events (sync_run_id, marketplace, external_id, payload)"
            " VALUES (?, ?, ?, ?)",
            [(run_id, run.marketplace, external_id, raw) for external_id, raw in events],
        )
