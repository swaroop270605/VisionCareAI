from fastapi import APIRouter
from app.firebase import db
from app.ai.class_names import CLASS_NAMES

router = APIRouter(prefix="/analytics", tags=["Analytics"])


def _normalise_class(value):
    if not value:
        return None
    mapping = {
        "diabeticretinopathy": "Diabetic Retinopathy",
        "diabetic retinopathy": "Diabetic Retinopathy",
        "normal": "Normal",
        "cataract": "Cataract",
        "glaucoma": "Glaucoma",
    }
    return mapping.get(str(value).strip().lower(), str(value))


@router.get("/patient/{patient_id}")
def patient_analytics(patient_id: str):
    docs = (
        db.collection("analyses")
        .where("patient_id", "==", patient_id)
        .stream()
    )

    analyses = [doc.to_dict() for doc in docs]
    analyses.sort(key=lambda x: x.get("created_at", ""))

    completed = [
        a for a in analyses
        if a.get("predicted_class") is not None
        and a.get("prediction_probability") is not None
    ]

    distribution = {name: 0 for name in CLASS_NAMES}
    confidence_values = []
    trend = []

    for item in completed:
        label = _normalise_class(item.get("predicted_class"))
        if label in distribution:
            distribution[label] += 1
        probability = item.get("prediction_probability")
        if probability is not None:
            confidence_values.append(float(probability))
        trend.append({
            "analysis_id": item.get("analysis_id"),
            "created_at": item.get("created_at"),
            "predicted_class": label,
            "prediction_probability": probability,
        })

    return {
        "success": True,
        "patient_id": patient_id,
        "total_analyses": len(analyses),
        "completed_analyses": len(completed),
        "pending_analyses": len(analyses) - len(completed),
        "disease_distribution": distribution,
        "average_confidence": round(sum(confidence_values) / len(confidence_values), 2) if confidence_values else None,
        "latest_prediction": trend[-1] if trend else None,
        "confidence_trend": trend,
        "data_source": "Firestore analyses",
    }
