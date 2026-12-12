import cv2
import numpy as np
from PIL import Image, UnidentifiedImageError
from torchvision import transforms


# Set to False to fall back to the old plain-resize behaviour.
# Useful for A/B testing with evaluate_external.py.
USE_FUNDUS_CROP = True

# Pixels darker than this (after blur) are treated as the black
# border/background around the retinal disc.
FOREGROUND_THRESHOLD = 15

# If the detected retinal region covers less than this share of the
# image, cropping is skipped (detection is probably unreliable).
MIN_CROP_AREA_RATIO = 0.15


INFERENCE_TRANSFORM = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225],
    ),
])


def load_rgb_image(image_path: str) -> Image.Image:
    try:
        with Image.open(image_path) as image:
            image.load()
            return image.convert("RGB")
    except (UnidentifiedImageError, OSError) as exc:
        raise ValueError("The uploaded file is not a valid retinal image.") from exc


def fundus_mask(image_rgb: np.ndarray) -> np.ndarray:
    """
    Boolean mask of the retinal disc (non-black region).
    Shared with validation.py so both use the same definition.
    """
    gray = cv2.cvtColor(image_rgb, cv2.COLOR_RGB2GRAY)
    gray = cv2.GaussianBlur(gray, (5, 5), 0)

    mask = (gray > FOREGROUND_THRESHOLD).astype(np.uint8)

    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, kernel)
    mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, kernel)

    return mask.astype(bool)


def crop_to_fundus(image: Image.Image) -> Image.Image:
    """
    Remove black borders around the retina and pad to a square,
    so the disc is not stretched when resized to 224x224.
    Returns the original image unchanged if no reliable disc is found.
    """
    arr = np.asarray(image)
    height, width = arr.shape[:2]

    mask = fundus_mask(arr)
    ys, xs = np.where(mask)

    if ys.size == 0:
        return image

    top, bottom = int(ys.min()), int(ys.max()) + 1
    left, right = int(xs.min()), int(xs.max()) + 1

    crop_area = (bottom - top) * (right - left)
    if crop_area < MIN_CROP_AREA_RATIO * height * width:
        return image

    cropped = arr[top:bottom, left:right]

    crop_h, crop_w = cropped.shape[:2]
    side = max(crop_h, crop_w)

    square = np.zeros((side, side, 3), dtype=np.uint8)
    y0 = (side - crop_h) // 2
    x0 = (side - crop_w) // 2
    square[y0:y0 + crop_h, x0:x0 + crop_w] = cropped

    return Image.fromarray(square)


def preprocess_image(image_path: str):
    image = load_rgb_image(image_path)

    if USE_FUNDUS_CROP:
        image = crop_to_fundus(image)

    # `image` is what the model actually sees, so the Grad-CAM
    # overlay in predictor.py lines up with the model input.
    tensor = INFERENCE_TRANSFORM(image).unsqueeze(0)
    return image, tensor
