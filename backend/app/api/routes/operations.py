from fastapi import APIRouter

from app.api.deps import FromDate, ProductId, StorageDep, ToDate
from app.api.schemas import (
    Marketplace,
    NewReceiptIn,
    NewSaleIn,
    ReceiptCreatedOut,
    ReceiptOut,
    SaleCreatedOut,
    SaleOut,
)
from app.application.operations import add_receipt, add_sale, list_receipts, list_sales
from app.domain.operations import NewReceipt, NewSale

router = APIRouter()


@router.get("/receipts", response_model=list[ReceiptOut])
def get_receipts(
    storage: StorageDep, start: FromDate = None, end: ToDate = None, product_id: ProductId = None
):
    return list_receipts(storage, start, end, product_id)


@router.get("/sales", response_model=list[SaleOut])
def get_sales(
    storage: StorageDep,
    start: FromDate = None,
    end: ToDate = None,
    product_id: ProductId = None,
    marketplace: Marketplace | None = None,
):
    return list_sales(storage, start, end, product_id, marketplace)


@router.post("/receipts", status_code=201, response_model=ReceiptCreatedOut)
def create_receipt(storage: StorageDep, body: NewReceiptIn):
    receipt, impact = add_receipt(storage, NewReceipt(**body.model_dump()))
    return {"receipt": receipt, "impact": impact}


@router.post("/sales", status_code=201, response_model=SaleCreatedOut)
def create_sale(storage: StorageDep, body: NewSaleIn):
    sale, impact = add_sale(storage, NewSale(**body.model_dump()))
    return {"sale": sale, "impact": impact}
