import os
from dotenv import load_dotenv

load_dotenv()


class Settings:
    APP_NAME = "VisionCareAI Backend"
    APP_VERSION = "1.0.0"
    APP_DESCRIPTION = "AI-Assisted Retinal Disease Detection Backend"

    FIREBASE_CREDENTIALS = os.getenv("FIREBASE_CREDENTIALS", "")
    UPLOAD_FOLDER = "uploads"
    REPORT_FOLDER = "reports"


settings = Settings()