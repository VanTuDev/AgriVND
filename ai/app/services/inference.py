"""TFLite inference for the coffee-leaf disease classifier ("Đường 2").

Trained from the JMuBEN Kaggle dataset via ai/training/train_coffee_classifier.py
(MobileNetV2 transfer learning, 128x128 input, 5 classes). Runs before the
Vision LLM (services/llm_vision.py) for crop_type=COFFEE; the router falls
back to Gemini when confidence is low or the model isn't loaded. No mock
results — if the model file is missing, TFLITE_LOADED stays False and the
router transparently uses Gemini only, same as before this module existed.
"""

import base64
import io
import json
import logging
from dataclasses import dataclass
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

from app.services.disease_info import KNOWN_LABELS

logger = logging.getLogger(__name__)

MODELS_DIR = Path(__file__).resolve().parents[2] / "models"
MODEL_PATH = MODELS_DIR / "coffee_disease_v1.tflite"
LABELS_PATH = MODELS_DIR / "coffee_disease_labels.json"


@dataclass
class _CoffeeModel:
    interpreter: object
    input_index: int
    output_index: int
    input_dtype: object
    input_size: tuple[int, int]
    classes: list[str]


TFLITE_LOADED = False
_model: _CoffeeModel | None = None


def _try_load() -> None:
    global TFLITE_LOADED, _model

    if not MODEL_PATH.exists() or not LABELS_PATH.exists():
        logger.info("Coffee TFLite model/labels not found under %s — LLM-only mode.", MODELS_DIR)
        return

    try:
        import tensorflow as tf

        meta = json.loads(LABELS_PATH.read_text())
        classes = meta["classes"]
        input_size = tuple(meta["input_size"])

        unknown = set(classes) - KNOWN_LABELS
        if unknown:
            raise ValueError(
                f"labels.json has classes with no disease_info.py entry: {unknown} "
                "— regenerate labels.json or update disease_info.py to match."
            )

        interpreter = tf.lite.Interpreter(model_path=str(MODEL_PATH))
        interpreter.allocate_tensors()
        input_details = interpreter.get_input_details()[0]
        output_details = interpreter.get_output_details()[0]
        if output_details["shape"][-1] != len(classes):
            raise ValueError(
                f"Model has {output_details['shape'][-1]} output classes but "
                f"labels.json lists {len(classes)} — regenerate both together."
            )
    except Exception:
        logger.exception("Failed to load coffee TFLite model — LLM-only mode.")
        return

    _model = _CoffeeModel(
        interpreter=interpreter,
        input_index=input_details["index"],
        output_index=output_details["index"],
        input_dtype=input_details["dtype"],
        input_size=input_size,
        classes=classes,
    )
    TFLITE_LOADED = True
    logger.info("Coffee TFLite model loaded from %s (%d classes)", MODEL_PATH, len(classes))


_try_load()


# Training data (JMuBEN) is all tight macro shots where the leaf fills the
# frame. Real user uploads are often whole-plant/whole-branch photos taken
# from further away; resizing those straight to 128x128 shrinks the actual
# leaf (and its disease spots) down to a handful of pixels before the model
# ever sees it. Crop to the plant-colored region first so distant photos get
# reframed like the training distribution.
#
# An earlier version picked the bounding box of the single largest connected
# green component instead of the union of all green pixels. That still fails
# on a real "whole branch" photo: leaves on the same branch are joined by a
# green stem, so the leaves + stem merge into ONE connected component whose
# bounding box spans nearly the full frame (confirmed both on production
# data and a synthetic repro — coverage ~20%, but bbox height >90% of the
# image, because the box stretches the whole vertical run of the branch).
# A connectivity-based crop can never fix this: the stem legitimately
# connects every leaf on it, no matter how the mask is cleaned up.
#
# Fix: distance transform instead of connected components. For every green
# pixel, cv2.distanceTransform gives the distance to the nearest non-green
# pixel; the global maximum of that map sits at the "thickest" point of the
# mask — reliably inside the widest part of one leaf blade, since a stem is
# always much narrower than a leaf and so never wins the max. This finds one
# leaf regardless of whether other leaves are touching it, disconnected, or
# diseased (as long as some green survives on it), with no connected-
# components bookkeeping at all.
_LEAF_MIN_COVERAGE = 0.02  # below this, no plant detected -> leave uncropped
_LEAF_MAX_COVERAGE = 0.92  # above this, already a close-up -> skip (no-op anyway)
_LEAF_MIN_RADIUS_PX = 8  # thinner than this everywhere -> treat as no leaf blade found
_LEAF_RADIUS_MULTIPLIER = 2.5  # crop half-size = this * the distance-transform peak


@dataclass
class CropInfo:
    original_size: tuple[int, int]
    coverage: float
    cropped: bool
    reason: str
    crop_box: tuple[int, int, int, int] | None
    cropped_size: tuple[int, int]


@dataclass
class CropSteps:
    """Mọi kết quả trung gian của _crop_to_leaf, một chỗ duy nhất — dùng để
    cả hàm production lẫn notebook debug (ai/notebooks/leaf_crop_debug.ipynb)
    luôn chạy đúng CÙNG MỘT logic, không có bản sao công thức nào có thể
    lệch nhau theo thời gian."""
    original_size: tuple[int, int]
    mask_raw: np.ndarray
    mask_clean: np.ndarray
    coverage: float
    dist: np.ndarray | None
    peak_xy: tuple[int, int] | None
    peak_radius: float | None
    reason: str  # "no_plant_detected" | "already_close_up" | "cropped"
    crop_box: tuple[int, int, int, int] | None


def _compute_crop_steps(image: Image.Image) -> CropSteps:
    """Toàn bộ logic tính toán của bước auto-crop lá — xem comment ở đầu
    module để biết vì sao dùng distance transform thay vì connected
    components. Trả về từng bước trung gian (mask thô, mask đã làm sạch,
    distance transform, điểm đỉnh) để dùng cho cả crop thật lẫn debug."""
    w, h = image.size
    arr = np.asarray(image, dtype=np.float32)
    total = arr.sum(axis=-1) + 1e-6
    r, g, b = arr[..., 0] / total, arr[..., 1] / total, arr[..., 2] / total
    exg = 2 * g - r - b

    mask_raw = (exg > 0.05).astype(np.uint8)
    kernel_size = max(3, min(w, h) // 100)
    kernel = np.ones((kernel_size, kernel_size), np.uint8)
    mask_clean = cv2.morphologyEx(mask_raw, cv2.MORPH_OPEN, kernel)
    mask_clean = cv2.morphologyEx(mask_clean, cv2.MORPH_CLOSE, kernel)

    coverage = float(mask_clean.mean())

    if coverage < _LEAF_MIN_COVERAGE:
        return CropSteps((w, h), mask_raw, mask_clean, coverage, None, None, None, "no_plant_detected", None)
    if coverage > _LEAF_MAX_COVERAGE:
        return CropSteps((w, h), mask_raw, mask_clean, coverage, None, None, None, "already_close_up", None)

    dist = cv2.distanceTransform(mask_clean, cv2.DIST_L2, 5)
    _min_val, max_val, _min_loc, max_loc = cv2.minMaxLoc(dist)
    if max_val < _LEAF_MIN_RADIUS_PX:
        return CropSteps((w, h), mask_raw, mask_clean, coverage, dist, None, None, "no_plant_detected", None)

    px, py = max_loc
    half = int(max_val * _LEAF_RADIUS_MULTIPLIER)
    x0, y0 = max(0, px - half), max(0, py - half)
    x1, y1 = min(w, px + half), min(h, py + half)
    return CropSteps((w, h), mask_raw, mask_clean, coverage, dist, (px, py), float(max_val), "cropped", (x0, y0, x1, y1))


def _crop_to_leaf(image: Image.Image) -> tuple[Image.Image, CropInfo]:
    """Crop around the single widest point of the plant-colored region
    (excess-green index on normalized RGB, robust to lighting), found via
    distance transform — see module comment above for why this beats a
    connected-component bounding box on real branch photos. Falls back to
    the original image when detection is inconclusive, so already-tight
    crops are unaffected."""
    w, h = image.size
    steps = _compute_crop_steps(image)

    if steps.reason == "no_plant_detected":
        logger.info(
            "Crop skipped (no_plant_detected): coverage=%.2f%%, size=%dx%d",
            steps.coverage * 100, w, h,
        )
        return image, CropInfo((w, h), steps.coverage, False, "no_plant_detected", None, (w, h))
    if steps.reason == "already_close_up":
        logger.info(
            "Crop skipped (already_close_up): coverage=%.2f%%, size=%dx%d",
            steps.coverage * 100, w, h,
        )
        return image, CropInfo((w, h), steps.coverage, False, "already_close_up", None, (w, h))

    x0, y0, x1, y1 = steps.crop_box
    cropped = image.crop((x0, y0, x1, y1))
    px, py = steps.peak_xy

    logger.info(
        "Cropped to leaf: coverage=%.2f%%, peak=(%d,%d) radius=%.1fpx, box=%s, %dx%d -> %dx%d",
        steps.coverage * 100, px, py, steps.peak_radius, steps.crop_box, w, h, *cropped.size,
    )
    return cropped, CropInfo((w, h), steps.coverage, True, "cropped", steps.crop_box, cropped.size)


def _run_coffee_model(image_bytes: bytes) -> tuple[str, float, dict]:
    """Chạy full pipeline (crop -> resize -> invoke TFLite), trả về nhãn +
    confidence cùng metadata chi tiết (crop info, kích thước sau resize, xác
    suất từng lớp, ảnh đã crop) để debug endpoint / log dùng lại."""
    if not TFLITE_LOADED or _model is None:
        raise RuntimeError("Coffee TFLite model not loaded")

    image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    cropped_image, crop_info = _crop_to_leaf(image)
    resized = cropped_image.resize(_model.input_size)
    array = np.asarray(resized, dtype=_model.input_dtype)[np.newaxis, ...]

    _model.interpreter.set_tensor(_model.input_index, array)
    _model.interpreter.invoke()
    probs = _model.interpreter.get_tensor(_model.output_index)[0]

    idx = int(np.argmax(probs))
    label, confidence = _model.classes[idx], float(probs[idx])
    probabilities = {cls: float(p) for cls, p in zip(_model.classes, probs)}

    logger.info(
        "Coffee TFLite prediction: %s (%.4f) | all_probs=%s",
        label, confidence, probabilities,
    )

    return label, confidence, {
        "crop_info": crop_info,
        "resized_size": resized.size,
        "probabilities": probabilities,
        "cropped_image": cropped_image,
    }


def predict_coffee(image_bytes: bytes) -> tuple[str, float]:
    """Returns (class_label, confidence). Only call when TFLITE_LOADED."""
    label, confidence, _debug = _run_coffee_model(image_bytes)
    return label, confidence


def analyze_coffee_debug(image_bytes: bytes) -> dict:
    """Chạy model TFLite trực tiếp (KHÔNG qua Gemini fallback/scope-check) và
    trả về toàn bộ chi tiết bước crop + xác suất từng lớp — dùng cho endpoint
    debug để kiểm tra hiệu quả auto-crop, không dùng trong luồng chẩn đoán thật."""
    label, confidence, debug = _run_coffee_model(image_bytes)
    crop_info = debug["crop_info"]

    buf = io.BytesIO()
    debug["cropped_image"].save(buf, format="JPEG")
    cropped_b64 = base64.b64encode(buf.getvalue()).decode()

    return {
        "predicted_label": label,
        "confidence": confidence,
        "probabilities": debug["probabilities"],
        "original_size": crop_info.original_size,
        "leaf_coverage_pct": round(crop_info.coverage * 100, 2),
        "cropped": crop_info.cropped,
        "crop_reason": crop_info.reason,
        "crop_box": crop_info.crop_box,
        "cropped_size": crop_info.cropped_size,
        "resized_size": debug["resized_size"],
        "cropped_image_base64": cropped_b64,
    }
