import logging

from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from app.models.schemas import SoilAnalyzeResponse
from app.services.llm_vision import (
    LlmUnavailable,
    WrongImage,
    analyze_soil_with_llm,
    llm_enabled,
)
from app.services.spam_filter import check_image

logger = logging.getLogger(__name__)

router = APIRouter(tags=["soil"])

MAX_IMAGE_BYTES = 10 * 1024 * 1024


@router.post("/api/v1/soil/analyze", response_model=SoilAnalyzeResponse)
async def analyze_soil(
    image: UploadFile = File(...),
    kit_id: str = Form(...),
) -> SoilAnalyzeResponse:
    image_bytes = await image.read()
    if len(image_bytes) > MAX_IMAGE_BYTES:
        raise HTTPException(status_code=413, detail="Ảnh vượt quá 10MB.")

    quality = check_image(image_bytes)
    if not quality.is_valid:
        raise HTTPException(status_code=422, detail=quality.reason)

    # Phân tích đất thật bằng Vision LLM. KHÔNG có kết quả mock.
    if not llm_enabled():
        raise HTTPException(
            status_code=503,
            detail="Máy chủ AI chưa được cấu hình. Vui lòng liên hệ quản trị.",
        )

    try:
        return await analyze_soil_with_llm(
            image_bytes, mime_type=image.content_type or "image/jpeg"
        )
    except WrongImage as exc:
        raise HTTPException(status_code=422, detail=exc.message) from exc
    except LlmUnavailable as exc:
        logger.warning("LLM unavailable: %s", exc)
        raise HTTPException(
            status_code=503,
            detail="Máy chủ AI đang bận, bác chờ giây lát rồi chụp lại nhé.",
        ) from exc
