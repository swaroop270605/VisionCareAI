from datetime import datetime

from fastapi import APIRouter

from app.models.comparison import Comparison, ComparisonCreate
from app.services.comparison_service import (
    create_comparison,
    get_comparison
)
from app.utils.id_generator import generate_id

router = APIRouter(
    prefix="/comparison",
    tags=["Comparison"]
)


@router.post("/")
def add_comparison(data: ComparisonCreate):

    comparison = Comparison(
        comparison_id=generate_id("CMP"),

        patient_id=data.patient_id,

        previous_analysis_id=data.previous_analysis_id,
        current_analysis_id=data.current_analysis_id,

        previous_prediction=None,
        current_prediction=None,

        previous_probability=None,
        current_probability=None,

        change_detected=False,

        progression_status="Pending",

        summary="Comparison pending.",

        comparison_date=datetime.now()
    )

    return create_comparison(comparison)


@router.get("/{comparison_id}")
def get(comparison_id: str):

    return get_comparison(comparison_id)