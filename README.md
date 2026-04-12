# EndoTrack

A private symptom check-in tool that helps people with potential endometriosis organize their health history into a structured summary for a specialist visit. Users complete a guided check-in, receive a clinician-ready summary, get an optional ML-based pattern-match score, and can find nearby gynecologic care providers.

> **Not a diagnostic tool.** EndoTrack documents symptoms and supports awareness — it does not diagnose or treat any medical condition.

---

## Features

- **Structured check-in** — guided questions covering cycle patterns, pain levels, symptoms, and relevant history
- **Clinician summary** — PDF-ready structured output users can bring to an appointment
- **Similarity insight (optional)** — scikit-learn model estimates low / moderate / high pattern similarity based on entered health details (age, BMI, pain level, symptom history)
- **Find care** — Google Places integration surfaces nearby gynecologic and reproductive care providers with direct Google Maps links
- **Welcome tour** — 5-step onboarding that sets expectations before any data is entered

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Vite|
| Backend | Python, FastAPI|
| ML | scikit-learn, NumPy, pandas|

---

## Project structure

```
endotrack/
├── web/                    # React frontend
│   ├── src/
│   │   ├── pages/          # Home, Check-in, Summary, Insights, Find care, About
│   │   └── components/
│   ├── package.json
│   └── vite.config.ts
├── backend/
│   ├── app/
│   │   ├── main.py         # FastAPI entry point
│   │   ├── core/
│   │   │   └── config.py   # Pydantic settings (JWT secret, database URL, etc.)
│   │   └── routers/        # API route handlers
│   ├── models/             # Trained .pkl model artifacts
│   ├── requirements.txt    # Core backend dependencies
│   └── requirements-ml.txt # ML dependencies
└── ios/                    # Xcode project (in progress)
```

---

## Getting started

### Prerequisites
- pip

### Frontend

```bash
cd web
npm install
npm run dev
```

The dev server starts at `http://localhost:5173`.

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt
pip install -r requirements-ml.txt
uvicorn app.main:app --reload
```

The API starts at `http://localhost:8000`. Interactive docs at `http://localhost:8000/docs`.

### Environment variables

Create a `.env` file in `backend/` with the following:

```env
SECRET_KEY=your_jwt_secret_here
DATABASE_URL=                   # optional — not required to run core features
GOOGLE_PLACES_API_KEY=          # required for live Find care results
```

---

## ML model

The similarity insight feature uses a pre-trained scikit-learn classifier stored in `backend/models/`. The model was trained on survey-style features:

- Age
- BMI
- Self-reported pain level (0–10)
- Symptom checklist responses
- Relevant medical history flags

Output is a three-class estimate: **low**, **moderate**, or **high** pattern similarity. This is intended to support a conversation with a clinician — it is not a diagnostic prediction.

To retrain the model, see `backend/train_model.py` (if present) or replace the `.pkl` files in `backend/models/`.

---


## Limitations and disclaimers

- EndoTrack is a symptom documentation tool, not a medical device or diagnostic system.
- The ML model produces a screening-style pattern match based on self-reported survey data — it has not been clinically validated.
- If you have severe pain or heavy bleeding, seek urgent care immediately.
- The Find care feature relies on Google Places availability. If an API key is not configured, a general suggestions fallback is shown.

---

## Contributing

This project was built during WeHack 2026.


