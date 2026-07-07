from fastapi import APIRouter

from app.models.schemas import HealthResponse
from app.services.inference import TFLITE_LOADED
from app.services.llm_vision import llm_enabled

router = APIRouter(tags=["health"])


@router.get("/api/v1/health", response_model=HealthResponse)
async def health() -> HealthResponse:
    return HealthResponse(
        status="ok",
        version="0.1.0",
        tflite_loaded=TFLITE_LOADED,
        llm_fallback_enabled=llm_enabled(),
    )
