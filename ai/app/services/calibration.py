"""Soil color calibration (Section 6.2 Readme — 6-step pipeline).

Phase 0 stub: returns fixed values. Phase 2 implements the real pipeline:
1. Detect Calibration Card (OpenCV findContours + warpPerspective)
2. Extract reference patches (RGB of 6 standard swatches)
3. Compute color-correction matrix (least squares)
4. Apply white balance to the whole image
5. Extract test-strip color
6. Map to pH/NPK via lookup table + interpolation
"""

from app.models.schemas import SoilAnalyzeResponse


async def analyze_soil(image_bytes: bytes, kit_id: str) -> SoilAnalyzeResponse:
    return SoilAnalyzeResponse(
        ph=5.8,
        nitrogen=40.0,
        phosphorus=25.0,
        potassium=80.0,
        recommendation="Đất hơi chua — bón vôi nông nghiệp 500 kg/ha trước khi "
        "bón lót; bổ sung phân lân nung chảy để cải thiện P.",
    )
