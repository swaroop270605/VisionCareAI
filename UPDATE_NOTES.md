# VisionCareAI - Coordinated UI/Backend Update

## Main changes
- Dashboard simplified to overview/statistics/system status; quick actions and recent activity removed.
- Dashboard greeting is time-aware: morning, afternoon, evening, night.
- AI Analysis is now a dedicated `/analysis` workspace instead of redirecting to Patients.
- Patients is focused on patient profile and analysis history.
- Doctor's Notes are saved against the current analysis and copied into generated reports.
- Comparison now supports patient selection, real stored scans, prediction/confidence comparison, distributions, statistics and Grad-CAM slots when the real model provides them.
- Reports now support search by report ID, patient name, patient ID and AI result.
- Report details include retinal image, Grad-CAM when available, prediction distribution, clinical statistics, longitudinal comparison and doctor's notes.
- PDF export includes the same available information and images.
- Real Grad-CAM is never fabricated. It appears only when returned by the trained model.
- `/uploads` is exposed by the backend so stored retinal images can be displayed by the frontend.

## Keep your existing secrets
This package intentionally does NOT contain your real `backend/.env` or `backend/firebase_key.json`.
Keep your existing local files, or create them from the example files before starting the backend.

## Frontend
Run in `frontend`:

```bash
npm install
npm run dev
```

## Backend
Run in `backend` using your existing Python environment and requirements:

```bash
uvicorn app.main:app --reload
```
