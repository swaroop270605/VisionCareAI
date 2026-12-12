from pathlib import Path

import cv2
import numpy as np
import torch

from app.ai.class_names import CLASS_NAMES
from app.ai import model_loader
from app.ai.model_loader import get_device, load_model, get_gradcam_target_layer
from app.ai.preprocess import preprocess_image
from app.ai.validation import validate_image


UPLOAD_DIR = Path(__file__).resolve().parents[2] / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


def _save_gradcam_overlay(image_rgb, cam, output_path: Path):
    original = np.asarray(image_rgb).copy()

    heatmap = np.uint8(np.clip(cam, 0.0, 1.0) * 255)
    heatmap = cv2.resize(
        heatmap,
        (original.shape[1], original.shape[0])
    )

    heatmap = cv2.applyColorMap(
        heatmap,
        cv2.COLORMAP_JET
    )

    original_bgr = cv2.cvtColor(
        original,
        cv2.COLOR_RGB2BGR
    )

    overlay = cv2.addWeighted(
        original_bgr,
        0.55,
        heatmap,
        0.45,
        0
    )

    cv2.imwrite(
        str(output_path),
        overlay
    )


def _manual_gradcam(
    model,
    input_tensor,
    class_index
):
    """
    Dependency-free Grad-CAM fallback.

    Target layer: last convolutional feature block
    (see model_loader.get_gradcam_target_layer).
    """

    target_layer = get_gradcam_target_layer(model)

    activations = {}
    gradients = {}

    def forward_hook(_module, _inputs, output):
        activations["value"] = output

    def backward_hook(
        _module,
        _grad_input,
        grad_output
    ):
        gradients["value"] = grad_output[0]

    forward_handle = target_layer.register_forward_hook(
        forward_hook
    )

    backward_handle = target_layer.register_full_backward_hook(
        backward_hook
    )

    try:
        model.zero_grad(set_to_none=True)

        logits = model(input_tensor)

        logits[:, class_index].sum().backward()

        activation = activations["value"]
        gradient = gradients["value"]

        weights = gradient.mean(
            dim=(2, 3),
            keepdim=True
        )

        cam = (
            weights * activation
        ).sum(dim=1).squeeze(0)

        cam = torch.relu(cam)

        cam = cam.detach().cpu().numpy()

        minimum = cam.min()
        maximum = cam.max()

        if maximum > minimum:
            cam = (
                cam - minimum
            ) / (
                maximum - minimum
            )
        else:
            cam = np.zeros_like(
                cam,
                dtype=np.float32
            )

        return cam

    finally:
        forward_handle.remove()
        backward_handle.remove()


def _generate_gradcam(
    model,
    input_tensor,
    class_index,
    image_rgb,
    output_path
):
    """
    Generate Grad-CAM on the last convolutional feature block.

    Prefer pytorch-grad-cam when installed.
    Fall back to the manual implementation if
    pytorch-grad-cam is unavailable.
    """

    try:
        from pytorch_grad_cam import GradCAM
        from pytorch_grad_cam.utils.model_targets import (
            ClassifierOutputTarget
        )

        target_layers = [
            get_gradcam_target_layer(model)
        ]

        with GradCAM(
            model=model,
            target_layers=target_layers
        ) as cam:

            grayscale_cam = cam(
                input_tensor=input_tensor,
                targets=[
                    ClassifierOutputTarget(class_index)
                ]
            )[0]

        cam_image = np.asarray(
            grayscale_cam,
            dtype=np.float32
        )

    except ImportError:
        cam_image = _manual_gradcam(
            model,
            input_tensor,
            class_index
        )

    _save_gradcam_overlay(
        image_rgb,
        cam_image,
        output_path
    )


# ============================================================
# RELIABILITY SETTINGS
# ============================================================

# Below this top-class confidence (after calibration) the result is
# flagged as uncertain instead of presented as a firm diagnosis.
UNCERTAIN_CONFIDENCE = 60.0

# If the best and second-best classes are closer than this many
# percentage points, the result is also flagged as uncertain.
UNCERTAIN_MARGIN = 15.0

# Average the prediction over the original and horizontally flipped
# image. Cheap and makes predictions more stable on unseen images.
USE_FLIP_TTA = True


def _class_probabilities(model, input_tensor):
    temperature = max(model_loader.TEMPERATURE, 1e-3)

    with torch.inference_mode():
        logits = model(input_tensor)
        probs = torch.softmax(logits / temperature, dim=1)

        if USE_FLIP_TTA:
            flipped = torch.flip(input_tensor, dims=[3])
            probs_flip = torch.softmax(model(flipped) / temperature, dim=1)
            probs = (probs + probs_flip) / 2.0

    return probs[0]


def _rejected_response(validation):
    return {
        "prediction": None,
        "confidence": None,
        "probabilities": {},

        "predicted_class": None,
        "prediction_probability": None,
        "top_predictions": [],

        "uncertain": False,
        "advisory": None,
        "message": validation.get("reason"),

        "model_status": "loaded",
        "validation": validation,

        "explainability": {
            "gradcam_available": False,
            "gradcam_image": None,
            "message": "Grad-CAM was not generated because image validation failed."
        }
    }


def predict(image_path: str):
    """
    Run retinal disease prediction.

    1. Validate the image (quality + fundus-like appearance).
    2. Crop/pad the fundus and apply inference preprocessing.
    3. Predict (calibrated softmax, flip test-time augmentation).
    4. Flag low-confidence results as uncertain.
    5. Generate Grad-CAM.
    """

    validation = validate_image(image_path)

    if not validation["valid"]:
        return _rejected_response(validation)

    model = load_model()
    device = get_device()

    image, input_tensor = preprocess_image(image_path)
    input_tensor = input_tensor.to(device)

    probabilities = _class_probabilities(model, input_tensor)

    predicted_index = int(torch.argmax(probabilities).item())
    prediction = CLASS_NAMES[predicted_index]

    probability_map = {
        CLASS_NAMES[i]: round(float(probabilities[i].item() * 100.0), 2)
        for i in range(len(CLASS_NAMES))
    }

    confidence = probability_map[prediction]

    ranked = sorted(
        probability_map.items(), key=lambda item: item[1], reverse=True
    )
    margin = ranked[0][1] - ranked[1][1]

    uncertain = (
        confidence < UNCERTAIN_CONFIDENCE or margin < UNCERTAIN_MARGIN
    )

    advisory = None
    if uncertain:
        advisory = (
            "The model is not confident about this image. The result may be "
            "unreliable (for example a different camera, another retinal "
            "condition, or poor image quality). Please have it reviewed by "
            "an eye-care professional."
        )

    output_name = f"gradcam_{Path(image_path).stem}.jpg"
    output_path = UPLOAD_DIR / output_name

    with torch.enable_grad():
        _generate_gradcam(
            model=model,
            input_tensor=input_tensor,
            class_index=predicted_index,
            image_rgb=image,
            output_path=output_path
        )

    return {
        "prediction": prediction,
        "confidence": confidence,
        "probabilities": probability_map,

        # Backward-compatible fields used by the frontend.
        "predicted_class": prediction,
        "prediction_probability": confidence,

        # Sorted highest first.
        "top_predictions": [
            {"class": name, "probability": probability}
            for name, probability in ranked
        ],

        "uncertain": uncertain,
        "advisory": advisory,
        "warnings": validation.get("warnings", []),

        "model_status": "loaded",
        "model_info": model_loader.get_model_info(),

        "validation": validation,

        "explainability": {
            "gradcam_available": True,
            "gradcam_image": f"/uploads/{output_name}",
            "message": "Grad-CAM generated from the last convolutional feature block."
        }
    }
