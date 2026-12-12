from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.routes.health import router as health_router
from app.routes.upload import router as upload_router
from app.routes.patient import router as patient_router
from app.routes.analysis import router as analysis_router
from app.routes.comparison import router as comparison_router
from app.routes.report import router as report_router
from app.routes.predict import router as predict_router
from app.routes.analytics import router as analytics_router


app = FastAPI(
    title="VisionCareAI Backend",
    description="AI-Assisted Retinal Disease Detection Backend",
    version="1.0.0",
)


# ============================================================
# STATIC UPLOADS
# ============================================================

app.mount(
    "/uploads",
    StaticFiles(directory="uploads"),
    name="uploads",
)


# ============================================================
# CORS CONFIGURATION
# ============================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================
# ROOT
# ============================================================

@app.get("/", tags=["Root"])
def root():
    return {
        "message": "VisionCareAI Backend Running Successfully 🚀"
    }


# ============================================================
# ROUTERS
# ============================================================

app.include_router(health_router)
app.include_router(upload_router)
app.include_router(patient_router)
app.include_router(analysis_router)
app.include_router(comparison_router)
app.include_router(report_router)
app.include_router(predict_router)
app.include_router(analytics_router)