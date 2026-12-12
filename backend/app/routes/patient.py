from fastapi import APIRouter
from datetime import datetime
from typing import Optional

from app.models.patient import Patient, PatientCreate
from app.services.patient_service import (
    create_patient,
    get_patient,
    patient_history,
    search_patient,
)
from app.utils.id_generator import generate_id

router = APIRouter(
    prefix="/patient",
    tags=["Patient"]
)


@router.post("/")
def add_patient(patient_data: PatientCreate):

    patient = Patient(
        patient_id=generate_id("PAT"),
        hospital_patient_id=patient_data.hospital_patient_id,
        patient_name=patient_data.patient_name,
        age=patient_data.age,
        gender=patient_data.gender,
        phone=patient_data.phone,
        email=patient_data.email,
        created_at=datetime.now()
    )

    return create_patient(patient)


@router.get("/search")
def search(
    patient_name: Optional[str] = None,
    phone: Optional[str] = None,
    hospital_patient_id: Optional[str] = None
):

    return search_patient(
        patient_name,
        phone,
        hospital_patient_id
    )


@router.get("/history/{patient_id}")
def history(patient_id: str):

    return patient_history(patient_id)


@router.get("/{patient_id}")
def get(patient_id: str):

    return get_patient(patient_id)