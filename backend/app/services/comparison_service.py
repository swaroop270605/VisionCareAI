from app.firebase import db
from app.models.comparison import Comparison


def create_comparison(comparison: Comparison):
    previous_doc = db.collection("analyses").document(comparison.previous_analysis_id).get()
    current_doc = db.collection("analyses").document(comparison.current_analysis_id).get()

    previous = previous_doc.to_dict() if previous_doc.exists else {}
    current = current_doc.to_dict() if current_doc.exists else {}

    comparison.previous_prediction = previous.get("predicted_class")
    comparison.current_prediction = current.get("predicted_class")
    comparison.previous_probability = previous.get("prediction_probability")
    comparison.current_probability = current.get("prediction_probability")
    comparison.previous_image_name = previous.get("image_name")
    comparison.current_image_name = current.get("image_name")
    comparison.previous_gradcam_image = previous.get("gradcam_image")
    comparison.current_gradcam_image = current.get("gradcam_image")

    if comparison.previous_probability is not None and comparison.current_probability is not None:
        comparison.confidence_change = round(float(comparison.current_probability) - float(comparison.previous_probability), 2)
    else:
        comparison.confidence_change = None

    if comparison.previous_prediction is None or comparison.current_prediction is None:
        comparison.change_detected = False
        comparison.progression_status = "Pending"
        comparison.summary = "Comparison pending until both analyses have completed AI prediction."
    elif comparison.previous_prediction != comparison.current_prediction:
        comparison.change_detected = True
        comparison.progression_status = "Changed"
        comparison.summary = f"Prediction changed from {comparison.previous_prediction} to {comparison.current_prediction}."
    elif comparison.confidence_change is not None and abs(comparison.confidence_change) >= 5:
        comparison.change_detected = True
        comparison.progression_status = "Confidence Changed"
        comparison.summary = (
            f"Prediction remained {comparison.current_prediction}, but confidence changed "
            f"from {comparison.previous_probability}% to {comparison.current_probability}%."
        )
    else:
        comparison.change_detected = False
        comparison.progression_status = "Stable"
        comparison.summary = f"Prediction remained {comparison.current_prediction}. Confidence remained stable."

    db.collection("comparisons").document(comparison.comparison_id).set(
        comparison.model_dump(mode="json")
    )

    return {
        "success": True,
        "message": "Comparison created successfully.",
        "comparison_id": comparison.comparison_id,
        "change_detected": comparison.change_detected,
        "progression_status": comparison.progression_status,
        "summary": comparison.summary,
    }


def get_comparison(comparison_id: str):
    doc = db.collection("comparisons").document(comparison_id).get()
    if not doc.exists:
        return {"success": False, "message": "Comparison not found."}
    return {"success": True, "comparison": doc.to_dict()}
