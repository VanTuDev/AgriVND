"""Download (or locate) the JMuBEN coffee-leaf dataset and split it into
train/val/test folders for train_coffee_classifier.py.

Usage (from repo root, in the `agriviet-ai` conda env):
    python ai/training/prepare_data.py

Dataset acquisition, in order of preference:
1. `ai/training/data_raw/` already contains the 5 class folders -> skip download.
2. A zip file sits at `ai/training/data_raw/*.zip` -> just extract it.
3. Otherwise try `kaggle datasets download` (needs KAGGLE_API_TOKEN env var or
   ~/.kaggle/access_token, per Kaggle's own CLI docs).

Output: ai/training/data/{train,val,test}/<class>/*.jpg (stratified 80/10/10,
seeded). Both data_raw/ and data/ are gitignored.
"""

import os
import random
import shutil
import subprocess
import sys
import zipfile
from pathlib import Path

TRAINING_DIR = Path(__file__).resolve().parent
RAW_DIR = TRAINING_DIR / "data_raw"
SPLIT_DIR = TRAINING_DIR / "data"
KAGGLE_SLUG = "noamaanabdulazeem/jmuben-coffee-dataset"

CLASS_NAMES = ["Cerscospora", "Healthy", "Leaf rust", "Miner", "Phoma"]
IMAGE_EXTS = {".jpg", ".jpeg", ".png"}
SPLIT_RATIOS = {"train": 0.8, "val": 0.1, "test": 0.1}
SEED = 42


def find_class_dirs(root: Path, max_depth: int = 3) -> dict[str, Path]:
    """Search `root` for a directory per class name (case-insensitive), bounded
    to `max_depth` levels — avoids walking into the (large) image folders
    themselves once all 5 class dirs are found."""
    found: dict[str, Path] = {}
    if not root.exists():
        return found

    root_depth = len(root.parts)
    for dirpath, dirnames, _filenames in os.walk(root):
        if len(found) == len(CLASS_NAMES):
            break
        depth = len(Path(dirpath).parts) - root_depth
        if depth >= max_depth:
            dirnames[:] = []  # don't descend further
            continue
        matched = []
        for dirname in dirnames:
            for name in CLASS_NAMES:
                if dirname.strip().lower() == name.lower() and name not in found:
                    found[name] = Path(dirpath) / dirname
                    matched.append(dirname)  # don't descend into class dirs
        dirnames[:] = [d for d in dirnames if d not in matched]
    return found


def download_dataset() -> None:
    RAW_DIR.mkdir(parents=True, exist_ok=True)

    zips = list(RAW_DIR.glob("*.zip"))
    if zips:
        print(f"Found existing zip {zips[0].name}, extracting...")
        with zipfile.ZipFile(zips[0]) as zf:
            zf.extractall(RAW_DIR)
        return

    print(f"No dataset found under {RAW_DIR}, trying `kaggle` CLI download...")
    try:
        subprocess.run(
            [
                "kaggle",
                "datasets",
                "download",
                "-d",
                KAGGLE_SLUG,
                "-p",
                str(RAW_DIR),
                "--unzip",
            ],
            check=True,
        )
    except (FileNotFoundError, subprocess.CalledProcessError) as exc:
        print(
            f"\nAutomated download failed ({exc}).\n"
            f"Please download the dataset manually from:\n"
            f"  https://www.kaggle.com/datasets/{KAGGLE_SLUG}\n"
            f"and place the zip file at: {RAW_DIR}\\<any-name>.zip\n"
            f"then re-run this script.",
            file=sys.stderr,
        )
        sys.exit(1)


def split_dataset(class_dirs: dict[str, Path]) -> None:
    rng = random.Random(SEED)

    if SPLIT_DIR.exists():
        shutil.rmtree(SPLIT_DIR)

    for split in SPLIT_RATIOS:
        for name in CLASS_NAMES:
            (SPLIT_DIR / split / name).mkdir(parents=True, exist_ok=True)

    print(f"{'class':<15} {'total':>7} {'train':>7} {'val':>7} {'test':>7}")
    for name, src_dir in class_dirs.items():
        images = sorted(
            p for p in src_dir.iterdir() if p.suffix.lower() in IMAGE_EXTS
        )
        rng.shuffle(images)

        n = len(images)
        n_train = int(n * SPLIT_RATIOS["train"])
        n_val = int(n * SPLIT_RATIOS["val"])
        splits = {
            "train": images[:n_train],
            "val": images[n_train : n_train + n_val],
            "test": images[n_train + n_val :],
        }

        for split, files in splits.items():
            dest_dir = SPLIT_DIR / split / name
            for f in files:
                shutil.copy2(f, dest_dir / f.name)

        print(
            f"{name:<15} {n:>7} {len(splits['train']):>7} "
            f"{len(splits['val']):>7} {len(splits['test']):>7}"
        )


def main() -> None:
    class_dirs = find_class_dirs(RAW_DIR)
    if len(class_dirs) < len(CLASS_NAMES):
        download_dataset()
        class_dirs = find_class_dirs(RAW_DIR)

    missing = set(CLASS_NAMES) - set(class_dirs)
    if missing:
        print(f"Missing class folders after download/extract: {missing}", file=sys.stderr)
        sys.exit(1)

    split_dataset(class_dirs)
    print(f"\nDone. Split data written to {SPLIT_DIR}")


if __name__ == "__main__":
    main()
