"""Packages the final federated global model as the production artifact
consumed by ai/app/services/inference.py.

Picks the highest-round federated_global_round*.pth checkpoint under
ai/training/artifacts/ (written by train_federated.py) rather than the
centralized baseline — the federated model is the one this project trains
for production use; train_centralized.py is a comparison baseline only.

Usage (agriviet-ai conda env, from repo root, after train_federated.py):
    python ai/training/export_production_model.py
"""

import json
import shutil
from pathlib import Path

from coffee_dataset import CLASS_NAMES
from coffee_model import IMG_SIZE
from evaluate_federated import latest_checkpoint

TRAINING_DIR = Path(__file__).resolve().parent
MODELS_DIR = TRAINING_DIR.parent / "models"


def main() -> None:
    checkpoint_path = latest_checkpoint()
    print(f"Exporting {checkpoint_path} as the production model...")

    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    model_path = MODELS_DIR / "coffee_disease_v1.pt"
    shutil.copyfile(checkpoint_path, model_path)

    labels_path = MODELS_DIR / "coffee_disease_labels.json"
    labels_path.write_text(json.dumps({
        "classes": CLASS_NAMES,
        "input_size": list(IMG_SIZE),
        "crop_type": "COFFEE",
        "source_dataset": "Combined Coffee Dataset (Kaggle: sahilranmbail/combined-coffee-dataset)",
        "framework": "pytorch",
        "source_checkpoint": checkpoint_path.name,
    }, indent=2))

    old_tflite = MODELS_DIR / "coffee_disease_v1.tflite"
    if old_tflite.exists():
        old_tflite.unlink()
        print(f"Removed stale {old_tflite}")

    print(f"Wrote {model_path}")
    print(f"Wrote {labels_path}")


if __name__ == "__main__":
    main()
