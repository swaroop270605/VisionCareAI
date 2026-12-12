"""
Quick safety check BEFORE your demo: run the image validator over a folder
of images and list every file it rejects. Genuine retinal images (e.g. your
dataset images and your demo images) should NOT be rejected.

Run from the backend/ folder:

    python check_validation.py path/to/folder_with_images
    python check_validation.py path/to/folder --recursive
"""

import sys
from pathlib import Path

from app.ai.validation import validate_image

EXTENSIONS = {".jpg", ".jpeg", ".png", ".bmp", ".tif", ".tiff", ".webp"}


def main():
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)

    root = Path(sys.argv[1])
    pattern = "**/*" if "--recursive" in sys.argv else "*"
    files = [p for p in sorted(root.glob(pattern)) if p.suffix.lower() in EXTENSIONS]

    if not files:
        raise SystemExit("No images found.")

    rejected = []
    warned = 0

    for path in files:
        result = validate_image(str(path))
        if not result["valid"]:
            rejected.append((path, result.get("reason", "")))
        elif result.get("warnings"):
            warned += 1

    print(f"Checked {len(files)} images")
    print(f"Accepted: {len(files) - len(rejected)}  (with soft warnings: {warned})")
    print(f"Rejected: {len(rejected)}")

    for path, reason in rejected[:50]:
        print(f"  REJECTED {path.name}: {reason}")

    if len(rejected) > 50:
        print(f"  ... and {len(rejected) - 50} more")


if __name__ == "__main__":
    main()
