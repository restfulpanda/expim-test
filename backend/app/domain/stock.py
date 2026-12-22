from dataclasses import dataclass

from app.domain.operations import Receipt


@dataclass(frozen=True)
class ProductStock:
    product_id: int
    product_name: str
    lots: tuple[Receipt, ...]

    @property
    def qty(self) -> int:
        return sum(lot.qty_left for lot in self.lots)

    @property
    def value(self) -> int:
        return sum(lot.value for lot in self.lots)


@dataclass(frozen=True)
class Stock:
    as_of: str
    products: tuple[ProductStock, ...]

    @property
    def qty(self) -> int:
        return sum(p.qty for p in self.products)

    @property
    def value(self) -> int:
        return sum(p.value for p in self.products)
