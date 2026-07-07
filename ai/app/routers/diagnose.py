import logging

from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from app.models.schemas import CropType, DiagnoseResponse
from app.services import inference
from app.services.llm_vision import (
    LlmUnavailable,
    WrongImage,
    diagnose_with_llm,
    llm_enabled,
)
from app.services.spam_filter import check_image

logger = logging.getLogger(__name__)

router = APIRouter(tags=["diagnose"])

MAX_IMAGE_BYTES = 10 * 1024 * 1024


@router.post("/api/v1/diagnose", response_model=DiagnoseResponse)
async def diagnose(
    image: UploadFile = File(...),
    crop_type: CropType = Form(...),
) -> DiagnoseResponse:
    image_bytes = await image.read()
    if len(image_bytes) > MAX_IMAGE_BYTES:
        raise HTTPException(status_code=413, detail="Ảnh vượt quá 10MB.")

    quality = check_image(image_bytes)
    if not quality.is_valid:
        raise HTTPException(status_code=422, detail=quality.reason)

    # Đường 1: Vision LLM (Gemini). Ảnh sai cây/không phải lá → báo người
    # dùng. LLM chết/hết quota → rơi về mock để app không bao giờ đứng.
    if llm_enabled():
        try:
            return await diagnose_with_llm(
                image_bytes,
                crop_type,
                mime_type=image.content_type or "image/jpeg",
            )
        except WrongImage as exc:
            raise HTTPException(status_code=422, detail=exc.message) from exc
        except LlmUnavailable as exc:
            logger.warning("LLM unavailable, dùng mock: %s", exc)

    return await inference.diagnose(image_bytes, crop_type)
