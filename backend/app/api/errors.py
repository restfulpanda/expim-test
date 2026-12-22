"""Перевод любых ошибок в вид Error из контракта."""

import logging

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException

from app.domain.errors import (
    DomainError,
    InsufficientStockError,
    NotFoundError,
    UnknownListingError,
    ValidationError,
)

logger = logging.getLogger(__name__)

DOMAIN_ERRORS = {
    ValidationError: (422, "validation_error"),
    NotFoundError: (404, "not_found"),
    InsufficientStockError: (409, "insufficient_stock"),
    UnknownListingError: (409, "unknown_listing"),
}

MUST_BE = {
    "qty": "Количество должно быть",
    "unit_cost": "Цена закупки должна быть",
    "unit_price": "Цена продажи должна быть",
    "commission": "Комиссия должна быть",
    "logistics": "Логистика должна быть",
    "ads": "Реклама должна быть",
}
MESSAGES = {
    "missing": "Заполните поле",
    "extra_forbidden": "Неизвестное поле",
    "int_type": "Введите целое число",
    "int_parsing": "Введите целое число",
    "int_from_float": "Введите целое число",
    "string_type": "Укажите дату в формате ГГГГ-ММ-ДД",  # строки в запросах — только даты
    "literal_error": "Выберите Ozon или Wildberries",
}


def error_response(
    status: int, code: str, message: str, fields: dict[str, str] | None = None
) -> JSONResponse:
    body = {"code": code, "message": message, "fields": fields or {}}
    return JSONResponse({"error": body}, status)


def add_error_handlers(app: FastAPI) -> None:
    @app.exception_handler(DomainError)
    def domain_error(_: Request, exc: DomainError) -> JSONResponse:
        status, code = DOMAIN_ERRORS[type(exc)]
        return error_response(status, code, exc.message, exc.fields)

    @app.exception_handler(RequestValidationError)
    def invalid_request(_: Request, exc: RequestValidationError) -> JSONResponse:
        errors = exc.errors()
        # У битого JSON и пустого тела нет имени поля: loc равен ("body", 0) или ("body",).
        fields = {
            e["loc"][1]: _field_message(e)
            for e in errors
            if len(e["loc"]) > 1 and isinstance(e["loc"][1], str)
        }
        if not fields:
            message = "Не удалось прочитать запрос."
        elif errors[0]["loc"][0] == "body":
            message = "Проверьте поля формы."
        else:
            message = "Проверьте параметры запроса."
        return error_response(422, "validation_error", message, fields)

    @app.exception_handler(HTTPException)
    def http_error(_: Request, exc: HTTPException) -> JSONResponse:
        if exc.status_code == 404:
            return error_response(404, "not_found", exc.detail)
        if exc.status_code == 405:  # в контракте такого кода нет: метода по адресу не существует
            return error_response(404, "not_found", "Такого адреса нет")
        return error_response(422, "validation_error", "Не удалось прочитать запрос.")

    # Не exception_handler(Exception): Starlette пробрасывает ошибку дальше, и uvicorn
    # записал бы её второй раз.
    @app.middleware("http")
    async def guard(request: Request, call_next):
        # Чужая страница в браузере могла бы отправить POST на localhost и стереть данные.
        # Без заголовка приходят curl и тесты; "none" — адрес открыт самим пользователем.
        site = request.headers.get("sec-fetch-site", "none")
        if request.method != "GET" and site not in ("same-origin", "none"):
            return error_response(403, "validation_error", "Запрос с чужого сайта отклонён.")
        try:
            return await call_next(request)
        except Exception:
            logger.exception("Сбой при обработке %s %s", request.method, request.url.path)
            return error_response(
                500, "internal_error", "Внутренняя ошибка. Подробности — в журнале приложения."
            )


def _field_message(error: dict) -> str:
    name, kind, ctx = error["loc"][1], error["type"], error.get("ctx", {})
    if kind == "value_error":
        return str(ctx["error"])
    if name in MUST_BE and kind == "greater_than_equal":
        return f"{MUST_BE[name]} не меньше {_limit(name, ctx['ge'])}"
    if name in MUST_BE and kind == "less_than_equal":
        return f"{MUST_BE[name]} не больше {_limit(name, ctx['le'])}"
    return MESSAGES.get(kind, "Неверное значение")


def _limit(name: str, value: int) -> str:
    if name == "qty":
        return f"{value:,}".replace(",", " ")
    rubles = f"{value // 100:,}".replace(",", " ")
    return f"{rubles},{value % 100:02} ₽" if value % 100 else f"{rubles} ₽"
