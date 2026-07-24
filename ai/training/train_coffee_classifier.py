"""Train a ResNet50 transfer-learning classifier on the Combined Coffee
Dataset (Kaggle: sahilranmbail/combined-coffee-dataset; run prepare_data.py
first) and export it to TFLite for ai/app/services/inference.py.

Usage (Python 3.11, `agriviet-ai` conda env):
    python ai/training/train_coffee_classifier.py

NOTE: ResNet50 (~25.6M params) is larger/slower than the original MobileNetV2
model (~3.5M params) — expect a bigger .tflite than the old ~2.5MB — but its
bottleneck/skip-connection design is far cheaper (~4.1 GFLOPs vs VGG19's
~19.6 GFLOPs at 224x224) and much more CPU-cache-friendly than DenseNet's
concatenation-heavy blocks, so it trains meaningfully faster than VGG19 on
CPU-only machines like this one. Reduce BATCH_SIZE further if training runs
out of memory.
"""

import json
from pathlib import Path

import numpy as np
import tensorflow as tf
from sklearn.metrics import classification_report, confusion_matrix
from tensorflow.keras import layers
from tensorflow.keras.applications import ResNet50
from tensorflow.keras.applications.resnet50 import preprocess_input as resnet50_preprocess

TRAINING_DIR = Path(__file__).resolve().parent
DATA_DIR = TRAINING_DIR / "data"
MODELS_DIR = TRAINING_DIR.parent / "models"
RESULTS_FILE = TRAINING_DIR / "results.txt"

IMG_SIZE = (224, 224)  # kích thước gốc ResNet50 được pretrain trên ImageNet
BATCH_SIZE = 16
SEED = 42
HEAD_EPOCHS = 4
FINE_TUNE_EPOCHS = 2
FINE_TUNE_LR = 1e-5
UNFREEZE_LAST_N = 30  # mở khóa stage cuối (conv5_x, 3 bottleneck block) của ResNet50 để fine-tune


def load_datasets():
    train_ds = tf.keras.utils.image_dataset_from_directory(
        DATA_DIR / "train", image_size=IMG_SIZE, batch_size=BATCH_SIZE, seed=SEED
    )
    val_ds = tf.keras.utils.image_dataset_from_directory(
        DATA_DIR / "val", image_size=IMG_SIZE, batch_size=BATCH_SIZE, seed=SEED
    )
    test_ds = tf.keras.utils.image_dataset_from_directory(
        DATA_DIR / "test", image_size=IMG_SIZE, batch_size=BATCH_SIZE, shuffle=False
    )
    class_names = train_ds.class_names
    autotune = tf.data.AUTOTUNE
    return (
        train_ds.prefetch(autotune),
        val_ds.prefetch(autotune),
        test_ds.prefetch(autotune),
        class_names,
    )


def count_per_class(split: str, class_names: list[str]) -> np.ndarray:
    return np.array(
        [len(list((DATA_DIR / split / name).glob("*"))) for name in class_names]
    )


def _early_stop(patience: int) -> tf.keras.callbacks.EarlyStopping:
    return tf.keras.callbacks.EarlyStopping(
        monitor="val_accuracy", patience=patience, restore_best_weights=True
    )


def build_model(num_classes: int, augment: bool):
    inputs = tf.keras.Input(shape=IMG_SIZE + (3,))
    x = inputs
    if augment:
        x = layers.RandomFlip("horizontal")(x)
        x = layers.RandomRotation(0.1)(x)
        x = layers.RandomZoom(0.1)(x)
        x = layers.RandomContrast(0.1)(x)
    # ResNet50 cần đúng tiền xử lý nó được pretrain cùng (RGB->BGR + trừ mean
    # ImageNet theo kênh), khác hẳn kiểu rescale [-1,1] của MobileNetV2.
    x = layers.Lambda(resnet50_preprocess)(x)

    base = ResNet50(input_shape=IMG_SIZE + (3,), include_top=False, weights="imagenet")
    base.trainable = False
    x = base(x, training=False)
    x = layers.GlobalAveragePooling2D()(x)
    x = layers.Dropout(0.3)(x)
    outputs = layers.Dense(num_classes, activation="softmax")(x)

    model = tf.keras.Model(inputs, outputs)
    return model, base


def main() -> None:
    if not DATA_DIR.exists():
        raise SystemExit(f"{DATA_DIR} not found — run prepare_data.py first.")

    train_ds, val_ds, test_ds, class_names = load_datasets()
    num_classes = len(class_names)
    print("Classes (label order):", class_names)

    train_counts = count_per_class("train", class_names)
    total = train_counts.sum()
    class_weight = {
        i: float(total) / (num_classes * c) for i, c in enumerate(train_counts)
    }
    print("Train counts:", dict(zip(class_names, train_counts.tolist())))
    print("Class weights:", class_weight)

    model, base = build_model(num_classes, augment=True)
    model.compile(
        optimizer=tf.keras.optimizers.Adam(1e-3),
        loss="sparse_categorical_crossentropy",
        metrics=["accuracy"],
    )
    model.summary()

    print("\n=== Stage 1: training head (base frozen) ===")
    model.fit(
        train_ds,
        validation_data=val_ds,
        epochs=HEAD_EPOCHS,
        class_weight=class_weight,
        callbacks=[_early_stop(patience=3)],
    )

    print("\n=== Stage 2: fine-tuning top layers of ResNet50 ===")
    base.trainable = True
    for layer in base.layers[:-UNFREEZE_LAST_N]:
        layer.trainable = False
    model.compile(
        optimizer=tf.keras.optimizers.Adam(FINE_TUNE_LR),
        loss="sparse_categorical_crossentropy",
        metrics=["accuracy"],
    )
    model.fit(
        train_ds,
        validation_data=val_ds,
        epochs=HEAD_EPOCHS + FINE_TUNE_EPOCHS,
        initial_epoch=HEAD_EPOCHS,
        class_weight=class_weight,
        callbacks=[_early_stop(patience=2)],
    )

    print("\n=== Evaluating on held-out test set ===")
    y_true, y_pred = [], []
    for images, labels_batch in test_ds:
        preds = model.predict(images, verbose=0)
        y_true.extend(labels_batch.numpy().tolist())
        y_pred.extend(np.argmax(preds, axis=1).tolist())

    report = classification_report(y_true, y_pred, target_names=class_names, digits=3)
    cm = confusion_matrix(y_true, y_pred)
    print(report)
    print("Confusion matrix (rows=true, cols=pred):\n", cm)

    RESULTS_FILE.write_text(
        f"Classes: {class_names}\n\n{report}\n\nConfusion matrix (rows=true, cols=pred):\n{cm}\n"
    )

    # Build a clean inference-only copy (no augmentation layers) with the
    # trained weights, then export that to TFLite.
    print("\n=== Exporting TFLite ===")
    infer_model, _ = build_model(num_classes, augment=False)
    infer_model.set_weights(model.get_weights())

    converter = tf.lite.TFLiteConverter.from_keras_model(infer_model)
    converter.optimizations = [tf.lite.Optimize.DEFAULT]
    tflite_model = converter.convert()

    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    model_path = MODELS_DIR / "coffee_disease_v1.tflite"
    model_path.write_bytes(tflite_model)

    labels_path = MODELS_DIR / "coffee_disease_labels.json"
    labels_path.write_text(
        json.dumps(
            {
                "classes": class_names,
                "input_size": list(IMG_SIZE),
                "crop_type": "COFFEE",
                "source_dataset": "Combined Coffee Dataset (Kaggle: sahilranmbail/combined-coffee-dataset)",
            },
            indent=2,
        )
    )

    print(f"Wrote {model_path} ({model_path.stat().st_size / 1024:.0f} KB)")
    print(f"Wrote {labels_path}")


if __name__ == "__main__":
    main()
