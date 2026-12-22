from fastapi import APIRouter

from app.api.deps import StorageDep
from app.api.schemas import ProductOut
from app.application.products import list_products

router = APIRouter()


@router.get("/products", response_model=list[ProductOut])
def get_products(storage: StorageDep):
    return list_products(storage)
