from fastapi import APIRouter

from app.models.schemas import HealthResponse
from app.services.inference import MODEL_LOADED
from app.services.llm_vision import llm_enabled

router = APIRouter(tags=["health"])


@router.get("/api/v1/health", response_model=HealthResponse)
async def health() -> HealthResponse:
    return HealthResponse(
        status="ok",
        version="0.1.0",
        model_loaded=MODEL_LOADED,
        llm_fallback_enabled=llm_enabled(),
    )
