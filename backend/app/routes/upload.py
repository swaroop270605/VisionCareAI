from fastapi import APIRouter, UploadFile, File, Form
from datetime import datetime
import os
import shutil

from app.models.analysis import Analysis
from app.services.analysis_service import create_analysis

router = APIRouter(prefix="/upload", tags=["Upload"])
UPLOAD_FOLDER = "uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)


@router.post("/")
async def upload_image(patient_id: str = Form(...), file: UploadFile = File(...)):
    allowed_extensions = [".jpg", ".jpeg", ".png"]
    extension = os.path.splitext(file.filename)[1].lower()
    if extension not in allowed_extensions:
        return {"success": False, "message": "Only JPG, JPEG and PNG images are allowed."}

    timestamp = int(datetime.now().timestamp() * 1000)
    filename = f"{patient_id}_{timestamp}{extension}"
    file_path = os.path.join(UPLOAD_FOLDER, filename)

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    analysis = Analysis(
        analysis_id=f"ANL-{timestamp}",
        patient_id=patient_id,
        image_name=filename,
        analysis_status="Pending AI Analysis",
        prediction_status="Pending",
        comparison_status="Pending",
        report_status="Pending",
        created_at=datetime.now(),
    )
    create_analysis(analysis)

    return {
        "success": True,
        "filename": filename,
        "analysis_id": analysis.analysis_id,
        "status": analysis.analysis_status,
        "message": "Image uploaded and analysis created successfully.",
    }
