from fastapi import APIRouter

from app.api.deps import StorageDep
from app.application.demo import reset_demo

router = APIRouter()


@router.post("/demo/reset", status_code=204)
def reset(storage: StorageDep) -> None:
    reset_demo(storage)
