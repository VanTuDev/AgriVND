"""Evaluation of the federated global model — ported from Updated_FED
(1).ipynb (cells 32-39).

Bug fixes vs. the notebook:
  - Cell 32 loaded "Centralized_model1.pth" while claiming to evaluate the
    *federated* global model (copy-paste error) — we always load a
    federated_global_round*.pth checkpoint here.
  - Cell 36 hardcoded "federated_global_round1.pth" (round 1) instead of the
    final round — we pick the checkpoint with the highest round number
    found in ai/training/artifacts/ (round NUM_ROUNDS after a full run).
  - Hardcoded absolute paths (e.g. "/Users/bngbtran/Downloads/...") are
    replaced with paths relative to ai/training/artifacts/.

Usage (agriviet-ai conda env, from repo root, after train_federated.py):
    python ai/training/evaluate_federated.py
"""

import re
from pathlib import Path

import torch
from torch.utils.data import DataLoader

from coffee_dataset import (
    CLASS_NAMES,
    EVAL_TRANSFORMS,
    NUM_CLIENTS,
    build_client_partitions,
    load_datasets,
)
from coffee_model import Net
from visualize import compute_confusion_matrix, save_confusion_matrix_png

TRAINING_DIR = Path(__file__).resolve().parent
ARTIFACTS_DIR = TRAINING_DIR / "artifacts"

DEVICE = torch.device("cpu")
_ROUND_RE = re.compile(r"federated_global_round(\d+)\.pth$")


def latest_checkpoint(artifacts_dir: Path = ARTIFACTS_DIR) -> Path:
    checkpoints = list(artifacts_dir.glob("federated_global_round*.pth"))
    if not checkpoints:
        raise FileNotFoundError(
            f"No federated_global_round*.pth checkpoints under {artifacts_dir} "
            "— run train_federated.py first."
        )
    return max(checkpoints, key=lambda p: int(_ROUND_RE.search(p.name).group(1)))


def load_global_model(checkpoint_path: Path) -> Net:
    model = Net(num_classes=len(CLASS_NAMES)).to(DEVICE)
    model.load_state_dict(torch.load(checkpoint_path, map_location=DEVICE))
    model.eval()
    return model


def build_global_testloader(batch_size: int = 16) -> DataLoader:
    _, test_dataset = build_client_partitions(NUM_CLIENTS)
    return DataLoader(
        test_dataset,
        batch_size=batch_size,
        shuffle=False,
        collate_fn=lambda batch: {
            "img": torch.stack([EVAL_TRANSFORMS(ex["image"]) for ex in batch]),
            "label": torch.tensor([ex["label"] for ex in batch], dtype=torch.long),
        },
    )


def main() -> None:
    checkpoint_path = latest_checkpoint()
    print(f"Evaluating checkpoint: {checkpoint_path}")
    global_model = load_global_model(checkpoint_path)

    testloader_global = build_global_testloader()
    cm_global = compute_confusion_matrix(global_model, testloader_global, DEVICE, desc="Global test set")
    print("Federated Confusion Matrix (global test set):")
    print(cm_global)
    save_confusion_matrix_png(
        cm_global, CLASS_NAMES, f"Federated Global Model — {checkpoint_path.name}",
        ARTIFACTS_DIR / "federated_confusion_matrix_global.png",
    )

    accuracy = float((cm_global.trace()) / cm_global.sum())
    lines = [
        f"Checkpoint: {checkpoint_path.name}",
        f"Classes: {CLASS_NAMES}\n",
        f"Global test accuracy: {accuracy:.4f}\n",
        f"Confusion matrix (rows=true, cols=pred):\n{cm_global}\n",
    ]

    for client_id in range(NUM_CLIENTS):
        print(f"Evaluating Client {client_id}...")
        _, valloader_client, _ = load_datasets(partition_id=client_id)
        cm_client = compute_confusion_matrix(
            global_model, valloader_client, DEVICE, desc=f"Client {client_id} val set"
        )
        print(f"Client {client_id} Confusion Matrix:")
        print(cm_client)
        client_acc = float(cm_client.trace() / cm_client.sum()) if cm_client.sum() else 0.0
        lines.append(f"Client {client_id} val accuracy: {client_acc:.4f}")
        lines.append(f"Client {client_id} confusion matrix:\n{cm_client}\n")
        save_confusion_matrix_png(
            cm_client, CLASS_NAMES, f"Federated Global Model on Client {client_id} val set",
            ARTIFACTS_DIR / f"federated_confusion_matrix_client{client_id}.png",
        )

    results_path = TRAINING_DIR / "results_federated.txt"
    results_path.write_text("\n".join(lines))
    print(f"Results written to {results_path}")


if __name__ == "__main__":
    main()
