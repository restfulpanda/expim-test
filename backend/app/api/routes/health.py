from fastapi import APIRouter

from app.api.deps import StorageDep

router = APIRouter()


@router.get("/health")
def get_health(storage: StorageDep) -> dict[str, str]:
    storage.products.list_all()
    return {"status": "ok"}
