"""Dataset loading and non-IID client partitioning for the coffee-leaf
classifier, ported from Updated_FED (1).ipynb (cells 2-4, 9-13).

The client partitioning (build_client_partitions) is randomized in the
original notebook (np.random.dirichlet / shuffle / choice with no seed) —
harmless there since cell 4 runs once per notebook session and every later
cell reuses the same in-memory `client_datasets`. Split across separate
scripts (train_federated.py now, evaluate_federated.py later) that same
randomness would silently hand evaluate_federated.py a *different* partition
than what each client actually trained on. We seed it (PARTITION_SEED) so
every process that calls build_client_partitions() gets byte-for-byte the
same client_datasets / test_dataset — the partitioning *algorithm* itself,
including its quirks, is unchanged from the notebook.
"""

import os
import time

import kagglehub
import numpy as np
import torch
import torchvision.transforms as transforms
from datasets import load_dataset
from torch.utils.data import DataLoader

CLASS_NAMES = ["Cerscospora", "Healthy", "Leaf rust", "Miner", "Phoma"]

NUM_CLIENTS = 10
BATCH_SIZE = 16
PARTITION_SEED = 42

TRAIN_TRANSFORMS = transforms.Compose([
    transforms.Resize((140, 140)),            # First, enlarge the images slightly.
    transforms.RandomCrop((128, 128)),          # Then crop to the size used for training.
    transforms.RandomHorizontalFlip(),          # Randomly flip images.
    transforms.RandomRotation(10),              # Random rotations up to 10 degrees.
    # Stronger than the notebook's original (brightness/contrast/saturation
    # 0.2, hue 0.1). A real farmer photo shot in direct sunlight (see
    # ai/Downloads/123.jpeg — misclassified "Phoma" as "Healthy" 96%+
    # confident) shifts leaf-lesion color further than 0.1 hue and 0.2
    # brightness/contrast ever produced during training — the model had
    # essentially never seen that hue range labeled as diseased. Widening
    # this makes training see a much larger slice of the hue/exposure space
    # per disease class, at the cost of noisier/less realistic individual
    # samples.
    transforms.ColorJitter(brightness=0.35, contrast=0.35, saturation=0.4, hue=0.3),
    transforms.ToTensor(),
    transforms.Normalize((0.5, 0.5, 0.5), (0.5, 0.5, 0.5)),
])

# Deterministic (no augmentation) transform used for the *global* test
# evaluation of the federated model — notebook cell 37.
EVAL_TRANSFORMS = transforms.Compose([
    transforms.Resize((128, 128)),
    transforms.ToTensor(),
    transforms.Normalize((0.5, 0.5, 0.5), (0.5, 0.5, 0.5)),
])


def resolve_data_dir() -> str:
    """Downloads via kagglehub if not already cached (reuses local cache
    otherwise) — same call as notebook cell 2."""
    path = kagglehub.dataset_download("sahilranmbail/combined-coffee-dataset")
    return os.path.join(path, "Updated_JMuBEN")


def load_full_dataset():
    data_dir = resolve_data_dir()
    dataset = load_dataset("imagefolder", data_dir=data_dir)
    return dataset["train"]


def _collate_fn(batch):
    images = [TRAIN_TRANSFORMS(example["image"]) for example in batch]
    labels = [example["label"] for example in batch]
    return {"img": torch.stack(images), "label": torch.tensor(labels, dtype=torch.long)}


_partition_cache: dict = {}


def build_client_partitions(num_clients: int = NUM_CLIENTS, seed: int = PARTITION_SEED):
    """Non-IID split into `num_clients` client datasets + a held-out global
    test set. Ported verbatim from notebook cell 4: each client first gets
    one seed example per class, then the remainder is spread across clients
    via a per-class Dirichlet(alpha=10) distribution, with per-client target
    sizes staggered by 300 samples each. Cached per (num_clients, seed) so
    repeated calls within one process return the identical split; the
    seeding here is scoped to this function only (global numpy random state
    is restored afterwards) so it doesn't affect unrelated randomness
    elsewhere (e.g. FedAvg client sampling)."""
    key = (num_clients, seed)
    if key in _partition_cache:
        return _partition_cache[key]

    rng_state = np.random.get_state()
    np.random.seed(seed)
    try:
        full_dataset = load_full_dataset()
        train_val_test_split = full_dataset.train_test_split(test_size=0.2, seed=42)
        train_val_dataset = train_val_test_split["train"]
        test_dataset = train_val_test_split["test"]

        labels = np.array(train_val_dataset["label"])
        num_classes = len(np.unique(labels))

        client_indices = [[] for _ in range(num_clients)]
        all_seed_indices = []
        for c in range(num_classes):
            class_indices = np.where(labels == c)[0]
            if len(class_indices) < num_clients:
                raise ValueError(f"Class {c} has fewer than {num_clients} samples.")
            np.random.shuffle(class_indices)
            seed_indices_c = class_indices[:num_clients]
            all_seed_indices.extend(seed_indices_c)
            for client_id in range(num_clients):
                client_indices[client_id].append(seed_indices_c[client_id])

        remaining_indices = np.setdiff1d(np.arange(len(train_val_dataset)), all_seed_indices)
        remaining_dataset = train_val_dataset.select(remaining_indices)
        remaining_labels = np.array(remaining_dataset["label"])

        total_available = len(train_val_dataset)
        base_size = total_available // num_clients - 1500
        target_sizes = [base_size + 300 * i for i in range(num_clients)]
        total_target = sum(target_sizes)
        if total_target != total_available:
            target_sizes[-1] += total_available - total_target

        alpha = 10.0
        label_distributions = np.random.dirichlet([alpha] * num_clients, size=num_classes)

        client_remaining_indices = [[] for _ in range(num_clients)]
        for c in range(num_classes):
            class_indices = np.where(remaining_labels == c)[0]
            np.random.shuffle(class_indices)
            proportions = label_distributions[c]
            class_counts = [int(proportions[client_id] * len(class_indices)) for client_id in range(num_clients)]
            for client_id in range(num_clients):
                max_for_client = target_sizes[client_id] - num_classes - len(client_remaining_indices[client_id])
                class_counts[client_id] = min(class_counts[client_id], max_for_client)
            remaining_class_samples = len(class_indices) - sum(class_counts)
            if remaining_class_samples > 0:
                available_clients = [i for i in range(num_clients) if len(client_remaining_indices[i]) + num_classes < target_sizes[i]]
                if available_clients:
                    for i in np.random.choice(available_clients, min(remaining_class_samples, len(available_clients)), replace=False):
                        class_counts[i] += 1
            split_points = np.cumsum(class_counts).astype(int)
            split_points = np.insert(split_points, 0, 0)
            for client_id in range(num_clients):
                start = split_points[client_id]
                end = split_points[client_id + 1]
                client_remaining_indices[client_id].extend(class_indices[start:end])

        client_datasets = []
        extra_indices = np.array([], dtype=int)
        for client_id in range(num_clients):
            client_data_indices = np.concatenate([client_indices[client_id], client_remaining_indices[client_id]])
            if len(client_data_indices) > target_sizes[client_id]:
                client_data_indices = np.random.choice(client_data_indices, target_sizes[client_id], replace=False)
            elif len(client_data_indices) < target_sizes[client_id]:
                extra_needed = target_sizes[client_id] - len(client_data_indices)
                available_indices = np.setdiff1d(np.arange(len(train_val_dataset)), client_data_indices)
                extra_indices = np.random.choice(available_indices, min(extra_needed, len(available_indices)), replace=False)
            client_data_indices = np.concatenate([client_data_indices, extra_indices]).astype(int)
            client_datasets.append(train_val_dataset.select(client_data_indices))
    finally:
        np.random.set_state(rng_state)

    _partition_cache[key] = (client_datasets, test_dataset)
    return client_datasets, test_dataset


def load_datasets(partition_id: int, num_clients: int = NUM_CLIENTS, batch_size: int = BATCH_SIZE):
    """Per-client train/val loaders + the shared global test loader — notebook
    cell 4's load_datasets(). Kept single-process (num_workers=0) since this
    runs inside a Ray simulation actor in train_federated.py."""
    client_datasets, test_dataset = build_client_partitions(num_clients)

    print(f"Loading dataset for client {partition_id}, size: {len(client_datasets[partition_id])}", flush=True)
    start_time = time.time()
    partition = client_datasets[partition_id]
    partition_train_test = partition.train_test_split(test_size=0.2, seed=42)
    train_dataset = partition_train_test["train"]
    val_dataset = partition_train_test["test"]

    trainloader = DataLoader(train_dataset, batch_size=batch_size, shuffle=True, collate_fn=_collate_fn, num_workers=0)
    valloader = DataLoader(val_dataset, batch_size=batch_size, shuffle=False, collate_fn=_collate_fn, num_workers=0)
    testloader = DataLoader(test_dataset, batch_size=batch_size, shuffle=False, collate_fn=_collate_fn, num_workers=0)

    print(f"Trainloader for client {partition_id} has {len(trainloader)} batches", flush=True)
    print(f"Data loading took {time.time() - start_time:.2f} seconds", flush=True)
    return trainloader, valloader, testloader


def load_centralized_datasets(batch_size: int = BATCH_SIZE):
    """Train/val/test loaders for the centralized run — notebook cells 9-13.
    Uses the same full_dataset.train_test_split(seed=42) as the federated
    global test set, so both pipelines evaluate on the same held-out rows."""
    full_dataset = load_full_dataset()
    split1 = full_dataset.train_test_split(test_size=0.2, seed=42)
    combined_train_dataset = split1["train"]
    test_dataset = split1["test"]

    split2 = combined_train_dataset.train_test_split(test_size=0.2, seed=42)
    train_dataset = split2["train"]
    val_dataset = split2["test"]

    print("Centralized dataset sizes:")
    print("Train:", len(train_dataset))
    print("Validation:", len(val_dataset))
    print("Test:", len(test_dataset))

    trainloader = DataLoader(train_dataset, batch_size=batch_size, shuffle=True, collate_fn=_collate_fn)
    valloader = DataLoader(val_dataset, batch_size=batch_size, shuffle=False, collate_fn=_collate_fn)
    testloader = DataLoader(test_dataset, batch_size=batch_size, shuffle=False, collate_fn=_collate_fn)
    return trainloader, valloader, testloader
