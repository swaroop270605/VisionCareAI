import json
from pathlib import Path

import torch
import torch.nn as nn
from torchvision.models import efficientnet_b0

from app.ai.hybrid_model import VGG16EfficientNetHybrid


NUM_CLASSES = 4

MODEL_DIR = Path(__file__).resolve().parents[2] / "trained_model"

# Checked in this order; the first file that exists is used.
CHECKPOINT_CANDIDATES = [
    "best_model_hybrid_v2.pth",
    "best_model.pth",
]

# Optional file written by training/train_multisource.py.
# Holds the temperature used to calibrate the softmax confidence.
TEMPERATURE_PATH = MODEL_DIR / "temperature.json"

DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

MODEL = None
MODEL_KIND = None
MODEL_FILE = None
TEMPERATURE = 1.0


def _find_checkpoint() -> Path:
    for name in CHECKPOINT_CANDIDATES:
        path = MODEL_DIR / name
        if path.is_file():
            return path

    raise FileNotFoundError(
        f"No model checkpoint found in {MODEL_DIR}. "
        f"Expected one of: {', '.join(CHECKPOINT_CANDIDATES)}"
    )


def _unwrap_state_dict(checkpoint):
    """Accept a raw state_dict or a dict that wraps one."""
    if isinstance(checkpoint, dict):
        for key in ("model_state_dict", "state_dict", "model"):
            if key in checkpoint and isinstance(checkpoint[key], dict):
                checkpoint = checkpoint[key]
                break

    return {
        (k[len("module."):] if k.startswith("module.") else k): v
        for k, v in checkpoint.items()
    }


def _detect_kind(state_dict) -> str:
    keys = list(state_dict.keys())

    if any(k.startswith("vgg.") for k in keys) and any(
        k.startswith("fusion.") for k in keys
    ):
        return "hybrid"

    if any(k.startswith("features.") for k in keys) and any(
        k.startswith("classifier.") for k in keys
    ):
        return "efficientnet_b0"

    raise RuntimeError(
        "Unrecognised checkpoint format. Expected either the "
        "VGG16+EfficientNet hybrid or a plain EfficientNet-B0."
    )


def build_model(kind: str):
    if kind == "hybrid":
        return VGG16EfficientNetHybrid(num_classes=NUM_CLASSES)

    model = efficientnet_b0(weights=None)
    in_features = model.classifier[1].in_features
    model.classifier[1] = nn.Linear(in_features, NUM_CLASSES)
    return model


def load_model():
    global MODEL, MODEL_KIND, MODEL_FILE, TEMPERATURE

    if MODEL is not None:
        return MODEL

    path = _find_checkpoint()

    checkpoint = torch.load(path, map_location=DEVICE, weights_only=True)
    state_dict = _unwrap_state_dict(checkpoint)
    kind = _detect_kind(state_dict)

    model = build_model(kind)
    model.load_state_dict(state_dict, strict=True)
    model.to(DEVICE)
    model.eval()

    if TEMPERATURE_PATH.is_file():
        try:
            TEMPERATURE = float(
                json.loads(TEMPERATURE_PATH.read_text())["temperature"]
            )
        except (ValueError, KeyError, OSError):
            TEMPERATURE = 1.0

    MODEL = model
    MODEL_KIND = kind
    MODEL_FILE = path.name

    print(
        f"[model] loaded {MODEL_FILE} as {MODEL_KIND} "
        f"on {DEVICE} (temperature={TEMPERATURE:.3f})"
    )

    return MODEL


def get_device():
    return DEVICE


def get_model_info():
    return {
        "kind": MODEL_KIND,
        "file": MODEL_FILE,
        "temperature": TEMPERATURE,
    }


def get_gradcam_target_layer(model):
    """Last convolutional feature block of whichever model is loaded."""
    if MODEL_KIND == "hybrid":
        return model.efficientnet.features[-1]
    return model.features[-1]
