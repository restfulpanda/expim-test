"""Модели ответов и запросов по contracts/openapi.yaml."""

import re
from datetime import date
from typing import Annotated, Literal

from pydantic import AfterValidator, BaseModel, ConfigDict, Field

from app.domain.dates import moscow_today

Marketplace = Literal["ozon", "wb"]


def _check_date(value: str) -> str:
    if not re.fullmatch(r"[0-9]{4}-[0-9]{2}-[0-9]{2}", value):
        raise ValueError("Укажите дату в формате ГГГГ-ММ-ДД")
    try:
        date.fromisoformat(value)
    except ValueError:
        raise ValueError("Такой даты нет в календаре") from None
    return value


def _check_not_future(value: str) -> str:
    if value > moscow_today().isoformat():
        raise ValueError("Дата не может быть позже сегодняшней")
    return value


IsoDate = Annotated[str, AfterValidator(_check_date)]
OperationDate = Annotated[IsoDate, AfterValidator(_check_not_future)]
# strict: иначе прошли бы true и "1".
Quantity = Annotated[int, Field(strict=True, ge=1, le=1_000_000)]
Price = Annotated[int, Field(strict=True, ge=0, le=1_000_000_000)]
Cost = Annotated[int, Field(strict=True, ge=1, le=1_000_000_000)]


class ApiModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class ListingOut(ApiModel):
    marketplace: Marketplace
    external_id: str


class ProductOut(ApiModel):
    id: int
    sku: str
    name: str
    listings: list[ListingOut]


class MetricsOut(ApiModel):
    units: int
    revenue: int
    cogs: int
    commission: int
    logistics: int
    ads: int
    expenses: int
    profit: int
    margin: float | None


class PeriodOut(ApiModel):
    start: str = Field(serialization_alias="from")
    end: str = Field(serialization_alias="to")


class StockTotalOut(ApiModel):
    qty: int
    value: int


class ProductMetricsOut(ApiModel):
    product_id: int
    product_name: str
    metrics: MetricsOut


class MarketplaceMetricsOut(ApiModel):
    marketplace: Marketplace
    metrics: MetricsOut


class ProductMarketplaceMetricsOut(ApiModel):
    product_id: int
    product_name: str
    marketplace: Marketplace
    metrics: MetricsOut


class DayOut(ApiModel):
    date: str
    revenue: int
    profit: int


class ReconciliationOut(ApiModel):
    purchases: int
    cogs: int
    stock: int
    difference: int
    ok: bool


class SummaryOut(ApiModel):
    period: PeriodOut
    totals: MetricsOut
    stock: StockTotalOut
    by_product: list[ProductMetricsOut]
    by_marketplace: list[MarketplaceMetricsOut]
    by_product_marketplace: list[ProductMarketplaceMetricsOut]
    by_day: list[DayOut]
    reconciliation: ReconciliationOut


class AllocationOut(ApiModel):
    receipt_id: int
    received_on: str
    qty: int
    unit_cost: int
    cost: int


class SaleOut(ApiModel):
    id: int
    product_id: int
    product_name: str
    marketplace: Marketplace
    sold_on: str
    unit_price: int
    external_id: str | None
    corrected: bool
    metrics: MetricsOut
    allocations: list[AllocationOut]


class ReceiptOut(ApiModel):
    id: int
    product_id: int
    product_name: str
    received_on: str
    qty: int
    unit_cost: int
    cost: int
    qty_left: int


class LotOut(ApiModel):
    receipt_id: int = Field(validation_alias="id")
    received_on: str
    qty_received: int = Field(validation_alias="qty")
    qty_left: int
    unit_cost: int
    value: int


class ProductStockOut(ApiModel):
    product_id: int
    product_name: str
    qty: int
    value: int
    lots: list[LotOut]


class StockOut(ApiModel):
    as_of: str
    qty: int
    value: int
    products: list[ProductStockOut]


class NewReceiptIn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    product_id: Annotated[int, Field(strict=True)]
    received_on: OperationDate
    qty: Quantity
    unit_cost: Cost


class NewSaleIn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    product_id: Annotated[int, Field(strict=True)]
    marketplace: Marketplace
    sold_on: OperationDate
    qty: Quantity
    unit_price: Price
    commission: Price
    logistics: Price
    ads: Price


class RecostedSaleOut(ApiModel):
    sale_id: int
    product_name: str
    marketplace: Marketplace
    sold_on: str
    cogs_before: int
    cogs_after: int


class ImpactOut(ApiModel):
    before: MetricsOut
    after: MetricsOut
    stock_before: int
    stock_after: int
    recosted_sales: list[RecostedSaleOut]


class ReceiptCreatedOut(ApiModel):
    receipt: ReceiptOut
    impact: ImpactOut


class SaleCreatedOut(ApiModel):
    sale: SaleOut
    impact: ImpactOut


class SyncRunOut(ApiModel):
    marketplace: Marketplace
    received: int
    created: int
    updated: int
    unchanged: int
    control_total: int
    loaded_total: int
    complete: bool


class FieldChangeOut(ApiModel):
    name: str
    before: str | int
    after: str | int


class SaleChangeOut(ApiModel):
    action: Literal["created", "updated"]
    sale_id: int
    external_id: str
    marketplace: Marketplace
    product_name: str
    fields: list[FieldChangeOut]


class SyncResultOut(ApiModel):
    runs: list[SyncRunOut]
    changes: list[SaleChangeOut]
    impact: ImpactOut
