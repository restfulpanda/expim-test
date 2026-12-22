from dataclasses import dataclass


@dataclass(frozen=True)
class Listing:
    marketplace: str
    external_id: str


@dataclass(frozen=True)
class Product:
    id: int
    sku: str
    name: str
    listings: tuple[Listing, ...]
