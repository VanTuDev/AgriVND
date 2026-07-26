"""PyTorch inference for the coffee-leaf disease classifier ("Đường 2").

Trained from the Combined Coffee Dataset (Kaggle: sahilranmbail/combined-
coffee-dataset) via ai/training/train_federated.py (federated learning,
Flower/FedAvg, 10 clients — see ai/training/export_production_model.py for
how the checkpoint here is picked) + a small from-scratch CNN
(coffee_disease_v1.pt, 128x128 input, 5 classes). Runs before the Vision LLM
(services/llm_vision.py) for crop_type=COFFEE; the router falls back to
Gemini when confidence is low or the model isn't loaded. No mock results —
if the model file is missing, MODEL_LOADED stays False and the router
transparently uses Gemini only, same as before this module existed.

The model architecture (`_Net`) is duplicated from ai/training/coffee_model.py
on purpose — app/ stays runnable without importing anything under
ai/training/ (which pulls in flwr/datasets/kagglehub, training-only deps not
installed in the serving environment; see ai/requirements.txt vs.
ai/training/requirements-train.txt).
"""

import base64
import io
import json
import logging
from dataclasses import dataclass
from pathlib import Path

import cv2
import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as torch_F
from PIL import Image

from app.services.disease_info import KNOWN_LABELS

logger = logging.getLogger(__name__)

MODELS_DIR = Path(__file__).resolve().parents[2] / "models"
MODEL_PATH = MODELS_DIR / "coffee_disease_v1.pt"
LABELS_PATH = MODELS_DIR / "coffee_disease_labels.json"


class _Net(nn.Module):
    """Must stay byte-for-byte identical to ai/training/coffee_model.py's
    Net — this is what coffee_disease_v1.pt's state_dict was trained with."""

    def __init__(self, num_classes: int = 5):
        super().__init__()
        self.conv1 = nn.Conv2d(3, 6, 5)
        self.pool = nn.MaxPool2d(2, 2)
        self.conv2 = nn.Conv2d(6, 16, 5)
        self.fc1 = nn.Linear(16 * 29 * 29, 120)
        self.fc2 = nn.Linear(120, 84)
        self.fc3 = nn.Linear(84, num_classes)

    def forward(self, x):
        x = self.pool(torch_F.relu(self.conv1(x)))
        x = self.pool(torch_F.relu(self.conv2(x)))
        x = x.view(x.size(0), 16 * 29 * 29)
        x = torch_F.relu(self.fc1(x))
        x = torch_F.relu(self.fc2(x))
        x = self.fc3(x)
        return x


@dataclass
class _CoffeeModel:
    model: nn.Module
    input_size: tuple[int, int]
    classes: list[str]


MODEL_LOADED = False
_model: _CoffeeModel | None = None


def _try_load() -> None:
    global MODEL_LOADED, _model

    if not MODEL_PATH.exists() or not LABELS_PATH.exists():
        logger.info("Coffee model/labels not found under %s — LLM-only mode.", MODELS_DIR)
        return

    try:
        meta = json.loads(LABELS_PATH.read_text())
        classes = meta["classes"]
        input_size = tuple(meta["input_size"])

        unknown = set(classes) - KNOWN_LABELS
        if unknown:
            raise ValueError(
                f"labels.json has classes with no disease_info.py entry: {unknown} "
                "— regenerate labels.json or update disease_info.py to match."
            )

        net = _Net(num_classes=len(classes))
        state_dict = torch.load(MODEL_PATH, map_location="cpu")
        net.load_state_dict(state_dict, strict=True)
        net.eval()
    except Exception:
        logger.exception("Failed to load coffee PyTorch model — LLM-only mode.")
        return

    _model = _CoffeeModel(model=net, input_size=input_size, classes=classes)
    MODEL_LOADED = True
    logger.info("Coffee PyTorch model loaded from %s (%d classes)", MODEL_PATH, len(classes))


_try_load()


_REMBG_SESSION = None
_REMBG_AVAILABLE = False


def _try_load_rembg() -> None:
    """Tải model U2Net (rembg) một lần lúc import để phát hiện chủ thể
    chính trước khi crop (xem _compute_subject_crop_steps) — ~176MB, tải
    qua mạng lần đầu rồi cache ở ~/.u2net/. Nếu lỗi (không có mạng, thiếu
    rembg, v.v.) thì tắt hẳn tầng subject-detection; service vẫn chạy bình
    thường với tầng excess-green cũ (giữ đúng triết lý "no mock/crash" của
    cả module này)."""
    global _REMBG_SESSION, _REMBG_AVAILABLE
    try:
        from rembg import new_session

        _REMBG_SESSION = new_session("u2net")
        _REMBG_AVAILABLE = True
        logger.info("rembg u2net session ready — subject-detection crop tier enabled.")
    except Exception:
        logger.exception("rembg unavailable — leaf crop falls back to excess-green-only.")


_try_load_rembg()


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
    method: str  # "subject" (rembg) | "exg" (excess-green fallback) | "none"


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


# Tầng 1 (chạy trước): phát hiện CHỦ THỂ CHÍNH bằng salient-object
# segmentation (rembg/U2Net) thay vì chỉ dựa vào màu xanh lá. Sinh ra vì ảnh
# thật (chụp cả cành/cả cây) có thể có RẤT NHIỀU lá khác chen ở hậu cảnh, và
# lá đang bệnh (vàng/nâu) không hề "xanh" nên tầng ExG bên dưới có thể bỏ
# sót nó mà bắt nhầm đám lá xanh khỏe phía sau. rembg cho một alpha mask
# "độ tin cậy là tiền cảnh" không phụ thuộc màu sắc, rồi dùng lại ĐÚNG kỹ
# thuật distance-transform ở trên (không phải bounding-box của connected
# component) để tránh y hệt lỗi "cành nối nhiều lá thành 1 khối" — lỗi đó
# xảy ra với bất kỳ mask nhị phân nào (ExG hay rembg alpha) nếu dùng
# connected-components, nhưng distance-transform luôn né được vì cành luôn
# mỏng hơn lá.
#
# rembg không phải lúc nào cũng tự tin: ảnh macro cận cảnh giống hệt dữ liệu
# train (không có hậu cảnh để so sánh) khiến nó trả về mask vỡ vụn/mờ vô
# nghĩa thay vì bao trọn cả lá — đo thực tế: <1% pixel "chắc chắn tiền cảnh"
# trên ảnh train 128x128, so với >10% trên ảnh chụp cả cành thật. Ngưỡng
# _SUBJECT_MIN_STRONG_FG bắt đúng trường hợp này để rơi về tầng ExG (đã kiểm
# chứng tốt trên đúng kiểu ảnh macro đó) thay vì tin một mask vô nghĩa.
_SUBJECT_STRONG_ALPHA = 200  # alpha threshold coi là "chắc chắn tiền cảnh"
_SUBJECT_MASK_ALPHA = 127  # alpha threshold dựng mask nhị phân cho distance transform
_SUBJECT_MIN_STRONG_FG = 0.03  # dưới ngưỡng này: model không tự tin -> rơi về tầng ExG
_SUBJECT_MIN_COVERAGE = 0.02  # tương tự _LEAF_MIN_COVERAGE
_SUBJECT_MAX_COVERAGE = 0.92  # tương tự _LEAF_MAX_COVERAGE
_SUBJECT_MIN_RADIUS_PX = 8  # tương tự _LEAF_MIN_RADIUS_PX
_SUBJECT_RADIUS_MULTIPLIER = 2.5  # tương tự _LEAF_RADIUS_MULTIPLIER


@dataclass
class SubjectSteps:
    """Kết quả trung gian của tầng 1 (subject detection) — cùng triết lý
    với CropSteps: một chỗ duy nhất cho cả logic thật lẫn debug."""
    original_size: tuple[int, int]
    alpha: np.ndarray | None
    strong_fg_ratio: float
    coverage: float
    dist: np.ndarray | None
    peak_xy: tuple[int, int] | None
    peak_radius: float | None
    reason: str  # "unavailable" | "no_confident_subject" | "already_close_up" | "cropped"
    crop_box: tuple[int, int, int, int] | None


def _compute_subject_crop_steps(image: Image.Image) -> SubjectSteps:
    """Tầng 1: rembg/U2Net. "unavailable"/"no_confident_subject" là tín hiệu
    cho _crop_to_leaf rơi về tầng ExG; "already_close_up"/"cropped" là kết
    quả dùng được ngay, cùng ý nghĩa như _compute_crop_steps."""
    w, h = image.size
    if not _REMBG_AVAILABLE:
        return SubjectSteps((w, h), None, 0.0, 0.0, None, None, None, "unavailable", None)

    from rembg import remove

    try:
        rgba = remove(image, session=_REMBG_SESSION)
    except Exception:
        logger.exception("rembg segmentation failed.")
        return SubjectSteps((w, h), None, 0.0, 0.0, None, None, None, "unavailable", None)

    alpha = np.asarray(rgba)[:, :, 3]
    strong_fg_ratio = float((alpha > _SUBJECT_STRONG_ALPHA).mean())
    if strong_fg_ratio < _SUBJECT_MIN_STRONG_FG:
        return SubjectSteps((w, h), alpha, strong_fg_ratio, 0.0, None, None, None, "no_confident_subject", None)

    mask = (alpha > _SUBJECT_MASK_ALPHA).astype(np.uint8)
    coverage = float(mask.mean())

    if coverage < _SUBJECT_MIN_COVERAGE:
        return SubjectSteps((w, h), alpha, strong_fg_ratio, coverage, None, None, None, "no_confident_subject", None)
    if coverage > _SUBJECT_MAX_COVERAGE:
        return SubjectSteps((w, h), alpha, strong_fg_ratio, coverage, None, None, None, "already_close_up", None)

    dist = cv2.distanceTransform(mask, cv2.DIST_L2, 5)
    _min_val, max_val, _min_loc, max_loc = cv2.minMaxLoc(dist)
    if max_val < _SUBJECT_MIN_RADIUS_PX:
        return SubjectSteps((w, h), alpha, strong_fg_ratio, coverage, dist, None, None, "no_confident_subject", None)

    px, py = max_loc
    half = int(max_val * _SUBJECT_RADIUS_MULTIPLIER)
    x0, y0 = max(0, px - half), max(0, py - half)
    x1, y1 = min(w, px + half), min(h, py + half)
    return SubjectSteps(
        (w, h), alpha, strong_fg_ratio, coverage, dist, (px, py), float(max_val),
        "cropped", (x0, y0, x1, y1),
    )


def _crop_to_leaf(image: Image.Image) -> tuple[Image.Image, CropInfo]:
    """Hai tầng phát hiện chủ thể trước khi resize:
    (1) rembg/U2Net salient-object segmentation (_compute_subject_crop_steps)
        — tìm đúng cái lá đang là tiêu điểm ảnh dù nó không xanh (lá bệnh
        vàng/nâu) và bất kể có bao nhiêu lá khác nhiễu ở hậu cảnh.
    (2) Nếu tầng 1 không sẵn sàng hoặc không tự tin (rembg lỗi/model chưa
        tải, hoặc ảnh macro cận cảnh khiến mask vỡ vụn) thì rơi về excess-
        green + distance transform cũ (_compute_crop_steps) — đã kiểm chứng
        tốt trên đúng kiểu ảnh macro giống dữ liệu train."""
    w, h = image.size

    subject = _compute_subject_crop_steps(image)
    if subject.reason in ("cropped", "already_close_up"):
        reason, crop_box, coverage, method = subject.reason, subject.crop_box, subject.coverage, "subject"
    else:
        logger.info(
            "Subject detection inconclusive (%s) — falling back to excess-green crop.",
            subject.reason,
        )
        steps = _compute_crop_steps(image)
        reason, crop_box, coverage, method = steps.reason, steps.crop_box, steps.coverage, "exg"

    if reason == "no_plant_detected":
        logger.info(
            "Crop skipped (no_plant_detected, method=%s): coverage=%.2f%%, size=%dx%d",
            method, coverage * 100, w, h,
        )
        return image, CropInfo((w, h), coverage, False, "no_plant_detected", None, (w, h), method)
    if reason == "already_close_up":
        logger.info(
            "Crop skipped (already_close_up, method=%s): coverage=%.2f%%, size=%dx%d",
            method, coverage * 100, w, h,
        )
        return image, CropInfo((w, h), coverage, False, "already_close_up", None, (w, h), method)

    x0, y0, x1, y1 = crop_box
    cropped = image.crop((x0, y0, x1, y1))

    logger.info(
        "Cropped to leaf (method=%s): coverage=%.2f%%, box=%s, %dx%d -> %dx%d",
        method, coverage * 100, crop_box, w, h, *cropped.size,
    )
    return cropped, CropInfo((w, h), coverage, True, "cropped", crop_box, cropped.size, method)


def _run_coffee_model(image_bytes: bytes) -> tuple[str, float, dict]:
    """Chạy full pipeline (crop -> resize -> forward pass PyTorch), trả về
    nhãn + confidence cùng metadata chi tiết (crop info, kích thước sau
    resize, xác suất từng lớp, ảnh đã crop) để debug endpoint / log dùng
    lại."""
    if not MODEL_LOADED or _model is None:
        raise RuntimeError("Coffee model not loaded")

    image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    cropped_image, crop_info = _crop_to_leaf(image)
    resized = cropped_image.resize(_model.input_size)

    # Equivalent to torchvision transforms.ToTensor() + Normalize(0.5, 0.5) —
    # same preprocessing used at training time (see
    # ai/training/coffee_dataset.py EVAL_TRANSFORMS), reimplemented in numpy
    # so serving doesn't need torchvision as a dependency.
    array = np.asarray(resized, dtype=np.float32) / 255.0
    array = (array - 0.5) / 0.5
    tensor = torch.from_numpy(array).permute(2, 0, 1).unsqueeze(0)  # HWC -> NCHW

    with torch.no_grad():
        logits = _model.model(tensor)
        probs = torch_F.softmax(logits, dim=1)[0].numpy()

    idx = int(np.argmax(probs))
    label, confidence = _model.classes[idx], float(probs[idx])
    probabilities = {cls: float(p) for cls, p in zip(_model.classes, probs)}

    logger.info(
        "Coffee model prediction: %s (%.4f) | all_probs=%s",
        label, confidence, probabilities,
    )

    return label, confidence, {
        "crop_info": crop_info,
        "resized_size": resized.size,
        "probabilities": probabilities,
        "cropped_image": cropped_image,
    }


def predict_coffee(image_bytes: bytes) -> tuple[str, float]:
    """Returns (class_label, confidence). Only call when MODEL_LOADED."""
    label, confidence, _debug = _run_coffee_model(image_bytes)
    return label, confidence


def analyze_coffee_debug(image_bytes: bytes) -> dict:
    """Chạy model PyTorch trực tiếp (KHÔNG qua Gemini fallback/scope-check) và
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
        "crop_method": crop_info.method,
        "crop_box": crop_info.crop_box,
        "cropped_size": crop_info.cropped_size,
        "resized_size": debug["resized_size"],
        "cropped_image_base64": cropped_b64,
    }
