
# Merged Breast Cancer AI Project

This merged project contains your React frontend and a FastAPI backend ready for Docker.

## Structure
- frontend/  (your React app)
- backend/   (FastAPI app, put your trained model in backend/model/trained_model.h5)
- training/  (notebook for retraining)

## Quick start (local Docker)
1. Build and run:
   docker-compose up --build
2. Backend: http://localhost:8000
   Frontend: http://localhost:3000

## Notes
- Replace the placeholder `backend/model/trained_model.h5` with your real Keras .h5 model file.
- If you prefer local (non-Docker) run, follow instructions in backend/requirements.txt and run `uvicorn main:app --reload` inside backend.
