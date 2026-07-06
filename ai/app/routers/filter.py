from fastapi import APIRouter, File, UploadFile

from app.models.schemas import SpamFilterResponse
from app.services.spam_filter import check_image

router = APIRouter(tags=["filter"])


@router.post("/api/v1/filter/spam", response_model=SpamFilterResponse)
async def filter_spam(image: UploadFile = File(...)) -> SpamFilterResponse:
    image_bytes = await image.read()
    return check_image(image_bytes)
