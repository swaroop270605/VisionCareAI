import firebase_admin
from firebase_admin import credentials, firestore
from pathlib import Path

from app.config import settings


BASE_DIR = Path(__file__).resolve().parent.parent

credential_path = settings.FIREBASE_CREDENTIALS.strip()

if not credential_path:
    credential_path = "firebase_key.json"

credential_file = Path(credential_path)

if not credential_file.is_absolute():
    credential_file = BASE_DIR / credential_file

if not credential_file.is_file():
    raise FileNotFoundError(
        f"Firebase credentials file not found: {credential_file}"
    )

if not firebase_admin._apps:
    cred = credentials.Certificate(credential_file)
    firebase_admin.initialize_app(cred)

db = firestore.client()