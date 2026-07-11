"""TFLite inference for the coffee-leaf disease classifier ("Đường 2").

Trained from the JMuBEN Kaggle dataset via ai/training/train_coffee_classifier.py
(MobileNetV2 transfer learning, 128x128 input, 5 classes). Runs before the
Vision LLM (services/llm_vision.py) for crop_type=COFFEE; the router falls
back to Gemini when confidence is low or the model isn't loaded. No mock
results — if the model file is missing, TFLITE_LOADED stays False and the
router transparently uses Gemini only, same as before this module existed.
"""

import io
import json
import logging
from dataclasses import dataclass
from pathlib import Path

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


def predict_coffee(image_bytes: bytes) -> tuple[str, float]:
    """Returns (class_label, confidence). Only call when TFLITE_LOADED."""
    if not TFLITE_LOADED or _model is None:
        raise RuntimeError("Coffee TFLite model not loaded")

    image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    image = image.resize(_model.input_size)
    array = np.asarray(image, dtype=_model.input_dtype)[np.newaxis, ...]

    _model.interpreter.set_tensor(_model.input_index, array)
    _model.interpreter.invoke()
    probs = _model.interpreter.get_tensor(_model.output_index)[0]

    idx = int(np.argmax(probs))
    return _model.classes[idx], float(probs[idx])
