from fastapi import APIRouter

from app.api.deps import FromDate, StorageDep, ToDate
from app.api.schemas import IsoDate, StockOut, SummaryOut
from app.application.reports import get_stock, get_summary

router = APIRouter()


@router.get("/summary", response_model=SummaryOut)
def summary(storage: StorageDep, start: FromDate = None, end: ToDate = None):
    return get_summary(storage, start, end)


@router.get("/stock", response_model=StockOut)
def stock(storage: StorageDep, as_of: IsoDate | None = None):
    return get_stock(storage, as_of)
