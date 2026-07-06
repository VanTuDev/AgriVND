"""Disease-diagnosis inference (Section 6.1 Readme).

Phase 0 stub: returns a fixed mock diagnosis per crop so the web flow can be
built end-to-end. Phase 1 replaces `diagnose` internals with TFLite inference
and, when confidence < settings.llm_fallback_threshold, escalation to Claude
Vision.
"""

from app.models.schemas import (
    CropType,
    DiagnoseResponse,
    RecommendedProduct,
    Severity,
)

TFLITE_LOADED = False  # flips to True in Phase 1 when a real model ships

_MOCK_DIAGNOSES: dict[CropType, DiagnoseResponse] = {
    CropType.RICE: DiagnoseResponse(
        disease_name="Đạo ôn lá (Rice Blast)",
        confidence=0.92,
        severity=Severity.HIGH,
        symptoms="Vết bệnh hình thoi màu xám tro, viền nâu đậm trên phiến lá.",
        treatment="Phun thuốc chứa hoạt chất Tricyclazole khi bệnh chớm xuất hiện; "
        "ngưng bón đạm, giữ mực nước ruộng ổn định.",
        recommended_products=[
            RecommendedProduct(name="Beam 75WP", dosage="0.4 kg/ha, phun 400 L nước"),
        ],
    ),
    CropType.COFFEE: DiagnoseResponse(
        disease_name="Gỉ sắt cà phê (Coffee Leaf Rust)",
        confidence=0.88,
        severity=Severity.MEDIUM,
        symptoms="Đốm vàng cam ở mặt dưới lá, lá rụng sớm.",
        treatment="Phun gốc đồng (Copper Oxychloride) định kỳ đầu mùa mưa; "
        "tỉa cành tạo thông thoáng.",
        recommended_products=[
            RecommendedProduct(name="Norshield 86.2WG", dosage="2.5 kg/ha"),
        ],
    ),
    CropType.DURIAN: DiagnoseResponse(
        disease_name="Thán thư sầu riêng (Anthracnose)",
        confidence=0.85,
        severity=Severity.MEDIUM,
        symptoms="Đốm nâu lan từ mép lá vào trong, tâm vết bệnh khô xám.",
        treatment="Cắt bỏ lá bệnh, phun Mancozeb hoặc Azoxystrobin; "
        "bón cân đối, tránh thừa đạm.",
        recommended_products=[
            RecommendedProduct(name="Amistar 250SC", dosage="0.3 L/ha"),
        ],
    ),
}


async def diagnose(image_bytes: bytes, crop_type: CropType) -> DiagnoseResponse:
    return _MOCK_DIAGNOSES[crop_type]
