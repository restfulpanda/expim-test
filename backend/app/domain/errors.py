"""Ошибки бизнеса. Текст готов для показа пользователю; в HTTP их переводит api."""


class DomainError(Exception):
    def __init__(self, message: str, fields: dict[str, str] | None = None) -> None:
        super().__init__(message)
        self.message = message
        self.fields = fields or {}


class ValidationError(DomainError):
    pass


class NotFoundError(DomainError):
    pass


class InsufficientStockError(DomainError):
    pass


class UnknownListingError(DomainError):
    pass
