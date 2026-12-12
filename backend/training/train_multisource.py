"""
Retrain the retinal classifier so it generalises beyond one dataset.

WHY: a model trained on a single (merged) dataset tends to learn camera /
source quirks. This script uses fundus-aware preprocessing, strong
augmentation (zoom, blur, JPEG, colour/brightness shifts), class balancing,
label smoothing, and confidence calibration (temperature scaling).

DATA LAYOUT (class folder names must match app/ai/class_names.py):

    data/train/{Cataract,DiabeticRetinopathy,Glaucoma,Normal}/*.jpg
    data/val/{...same...}/*.jpg
    data/external_test/{...same...}/*.jpg     (optional, never trained on)

IMPORTANT FOR GOOD RESULTS
  * Put images from SEVERAL public sources into train/ (e.g. your current
    dataset + ODIR-5K + APTOS/EyePACS for DR + REFUGE/ORIGA for glaucoma).
  * Make val/ come from sources that are also in train/, and keep
    external_test/ from a source that is NOT in train/ or val/. That number
    is your honest "random image from the internet" accuracy.

RUN (from the backend/ folder, ideally on Colab/Kaggle GPU):

    python training/train_multisource.py --train_dir data/train \
        --val_dir data/val --external_dir data/external_test

OUTPUT (drop-in for the backend):
    trained_model/best_model.pth      plain EfficientNet-B0 state_dict
    trained_model/temperature.json    calibration, loaded automatically
"""

import argparse
import io
import json
import random
import shutil
import sys
from pathlib import Path

import numpy as np
import torch
import torch.nn as nn
from PIL import Image, ImageFilter
from torch.utils.data import DataLoader, WeightedRandomSampler
from torchvision import transforms
from torchvision.datasets import ImageFolder
from torchvision.models import EfficientNet_B0_Weights, efficientnet_b0

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.ai.class_names import CLASS_NAMES  # noqa: E402
from app.ai.preprocess import INFERENCE_TRANSFORM, crop_to_fundus  # noqa: E402


# ------------------------------------------------------------------
# Augmentation helpers
# ------------------------------------------------------------------

class RandomJPEG:
    """Simulates web/compression artefacts."""

    def __init__(self, p=0.4, quality=(30, 90)):
        self.p = p
        self.quality = quality

    def __call__(self, img):
        if random.random() > self.p:
            return img
        buffer = io.BytesIO()
        img.save(buffer, format="JPEG", quality=random.randint(*self.quality))
        buffer.seek(0)
        return Image.open(buffer).convert("RGB")


class RandomBlur:
    def __init__(self, p=0.35, radius=(0.5, 2.5)):
        self.p = p
        self.radius = radius

    def __call__(self, img):
        if random.random() > self.p:
            return img
        return img.filter(ImageFilter.GaussianBlur(random.uniform(*self.radius)))


def fundus_loader(path):
    with Image.open(path) as img:
        img.load()
        return crop_to_fundus(img.convert("RGB"))


TRAIN_TRANSFORM = transforms.Compose([
    RandomJPEG(),
    RandomBlur(),
    transforms.RandomResizedCrop(224, scale=(0.65, 1.0), ratio=(0.85, 1.15)),
    transforms.RandomHorizontalFlip(),
    transforms.RandomVerticalFlip(),
    transforms.RandomRotation(30),
    transforms.ColorJitter(brightness=0.4, contrast=0.4, saturation=0.3, hue=0.05),
    transforms.RandomGrayscale(p=0.05),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225]),
    transforms.RandomErasing(p=0.2, scale=(0.02, 0.1)),
])


def make_dataset(folder, transform):
    dataset = ImageFolder(folder, transform=transform, loader=fundus_loader)
    if dataset.classes != CLASS_NAMES:
        raise SystemExit(
            f"Class folders in {folder} are {dataset.classes} but the backend "
            f"expects {CLASS_NAMES} (same names, same alphabetical order)."
        )
    return dataset


# ------------------------------------------------------------------
# Model / evaluation
# ------------------------------------------------------------------

def build_model():
    model = efficientnet_b0(weights=EfficientNet_B0_Weights.DEFAULT)
    in_features = model.classifier[1].in_features
    model.classifier = nn.Sequential(
        nn.Dropout(p=0.3, inplace=True),
        nn.Linear(in_features, len(CLASS_NAMES)),
    )
    return model


@torch.no_grad()
def collect_logits(model, loader, device):
    model.eval()
    all_logits, all_labels = [], []
    for images, labels in loader:
        all_logits.append(model(images.to(device)).float().cpu())
        all_labels.append(labels)
    return torch.cat(all_logits), torch.cat(all_labels)


def confusion_matrix(preds, labels, n):
    matrix = np.zeros((n, n), dtype=int)
    for t, p in zip(labels.tolist(), preds.tolist()):
        matrix[t, p] += 1
    return matrix


def macro_f1(matrix):
    scores = []
    for i in range(matrix.shape[0]):
        tp = matrix[i, i]
        fp = matrix[:, i].sum() - tp
        fn = matrix[i, :].sum() - tp
        denom = 2 * tp + fp + fn
        scores.append(2 * tp / denom if denom else 0.0)
    return float(np.mean(scores))


def report(name, logits, labels):
    preds = logits.argmax(dim=1)
    matrix = confusion_matrix(preds, labels, len(CLASS_NAMES))
    accuracy = 100.0 * float((preds == labels).float().mean())
    print(f"\n[{name}] accuracy={accuracy:.2f}%  macro-F1={macro_f1(matrix):.4f}")
    print(" " * 22 + "".join(f"{c[:10]:>12s}" for c in CLASS_NAMES))
    for i, c in enumerate(CLASS_NAMES):
        print(f"{c:22s}" + "".join(f"{v:12d}" for v in matrix[i]))
    return macro_f1(matrix)


def fit_temperature(logits, labels):
    """Temperature scaling: makes confidence reflect real accuracy."""
    log_t = torch.zeros(1, requires_grad=True)
    optimizer = torch.optim.LBFGS([log_t], lr=0.1, max_iter=100)
    nll = nn.CrossEntropyLoss()

    def closure():
        optimizer.zero_grad()
        loss = nll(logits / log_t.exp(), labels)
        loss.backward()
        return loss

    optimizer.step(closure)
    return float(log_t.exp().clamp(0.5, 5.0))


# ------------------------------------------------------------------
# Main
# ------------------------------------------------------------------

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--train_dir", required=True)
    parser.add_argument("--val_dir", required=True)
    parser.add_argument("--external_dir", default=None)
    parser.add_argument("--epochs", type=int, default=25)
    parser.add_argument("--batch", type=int, default=32)
    parser.add_argument("--lr", type=float, default=2e-4)
    parser.add_argument("--patience", type=int, default=6)
    parser.add_argument("--workers", type=int, default=2)
    parser.add_argument(
        "--out_dir",
        default=str(Path(__file__).resolve().parents[1] / "trained_model"),
    )
    args = parser.parse_args()

    random.seed(0)
    np.random.seed(0)
    torch.manual_seed(0)

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print("device:", device)

    train_ds = make_dataset(args.train_dir, TRAIN_TRANSFORM)
    val_ds = make_dataset(args.val_dir, INFERENCE_TRANSFORM)

    counts = np.bincount(train_ds.targets, minlength=len(CLASS_NAMES))
    print("train images per class:", dict(zip(CLASS_NAMES, counts.tolist())))
    class_weights = 1.0 / np.maximum(counts, 1)
    sample_weights = [class_weights[t] for t in train_ds.targets]
    sampler = WeightedRandomSampler(sample_weights, len(sample_weights), replacement=True)

    train_loader = DataLoader(train_ds, batch_size=args.batch, sampler=sampler,
                              num_workers=args.workers, pin_memory=True)
    val_loader = DataLoader(val_ds, batch_size=args.batch, shuffle=False,
                            num_workers=args.workers)

    model = build_model().to(device)
    criterion = nn.CrossEntropyLoss(label_smoothing=0.1)
    optimizer = torch.optim.AdamW(model.parameters(), lr=args.lr, weight_decay=1e-4)
    scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=args.epochs)
    use_amp = device.type == "cuda"
    scaler = torch.amp.GradScaler("cuda", enabled=use_amp)

    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    out_path = out_dir / "best_model.pth"
    if out_path.is_file():
        backup = out_dir / "best_model.previous.pth"
        shutil.copy2(out_path, backup)
        print(f"existing model backed up to {backup.name}")

    best_f1, stale = -1.0, 0

    for epoch in range(1, args.epochs + 1):
        model.train()
        running = 0.0
        for images, labels in train_loader:
            images, labels = images.to(device), labels.to(device)
            optimizer.zero_grad(set_to_none=True)
            with torch.autocast(device_type=device.type, enabled=use_amp):
                loss = criterion(model(images), labels)
            scaler.scale(loss).backward()
            scaler.step(optimizer)
            scaler.update()
            running += loss.item() * images.size(0)
        scheduler.step()

        logits, labels = collect_logits(model, val_loader, device)
        matrix = confusion_matrix(logits.argmax(1), labels, len(CLASS_NAMES))
        f1 = macro_f1(matrix)
        acc = 100.0 * float((logits.argmax(1) == labels).float().mean())
        print(f"epoch {epoch:02d}  loss={running / len(train_ds):.4f}  "
              f"val_acc={acc:.2f}%  val_macroF1={f1:.4f}")

        if f1 > best_f1:
            best_f1, stale = f1, 0
            torch.save(model.state_dict(), out_path)
            print("  saved best model")
        else:
            stale += 1
            if stale >= args.patience:
                print("early stopping")
                break

    # Reload best weights, calibrate, final reports.
    model.load_state_dict(torch.load(out_path, map_location=device, weights_only=True))
    val_logits, val_labels = collect_logits(model, val_loader, device)
    report("validation", val_logits, val_labels)

    temperature = fit_temperature(val_logits, val_labels)
    (out_dir / "temperature.json").write_text(json.dumps({"temperature": temperature}))
    print(f"\ncalibration temperature = {temperature:.3f} (saved)")

    if args.external_dir:
        ext_ds = make_dataset(args.external_dir, INFERENCE_TRANSFORM)
        ext_loader = DataLoader(ext_ds, batch_size=args.batch, shuffle=False,
                                num_workers=args.workers)
        ext_logits, ext_labels = collect_logits(model, ext_loader, device)
        report("EXTERNAL (unseen source)", ext_logits, ext_labels)

    print("\nDone. Restart the backend; it will pick up the new model automatically.")


if __name__ == "__main__":
    main()
