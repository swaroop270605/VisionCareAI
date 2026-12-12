from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class Comparison(BaseModel):
    comparison_id: str
    patient_id: str

    previous_analysis_id: str
    current_analysis_id: str

    previous_prediction: Optional[str] = None
    current_prediction: Optional[str] = None

    previous_probability: Optional[float] = None
    current_probability: Optional[float] = None

    previous_image_name: Optional[str] = None
    current_image_name: Optional[str] = None
    previous_gradcam_image: Optional[str] = None
    current_gradcam_image: Optional[str] = None

    confidence_change: Optional[float] = None
    change_detected: bool

    progression_status: str

    summary: str

    comparison_date: datetime


class ComparisonCreate(BaseModel):
    patient_id: str
    previous_analysis_id: str
    current_analysis_id: str
