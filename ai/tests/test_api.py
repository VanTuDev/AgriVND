"""Smoke tests cho AI service — chạy: .venv/Scripts/python -m pytest tests -q"""

import io

import numpy as np
import pytest
from fastapi.testclient import TestClient
from PIL import Image

from app.main import app

client = TestClient(app)


@pytest.fixture(autouse=True)
def _disable_llm(monkeypatch):
    """Tắt Gemini trong test để chẩn đoán trả kết quả mock tất định
    (không phụ thuộc mạng/quota). Đường LLM được test riêng thủ công."""
    from app.core.config import settings

    monkeypatch.setattr(settings, "gemini_api_key", "")


def _image_bytes(brightness: int = 128, noisy: bool = True, size: int = 128) -> bytes:
    """Tạo ảnh JPEG trong bộ nhớ: noisy=True cho ảnh 'nét', False cho ảnh phẳng/mờ."""
    rng = np.random.default_rng(7)
    if noisy:
        low = max(0, brightness - 60)
        high = min(255, brightness + 60)
        arr = rng.integers(low, high, (size, size, 3)).astype("uint8")
    else:
        arr = np.full((size, size, 3), brightness, dtype="uint8")
    buf = io.BytesIO()
    Image.fromarray(arr).save(buf, format="JPEG")
    return buf.getvalue()


def test_health():
    res = client.get("/api/v1/health")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok"


def test_diagnose_returns_mock_per_crop():
    for crop, expected in [
        ("RICE", "Đạo ôn"),
        ("COFFEE", "Gỉ sắt"),
        ("DURIAN", "Thán thư"),
    ]:
        res = client.post(
            "/api/v1/diagnose",
            files={"image": ("leaf.jpg", _image_bytes(), "image/jpeg")},
            data={"crop_type": crop},
        )
        assert res.status_code == 200, res.text
        body = res.json()
        assert expected in body["disease_name"]
        assert 0 <= body["confidence"] <= 1
        assert body["severity"] in {"LOW", "MEDIUM", "HIGH"}
        assert body["recommended_products"]


def test_diagnose_rejects_invalid_crop():
    res = client.post(
        "/api/v1/diagnose",
        files={"image": ("leaf.jpg", _image_bytes(), "image/jpeg")},
        data={"crop_type": "BANANA"},
    )
    assert res.status_code == 422


def test_diagnose_rejects_dark_image():
    res = client.post(
        "/api/v1/diagnose",
        files={"image": ("dark.jpg", _image_bytes(brightness=8, noisy=False), "image/jpeg")},
        data={"crop_type": "RICE"},
    )
    assert res.status_code == 422
    assert "tối" in res.json()["detail"]


def test_diagnose_rejects_blurry_image():
    # Ảnh phẳng một màu (sáng vừa) → sharpness ~0 → bị coi là mờ.
    res = client.post(
        "/api/v1/diagnose",
        files={"image": ("flat.jpg", _image_bytes(brightness=128, noisy=False), "image/jpeg")},
        data={"crop_type": "RICE"},
    )
    assert res.status_code == 422
    assert "mờ" in res.json()["detail"]


def test_diagnose_rejects_non_image():
    res = client.post(
        "/api/v1/diagnose",
        files={"image": ("x.jpg", b"not an image at all", "image/jpeg")},
        data={"crop_type": "RICE"},
    )
    assert res.status_code == 422


def test_diagnose_rejects_oversized_image():
    big = b"\xff" * (10 * 1024 * 1024 + 1)
    res = client.post(
        "/api/v1/diagnose",
        files={"image": ("big.jpg", big, "image/jpeg")},
        data={"crop_type": "RICE"},
    )
    assert res.status_code == 413


def test_soil_analyze():
    res = client.post(
        "/api/v1/soil/analyze",
        files={"image": ("strip.jpg", _image_bytes(), "image/jpeg")},
        data={"kit_id": "KIT-TEST"},
    )
    assert res.status_code == 200
    body = res.json()
    assert 0 < body["ph"] < 14
    assert body["recommendation"]


def test_spam_filter_flags_dark_and_accepts_good():
    good = client.post(
        "/api/v1/filter/spam",
        files={"image": ("good.jpg", _image_bytes(), "image/jpeg")},
    )
    assert good.status_code == 200
    assert good.json()["is_valid"] is True

    dark = client.post(
        "/api/v1/filter/spam",
        files={"image": ("dark.jpg", _image_bytes(brightness=8, noisy=False), "image/jpeg")},
    )
    assert dark.status_code == 200
    body = dark.json()
    assert body["is_valid"] is False
    assert body["reason"]
