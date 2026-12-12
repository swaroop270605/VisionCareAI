from datetime import datetime
from app.firebase import db


def generate_id(prefix: str) -> str:
    """
    Generate sequential IDs.

    Example:
        PAT-2026-000001
        ANL-2026-000001
        RPT-2026-000001
        CMP-2026-000001
    """

    year = datetime.now().year

    counter_ref = db.collection("counters").document(prefix)
    counter = counter_ref.get()

    if counter.exists:
        current = counter.to_dict()["value"] + 1
    else:
        current = 1

    counter_ref.set({"value": current})

    return f"{prefix}-{year}-{current:06d}"