from datetime import datetime

from fastapi import APIRouter

from app.models.report import Report, ReportCreate
from app.services.report_service import create_report, get_report, get_patient_reports
from app.utils.id_generator import generate_id

router = APIRouter(prefix="/report", tags=["Report"])


@router.post("/")
def add_report(data: ReportCreate):
    report = Report(
        report_id=generate_id("RPT"),
        patient_id=data.patient_id,
        analysis_id=data.analysis_id,
        report_status="Pending",
        created_at=datetime.now(),
    )
    return create_report(report)


@router.get("/{report_id}")
def report(report_id: str):
    return get_report(report_id)


@router.get("/patient/{patient_id}")
def patient_reports(patient_id: str):
    return get_patient_reports(patient_id)
