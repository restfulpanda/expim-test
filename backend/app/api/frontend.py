from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import FileResponse

router = APIRouter()


@router.get("/{path:path}", include_in_schema=False)
def get_page(path: str, request: Request) -> FileResponse:
    if path == "api" or path.startswith("api/"):
        raise HTTPException(404, "Такого адреса API нет")
    dist = request.app.state.settings.frontend_dir.resolve()
    file = (dist / path).resolve()
    if file.is_relative_to(dist) and file.is_file():
        return FileResponse(file)
    if not (dist / "index.html").is_file():
        raise HTTPException(404, "Интерфейс не собран: запустите npm start из корня проекта")
    return FileResponse(dist / "index.html")
