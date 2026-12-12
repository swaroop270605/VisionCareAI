from pathlib import Path
import shutil
import uuid

from fastapi import APIRouter, File, UploadFile, HTTPException

from app.ai.predictor import predict

router = APIRouter(
    prefix="/predict",
    tags=["Prediction"]
)

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

ALLOWED_EXTENSIONS = {
    ".jpg", ".jpeg", ".png", ".bmp", ".tif", ".tiff", ".webp"
}

MAX_UPLOAD_BYTES = 20 * 1024 * 1024


@router.post("/")
async def predict_image(file: UploadFile = File(...)):

    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="No file uploaded."
        )

    extension = Path(file.filename).suffix.lower()

    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file type. Upload a JPG, PNG, BMP, TIFF or WEBP image."
        )

    # Unique server-side name: never trust the client's filename
    # (prevents overwrites and path tricks, keeps Grad-CAM names unique).
    stored_name = f"predict_{uuid.uuid4().hex}{extension}"
    file_path = UPLOAD_DIR / stored_name

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    if file_path.stat().st_size > MAX_UPLOAD_BYTES:
        file_path.unlink(missing_ok=True)
        raise HTTPException(
            status_code=413,
            detail="Image is too large (max 20 MB)."
        )

    prediction = predict(str(file_path))

    return {
        "success": True,
        "filename": file.filename,
        "prediction": prediction
    }
