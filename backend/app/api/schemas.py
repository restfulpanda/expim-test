"""Модели ответов и запросов по contracts/openapi.yaml."""

from typing import Literal

from pydantic import BaseModel, ConfigDict

Marketplace = Literal["ozon", "wb"]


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
