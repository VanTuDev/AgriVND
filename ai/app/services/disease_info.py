"""Static Vietnamese disease content for the local coffee-leaf classifier.

The local PyTorch model only outputs (label, confidence) — unlike Gemini
(services/llm_vision.py) it can't generate contextual free text. This module
supplies the symptoms/treatment text for each of the 5 JMuBEN classes, so the
fast local path can still return a full DiagnoseResponse.

Product recommendations are intentionally NOT included here — no fixed
medicine list. `recommended_products` is populated later from the admin-
managed product catalog (see web/prisma schema `Product`), not hardcoded in
AI code.

NOTE: this content is AI-drafted from general coffee-agronomy knowledge
(Cercospora, Hemileia vastatrix, Leucoptera coffeella, Phoma) and has NOT
been reviewed by a plant-pathology/extension expert. Review before farmers
rely on the treatment advice in production.
"""

from dataclasses import dataclass

from app.models.schemas import DiagnoseResponse, Severity


@dataclass(frozen=True)
class _Info:
    disease_name: str
    severity: Severity
    symptoms: str
    treatment: str


# Shared with llm_vision.py's is_healthy branch — one label for "no disease
# found" regardless of which engine (local PyTorch model or Gemini) produced
# the result.
HEALTHY_DISEASE_NAME = "Lá khỏe — không phát hiện bệnh"

_DISEASE_INFO: dict[str, _Info] = {
    "Cerscospora": _Info(
        disease_name="Bệnh đốm mắt cua (Cercospora coffeicola)",
        severity=Severity.MEDIUM,
        symptoms=(
            "Các đốm tròn màu nâu, tâm xám nhạt, viền vàng nổi rõ trên mặt lá — "
            "trông giống mắt cua. Đốm nặng có thể liên kết làm cháy từng mảng lá."
        ),
        treatment=(
            "Cắt tỉa cành, thu gom lá bệnh rụng đem tiêu hủy để giảm nguồn nấm. "
            "Bón cân đối, tránh thiếu đạm/kali làm cây yếu dễ nhiễm bệnh. "
            "Phun thuốc gốc đồng hoặc thuốc trừ nấm khi bệnh mới xuất hiện, lặp lại theo hướng dẫn trên bao bì."
        ),
    ),
    "Healthy": _Info(
        disease_name=HEALTHY_DISEASE_NAME,
        severity=Severity.LOW,
        symptoms="Lá xanh đều, không thấy đốm bệnh hay tổn thương rõ rệt.",
        treatment="Tiếp tục chăm sóc, bón phân cân đối và theo dõi định kỳ 1-2 tuần/lần.",
    ),
    "Leaf rust": _Info(
        disease_name="Bệnh gỉ sắt (Hemileia vastatrix)",
        severity=Severity.HIGH,
        symptoms=(
            "Mặt dưới lá xuất hiện các đốm bột màu vàng cam (bào tử nấm), "
            "mặt trên tương ứng có đốm vàng nhạt loang lổ. Bệnh nặng gây rụng lá hàng loạt, "
            "đây là bệnh nguy hiểm nhất trên cà phê."
        ),
        treatment=(
            "Phun thuốc trừ nấm đặc trị gỉ sắt ngay khi phát hiện, ưu tiên phun trước/đầu mùa mưa. "
            "Tỉa cành tạo tán thông thoáng, không trồng quá dày, tăng cường bón kali/canxi giúp cây kháng bệnh tốt hơn."
        ),
    ),
    "Miner": _Info(
        disease_name="Sâu vẽ bùa / sâu đục lá (Leucoptera coffeella)",
        severity=Severity.MEDIUM,
        symptoms=(
            "Trên lá có các đường hầm ngoằn ngoèo màu nâu/bạc do ấu trùng đục bên trong lá, "
            "lá bị hại nặng khô cháy từng mảng và có thể rụng sớm."
        ),
        treatment=(
            "Cắt bỏ và tiêu hủy lá bị hại nặng để giảm mật độ sâu non. "
            "Sử dụng bẫy dính vàng theo dõi bướm trưởng thành. "
            "Phun thuốc trừ sâu khi mật độ vượt ngưỡng, ưu tiên thuốc sinh học/nội hấp để bảo vệ thiên địch."
        ),
    ),
    "Phoma": _Info(
        disease_name="Bệnh cháy lá Phoma (Phoma costarricensis)",
        severity=Severity.MEDIUM,
        symptoms=(
            "Đốm bệnh màu nâu sẫm đến đen, thường bắt đầu từ mép hoặc chóp lá rồi lan rộng, "
            "hay xuất hiện sau đợt lạnh/sương muối hoặc khi cây bị stress."
        ),
        treatment=(
            "Cắt tỉa, tiêu hủy lá bệnh. Che chắn/giảm sốc nhiệt cho cây con ở vùng cao lạnh. "
            "Bón phân cân đối tăng sức đề kháng; phun thuốc gốc đồng hoặc trừ nấm phổ rộng khi bệnh lan nhanh."
        ),
    ),
}

KNOWN_LABELS = frozenset(_DISEASE_INFO)


def build_diagnose_response(label: str, confidence: float) -> DiagnoseResponse:
    info = _DISEASE_INFO[label]
    return DiagnoseResponse(
        disease_name=info.disease_name,
        confidence=confidence,
        severity=info.severity,
        symptoms=info.symptoms,
        treatment=info.treatment,
        recommended_products=[],  # admin-managed catalog, not AI-generated
        used_llm_fallback=False,
    )
