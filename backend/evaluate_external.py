"""
Evaluate the trained model on an EXTERNAL test set (images from sources
other than your training dataset).

Folder layout (class folder names must match CLASS_NAMES):

    external_test/
        Cataract/             *.jpg|png
        DiabeticRetinopathy/
        Glaucoma/
        Normal/

Run from the backend/ folder:

    python evaluate_external.py external_test
    python evaluate_external.py external_test --no-crop     # old preprocessing
    python evaluate_external.py external_test --skip-validation

Outputs a console report and external_eval_results.csv.
"""

import argparse
import csv
from collections import Counter, defaultdict
from pathlib import Path

import torch

from app.ai import preprocess
from app.ai.class_names import CLASS_NAMES
from app.ai.model_loader import get_device, load_model
from app.ai.validation import validate_image

EXTENSIONS = {".jpg", ".jpeg", ".png"}


def collect_images(root: Path):
    items = []
    for class_name in CLASS_NAMES:
        folder = root / class_name
        if not folder.is_dir():
            print(f"[warn] missing folder: {folder}")
            continue
        for path in sorted(folder.iterdir()):
            if path.suffix.lower() in EXTENSIONS:
                items.append((path, class_name))
    return items


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("root")
    parser.add_argument("--no-crop", action="store_true")
    parser.add_argument("--skip-validation", action="store_true")
    args = parser.parse_args()

    preprocess.USE_FUNDUS_CROP = not args.no_crop

    items = collect_images(Path(args.root))
    if not items:
        raise SystemExit("No images found.")

    model = load_model()
    device = get_device()

    rows = []
    for path, true_class in items:
        row = {"file": str(path), "true": true_class,
               "status": "", "pred": "", "confidence": "", "reason": "",
               "sharpness": "", "brightness": "", "retinal_score": ""}

        if not args.skip_validation:
            validation = validate_image(str(path))
            row["sharpness"] = validation.get("quality", {}).get("sharpness", "")
            row["brightness"] = validation.get("quality", {}).get("brightness", "")
            row["retinal_score"] = validation.get("retinal_check", {}).get("retinal_score", "")
            if not validation["valid"]:
                row["status"] = "rejected"
                row["reason"] = validation.get("reason", "")
                rows.append(row)
                continue

        try:
            _, tensor = preprocess.preprocess_image(str(path))
        except ValueError as exc:
            row["status"] = "unreadable"
            row["reason"] = str(exc)
            rows.append(row)
            continue

        with torch.inference_mode():
            probs = torch.softmax(model(tensor.to(device)), dim=1)[0]

        index = int(torch.argmax(probs).item())
        row["status"] = "predicted"
        row["pred"] = CLASS_NAMES[index]
        row["confidence"] = round(float(probs[index]) * 100, 2)
        rows.append(row)

    # ---- report -------------------------------------------------
    print(f"\nCrop: {'ON' if preprocess.USE_FUNDUS_CROP else 'OFF'} | "
          f"Validation: {'OFF' if args.skip_validation else 'ON'}")
    print(f"Total images: {len(rows)}")
    print("Status:", dict(Counter(r["status"] for r in rows)))

    per_class = defaultdict(lambda: {"n": 0, "rejected": 0, "correct": 0, "predicted": 0})
    confusion = defaultdict(Counter)

    for r in rows:
        stats = per_class[r["true"]]
        stats["n"] += 1
        if r["status"] == "rejected":
            stats["rejected"] += 1
        elif r["status"] == "predicted":
            stats["predicted"] += 1
            confusion[r["true"]][r["pred"]] += 1
            if r["pred"] == r["true"]:
                stats["correct"] += 1

    print("\nPer-class (accuracy counted on images that passed validation):")
    for name in CLASS_NAMES:
        s = per_class[name]
        if s["n"] == 0:
            continue
        acc = 100.0 * s["correct"] / s["predicted"] if s["predicted"] else 0.0
        print(f"  {name:22s} n={s['n']:4d}  rejected={s['rejected']:3d}  "
              f"accuracy={acc:5.1f}%")

    total_pred = sum(s["predicted"] for s in per_class.values())
    total_ok = sum(s["correct"] for s in per_class.values())
    if total_pred:
        print(f"\nOverall accuracy (validated images): {100.0 * total_ok / total_pred:.1f}%")
        print(f"Overall accuracy (rejected counted as wrong): "
              f"{100.0 * total_ok / len(rows):.1f}%")

    print("\nConfusion (rows = true, cols = predicted):")
    print(" " * 22 + "".join(f"{n[:10]:>12s}" for n in CLASS_NAMES))
    for true_name in CLASS_NAMES:
        print(f"{true_name:22s}" + "".join(
            f"{confusion[true_name][p]:12d}" for p in CLASS_NAMES))

    with open("external_eval_results.csv", "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        writer.writeheader()
        writer.writerows(rows)
    print("\nSaved external_eval_results.csv")


if __name__ == "__main__":
    main()
