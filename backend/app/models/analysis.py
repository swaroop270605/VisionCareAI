from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List, Dict, Any


class Analysis(BaseModel):
    analysis_id: str
    patient_id: str
    image_name: str

    analysis_status: str
    prediction_status: str
    comparison_status: str
    report_status: str

    predicted_class: Optional[str] = None
    prediction_probability: Optional[float] = None
    prediction_distribution: Optional[List[Dict[str, Any]]] = None
    gradcam_image: Optional[str] = None
    doctor_notes: Optional[str] = None

    created_at: datetime


class AnalysisCreate(BaseModel):
    patient_id: str
    image_name: str
    predicted_class: Optional[str] = None
    prediction_probability: Optional[float] = None
    prediction_distribution: Optional[List[Dict[str, Any]]] = None
    gradcam_image: Optional[str] = None
    doctor_notes: Optional[str] = None


class AnalysisNotesUpdate(BaseModel):
    doctor_notes: Optional[str] = None
