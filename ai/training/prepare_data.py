"""Download (or locate) the Combined Coffee Dataset (Kaggle) and split it
into train/val/test folders for train_coffee_classifier.py.

Usage (from repo root, in the `agriviet-ai` conda env):
    python ai/training/prepare_data.py

Dataset acquisition, in order of preference:
1. `ai/training/data_raw/` already contains class folders -> skip download.
2. A zip file sits at `ai/training/data_raw/*.zip` -> just extract it.
3. Otherwise try `kaggle datasets download` (needs KAGGLE_API_TOKEN env var or
   ~/.kaggle/access_token, per Kaggle's own CLI docs).

Class names/folders are auto-detected (not hardcoded) — this dataset's
category folders differ from the previous JMuBEN dataset, and each Kaggle
coffee-leaf dataset tends to name/organize classes differently.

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
KAGGLE_SLUG = "sahilranmbail/combined-coffee-dataset"

IMAGE_EXTS = {".jpg", ".jpeg", ".png"}
SPLIT_RATIOS = {"train": 0.8, "val": 0.1, "test": 0.1}
SEED = 42
MIN_IMAGES_PER_CLASS = 20  # bỏ qua thư mục lạc (ít ảnh) không đủ để coi là 1 lớp

# Giới hạn số ảnh/lớp trước khi chia — full dataset (~10k-22k ảnh/lớp) khiến
# VGG19 train trên CPU mất 3-5 ngày (đo thực tế ~6.6s/step batch=16). Subsample
# xuống còn vài nghìn ảnh/lớp để train xong trong vài giờ, đổi lại độ chính
# xác có thể thấp hơn một chút so với dùng full data.
MAX_IMAGES_PER_CLASS = 1500


def find_class_dirs(root: Path, max_depth: int = 4) -> dict[str, list[Path]]:
    """Tự động dò thư mục lớp bệnh: bất kỳ thư mục nào chứa trực tiếp >=
    MIN_IMAGES_PER_CLASS ảnh và không có thư mục con được coi là một lớp,
    tên lớp lấy theo tên thư mục — không hardcode tên vì mỗi dataset Kaggle
    đặt tên/cấu trúc khác nhau.

    Trả về danh sách thư mục cho mỗi tên lớp (không phải 1 thư mục duy nhất)
    vì nhiều dataset Kaggle đã chia sẵn train/valid/test với cùng tên lớp lặp
    lại ở mỗi phần — cần gộp hết ảnh của cùng 1 lớp trước khi tự chia lại
    80/10/10 (tránh mất ảnh do các thư mục trùng tên ghi đè nhau)."""
    found: dict[str, list[Path]] = {}
    if not root.exists():
        return found

    root_depth = len(root.parts)
    for dirpath, dirnames, filenames in os.walk(root):
        depth = len(Path(dirpath).parts) - root_depth
        if depth >= max_depth:
            dirnames[:] = []
            continue
        if dirnames:
            continue  # chỉ thư mục lá (không có thư mục con) mới là ứng viên lớp
        images = [f for f in filenames if Path(f).suffix.lower() in IMAGE_EXTS]
        if len(images) >= MIN_IMAGES_PER_CLASS:
            found.setdefault(Path(dirpath).name, []).append(Path(dirpath))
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


def split_dataset(class_dirs: dict[str, list[Path]]) -> None:
    rng = random.Random(SEED)

    if SPLIT_DIR.exists():
        shutil.rmtree(SPLIT_DIR)

    class_names = sorted(class_dirs)
    for split in SPLIT_RATIOS:
        for name in class_names:
            (SPLIT_DIR / split / name).mkdir(parents=True, exist_ok=True)

    print(f"{'class':<20} {'total':>7} {'train':>7} {'val':>7} {'test':>7}")
    for name in class_names:
        images = sorted(
            p
            for src_dir in class_dirs[name]
            for p in src_dir.iterdir()
            if p.suffix.lower() in IMAGE_EXTS
        )
        rng.shuffle(images)
        images = images[:MAX_IMAGES_PER_CLASS]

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
            f"{name:<20} {n:>7} {len(splits['train']):>7} "
            f"{len(splits['val']):>7} {len(splits['test']):>7}"
        )


def main() -> None:
    class_dirs = find_class_dirs(RAW_DIR)
    if not class_dirs:
        download_dataset()
        class_dirs = find_class_dirs(RAW_DIR)

    if not class_dirs:
        print(
            f"Không tìm thấy thư mục lớp bệnh nào (>= {MIN_IMAGES_PER_CLASS} ảnh/thư mục) "
            f"dưới {RAW_DIR} sau khi tải/giải nén.",
            file=sys.stderr,
        )
        sys.exit(1)

    print(f"Phát hiện {len(class_dirs)} lớp: {sorted(class_dirs)}")
    split_dataset(class_dirs)
    print(f"\nDone. Split data written to {SPLIT_DIR}")


if __name__ == "__main__":
    main()
