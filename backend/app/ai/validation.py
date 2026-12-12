from pathlib import Path

import cv2
import numpy as np
from PIL import Image, UnidentifiedImageError

from app.ai.preprocess import fundus_mask


# ============================================================
# BASIC IMAGE QUALITY SETTINGS
# ============================================================

MIN_WIDTH = 224
MIN_HEIGHT = 224

# All quality metrics are computed on a copy resized so the long
# side is ANALYSIS_SIZE, so thresholds do not depend on the
# original resolution of the image.
ANALYSIS_SIZE = 512

# Only truly unusable images are rejected. Hazy/blurry images
# (e.g. cataract) are expected and must still reach the model;
# mildly soft images just produce a warning.
HARD_MIN_SHARPNESS = 0.5
SOFT_MIN_SHARPNESS = 8.0

MIN_BRIGHTNESS = 20.0
MAX_BRIGHTNESS = 235.0


# ============================================================
# RETINAL IMAGE SETTINGS (all measured inside the retinal disc)
# ============================================================

MIN_FOREGROUND_RATIO = 0.20
MIN_RED_DOMINANCE = 1.20
MIN_RED_OVER_BLUE = 1.50
MIN_COLOR_RATIO = 0.50
MIN_VIGNETTE_DIFFERENCE = 10.0
DISC_FILL_RANGE = (0.60, 0.95)

# Number of retinal-like checks (out of 4) that must pass.
MIN_RETINAL_SCORE = 3

# Emergency switch: set to False to skip the fundus-appearance check
# (quality checks still run). Only use this if the check wrongly rejects
# genuine retinal images and you need a quick workaround.
RETINAL_CHECK_ENABLED = True


def _resize_for_analysis(image_rgb: np.ndarray) -> np.ndarray:
    height, width = image_rgb.shape[:2]
    scale = ANALYSIS_SIZE / float(max(height, width))

    if scale >= 1.0:
        return image_rgb

    return cv2.resize(
        image_rgb,
        (int(round(width * scale)), int(round(height * scale))),
        interpolation=cv2.INTER_AREA,
    )


def _quality_info(width, height, sharpness, brightness):
    return {
        "width": width,
        "height": height,
        "sharpness": round(sharpness, 2),
        "brightness": round(brightness, 2),
    }


def _measure_quality(image_rgb: np.ndarray, mask: np.ndarray):
    """Sharpness and brightness measured inside the retinal disc only."""
    gray = cv2.cvtColor(image_rgb, cv2.COLOR_RGB2GRAY)

    # Erode the mask so the sharp disc/background edge does not
    # inflate the Laplacian variance.
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15))
    inner = cv2.erode(mask.astype(np.uint8), kernel).astype(bool)

    if inner.sum() < 1000:
        inner = mask if mask.sum() >= 1000 else np.ones_like(mask, dtype=bool)

    laplacian = cv2.Laplacian(gray, cv2.CV_64F)

    sharpness = float(laplacian[inner].var())
    brightness = float(gray[mask if mask.any() else inner].mean())

    return sharpness, brightness


def _retinal_appearance_check(image_rgb: np.ndarray, mask: np.ndarray):
    """
    Heuristic check for whether an image resembles a fundus photo.

    NOT a medically validated retinal detector - an engineering
    filter to reject obvious non-retinal images. All statistics are
    measured inside the retinal disc, so black borders do not skew
    them.
    """
    height, width = mask.shape
    foreground_ratio = float(mask.mean())

    pixels = image_rgb[mask] if mask.any() else image_rgb.reshape(-1, 3)
    pixels = pixels.astype(np.float32)

    mean_red = float(pixels[:, 0].mean())
    mean_green = float(pixels[:, 1].mean())
    mean_blue = float(pixels[:, 2].mean())

    mean_other = (mean_green + mean_blue) / 2.0
    red_dominance = mean_red / mean_other if mean_other > 1.0 else 0.0
    red_over_blue = mean_red / mean_blue if mean_blue > 1.0 else 99.0

    color_difference = pixels.max(axis=1) - pixels.min(axis=1)
    color_ratio = float(np.mean(color_difference > 20))

    # ---- Disc shape / vignette -----------------------------------
    gray = cv2.cvtColor(image_rgb, cv2.COLOR_RGB2GRAY)

    disc_fill = 0.0
    contours, _ = cv2.findContours(
        mask.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE
    )
    if contours:
        largest = max(contours, key=cv2.contourArea)
        _, _, w, h = cv2.boundingRect(largest)
        if w * h > 0:
            disc_fill = float(cv2.contourArea(largest) / (w * h))

    disc_like = (
        foreground_ratio < 0.90
        and DISC_FILL_RANGE[0] <= disc_fill <= DISC_FILL_RANGE[1]
    )

    # Centre brighter than periphery (works for borderless images too).
    ys, xs = np.where(mask) if mask.any() else (np.array([0, height - 1]), np.array([0, width - 1]))
    cy, cx = (ys.min() + ys.max()) / 2.0, (xs.min() + xs.max()) / 2.0
    ry = max((ys.max() - ys.min()) / 2.0, 1.0)
    rx = max((xs.max() - xs.min()) / 2.0, 1.0)

    yy, xx = np.ogrid[:height, :width]
    distance = np.sqrt(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2)

    center_region = distance <= 0.6
    edge_region = (distance >= 0.85) & (distance <= 1.0) & (mask if mask.any() else True)

    center_mean = float(gray[center_region].mean()) if center_region.any() else 0.0
    edge_mean = float(gray[edge_region].mean()) if edge_region.any() else center_mean
    vignette = center_mean - edge_mean

    shape_ok = disc_like or vignette > MIN_VIGNETTE_DIFFERENCE

    # ---- Score ---------------------------------------------------
    checks = {
        "red_dominance": red_dominance >= MIN_RED_DOMINANCE,
        "red_over_blue": red_over_blue >= MIN_RED_OVER_BLUE,
        "color_ratio": color_ratio >= MIN_COLOR_RATIO,
        "disc_or_vignette": shape_ok,
    }
    score = sum(checks.values())

    # The disc/vignette check is mandatory: real fundus photos have a
    # circular field or a darker periphery, flat photos do not.
    is_retinal_like = (
        foreground_ratio >= MIN_FOREGROUND_RATIO
        and score >= MIN_RETINAL_SCORE
        and shape_ok
    )

    return {
        "is_retinal_like": is_retinal_like,
        "retinal_score": score,
        "retinal_score_max": len(checks),
        "checks": checks,
        "foreground_ratio": round(foreground_ratio, 3),
        "red_dominance": round(red_dominance, 3),
        "red_over_blue": round(red_over_blue, 3),
        "color_ratio": round(color_ratio, 3),
        "disc_fill": round(disc_fill, 3),
        "vignette": round(vignette, 2),
    }


def validate_image(image_path: str):
    """
    Validate an uploaded image before AI inference.

    Returns {"valid": bool, "reason": str (if invalid),
             "warnings": [str], "quality": {...}, "retinal_check": {...}}
    """
    path = Path(image_path)

    if not path.is_file():
        return {"valid": False, "reason": "Image file was not found."}

    try:
        with Image.open(path) as image:
            image.load()
            image = image.convert("RGB")
            width, height = image.size
            image_rgb = np.asarray(image)
    except (UnidentifiedImageError, OSError):
        return {
            "valid": False,
            "reason": "The uploaded file is not a valid image.",
        }

    if width < MIN_WIDTH or height < MIN_HEIGHT:
        return {
            "valid": False,
            "reason": (
                "Image resolution is too low. "
                f"Minimum required resolution is {MIN_WIDTH}x{MIN_HEIGHT}."
            ),
            "quality": {"width": width, "height": height},
        }

    small = _resize_for_analysis(image_rgb)
    mask = fundus_mask(small)

    sharpness, brightness = _measure_quality(small, mask)
    quality = _quality_info(width, height, sharpness, brightness)

    if sharpness < HARD_MIN_SHARPNESS:
        return {
            "valid": False,
            "reason": "Image is too blurry. Please upload a clearer retinal image.",
            "quality": quality,
        }

    if brightness < MIN_BRIGHTNESS:
        return {
            "valid": False,
            "reason": "Image is too dark. Please upload a better illuminated retinal image.",
            "quality": quality,
        }

    if brightness > MAX_BRIGHTNESS:
        return {
            "valid": False,
            "reason": "Image is too bright or washed out. Please upload a clearer retinal image.",
            "quality": quality,
        }

    retinal_check = _retinal_appearance_check(small, mask)

    if RETINAL_CHECK_ENABLED and not retinal_check["is_retinal_like"]:
        return {
            "valid": False,
            "reason": (
                "The uploaded image does not appear to be "
                "a retinal/fundus image. "
                "Please upload a clear retinal photograph."
            ),
            "quality": quality,
            "retinal_check": retinal_check,
        }

    warnings = []
    if sharpness < SOFT_MIN_SHARPNESS:
        warnings.append(
            "Image is soft or hazy; the prediction may be less reliable."
        )

    return {
        "valid": True,
        "warnings": warnings,
        "quality": quality,
        "retinal_check": retinal_check,
    }
