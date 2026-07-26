"""Centralized training baseline for the coffee-leaf disease classifier —
ported from Updated_FED (1).ipynb (cells 14-20). Trains the small from-
scratch CNN (coffee_model.Net) on the full dataset (no federation), prints a
confusion matrix, and writes artifacts under ai/training/artifacts/.

This is a baseline for comparison against the federated run (see
train_federated.py) — it is NOT what ai/app/services/inference.py serves;
that comes from export_production_model.py, which packages the federated
global model instead.

Usage (agriviet-ai conda env, from repo root):
    python ai/training/train_centralized.py
"""

import json
import time
from pathlib import Path

import numpy as np
import torch
import torch.nn as nn
import torch.optim as optim
from torch.optim.lr_scheduler import StepLR
from tqdm import tqdm

from coffee_dataset import CLASS_NAMES, load_centralized_datasets
from coffee_model import DEVICE, Net
from visualize import compute_confusion_matrix, save_confusion_matrix_png

TRAINING_DIR = Path(__file__).resolve().parent
ARTIFACTS_DIR = TRAINING_DIR / "artifacts"

NUM_EPOCHS = 5


def train_one_epoch(net, trainloader, optimizer, criterion, device):
    net.train()
    running_loss = 0.0
    correct = 0
    total = 0

    for batch in tqdm(trainloader, desc="Training", leave=False):
        images, labels = batch["img"].to(device), batch["label"].to(device)
        optimizer.zero_grad()
        outputs = net(images)
        loss = criterion(outputs, labels)
        loss.backward()
        optimizer.step()

        batch_size = labels.size(0)
        running_loss += loss.item() * batch_size
        total += batch_size
        correct += (torch.max(outputs, 1)[1] == labels).sum().item()

    return running_loss / total, correct / total


def evaluate(net, dataloader, criterion, device, phase="Validation"):
    net.eval()
    running_loss = 0.0
    correct = 0
    total = 0
    with torch.no_grad():
        for batch in tqdm(dataloader, desc=phase, leave=False):
            images, labels = batch["img"].to(device), batch["label"].to(device)
            outputs = net(images)
            loss = criterion(outputs, labels)
            batch_size = labels.size(0)
            running_loss += loss.item() * batch_size
            total += batch_size
            correct += (torch.max(outputs, 1)[1] == labels).sum().item()
    return running_loss / total, correct / total


def main_training_loop(net, trainloader, valloader, testloader, num_epochs, device):
    criterion = nn.CrossEntropyLoss()
    optimizer = optim.Adam(net.parameters(), lr=0.001, weight_decay=1e-4)
    scheduler = StepLR(optimizer, step_size=10, gamma=0.1)

    history = {"train_loss": [], "train_acc": [], "val_loss": [], "val_acc": []}

    for epoch in range(num_epochs):
        print(f"\nEpoch {epoch + 1}/{num_epochs}:")
        train_loss, train_acc = train_one_epoch(net, trainloader, optimizer, criterion, device)
        print(f"  Train Loss: {train_loss:.4f}, Train Accuracy: {train_acc:.4f}")

        val_loss, val_acc = evaluate(net, valloader, criterion, device, phase="Validation")
        print(f"  Val Loss:   {val_loss:.4f}, Val Accuracy:   {val_acc:.4f}")

        history["train_loss"].append(train_loss)
        history["train_acc"].append(train_acc)
        history["val_loss"].append(val_loss)
        history["val_acc"].append(val_acc)

        scheduler.step()

    test_loss, test_acc = evaluate(net, testloader, criterion, device, phase="Testing")
    print(f"\nFinal Test Performance:\n  Loss: {test_loss:.4f}, Accuracy: {test_acc:.4f}")
    return history, test_loss, test_acc


def main() -> None:
    ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)
    print(f"Training on {DEVICE}")

    trainloader, valloader, testloader = load_centralized_datasets()

    net = Net(num_classes=len(CLASS_NAMES)).to(DEVICE)

    start = time.time()
    history, test_loss, test_acc = main_training_loop(
        net, trainloader, valloader, testloader, NUM_EPOCHS, DEVICE
    )
    total_time = time.time() - start
    print(f"\nTotal centralized training time: {total_time:.2f}s")

    cm = compute_confusion_matrix(net, testloader, DEVICE)
    print("Confusion Matrix:")
    print(cm)
    save_confusion_matrix_png(
        cm, CLASS_NAMES, "Centralized Model Confusion Matrix",
        ARTIFACTS_DIR / "centralized_confusion_matrix.png",
    )

    model_path = ARTIFACTS_DIR / "centralized_model.pth"
    torch.save(net.state_dict(), model_path)
    print(f"Model saved to {model_path}")

    history_path = ARTIFACTS_DIR / "centralized_history.json"
    history_path.write_text(json.dumps({
        "epochs": NUM_EPOCHS,
        "history": history,
        "test_loss": test_loss,
        "test_accuracy": test_acc,
        "total_time_s": total_time,
        "confusion_matrix": cm.tolist(),
        "class_names": CLASS_NAMES,
    }, indent=2))
    print(f"History saved to {history_path}")

    results_path = TRAINING_DIR / "results_centralized.txt"
    results_path.write_text(
        f"Classes: {CLASS_NAMES}\n\n"
        f"Final Test Loss: {test_loss:.4f}\nFinal Test Accuracy: {test_acc:.4f}\n\n"
        f"Confusion matrix (rows=true, cols=pred):\n{np.array2string(cm)}\n"
    )
    print(f"Results written to {results_path}")


if __name__ == "__main__":
    main()
