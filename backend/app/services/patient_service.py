from app.firebase import db
from app.models.patient import Patient


def create_patient(patient: Patient):

    db.collection("patients").document(patient.patient_id).set(
        patient.model_dump(mode="json")
    )

    return {
        "success": True,
        "message": "Patient created successfully.",
        "patient_id": patient.patient_id,
        "hospital_patient_id": patient.hospital_patient_id,
    }


def get_patient(patient_id: str):

    doc = db.collection("patients").document(patient_id).get()

    if not doc.exists:
        return {
            "success": False,
            "message": "Patient not found.",
        }

    return {
        "success": True,
        "patient": doc.to_dict(),
    }


def search_patient(patient_name=None, phone=None, hospital_patient_id=None):

    docs = db.collection("patients").stream()

    results = []

    for doc in docs:

        patient = doc.to_dict()

        # Return all patients if no filters are provided
        if not patient_name and not phone and not hospital_patient_id:
            results.append(patient)
            continue

        if (
            patient_name
            and patient_name.lower() in patient["patient_name"].lower()
        ):
            results.append(patient)
            continue

        if phone and patient["phone"] == phone:
            results.append(patient)
            continue

        if (
            hospital_patient_id
            and patient["hospital_patient_id"] == hospital_patient_id
        ):
            results.append(patient)

    return {
        "success": True,
        "count": len(results),
        "patients": results,
    }


def patient_history(patient_id: str):

    patient_doc = db.collection("patients").document(patient_id).get()

    if not patient_doc.exists:
        return {
            "success": False,
            "message": "Patient not found.",
        }

    analyses = []

    analysis_docs = (
        db.collection("analyses")
        .where("patient_id", "==", patient_id)
        .stream()
    )

    for doc in analysis_docs:
        analyses.append(doc.to_dict())

    analyses.sort(key=lambda x: x["created_at"])

    return {
        "success": True,
        "patient": patient_doc.to_dict(),
        "total_visits": len(analyses),
        "history": analyses,
    }