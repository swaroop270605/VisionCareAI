from pydantic import BaseModel, EmailStr
from datetime import datetime


class Patient(BaseModel):
    patient_id: str
    hospital_patient_id: str
    patient_name: str
    age: int
    gender: str
    phone: str
    email: EmailStr
    created_at: datetime


class PatientCreate(BaseModel):
    hospital_patient_id: str
    patient_name: str
    age: int
    gender: str
    phone: str
    email: EmailStr