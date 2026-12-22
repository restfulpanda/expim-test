from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class Metrics:
    """Показатели в копейках. Складываются, поэтому любой разрез — сумма строк."""

    units: int = 0
    revenue: int = 0
    cogs: int = 0
    commission: int = 0
    logistics: int = 0
    ads: int = 0

    @property
    def expenses(self) -> int:
        return self.commission + self.logistics + self.ads

    @property
    def profit(self) -> int:
        return self.revenue - self.cogs - self.expenses

    @property
    def margin(self) -> float | None:
        return round(self.profit / self.revenue, 4) if self.revenue else None

    def __add__(self, other: Metrics) -> Metrics:
        return Metrics(
            self.units + other.units,
            self.revenue + other.revenue,
            self.cogs + other.cogs,
            self.commission + other.commission,
            self.logistics + other.logistics,
            self.ads + other.ads,
        )


def total(items) -> Metrics:
    return sum(items, Metrics())
