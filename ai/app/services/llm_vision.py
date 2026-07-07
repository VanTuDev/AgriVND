"""Chẩn đoán bệnh bằng Vision LLM (Gemini) — "Đường 1" trước khi có TFLite.

Gửi ảnh + loại cây người dùng chọn; yêu cầu JSON có kiểm tra chéo:
nếu ảnh không phải lá, hoặc là lá của cây KHÁC loại đã chọn → trả lỗi
người-đọc-được để UI hướng dẫn chọn lại. LLM lỗi/hết quota → raise
LlmUnavailable để router rơi về mock.
"""

import base64
import json
import logging

import httpx

from app.core.config import settings
from app.models.schemas import (
    CropType,
    DiagnoseResponse,
    RecommendedProduct,
    Severity,
)

logger = logging.getLogger(__name__)

GEMINI_URL = (
    "https://generativelanguage.googleapis.com/v1beta/models/"
    "{model}:generateContent"
)

CROP_NAMES_VI = {
    CropType.RICE: "lúa",
    CropType.COFFEE: "cà phê",
    CropType.DURIAN: "sầu riêng",
}


class LlmUnavailable(Exception):
    """LLM không gọi được (mạng/quota/key) — dùng fallback."""


class WrongImage(Exception):
    """Ảnh không phải lá hoặc sai loại cây — báo người dùng, KHÔNG fallback."""

    def __init__(self, message: str):
        self.message = message
        super().__init__(message)


def llm_enabled() -> bool:
    return bool(settings.gemini_api_key)


_RESPONSE_SCHEMA = {
    "type": "OBJECT",
    "properties": {
        "is_leaf": {"type": "BOOLEAN"},
        "matches_crop": {"type": "BOOLEAN"},
        "detected_plant": {"type": "STRING"},
        "is_healthy": {"type": "BOOLEAN"},
        "disease_name": {"type": "STRING"},
        "confidence": {"type": "NUMBER"},
        "severity": {"type": "STRING", "enum": ["LOW", "MEDIUM", "HIGH"]},
        "symptoms": {"type": "STRING"},
        "treatment": {"type": "STRING"},
        "recommended_products": {
            "type": "ARRAY",
            "items": {
                "type": "OBJECT",
                "properties": {
                    "name": {"type": "STRING"},
                    "dosage": {"type": "STRING"},
                },
                "required": ["name", "dosage"],
            },
        },
    },
    "required": [
        "is_leaf",
        "matches_crop",
        "detected_plant",
        "is_healthy",
        "disease_name",
        "confidence",
        "severity",
        "symptoms",
        "treatment",
        "recommended_products",
    ],
}


def _build_prompt(crop_type: CropType) -> str:
    crop_vi = CROP_NAMES_VI[crop_type]
    return f"""Bạn là kỹ sư bảo vệ thực vật Việt Nam giàu kinh nghiệm.
Người nông dân chọn loại cây: **{crop_vi}** và gửi ảnh kèm theo.

Nhiệm vụ, trả về JSON đúng schema:
1. is_leaf: ảnh có phải lá/bộ phận cây trồng không (không phải người, vật, phong cảnh).
2. matches_crop: lá trong ảnh có đúng là cây {crop_vi} không. detected_plant: tên cây bạn nhận ra (tiếng Việt).
3. Nếu đúng cây: chẩn đoán bệnh phổ biến ở Việt Nam. is_healthy=true nếu lá khỏe.
   - disease_name: "Tên tiếng Việt (Tên khoa học/tiếng Anh)".
   - confidence: 0-1, độ chắc chắn của bạn.
   - severity: LOW/MEDIUM/HIGH theo mức tổn thương thấy trong ảnh.
   - symptoms: mô tả triệu chứng THẤY TRONG ẢNH, 1-2 câu, từ ngữ dễ hiểu cho nông dân.
   - treatment: phác đồ cụ thể (hoạt chất, cách phun/bón, canh tác), 2-3 câu.
   - recommended_products: 1-2 thuốc/hoạt chất bán phổ biến ở VN kèm liều lượng.
4. Nếu không phải lá hoặc sai cây: các trường chẩn đoán để chuỗi rỗng/0/LOW/mảng rỗng.
Viết toàn bộ bằng tiếng Việt."""


async def diagnose_with_llm(
    image_bytes: bytes, crop_type: CropType, mime_type: str = "image/jpeg"
) -> DiagnoseResponse:
    if not llm_enabled():
        raise LlmUnavailable("GEMINI_API_KEY chưa cấu hình")

    payload = {
        "contents": [
            {
                "parts": [
                    {
                        "inline_data": {
                            "mime_type": mime_type,
                            "data": base64.b64encode(image_bytes).decode(),
                        }
                    },
                    {"text": _build_prompt(crop_type)},
                ]
            }
        ],
        "generationConfig": {
            "temperature": 0.2,
            "maxOutputTokens": 2048,
            "responseMimeType": "application/json",
            "responseSchema": _RESPONSE_SCHEMA,
        },
    }

    try:
        async with httpx.AsyncClient(timeout=45) as client:
            res = await client.post(
                GEMINI_URL.format(model=settings.gemini_model),
                headers={"x-goog-api-key": settings.gemini_api_key},
                json=payload,
            )
    except httpx.HTTPError as exc:
        raise LlmUnavailable(f"Không gọi được Gemini: {exc}") from exc

    if res.status_code != 200:
        logger.warning("Gemini %s: %s", res.status_code, res.text[:300])
        raise LlmUnavailable(f"Gemini trả {res.status_code}")

    try:
        text = res.json()["candidates"][0]["content"]["parts"][0]["text"]
        data = json.loads(text)
    except (KeyError, IndexError, json.JSONDecodeError) as exc:
        raise LlmUnavailable(f"Gemini trả dữ liệu không đọc được: {exc}") from exc

    crop_vi = CROP_NAMES_VI[crop_type]
    if not data["is_leaf"]:
        raise WrongImage(
            "Ảnh này không phải lá cây — bác chụp lại chiếc lá bị bệnh nhé."
        )
    if not data["matches_crop"]:
        detected = data.get("detected_plant") or "cây khác"
        raise WrongImage(
            f"Ảnh này có vẻ là lá {detected}, không phải cây {crop_vi} bác đã chọn. "
            f"Bác kiểm tra lại loại cây hoặc chụp lá {crop_vi} nhé."
        )

    if data["is_healthy"]:
        return DiagnoseResponse(
            disease_name="Lá khỏe — không phát hiện bệnh",
            confidence=min(1.0, max(0.0, float(data["confidence"]))),
            severity=Severity.LOW,
            symptoms=data["symptoms"] or "Lá xanh đều, không thấy vết bệnh.",
            treatment=data["treatment"]
            or "Tiếp tục chăm sóc bình thường; theo dõi định kỳ 1-2 tuần/lần.",
            recommended_products=[],
            used_llm_fallback=True,
        )

    return DiagnoseResponse(
        disease_name=data["disease_name"],
        confidence=min(1.0, max(0.0, float(data["confidence"]))),
        severity=Severity(data["severity"]),
        symptoms=data["symptoms"],
        treatment=data["treatment"],
        recommended_products=[
            RecommendedProduct(name=p["name"], dosage=p["dosage"])
            for p in data["recommended_products"][:3]
        ],
        used_llm_fallback=True,
    )
