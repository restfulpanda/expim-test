from fastapi import APIRouter

from app.api.deps import ReportSourcesDep, StorageDep
from app.api.schemas import SyncResultOut
from app.application.demo import reset_demo
from app.application.sync import sync_reports

router = APIRouter()


@router.post("/demo/reset", status_code=204)
def reset(storage: StorageDep) -> None:
    reset_demo(storage)


@router.post("/sync/demo", response_model=SyncResultOut)
def sync(storage: StorageDep, sources: ReportSourcesDep):
    return sync_reports(storage, sources)
