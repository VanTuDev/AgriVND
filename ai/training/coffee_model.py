"""Shared CNN architecture for the coffee-leaf disease classifier, used by
both the centralized and federated training scripts (and by
ai/app/services/inference.py at serving time).

Ported as-is from Updated_FED (1).ipynb (cell 8) — a small 2-conv-layer net
trained from scratch on 128x128 crops, not a transfer-learning model.
"""

import torch
import torch.nn as nn
import torch.nn.functional as F

IMG_SIZE = (128, 128)

# cuda > mps > cpu. mps is safe here because centralized training runs as a
# single process; the federated simulation (train_federated.py) forces CPU
# instead, since Ray spawns multiple concurrent client processes and the
# Metal backend isn't safe to share across processes.
DEVICE = torch.device(
    "cuda" if torch.cuda.is_available()
    else "mps" if torch.backends.mps.is_available()
    else "cpu"
)


class Net(nn.Module):
    def __init__(self, num_classes: int = 5):
        super().__init__()
        self.conv1 = nn.Conv2d(3, 6, 5)
        self.pool = nn.MaxPool2d(2, 2)
        self.conv2 = nn.Conv2d(6, 16, 5)
        # 128x128 -> (124->62) conv/pool -> (58->29) conv/pool gives 16x29x29
        self.fc1 = nn.Linear(16 * 29 * 29, 120)
        self.fc2 = nn.Linear(120, 84)
        self.fc3 = nn.Linear(84, num_classes)

    def forward(self, x):
        x = self.pool(F.relu(self.conv1(x)))
        x = self.pool(F.relu(self.conv2(x)))
        x = x.view(x.size(0), 16 * 29 * 29)
        x = F.relu(self.fc1(x))
        x = F.relu(self.fc2(x))
        x = self.fc3(x)
        return x
