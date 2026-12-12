from datetime import datetime

from fastapi import APIRouter

from app.models.analysis import Analysis, AnalysisCreate, AnalysisNotesUpdate
from app.services.analysis_service import create_analysis, update_analysis_notes
from app.utils.id_generator import generate_id

router = APIRouter(prefix="/analysis", tags=["Analysis"])


@router.post("/")
def add_analysis(data: AnalysisCreate):
    completed = data.predicted_class is not None and data.prediction_probability is not None

    analysis = Analysis(
        analysis_id=generate_id("ANL"),
        patient_id=data.patient_id,
        image_name=data.image_name,
        analysis_status="Completed" if completed else "Pending AI Analysis",
        prediction_status="Completed" if completed else "Pending",
        comparison_status="Not Required",
        report_status="Pending",
        predicted_class=data.predicted_class,
        prediction_probability=data.prediction_probability,
        prediction_distribution=data.prediction_distribution,
        gradcam_image=data.gradcam_image,
        doctor_notes=data.doctor_notes,
        created_at=datetime.now(),
    )

    return create_analysis(analysis)


@router.put("/{analysis_id}/notes")
def update_notes(analysis_id: str, data: AnalysisNotesUpdate):
    return update_analysis_notes(analysis_id, data.doctor_notes)
