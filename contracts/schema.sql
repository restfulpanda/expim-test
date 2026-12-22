-- Схема БД: единственный источник структуры. Backend применяет этот файл как есть.
-- Диалект: SQLite (локально) и Turso (облако).
-- Деньги — целые копейки. Даты операций — TEXT 'YYYY-MM-DD'. Моменты времени — TEXT ISO 8601 в UTC.

PRAGMA foreign_keys = ON;

-- Справочники -----------------------------------------------------------------

CREATE TABLE products (
    id    INTEGER PRIMARY KEY,
    sku   TEXT NOT NULL UNIQUE,
    name  TEXT NOT NULL
);

CREATE TABLE marketplaces (
    code  TEXT PRIMARY KEY,          -- 'ozon', 'wb'
    name  TEXT NOT NULL
);

-- Один товар — разные идентификаторы на разных площадках.
CREATE TABLE listings (
    id           INTEGER PRIMARY KEY,
    product_id   INTEGER NOT NULL REFERENCES products(id),
    marketplace  TEXT    NOT NULL REFERENCES marketplaces(code),
    external_id  TEXT    NOT NULL,
    UNIQUE (marketplace, external_id)
);

-- Факты -----------------------------------------------------------------------

-- Каждое поступление — отдельная партия FIFO со своей ценой.
CREATE TABLE receipts (
    id           INTEGER PRIMARY KEY,
    product_id   INTEGER NOT NULL REFERENCES products(id),
    received_on  TEXT    NOT NULL,
    qty          INTEGER NOT NULL CHECK (qty > 0),
    unit_cost    INTEGER NOT NULL CHECK (unit_cost > 0),
    created_at   TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE INDEX receipts_fifo ON receipts (product_id, received_on, id);

CREATE TABLE sales (
    id           INTEGER PRIMARY KEY,
    product_id   INTEGER NOT NULL REFERENCES products(id),
    marketplace  TEXT    NOT NULL REFERENCES marketplaces(code),
    sold_on      TEXT    NOT NULL,
    qty          INTEGER NOT NULL CHECK (qty > 0),
    unit_price   INTEGER NOT NULL CHECK (unit_price >= 0),
    external_id  TEXT,               -- NULL у продаж, введённых вручную
    created_at   TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    updated_at   TEXT,               -- заполняется, когда площадка исправила операцию
    UNIQUE (marketplace, external_id)
);
CREATE INDEX sales_fifo   ON sales (product_id, sold_on, id);
CREATE INDEX sales_period ON sales (sold_on);

-- Возврат уменьшает продажу и возвращает единицы в исходные партии.
-- В прототипе таблица не заполняется: в тестовых данных возвратов нет.
CREATE TABLE returns (
    id             INTEGER PRIMARY KEY,
    sale_id        INTEGER NOT NULL REFERENCES sales(id),
    returned_on    TEXT    NOT NULL,
    qty            INTEGER NOT NULL CHECK (qty > 0),
    refund_amount  INTEGER NOT NULL CHECK (refund_amount >= 0),
    restocked      INTEGER NOT NULL CHECK (restocked IN (0, 1)),
    external_id    TEXT UNIQUE
);

-- Финансовые операции. Расход продажи берёт дату у продажи; расход без продажи
-- (хранение, штраф) несёт собственную дату. Так дата не хранится дважды.
CREATE TABLE expenses (
    id           INTEGER PRIMARY KEY,
    sale_id      INTEGER REFERENCES sales(id),
    marketplace  TEXT REFERENCES marketplaces(code),
    kind         TEXT    NOT NULL CHECK (kind IN ('commission', 'logistics', 'ads', 'other')),
    amount       INTEGER NOT NULL CHECK (amount >= 0),
    occurred_on  TEXT,
    CHECK ((sale_id IS NULL) = (occurred_on IS NOT NULL))
);
CREATE INDEX expenses_sale ON expenses (sale_id);

-- Производные данные ------------------------------------------------------------

-- Какие партии закрыли какую продажу. Полностью пересобирается из фактов.
CREATE TABLE fifo_allocations (
    sale_id     INTEGER NOT NULL REFERENCES sales(id),
    receipt_id  INTEGER NOT NULL REFERENCES receipts(id),
    qty         INTEGER NOT NULL CHECK (qty > 0),
    PRIMARY KEY (sale_id, receipt_id)
);
CREATE INDEX fifo_allocations_receipt ON fifo_allocations (receipt_id);

-- Интеграции --------------------------------------------------------------------

CREATE TABLE sync_runs (
    id             INTEGER PRIMARY KEY,
    marketplace    TEXT    NOT NULL REFERENCES marketplaces(code),
    finished_at    TEXT    NOT NULL,
    received       INTEGER NOT NULL,
    created        INTEGER NOT NULL,
    updated        INTEGER NOT NULL,
    unchanged      INTEGER NOT NULL,
    control_total  INTEGER NOT NULL,  -- выручка по отчёту площадки
    loaded_total   INTEGER NOT NULL   -- выручка тех же операций в нашей базе
);

-- Сырые ответы площадок: строка на каждую созданную или исправленную операцию.
-- Журнал для разбора расхождений; дубль определяется сравнением полей с продажей.
CREATE TABLE marketplace_events (
    id            INTEGER PRIMARY KEY,
    sync_run_id   INTEGER NOT NULL REFERENCES sync_runs(id),
    marketplace   TEXT    NOT NULL REFERENCES marketplaces(code),
    external_id   TEXT    NOT NULL,
    payload       TEXT    NOT NULL
);
CREATE INDEX marketplace_events_operation ON marketplace_events (marketplace, external_id);
