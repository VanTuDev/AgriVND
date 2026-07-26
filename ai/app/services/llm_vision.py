"""Chẩn đoán bệnh + phân tích đất bằng Vision LLM (Gemini) — "Đường 1"
trước khi có model cà phê cục bộ.

Gửi ảnh + loại cây người dùng chọn; yêu cầu JSON có kiểm tra chéo:
nếu ảnh không phải lá, hoặc là lá của cây KHÁC loại đã chọn → raise
WrongImage (422). LLM lỗi/hết quota → raise LlmUnavailable; router trả
lỗi 503 THẬT cho người dùng (không dùng kết quả mock).
"""

import base64
import json
import logging

import httpx

from app.core.config import settings
from app.models.schemas import (
    CropType,
    DiagnoseResponse,
    Severity,
    SoilAnalyzeResponse,
)
from app.services.disease_info import HEALTHY_DISEASE_NAME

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
    ],
}


_SCOPE_SCHEMA = {
    "type": "OBJECT",
    "properties": {
        "is_leaf": {"type": "BOOLEAN"},
        "matches_crop": {"type": "BOOLEAN"},
        "detected_plant": {"type": "STRING"},
    },
    "required": ["is_leaf", "matches_crop", "detected_plant"],
}


def _build_scope_prompt(crop_type: CropType) -> str:
    crop_vi = CROP_NAMES_VI[crop_type]
    return f"""Bạn là kỹ sư nông nghiệp Việt Nam. Người nông dân chọn loại cây: **{crop_vi}**
và gửi kèm một ảnh.

Trả JSON đúng schema:
- is_leaf: ảnh có phải lá/bộ phận cây trồng không (không phải người, con vật, bầu trời, phong cảnh, đồ vật...).
- matches_crop: lá trong ảnh có đúng là cây {crop_vi} không.
- detected_plant: tên cây bạn nhận ra trong ảnh (tiếng Việt); để trống nếu không nhận ra cây nào."""


def _scope_error(data: dict, crop_type: CropType) -> str | None:
    """Kiểm tra is_leaf/matches_crop trong JSON Gemini trả về, dùng chung cho
    cả chẩn đoán đầy đủ (diagnose_with_llm) lẫn kiểm tra nhanh trước khi tin
    kết quả model cục bộ (verify_crop_scope). Trả về thông báo lỗi tiếng Việt
    hoặc None nếu ảnh hợp lệ."""
    crop_vi = CROP_NAMES_VI[crop_type]
    if not data["is_leaf"]:
        return "Ảnh này không phải lá cây — bác chụp lại chiếc lá bị bệnh nhé."
    if not data["matches_crop"]:
        detected = data.get("detected_plant") or "cây khác"
        return (
            f"Ảnh này có vẻ là lá {detected}, không phải cây {crop_vi} bác đã chọn. "
            f"Bác kiểm tra lại loại cây hoặc chụp lá {crop_vi} nhé."
        )
    return None


async def verify_crop_scope(
    image_bytes: bytes, crop_type: CropType, mime_type: str = "image/jpeg"
) -> str | None:
    """Gọi Gemini với schema nhỏ (rẻ, nhanh hơn chẩn đoán đầy đủ) để xác nhận
    ảnh đúng là lá của crop_type trước khi tin kết quả model PyTorch cục bộ
    (model chỉ có 5 lớp bệnh cà phê, không tự biết từ chối ảnh sai loại cây/
    không phải lá — luôn ép ảnh vào 1 trong 5 lớp với confidence giả tạo cao).
    Trả về thông báo lỗi nếu sai phạm vi, None nếu hợp lệ. Raise LlmUnavailable
    nếu không gọi được Gemini — bên gọi tự quyết định cách xử lý."""
    data = await _call_gemini(
        image_bytes, mime_type, _build_scope_prompt(crop_type), _SCOPE_SCHEMA
    )
    return _scope_error(data, crop_type)


# Bệnh/sâu hại phổ biến theo từng loại cây ở Việt Nam — đưa vào prompt để
# Gemini ưu tiên đối chiếu và dùng đúng tên tiếng Việt chuẩn, thay vì tự đoán
# tên. KHÔNG giới hạn model chỉ được chọn trong danh sách này (xem prompt).
_KNOWN_DISEASES_VI: dict[CropType, list[str]] = {
    CropType.COFFEE: [
        "Gỉ sắt (Hemileia vastatrix)",
        "Đốm mắt cua (Cercospora coffeicola)",
        "Khô cành khô quả / thán thư quả (Colletotrichum kahawae, C. gloeosporioides)",
        "Nấm hồng (Corticium salmonicolor)",
        "Cháy lá Phoma (Phoma costarricensis)",
        "Lở cổ rễ / vàng lá thối rễ (Fusarium, Rhizoctonia, thường kèm tuyến trùng)",
        "Nấm bồ hóng (theo sau rệp sáp/rầy)",
        "Sâu vẽ bùa / sâu đục lá (Leucoptera coffeella)",
        "Mọt đục quả cà phê (Hypothenemus hampei)",
        "Sâu đục thân (Xylotrechus quadripes, Zeuzera coffeae)",
        "Rệp sáp (Planococcus spp.)",
        "Rầy/rệp vảy",
        "Nhện đỏ (Tetranychidae)",
        "Tuyến trùng hại rễ (Meloidogyne, Pratylenchus)",
    ],
}


def _build_prompt(crop_type: CropType) -> str:
    crop_vi = CROP_NAMES_VI[crop_type]

    known_block = ""
    known = _KNOWN_DISEASES_VI.get(crop_type)
    if known:
        bullet_list = "\n".join(f"- {name}" for name in known)
        known_block = f"""
Các bệnh/sâu hại phổ biến trên {crop_vi} ở Việt Nam (ưu tiên đối chiếu và dùng
đúng tên tiếng Việt bên dưới nếu triệu chứng khớp; nếu ảnh cho thấy bệnh khác
KHÔNG có trong danh sách, vẫn chẩn đoán đúng theo thực tế quan sát được, không
ép về danh sách này):
{bullet_list}
"""

    return f"""Bạn là kỹ sư bảo vệ thực vật Việt Nam giàu kinh nghiệm.
Người nông dân chọn loại cây: **{crop_vi}** và gửi ảnh kèm theo.
{known_block}
Nhiệm vụ, trả về JSON đúng schema:
1. is_leaf: ảnh có phải lá/bộ phận cây trồng không (không phải người, vật, phong cảnh).
2. matches_crop: lá trong ảnh có đúng là cây {crop_vi} không. detected_plant: tên cây bạn nhận ra (tiếng Việt).
3. Nếu đúng cây: chẩn đoán bệnh phổ biến ở Việt Nam. is_healthy=true nếu lá khỏe.
   - disease_name: "Tên tiếng Việt (Tên khoa học/tiếng Anh)".
   - confidence: 0-1, độ chắc chắn của bạn.
   - severity: LOW/MEDIUM/HIGH theo mức tổn thương thấy trong ảnh.
   - symptoms: mô tả triệu chứng THẤY TRONG ẢNH, 1-2 câu, từ ngữ dễ hiểu cho nông dân.
   - treatment: phác đồ cụ thể (hoạt chất, cách phun/bón, canh tác), 2-3 câu.
4. Nếu không phải lá hoặc sai cây: các trường chẩn đoán để chuỗi rỗng/0/LOW.
Viết toàn bộ bằng tiếng Việt."""


async def _call_gemini(
    image_bytes: bytes, mime_type: str, prompt: str, schema: dict
) -> dict:
    """Gọi Gemini vision, trả JSON đã parse. Lỗi mạng/quota → LlmUnavailable."""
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
                    {"text": prompt},
                ]
            }
        ],
        "generationConfig": {
            "temperature": 0.2,
            "maxOutputTokens": 2048,
            "responseMimeType": "application/json",
            "responseSchema": schema,
        },
    }

    try:
        async with httpx.AsyncClient(timeout=55) as client:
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
        return json.loads(text)
    except (KeyError, IndexError, json.JSONDecodeError) as exc:
        raise LlmUnavailable(f"Gemini trả dữ liệu không đọc được: {exc}") from exc


async def diagnose_with_llm(
    image_bytes: bytes, crop_type: CropType, mime_type: str = "image/jpeg"
) -> DiagnoseResponse:
    data = await _call_gemini(
        image_bytes, mime_type, _build_prompt(crop_type), _RESPONSE_SCHEMA
    )

    scope_error = _scope_error(data, crop_type)
    if scope_error:
        raise WrongImage(scope_error)

    if data["is_healthy"]:
        return DiagnoseResponse(
            disease_name=HEALTHY_DISEASE_NAME,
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
        recommended_products=[],  # admin-managed catalog, not AI-generated
        used_llm_fallback=True,
    )


# ---------- Phân tích đất qua Gemini ----------

_SOIL_SCHEMA = {
    "type": "OBJECT",
    "properties": {
        "is_soil_test": {"type": "BOOLEAN"},
        "ph": {"type": "NUMBER"},
        "nitrogen": {"type": "NUMBER"},
        "phosphorus": {"type": "NUMBER"},
        "potassium": {"type": "NUMBER"},
        "recommendation": {"type": "STRING"},
    },
    "required": [
        "is_soil_test",
        "ph",
        "nitrogen",
        "phosphorus",
        "potassium",
        "recommendation",
    ],
}

_SOIL_PROMPT = """Bạn là chuyên gia thổ nhưỡng Việt Nam. Ảnh là giấy thử pH đất
(que quỳ/test kit) do nông dân chụp, thường đặt cạnh bảng màu chuẩn.

Trả JSON đúng schema:
- is_soil_test: ảnh có phải giấy/que thử đất không (không phải lá, người, vật khác).
- ph: ước lượng độ pH đất (0-14) dựa trên MÀU giấy thử so với bảng màu trong ảnh.
- nitrogen, phosphorus, potassium: ước lượng mg/kg nếu có ô test tương ứng, không có thì để 0.
- recommendation: lời khuyên cải tạo đất bằng tiếng Việt (bón vôi/lân/hữu cơ…), 2-3 câu, dễ hiểu.
Nếu không phải ảnh thử đất, đặt is_soil_test=false và các số bằng 0."""


async def analyze_soil_with_llm(
    image_bytes: bytes, mime_type: str = "image/jpeg"
) -> SoilAnalyzeResponse:
    data = await _call_gemini(image_bytes, mime_type, _SOIL_PROMPT, _SOIL_SCHEMA)

    if not data["is_soil_test"]:
        raise WrongImage(
            "Ảnh này không phải giấy thử đất — bác chụp lại que/giấy thử pH nhé."
        )

    return SoilAnalyzeResponse(
        ph=round(min(14.0, max(0.0, float(data["ph"]))), 1),
        nitrogen=float(data["nitrogen"]),
        phosphorus=float(data["phosphorus"]),
        potassium=float(data["potassium"]),
        recommendation=data["recommendation"],
    )
