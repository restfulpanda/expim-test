from app.application.ports import Storage
from app.domain.errors import ValidationError
from app.domain.report import Period


def resolve_period(storage: Storage, start: str | None, end: str | None) -> Period:
    """Недостающую границу берёт из диапазона дат всех операций."""
    full = storage.reports.full_period()
    period = Period(start or full.start, end or full.end)
    if period.start > period.end:
        raise ValidationError(
            "Проверьте период.", {"from": "Начало периода должно быть не позже конца"}
        )
    return period
