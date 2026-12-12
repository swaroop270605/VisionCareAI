
from app.firebase import db
from app.models.report import Report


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

    return mapping.get(
        str(value).strip().lower(),
        str(value)
    )


def create_report(report: Report):
    # --------------------------------------------------
    # FETCH AI ANALYSIS INFORMATION
    # --------------------------------------------------

    analysis_doc = (
        db.collection("analyses")
        .document(report.analysis_id)
        .get()
    )

    if not analysis_doc.exists:
        return {
            "success": False,
            "message": "Analysis not found."
        }

    analysis = analysis_doc.to_dict() or {}

    # --------------------------------------------------
    # FETCH PATIENT INFORMATION
    # --------------------------------------------------

    patient_doc = (
        db.collection("patients")
        .document(report.patient_id)
        .get()
    )

    patient = (
        patient_doc.to_dict()
        if patient_doc.exists
        else {}
    )

    # --------------------------------------------------
    # PATIENT INFORMATION
    # --------------------------------------------------

    report.patient_name = patient.get("patient_name")

    report.hospital_patient_id = patient.get(
        "hospital_patient_id"
    )

    report.patient_age = patient.get("age")

    report.patient_gender = patient.get("gender")

    report.patient_phone = patient.get("phone")

    report.patient_email = patient.get("email")

    # --------------------------------------------------
    # AI ANALYSIS INFORMATION
    # --------------------------------------------------

    report.predicted_class = analysis.get(
        "predicted_class"
    )

    report.prediction_probability = analysis.get(
        "prediction_probability"
    )

    report.prediction_distribution = (
        analysis.get("prediction_distribution") or []
    )

    report.image_name = analysis.get("image_name")

    report.gradcam_image = analysis.get("gradcam_image")

    report.doctor_notes = (
        analysis.get("doctor_notes") or ""
    )

    report.report_status = (
        "Completed"
        if report.predicted_class is not None
        else "Pending"
    )

    # --------------------------------------------------
    # COMPARISON INFORMATION
    # --------------------------------------------------

    comparisons = (
        db.collection("comparisons")
        .where(
            "current_analysis_id",
            "==",
            report.analysis_id
        )
        .stream()
    )

    latest_comparison = None

    for doc in comparisons:
        latest_comparison = doc.to_dict()

    if latest_comparison:

        report.comparison_summary = (
            latest_comparison.get("summary")
        )

        report.previous_analysis_id = (
            latest_comparison.get(
                "previous_analysis_id"
            )
        )

        report.previous_prediction = (
            latest_comparison.get(
                "previous_prediction"
            )
        )

        report.previous_probability = (
            latest_comparison.get(
                "previous_probability"
            )
        )

        report.current_prediction = (
            latest_comparison.get(
                "current_prediction"
            )
        )

        report.current_probability = (
            latest_comparison.get(
                "current_probability"
            )
        )

        report.confidence_change = (
            latest_comparison.get(
                "confidence_change"
            )
        )

        report.progression_status = (
            latest_comparison.get(
                "progression_status"
            )
        )

    # --------------------------------------------------
    # PATIENT ANALYSIS STATISTICS
    # --------------------------------------------------

    analysis_docs = (
        db.collection("analyses")
        .where(
            "patient_id",
            "==",
            report.patient_id
        )
        .stream()
    )

    analyses = [
        doc.to_dict() or {}
        for doc in analysis_docs
    ]

    completed = [
        item
        for item in analyses
        if (
            item.get("predicted_class") is not None
            and item.get("prediction_probability") is not None
        )
    ]

    confidence_values = [
        float(item["prediction_probability"])
        for item in completed
    ]

    distribution = {}

    for item in completed:

        label = _normalise_class(
            item.get("predicted_class")
        )

        if label:
            distribution[label] = (
                distribution.get(label, 0) + 1
            )

    report.total_analyses = len(analyses)

    report.completed_analyses = len(completed)

    report.pending_analyses = (
        len(analyses) - len(completed)
    )

    report.average_confidence = (
        round(
            sum(confidence_values)
            / len(confidence_values),
            2
        )
        if confidence_values
        else None
    )

    report.disease_distribution = distribution

    # --------------------------------------------------
    # SAVE REPORT TO FIREBASE
    # --------------------------------------------------

    db.collection("reports").document(
        report.report_id
    ).set(
        report.model_dump(mode="json")
    )

    return {
        "success": True,
        "message": "Report created successfully.",
        "report_id": report.report_id
    }


def get_report(report_id: str):

    # --------------------------------------------------
    # FETCH REPORT FROM FIREBASE
    # --------------------------------------------------

    doc = (
        db.collection("reports")
        .document(report_id)
        .get()
    )

    if not doc.exists:
        return {
            "success": False,
            "message": "Report not found."
        }

    report = doc.to_dict() or {}

    # --------------------------------------------------
    # FETCH PATIENT DETAILS
    # This also supports older reports that do not
    # contain patient demographic information.
    # --------------------------------------------------

    patient_id = report.get("patient_id")

    if patient_id:

        patient_doc = (
            db.collection("patients")
            .document(patient_id)
            .get()
        )

        if patient_doc.exists:

            patient = (
                patient_doc.to_dict() or {}
            )

            # Patient Name
            report["patient_name"] = (
                report.get("patient_name")
                or patient.get("patient_name")
            )

            # Hospital Patient ID
            report["hospital_patient_id"] = (
                report.get("hospital_patient_id")
                or patient.get("hospital_patient_id")
            )

            # Patient Age
            if report.get("patient_age") is None:
                report["patient_age"] = patient.get("age")

            # Patient Gender
            report["patient_gender"] = (
                report.get("patient_gender")
                or patient.get("gender")
            )

            # Patient Phone
            report["patient_phone"] = (
                report.get("patient_phone")
                or patient.get("phone")
            )

            # Patient Email
            report["patient_email"] = (
                report.get("patient_email")
                or patient.get("email")
            )

    # --------------------------------------------------
    # RETURN COMPLETE REPORT
    # --------------------------------------------------

    return {
        "success": True,
        "report": report
    }


def get_patient_reports(patient_id: str):

    docs = (
        db.collection("reports")
        .where(
            "patient_id",
            "==",
            patient_id
        )
        .stream()
    )

    reports = [
        doc.to_dict() or {}
        for doc in docs
    ]

    reports.sort(
        key=lambda x: x.get("created_at", "")
    )

    return {
        "success": True,
        "count": len(reports),
        "reports": reports
    }
