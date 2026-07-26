"""Federated learning (Flower) training for the coffee-leaf disease
classifier — ported from Updated_FED (1).ipynb (cells 25-31). 10 simulated
clients, non-IID data (see coffee_dataset.build_client_partitions), FedAvg,
5 rounds x 20 local epochs/round per client.

Bug fix vs. the notebook: `backend_config` requested a fractional GPU
(`num_gpus=0.1`) per client. On a CPU-only machine Ray sees 0 total GPU
resource, so any task requiring >0 GPU can never be scheduled and the
simulation hangs forever. We only request num_gpus when CUDA is actually
available; the federated run always trains on CPU regardless of
coffee_model.DEVICE (MPS is not safe to share across the multiple concurrent
process-based Ray actors this simulation spawns — that's why centralized
training uses MPS/CUDA/CPU but this script pins CPU).

Usage (agriviet-ai conda env, from repo root):
    python ai/training/train_federated.py
"""

import csv
import json
import logging
import os
import sys
import time
from collections import OrderedDict
from pathlib import Path
from typing import Dict, List

import numpy as np
import torch
from flwr.client import Client, ClientApp, NumPyClient
from flwr.common import Context, Metrics, parameters_to_ndarrays
from flwr.server import ServerApp, ServerAppComponents, ServerConfig
from flwr.server.strategy import FedAvg
from flwr.simulation import run_simulation
from tqdm import tqdm

from coffee_dataset import CLASS_NAMES, NUM_CLIENTS, load_datasets
from coffee_model import Net

TRAINING_DIR = Path(__file__).resolve().parent
ARTIFACTS_DIR = TRAINING_DIR / "artifacts"
CLIENT_LOGS_DIR = TRAINING_DIR / "client_logs"

DEVICE = torch.device("cpu")  # see module docstring — federated sim stays on CPU
NUM_ROUNDS = 5
LOCAL_EPOCHS = 20

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(message)s")


def set_parameters(net, parameters: List[np.ndarray]):
    params_dict = zip(net.state_dict().keys(), parameters)
    state_dict = OrderedDict({k: torch.Tensor(v) for k, v in params_dict})
    net.load_state_dict(state_dict, strict=True)


def get_parameters(net) -> List[np.ndarray]:
    return [val.cpu().numpy() for _, val in net.state_dict().items()]


def train(net, trainloader, epochs: int, client_id=None, round_num=None):
    logger = logging.getLogger(f"client_{client_id}")
    fh = logging.FileHandler(CLIENT_LOGS_DIR / f"client_{client_id}_log.txt")
    fh.setFormatter(logging.Formatter("%(asctime)s - %(message)s"))
    logger.addHandler(fh)
    logger.setLevel(logging.INFO)

    criterion = torch.nn.CrossEntropyLoss()
    optimizer = torch.optim.Adam(net.parameters())
    net.train()
    start_time = time.time()
    for epoch in range(epochs):
        correct, total, epoch_loss = 0, 0, 0.0
        progress_bar = tqdm(
            trainloader,
            desc=f"Client {client_id} R{round_num} E{epoch + 1}",
            leave=False,
            dynamic_ncols=True,
            file=sys.stderr,
        )
        for batch in progress_bar:
            images, labels = batch["img"].to(DEVICE), batch["label"].to(DEVICE)
            optimizer.zero_grad()
            outputs = net(images)
            loss = criterion(outputs, labels)
            loss.backward()
            optimizer.step()

            epoch_loss += loss.item()
            total += labels.size(0)
            correct += (outputs.argmax(1) == labels).sum().item()
            progress_bar.set_postfix(loss=f"{loss.item():.4f}", acc=f"{correct / total:.3f}")

        epoch_loss /= len(trainloader)
        epoch_acc = correct / total
        log_message = f"[Client {client_id} R{round_num} E{epoch + 1}] loss={epoch_loss:.4f}, acc={epoch_acc:.4f}"
        logger.info(log_message)
    logger.info(f"Training took {time.time() - start_time:.2f} seconds")
    logger.removeHandler(fh)
    fh.close()


def test(net, valloader):
    criterion = torch.nn.CrossEntropyLoss()
    net.eval()
    correct, total, loss = 0, 0, 0.0
    with torch.no_grad():
        for batch in valloader:
            images, labels = batch["img"].to(DEVICE), batch["label"].to(DEVICE)
            outputs = net(images)
            loss += criterion(outputs, labels).item()
            total += labels.size(0)
            correct += (torch.max(outputs.data, 1)[1] == labels).sum().item()
    loss /= len(valloader)
    accuracy = correct / total
    return loss, accuracy


class FlowerClient(NumPyClient):
    def __init__(self, client_id, net, trainloader, valloader):
        self.client_id = client_id
        self.net = net
        self.trainloader = trainloader
        self.valloader = valloader

        CLIENT_LOGS_DIR.mkdir(parents=True, exist_ok=True)
        self.csv_path = CLIENT_LOGS_DIR / f"client_{client_id}_times.csv"
        if not self.csv_path.exists():
            with open(self.csv_path, "w", newline="") as f:
                csv.writer(f).writerow(["round", "fit_time_s", "eval_time_s"])

    def get_parameters(self, config):
        return get_parameters(self.net)

    def fit(self, parameters, config):
        rnd = config.get("server_round", -1)
        set_parameters(self.net, parameters)

        t0 = time.time()
        train(self.net, self.trainloader, epochs=LOCAL_EPOCHS, client_id=self.client_id, round_num=rnd)
        fit_time = time.time() - t0

        with open(self.csv_path, "a", newline="") as f:
            csv.writer(f).writerow([rnd, f"{fit_time:.4f}", ""])

        return get_parameters(self.net), len(self.trainloader), {}

    def evaluate(self, parameters, config):
        rnd = config.get("server_round", -1)
        set_parameters(self.net, parameters)

        t0 = time.time()
        loss, accuracy = test(self.net, self.valloader)
        eval_time = time.time() - t0

        with open(self.csv_path, "a", newline="") as f:
            csv.writer(f).writerow([rnd, "", f"{eval_time:.4f}"])

        return float(loss), len(self.valloader), {"accuracy": float(accuracy)}


def client_fn(context: Context) -> Client:
    partition_id = context.node_config["partition-id"]
    print(f"Initializing client {partition_id}", flush=True)
    net = Net(num_classes=len(CLASS_NAMES)).to(DEVICE)
    trainloader, valloader, _ = load_datasets(partition_id=partition_id)
    return FlowerClient(partition_id, net, trainloader, valloader).to_client()


def evaluate_metrics_aggregation_fn(evaluation_results: List[tuple]) -> Dict[str, float]:
    if not evaluation_results:
        return {}
    accuracies = [num_examples * m["accuracy"] for num_examples, m in evaluation_results]
    examples = [num_examples for num_examples, _ in evaluation_results]
    return {"accuracy": sum(accuracies) / sum(examples)}


class SaveModelStrategy(FedAvg):
    """FedAvg that also checkpoints the aggregated global model every round
    and records real per-round loss/accuracy for visualize.py (replacing
    the notebook's np.random-simulated trend plots)."""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.round_history: List[dict] = []
        self.per_client_history: List[dict] = []

    def aggregate_fit(self, rnd, results, failures):
        aggregated_params, agg_metrics = super().aggregate_fit(rnd, results, failures)

        np_weights = parameters_to_ndarrays(aggregated_params)
        model = Net(num_classes=len(CLASS_NAMES)).to(DEVICE)
        set_parameters(model, np_weights)

        ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)
        filename = ARTIFACTS_DIR / f"federated_global_round{rnd}.pth"
        torch.save(model.state_dict(), filename)
        print(f"Saved global model to {filename}")

        return aggregated_params, agg_metrics

    def aggregate_evaluate(self, rnd, results, failures):
        aggregated_loss, agg_metrics = super().aggregate_evaluate(rnd, results, failures)
        self.round_history.append({
            "round": rnd,
            "loss": aggregated_loss,
            "accuracy": agg_metrics.get("accuracy") if agg_metrics else None,
        })
        for client_proxy, evaluate_res in results:
            self.per_client_history.append({
                "round": rnd,
                "client_id": client_proxy.cid,
                "loss": evaluate_res.loss,
                "accuracy": evaluate_res.metrics.get("accuracy"),
            })
        return aggregated_loss, agg_metrics


def main() -> None:
    ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)
    CLIENT_LOGS_DIR.mkdir(parents=True, exist_ok=True)

    strategy = SaveModelStrategy(
        fraction_fit=1.0,
        fraction_evaluate=0.5,
        min_fit_clients=NUM_CLIENTS,
        min_evaluate_clients=5,
        min_available_clients=NUM_CLIENTS,
        evaluate_metrics_aggregation_fn=evaluate_metrics_aggregation_fn,
    )

    def server_fn(context: Context) -> ServerAppComponents:
        config = ServerConfig(num_rounds=NUM_ROUNDS, round_timeout=1800)
        return ServerAppComponents(strategy=strategy, config=config)

    server = ServerApp(server_fn=server_fn)
    client_app = ClientApp(client_fn)

    # See module docstring: no GPU resource request on CPU-only machines, to
    # avoid Ray deadlocking on an unsatisfiable resource requirement.
    client_resources = {"num_cpus": 1}
    if torch.cuda.is_available():
        client_resources["num_gpus"] = 0.1
    backend_config = {"client_resources": client_resources}

    print(f"Using device: {DEVICE}")
    print(f"backend_config: {backend_config}")

    global_start = time.time()
    run_simulation(
        server_app=server,
        client_app=client_app,
        num_supernodes=NUM_CLIENTS,
        backend_config=backend_config,
    )
    total_time = time.time() - global_start
    print(f"Total federated training time: {total_time:.2f}s")

    history_path = ARTIFACTS_DIR / "federated_history.json"
    history_path.write_text(json.dumps({
        "num_rounds": NUM_ROUNDS,
        "num_clients": NUM_CLIENTS,
        "local_epochs": LOCAL_EPOCHS,
        "total_time_s": total_time,
        "round_history": strategy.round_history,
        "per_client_history": strategy.per_client_history,
    }, indent=2))
    print(f"History saved to {history_path}")


if __name__ == "__main__":
    main()
