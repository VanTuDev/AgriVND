"""Single-image inference CLI for the coffee-leaf classifier — ported from
Updated_FED (1).ipynb (cells 21/34, merged into one). Uses the same
deterministic Resize+CenterCrop+Normalize transform as evaluate_federated.py
(no random augmentation at inference time, unlike the notebook's cell 21
which reused the *training* transform by mistake).

Usage:
    python ai/training/predict_cli.py --image path/to/leaf.jpg
    python ai/training/predict_cli.py --image path/to/leaf.jpg --model ai/training/artifacts/federated_global_round5.pth

Without --image, falls back to a tkinter file-picker dialog (cell 22/34's
manual workflow) — only works on a machine with a display.
"""

import argparse
from pathlib import Path

import torch
import torch.nn.functional as F
from PIL import Image
from torchvision import transforms

from coffee_dataset import CLASS_NAMES
from coffee_model import Net

TRAINING_DIR = Path(__file__).resolve().parent
DEFAULT_MODEL = TRAINING_DIR.parent / "models" / "coffee_disease_v1.pt"
DEVICE = torch.device("cpu")

INFERENCE_TRANSFORMS = transforms.Compose([
    transforms.Resize((140, 140)),
    transforms.CenterCrop((128, 128)),
    transforms.ToTensor(),
    transforms.Normalize((0.5, 0.5, 0.5), (0.5, 0.5, 0.5)),
])

CONFIDENCE_THRESHOLD = 0.6


def pick_image_via_dialog() -> str:
    from tkinter import Tk
    from tkinter.filedialog import askopenfilename

    Tk().withdraw()
    image_path = askopenfilename(
        title="Select an image",
        filetypes=[("Image files", "*.jpg *.jpeg *.png *.bmp")],
    )
    if image_path == "":
        raise SystemExit("No image selected!")
    return image_path


def predict(model: Net, image_path: str) -> tuple[str, float, dict]:
    image = Image.open(image_path).convert("RGB")
    image_tensor = INFERENCE_TRANSFORMS(image).unsqueeze(0).to(DEVICE)

    with torch.no_grad():
        output = model(image_tensor)
        probabilities = F.softmax(output, dim=1)[0]
        confidence, predicted_idx = torch.max(probabilities, dim=0)

    probs = {cls: float(p) for cls, p in zip(CLASS_NAMES, probabilities.tolist())}
    return CLASS_NAMES[predicted_idx.item()], float(confidence.item()), probs


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--image", help="Path to the image file (opens a file picker if omitted)")
    parser.add_argument("--model", default=str(DEFAULT_MODEL), help="Path to a .pt/.pth state_dict")
    args = parser.parse_args()

    model_path = Path(args.model)
    if not model_path.exists():
        raise SystemExit(f"Model not found: {model_path}")

    model = Net(num_classes=len(CLASS_NAMES)).to(DEVICE)
    model.load_state_dict(torch.load(model_path, map_location=DEVICE))
    model.eval()

    image_path = args.image or pick_image_via_dialog()
    label, confidence, probs = predict(model, image_path)

    if confidence < CONFIDENCE_THRESHOLD:
        print(f"This image does not belong to the coffee leaf dataset! (top confidence {confidence:.2%} < {CONFIDENCE_THRESHOLD:.0%})")
    else:
        print(f"Predicted class: {label}")
        print(f"Confidence: {confidence:.2%}")
    print("Class probabilities:", {k: round(v, 4) for k, v in probs.items()})


if __name__ == "__main__":
    main()
