"""Anti-spam filter for crowdsourced images (Section 7 Readme).

Real (if simple) implementation: rejects images that are too dark, too
bright, or too blurry before they reach the admin review queue. Phase 1
adds a lightweight classifier ("is this even a leaf?") on top.
"""

import io

import numpy as np
from PIL import Image

from app.models.schemas import SpamFilterResponse

MIN_BRIGHTNESS = 40.0  # 0-255 grayscale mean; below this = too dark
MAX_BRIGHTNESS = 235.0  # above this = blown out / pointed at the sky
MIN_SHARPNESS = 30.0  # variance of gradient magnitude; below = blurry


def check_image(image_bytes: bytes) -> SpamFilterResponse:
    try:
        image = Image.open(io.BytesIO(image_bytes)).convert("L")
    except Exception:
        return SpamFilterResponse(
            is_valid=False,
            reason="Tệp không phải ảnh hợp lệ.",
            brightness=0.0,
            sharpness=0.0,
        )

    gray = np.asarray(image, dtype=np.float32)
    brightness = float(gray.mean())

    # Variance of first-order gradients — cheap Laplacian-style blur metric.
    gy, gx = np.gradient(gray)
    sharpness = float((gx**2 + gy**2).mean())

    if brightness < MIN_BRIGHTNESS:
        reason = "Ảnh quá tối — hãy chụp nơi đủ sáng."
    elif brightness > MAX_BRIGHTNESS:
        reason = "Ảnh quá sáng/cháy sáng — tránh chụp ngược nắng."
    elif sharpness < MIN_SHARPNESS:
        reason = "Ảnh bị mờ — giữ máy chắc tay và lấy nét vào lá."
    else:
        reason = None

    return SpamFilterResponse(
        is_valid=reason is None,
        reason=reason,
        brightness=round(brightness, 2),
        sharpness=round(sharpness, 2),
    )
