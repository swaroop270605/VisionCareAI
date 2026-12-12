from fastapi import APIRouter
from app.config import settings

router = APIRouter(
    prefix="/health",
    tags=["Health"]
)


@router.get("/")
def health():
    return {
        "status": "Healthy",
        "backend": settings.APP_NAME,
        "version": settings.APP_VERSION
    }