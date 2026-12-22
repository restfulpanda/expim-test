from datetime import date, datetime, timedelta, timezone

# Не zoneinfo: в Windows нет базы часовых поясов, а в Москве нет перехода на летнее время.
MOSCOW = timezone(timedelta(hours=3))


def moscow_today() -> date:
    return datetime.now(MOSCOW).date()


def russian_date(iso: str) -> str:
    return f"{date.fromisoformat(iso):%d.%m.%Y}"
