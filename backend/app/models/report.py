
from datetime import datetime
from typing import Optional, List, Dict, Any

from pydantic import BaseModel


class Report(BaseModel):
    report_id: str
    patient_id: str
    analysis_id: str

    # Patient information
    patient_name: Optional[str] = None
    hospital_patient_id: Optional[str] = None
    patient_age: Optional[int] = None
    patient_gender: Optional[str] = None
    patient_phone: Optional[str] = None
    patient_email: Optional[str] = None

    # AI prediction
    predicted_class: Optional[str] = None
    prediction_probability: Optional[float] = None
    prediction_distribution: Optional[List[Dict[str, Any]]] = None

    # Retinal image evidence
    image_name: Optional[str] = None
    gradcam_image: Optional[str] = None

    # Comparison information
    comparison_summary: Optional[str] = None
    previous_analysis_id: Optional[str] = None
    previous_prediction: Optional[str] = None
    previous_probability: Optional[float] = None
    current_prediction: Optional[str] = None
    current_probability: Optional[float] = None
    confidence_change: Optional[float] = None
    progression_status: Optional[str] = None

    # Patient analysis statistics
    total_analyses: int = 0
    completed_analyses: int = 0
    pending_analyses: int = 0
    average_confidence: Optional[float] = None
    disease_distribution: Optional[Dict[str, int]] = None

    # Doctor notes
    doctor_notes: Optional[str] = None

    # Report status
    report_status: str

    # Report creation time
    created_at: datetime


class ReportCreate(BaseModel):
    patient_id: str
    analysis_id: str
