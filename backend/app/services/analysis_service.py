from app.firebase import db
from app.models.analysis import Analysis


def create_analysis(analysis: Analysis):
    previous = (
        db.collection("analyses")
        .where("patient_id", "==", analysis.patient_id)
        .stream()
    )

    previous_count = sum(1 for _ in previous)

    analysis.comparison_status = "Pending" if previous_count > 0 else "Not Required"

    db.collection("analyses").document(analysis.analysis_id).set(
        analysis.model_dump(mode="json")
    )

    return {
        "success": True,
        "message": "Analysis created successfully.",
        "analysis_id": analysis.analysis_id,
        "previous_analyses": previous_count,
        "comparison_required": previous_count > 0,
    }


def update_analysis_notes(analysis_id: str, doctor_notes: str | None):
    ref = db.collection("analyses").document(analysis_id)
    doc = ref.get()
    if not doc.exists:
        return {"success": False, "message": "Analysis not found."}

    ref.update({"doctor_notes": doctor_notes or ""})
    return {"success": True, "message": "Doctor notes saved.", "analysis_id": analysis_id}
