from sqlite3 import Connection

from app.domain.products import Listing, Product


class SqliteProductRepository:
    def __init__(self, conn: Connection) -> None:
        self._conn = conn

    def list_all(self) -> list[Product]:
        listings: dict[int, list[Listing]] = {}
        for row in self._conn.execute(
            "SELECT product_id, marketplace, external_id FROM listings ORDER BY id"
        ):
            listings.setdefault(row["product_id"], []).append(
                Listing(row["marketplace"], row["external_id"])
            )
        return [
            Product(row["id"], row["sku"], row["name"], tuple(listings.get(row["id"], ())))
            for row in self._conn.execute("SELECT id, sku, name FROM products ORDER BY id")
        ]
