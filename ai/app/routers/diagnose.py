import asyncio
import logging

from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from app.core.config import settings
from app.models.schemas import CropType, DiagnoseResponse
from app.services.disease_info import build_diagnose_response
from app.services.inference import MODEL_LOADED, predict_coffee
from app.services.llm_vision import (
    LlmUnavailable,
    WrongImage,
    diagnose_with_llm,
    llm_enabled,
    verify_crop_scope,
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

    # Đường 2: model PyTorch cục bộ cho cà phê, chạy trước LLM. Confidence
    # thấp, model chưa có, hoặc lỗi suy luận bất ngờ → rơi xuống Gemini như
    # cũ (không mock, không crash request).
    if crop_type == CropType.COFFEE and MODEL_LOADED:
        try:
            # CPU-bound (forward pass) — chạy ở thread riêng để không chặn
            # event loop, các request khác vẫn được xử lý song song.
            label, confidence = await asyncio.to_thread(predict_coffee, image_bytes)
        except Exception:
            logger.exception("Coffee model inference failed, falling back to LLM")
        else:
            if confidence >= settings.llm_fallback_threshold:
                if llm_enabled():
                    if label == "Healthy":
                        # Model cục bộ đã nhầm ảnh Phoma thật (đốm nâu đỏ dưới
                        # nắng trực tiếp) thành "Healthy" với confidence
                        # >99% — tăng ColorJitter khi train không đủ sửa lỗi
                        # này. Bỏ sót bệnh thật nguy hiểm hơn nhiều so với chi
                        # phí gọi thêm Gemini, nên bất cứ khi nào model cục bộ
                        # báo "khỏe" đều xác nhận chéo bằng chẩn đoán đầy đủ
                        # thay vì chỉ kiểm tra phạm vi ảnh.
                        try:
                            return await diagnose_with_llm(
                                image_bytes,
                                crop_type,
                                mime_type=image.content_type or "image/jpeg",
                            )
                        except WrongImage as exc:
                            raise HTTPException(
                                status_code=422, detail=exc.message
                            ) from exc
                        except LlmUnavailable as exc:
                            logger.warning(
                                "Healthy safety-net check unavailable, trusting local model result: %s",
                                exc,
                            )
                    else:
                        # Model cục bộ chỉ có 5 lớp bệnh cà phê — nó không tự
                        # biết từ chối ảnh sai loại cây (vd lá tiêu) hay không
                        # phải lá (vd bầu trời), luôn ép ảnh vào 1 lớp với
                        # confidence giả tạo cao. Xác nhận nhanh qua Gemini
                        # (schema nhỏ, rẻ) trước khi tin kết quả.
                        try:
                            scope_error = await verify_crop_scope(
                                image_bytes,
                                crop_type,
                                mime_type=image.content_type or "image/jpeg",
                            )
                        except LlmUnavailable as exc:
                            logger.warning(
                                "Scope verification unavailable, trusting local model result: %s",
                                exc,
                            )
                        else:
                            if scope_error:
                                raise HTTPException(status_code=422, detail=scope_error)
                return build_diagnose_response(label, confidence)
            logger.info(
                "Coffee model confidence %.2f < threshold %.2f, falling back to LLM",
                confidence,
                settings.llm_fallback_threshold,
            )

    # Chẩn đoán thật bằng Vision LLM (Gemini). KHÔNG có kết quả mock:
    # LLM lỗi/hết quota → báo lỗi thật để người dùng thử lại.
    if not llm_enabled():
        raise HTTPException(
            status_code=503,
            detail="Máy chủ AI chưa được cấu hình. Vui lòng liên hệ quản trị.",
        )

    try:
        return await diagnose_with_llm(
            image_bytes,
            crop_type,
            mime_type=image.content_type or "image/jpeg",
        )
    except WrongImage as exc:
        raise HTTPException(status_code=422, detail=exc.message) from exc
    except LlmUnavailable as exc:
        logger.warning("LLM unavailable: %s", exc)
        raise HTTPException(
            status_code=503,
            detail="Máy chủ AI đang bận, bác chờ giây lát rồi chụp lại nhé.",
        ) from exc
