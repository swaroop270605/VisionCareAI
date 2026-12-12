# VisionCareAI - V2 update (generalisation + safety)

This is a full copy of the project with these changes. Your original
project folder is untouched.

## Changed files
Backend
- app/ai/model_loader.py   auto-detects the checkpoint type (hybrid or plain EfficientNet-B0), loads optional calibration
- app/ai/predictor.py      flip test-time augmentation, uncertainty flag, sorted top predictions, works with either model
- app/ai/preprocess.py     fundus-aware crop + square padding (switch: USE_FUNDUS_CROP)
- app/ai/validation.py     measures quality inside the retinal disc, hazy images only warn, better fundus check
                           (switch: RETINAL_CHECK_ENABLED)
- app/routes/predict.py    unique upload names, extension + size checks
New
- evaluate_external.py     accuracy on an external (unseen-source) test set
- check_validation.py      lists images the validator rejects (run before the demo)
- training/train_multisource.py   retraining script (multi-source, strong augmentation, calibration)
Frontend
- pages/AIAnalysis/AIAnalysis.jsx            shows the rejection reason, no empty analysis saved
- components/Patients/PredictionResultCard.jsx   low-confidence + quality warning banners

## Setup (same as before)
- Copy YOUR backend/.env and backend/firebase_key.json into backend/ (not included).
- Backend:  cd backend && uvicorn app.main:app --reload
- Frontend: cd frontend && npm install && npm run dev
- On startup the terminal prints: [model] loaded <file> as <kind> ...

## Demo-day checklist
1. Start backend; confirm the "[model] loaded ..." line appears on the first prediction.
2. python check_validation.py <folder of the images you will demo>  -> expect 0 rejected.
3. Upload 3-4 demo images through the UI (one per class) and check the results.
4. If results on your normal dataset images look WORSE than before, set USE_FUNDUS_CROP = False
   in app/ai/preprocess.py and restart.
5. If genuine retinal images are wrongly rejected, set RETINAL_CHECK_ENABLED = False in
   app/ai/validation.py and restart.
