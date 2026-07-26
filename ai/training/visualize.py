"""Plotting utilities for the coffee-leaf training pipeline — ported from
Updated_FED (1).ipynb (cells 6, 7, 17/38, 40-42) plus a real-data
replacement for cells 43-45.

The notebook's final two cells generated loss/accuracy "trend" charts from
`np.random`-simulated numbers, not actual training results — misleading if
kept as-is. plot_round_trends() below keeps the same chart (loss + accuracy
per round, federated vs centralized side by side) but reads real numbers
from the history JSON files written by train_centralized.py and
train_federated.py.

All entry points here save PNGs under ai/training/artifacts/ instead of
calling plt.show() (this runs headless, no notebook display).
"""

import glob
import json
import math
from pathlib import Path

import matplotlib

matplotlib.use("Agg")

import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import seaborn as sns
import torch
from sklearn.metrics import confusion_matrix
from tqdm import tqdm

TRAINING_DIR = Path(__file__).resolve().parent
ARTIFACTS_DIR = TRAINING_DIR / "artifacts"
CLIENT_LOGS_DIR = TRAINING_DIR / "client_logs"


def compute_confusion_matrix(net, dataloader, device, desc="Computing Confusion Matrix"):
    net.eval()
    all_preds, all_labels = [], []
    with torch.no_grad():
        for batch in tqdm(dataloader, desc=desc, leave=False):
            images = batch["img"].to(device)
            labels = batch["label"].to(device)
            outputs = net(images)
            _, predicted = torch.max(outputs, 1)
            all_preds.extend(predicted.cpu().numpy())
            all_labels.extend(labels.cpu().numpy())
    return confusion_matrix(all_labels, all_preds)


def save_confusion_matrix_png(cm, class_names, title, save_path):
    plt.figure(figsize=(8, 6))
    sns.heatmap(cm, annot=True, fmt="d", cmap="Blues", xticklabels=class_names, yticklabels=class_names)
    plt.xlabel("Predicted")
    plt.ylabel("True")
    plt.title(title)
    plt.tight_layout()
    plt.savefig(save_path)
    plt.close()
    print(f"Saved {save_path}")


def plot_client_distributions(client_datasets, class_names, save_dir=ARTIFACTS_DIR):
    save_dir = Path(save_dir)
    save_dir.mkdir(parents=True, exist_ok=True)
    num_clients = len(client_datasets)
    total_samples = np.zeros(num_clients)
    label_counts = np.zeros((num_clients, len(class_names)))

    for client_id in range(num_clients):
        client_data = client_datasets[client_id]
        total_samples[client_id] = len(client_data)
        labels, counts = np.unique(client_data["label"], return_counts=True)
        for label, count in zip(labels, counts):
            label_counts[client_id, label] = count

    plt.figure(figsize=(10, 5))
    plt.bar(range(num_clients), total_samples)
    plt.xlabel("Client ID")
    plt.ylabel("Number of Samples")
    plt.title("Total Samples per Client")
    plt.xticks(range(num_clients))
    offset = 0.01 * max(total_samples)
    for i, count in enumerate(total_samples):
        plt.text(i, count + offset, str(int(count)), ha="center")
    plt.tight_layout()
    plt.savefig(save_dir / "total_samples_per_client.png")
    plt.close()

    plt.figure(figsize=(12, 6))
    bottom = np.zeros(num_clients)
    for label_idx, label_name in enumerate(class_names):
        plt.bar(range(num_clients), label_counts[:, label_idx], bottom=bottom, label=label_name)
        bottom += label_counts[:, label_idx]
    for i, total in enumerate(total_samples):
        plt.text(i, total + offset, str(int(total)), ha="center")
    plt.xlabel("Client ID")
    plt.ylabel("Number of Samples")
    plt.title("Label Distribution per Client")
    plt.xticks(range(num_clients))
    plt.legend()
    plt.tight_layout()
    plt.savefig(save_dir / "label_distribution_per_client.png")
    plt.close()
    print(f"Saved client distribution charts to {save_dir}")


def plot_sample_batch(loader, class_names, save_path=ARTIFACTS_DIR / "sample_batch.png"):
    batch = next(iter(loader))
    images, labels = batch["img"], batch["label"]
    images = images * 0.5 + 0.5  # undo Normalize((0.5,),(0.5,))
    images = images.cpu().permute(0, 2, 3, 1).numpy()

    n_images = images.shape[0]
    n_cols = 8
    n_rows = math.ceil(n_images / n_cols)
    fig, axs = plt.subplots(n_rows, n_cols, figsize=(n_cols * 1.5, n_rows * 1.5))
    axs = np.atleast_1d(axs).flatten()

    for i, ax in enumerate(axs):
        if i < n_images:
            ax.imshow(images[i])
            ax.set_title(class_names[labels[i].item()], fontsize=8)
        ax.axis("off")

    plt.tight_layout()
    Path(save_path).parent.mkdir(parents=True, exist_ok=True)
    plt.savefig(save_path)
    plt.close()
    print(f"Saved {save_path}")


def plot_client_timing(client_logs_dir=CLIENT_LOGS_DIR, save_dir=ARTIFACTS_DIR):
    """Real fit/eval time per client, read from the CSVs FlowerClient writes
    during train_federated.py — notebook cells 40-42."""
    save_dir = Path(save_dir)
    paths = glob.glob(str(client_logs_dir / "client_*_times.csv"))
    if not paths:
        print(f"No client timing CSVs found under {client_logs_dir} — skipping.")
        return

    frames = []
    for path in paths:
        df = pd.read_csv(path)
        client_id = int(Path(path).stem.split("_")[1])
        df["client_id"] = client_id
        frames.append(df)
    df = pd.concat(frames, ignore_index=True)
    df = df[["round", "fit_time_s", "eval_time_s", "client_id"]]
    df["fit_time_s"] = pd.to_numeric(df["fit_time_s"], errors="coerce")
    df["eval_time_s"] = pd.to_numeric(df["eval_time_s"], errors="coerce")
    df = df.dropna(axis=0, how="all", subset=["fit_time_s", "eval_time_s"])

    avg_fit = df.groupby("client_id")["fit_time_s"].mean()
    plt.figure(figsize=(8, 4))
    avg_fit.plot(kind="bar", color="skyblue")
    plt.title("Average Fit Time per Client")
    plt.xlabel("Client ID")
    plt.ylabel("Fit Time (s)")
    plt.tight_layout()
    plt.savefig(save_dir / "avg_fit_time_per_client.png")
    plt.close()

    avg_eval = df.groupby("client_id")["eval_time_s"].mean()
    plt.figure(figsize=(8, 4))
    avg_eval.plot(kind="bar", color="orange")
    plt.title("Average Eval Time per Client")
    plt.xlabel("Client ID")
    plt.ylabel("Eval Time (s)")
    plt.tight_layout()
    plt.savefig(save_dir / "avg_eval_time_per_client.png")
    plt.close()
    print(f"Saved client timing charts to {save_dir}")


def plot_per_client_round_trends(federated_history: dict, save_dir=ARTIFACTS_DIR):
    """Real per-client loss/accuracy across rounds — replaces notebook cell
    43-44's np.random-simulated version with strategy.per_client_history
    (only clients actually sampled for evaluation that round appear, since
    the federated strategy uses fraction_evaluate=0.5)."""
    save_dir = Path(save_dir)
    entries = federated_history.get("per_client_history", [])
    if not entries:
        print("No per-client history found — skipping per-client trend chart.")
        return

    by_client: dict = {}
    for e in entries:
        by_client.setdefault(e["client_id"], []).append(e)
    for cid in by_client:
        by_client[cid].sort(key=lambda e: e["round"])

    client_ids = sorted(by_client)
    num_cols = 3
    num_rows = math.ceil(len(client_ids) / num_cols)
    fig, axes = plt.subplots(nrows=num_rows, ncols=num_cols, figsize=(15, num_rows * 4))
    axes = np.atleast_1d(axes).flatten()

    for cid, ax in zip(client_ids, axes):
        rounds = [e["round"] for e in by_client[cid]]
        losses = [e["loss"] for e in by_client[cid]]
        accuracies = [e["accuracy"] for e in by_client[cid]]
        ax.plot(rounds, losses, marker="o", color="red", label="Loss")
        ax.plot(rounds, accuracies, marker="o", color="blue", label="Accuracy")
        ax.set_title(f"Client {cid}")
        ax.set_xlabel("Round")
        ax.set_ylabel("Metric Value")
        ax.legend()
        ax.grid(True)

    for i in range(len(client_ids), len(axes)):
        fig.delaxes(axes[i])

    plt.suptitle("Client Performance Trends Over Training Rounds (real data)", fontsize=16)
    plt.tight_layout(rect=[0, 0.03, 1, 0.95])
    save_dir.mkdir(parents=True, exist_ok=True)
    plt.savefig(save_dir / "per_client_round_trends.png")
    plt.close()
    print(f"Saved {save_dir / 'per_client_round_trends.png'}")


def plot_round_trends(federated_history: dict, centralized_history: dict, save_dir=ARTIFACTS_DIR):
    """Federated (per round) vs. centralized (per epoch) loss/accuracy —
    real-data replacement for notebook cell 45's np.random simulation."""
    save_dir = Path(save_dir)
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(14, 6))

    fed_rounds = [e["round"] for e in federated_history.get("round_history", [])]
    fed_loss = [e["loss"] for e in federated_history.get("round_history", [])]
    fed_acc = [e["accuracy"] for e in federated_history.get("round_history", [])]
    ax1.plot(fed_rounds, fed_loss, marker="o", color="red", label="Loss")
    ax1.plot(fed_rounds, fed_acc, marker="o", color="blue", label="Accuracy")
    ax1.set_title("Federated Model Performance (per round, real)")
    ax1.set_xlabel("Round")
    ax1.set_ylabel("Metric Value")
    ax1.legend()
    ax1.grid(True)

    cent_history = centralized_history.get("history", {})
    cent_epochs = list(range(1, len(cent_history.get("val_loss", [])) + 1))
    ax2.plot(cent_epochs, cent_history.get("val_loss", []), marker="o", color="red", label="Val Loss")
    ax2.plot(cent_epochs, cent_history.get("val_acc", []), marker="o", color="blue", label="Val Accuracy")
    ax2.set_title("Centralized Model Performance (per epoch, real)")
    ax2.set_xlabel("Epoch")
    ax2.set_ylabel("Metric Value")
    ax2.legend()
    ax2.grid(True)

    plt.suptitle("Federated vs Centralized Model Performance (real results)", fontsize=16)
    plt.tight_layout(rect=[0, 0, 1, 0.95])
    save_dir.mkdir(parents=True, exist_ok=True)
    plt.savefig(save_dir / "federated_vs_centralized_trends.png")
    plt.close()
    print(f"Saved {save_dir / 'federated_vs_centralized_trends.png'}")


def main() -> None:
    """Regenerates every chart this module knows how to make, from whatever
    artifacts already exist under ai/training/artifacts/ and
    ai/training/client_logs/ — run after train_centralized.py and/or
    train_federated.py."""
    from coffee_dataset import CLASS_NAMES, NUM_CLIENTS, build_client_partitions, load_datasets

    client_datasets, _test_dataset = build_client_partitions(NUM_CLIENTS)
    plot_client_distributions(client_datasets, CLASS_NAMES)

    trainloader, _val, _test = load_datasets(partition_id=0)
    plot_sample_batch(trainloader, CLASS_NAMES)

    plot_client_timing()

    federated_history_path = ARTIFACTS_DIR / "federated_history.json"
    centralized_history_path = ARTIFACTS_DIR / "centralized_history.json"
    if federated_history_path.exists():
        federated_history = json.loads(federated_history_path.read_text())
        plot_per_client_round_trends(federated_history)
        centralized_history = (
            json.loads(centralized_history_path.read_text()) if centralized_history_path.exists() else {}
        )
        plot_round_trends(federated_history, centralized_history)
    else:
        print(f"{federated_history_path} not found — run train_federated.py first for round trend charts.")


if __name__ == "__main__":
    main()
