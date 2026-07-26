"""Unit test cho auto-crop lá trước khi resize (services/inference.py) —
chạy: python -m pytest tests -q"""

import io

import numpy as np
import pytest
from PIL import Image

from app.services.inference import MODEL_LOADED, _crop_to_leaf, predict_coffee


def _leaf_on_background(bg_color, leaf_box, size=800):
    """Ảnh giả: nền `bg_color` phủ toàn khung, một vùng xanh lá đặt tại
    `leaf_box` (x0, y0, x1, y1) — mô phỏng ảnh chụp toàn cây với lá nhỏ."""
    arr = np.full((size, size, 3), bg_color, dtype=np.uint8)
    x0, y0, x1, y1 = leaf_box
    arr[y0:y1, x0:x1] = (40, 160, 40)  # xanh lá rõ rệt
    return Image.fromarray(arr)


def test_crops_small_leaf_out_of_whole_plant_photo():
    # Nền nâu đất, lá xanh chỉ chiếm một góc nhỏ (~6% diện tích ảnh).
    image = _leaf_on_background(bg_color=(120, 90, 60), leaf_box=(500, 500, 700, 700))
    cropped, info = _crop_to_leaf(image)

    assert info.cropped is True
    assert info.reason == "cropped"
    assert info.method in ("subject", "exg")
    assert cropped.size != image.size
    cw, ch = cropped.size
    assert cw < 600 and ch < 600  # đã zoom vào đúng vùng lá, không còn 800x800


def test_leaves_already_close_up_photo_unchanged():
    # Lá chiếm gần hết khung hình (>92% coverage, giống ảnh macro trong dataset train).
    image = _leaf_on_background(bg_color=(120, 90, 60), leaf_box=(10, 10, 790, 790))
    cropped, info = _crop_to_leaf(image)

    assert info.cropped is False
    assert info.reason == "already_close_up"
    assert info.method in ("subject", "exg")
    assert cropped.size == image.size


def test_no_plant_detected_returns_original():
    # Toàn ảnh một màu không giống thực vật (vd: chụp nhầm, quá tối/quá sáng).
    arr = np.full((400, 400, 3), (200, 200, 200), dtype=np.uint8)
    image = Image.fromarray(arr)
    cropped, info = _crop_to_leaf(image)

    assert info.cropped is False
    assert info.reason == "no_plant_detected"
    assert info.method in ("subject", "exg")
    assert cropped.size == image.size


def test_scattered_leaves_zoom_into_widest_one_not_whole_frame():
    # Ảnh "chụp toàn cây" thật tế: nhiều lá rải rác từ trên xuống dưới khung
    # hình (không dính liền nhau) trên nền đất. Crop phải zoom vào 1 lá,
    # không phình ra gần hết ảnh gốc.
    size = 800
    arr = np.full((size, size, 3), (120, 90, 60), dtype=np.uint8)
    arr[50:120, 50:120] = (40, 160, 40)  # lá nhỏ ở góc trên-trái
    arr[300:500, 300:500] = (40, 160, 40)  # lá lớn/dày nhất ở giữa
    arr[680:750, 680:750] = (40, 160, 40)  # lá nhỏ ở góc dưới-phải
    image = Image.fromarray(arr)

    cropped, info = _crop_to_leaf(image)

    assert info.cropped is True
    assert info.method in ("subject", "exg")
    cw, ch = cropped.size
    assert cw < 600 and ch < 600  # zoom rõ rệt so với 800x800 gốc
    # Tâm crop phải nằm trong lá giữa (300:500), không phải rìa ảnh.
    x0, y0, x1, y1 = info.crop_box
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    assert 300 <= cx <= 500 and 300 <= cy <= 500


def test_leaves_connected_by_stem_still_crops_to_one_leaf():
    # Bug thật phát hiện trên ảnh production: các lá trên CÙNG 1 CÀNH nối
    # nhau qua thân cây màu xanh -> bị coi là 1 connected component duy
    # nhất, bounding-box của cả cụm cao gần hết khung hình (~95% chiều cao)
    # dù coverage chỉ ~20% -> crop gần như vô nghĩa (crop_box ~ full image).
    # Distance-transform phải tránh được lỗi này vì thân cành luôn mỏng hơn
    # lá nhiều, nên điểm "dày nhất" luôn rơi vào giữa 1 lá, không phải cành.
    size = 800
    arr = np.full((size, size, 3), (120, 90, 60), dtype=np.uint8)
    arr[10:790, 390:410] = (35, 130, 30)  # thân cành dọc, rất mỏng (20px)
    arr[50:250, 300:500] = (40, 160, 40)  # lá 1, nối vào thân
    arr[350:550, 300:500] = (40, 160, 40)  # lá 2, nối vào thân
    arr[600:750, 300:500] = (40, 160, 40)  # lá 3, nối vào thân
    image = Image.fromarray(arr)

    cropped, info = _crop_to_leaf(image)

    assert info.cropped is True
    assert info.method in ("subject", "exg")
    x0, y0, x1, y1 = info.crop_box
    # Bug cũ: bounding-box cả cụm lá+cành cao ~95% ảnh gốc (760/800). Sau
    # fix, box phải gọn quanh 1 lá — dùng ngưỡng 65% để phân biệt rõ với bug.
    assert (y1 - y0) < 0.65 * size, f"crop box vẫn tràn gần hết ảnh: {info.crop_box}"


def test_falls_back_to_exg_when_subject_detection_unavailable(monkeypatch):
    """Ép tầng 1 (rembg) tắt để khoá chắc hành vi tầng 2 (ExG) — độc lập với
    việc rembg có tự tin trên ảnh giả hay không (không tất định, tuỳ model),
    và vẫn đúng cả trên máy chưa cài rembg."""
    import app.services.inference as inference

    monkeypatch.setattr(inference, "_REMBG_AVAILABLE", False)

    image = _leaf_on_background(bg_color=(120, 90, 60), leaf_box=(500, 500, 700, 700))
    cropped, info = _crop_to_leaf(image)

    assert info.method == "exg"
    assert info.cropped is True
    assert info.reason == "cropped"
    cw, ch = cropped.size
    assert cw < 600 and ch < 600


@pytest.mark.skipif(not MODEL_LOADED, reason="coffee_disease_v1.pt không có/không load được")
def test_predict_coffee_runs_end_to_end():
    """Không assert nhãn cụ thể (ảnh giả không thuộc lớp bệnh nào thật) — chỉ
    xác nhận forward pass PyTorch chạy được, trả về (label, confidence) hợp
    lệ qua toàn bộ pipeline crop -> resize -> normalize -> model."""
    from app.services.inference import _model

    arr = np.full((600, 600, 3), (60, 130, 50), dtype=np.uint8)
    buf = io.BytesIO()
    Image.fromarray(arr).save(buf, format="JPEG")

    label, confidence = predict_coffee(buf.getvalue())

    assert label in _model.classes
    assert 0.0 <= confidence <= 1.0
