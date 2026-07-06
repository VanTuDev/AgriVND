from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from app.models.schemas import CropType, DiagnoseResponse
from app.services import inference
from app.services.spam_filter import check_image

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

    return await inference.diagnose(image_bytes, crop_type)
