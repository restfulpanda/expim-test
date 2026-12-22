from app.application.ports import Storage
from app.domain.products import Product


def list_products(storage: Storage) -> list[Product]:
    return storage.products.list_all()
