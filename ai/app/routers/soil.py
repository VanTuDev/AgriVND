from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from app.models.schemas import SoilAnalyzeResponse
from app.services import calibration
from app.services.spam_filter import check_image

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

    return await calibration.analyze_soil(image_bytes, kit_id)
