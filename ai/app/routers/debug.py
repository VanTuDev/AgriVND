"""Debug-only endpoint: chạy trực tiếp model TFLite cà phê, KHÔNG qua Gemini
fallback/scope-check, để kiểm tra hiệu quả bước auto-crop lá (xem
services/inference.py). Không dùng trong luồng chẩn đoán thật cho farmer."""

from fastapi import APIRouter, File, HTTPException, UploadFile

from app.services.inference import TFLITE_LOADED, analyze_coffee_debug

router = APIRouter(tags=["debug"])


@router.post("/api/v1/debug/coffee-crop")
async def debug_coffee_crop(image: UploadFile = File(...)) -> dict:
    if not TFLITE_LOADED:
        raise HTTPException(status_code=503, detail="Model TFLite cà phê chưa được load.")

    image_bytes = await image.read()
    return analyze_coffee_debug(image_bytes)
