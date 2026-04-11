# Endometriosis Analyser

An iOS application (SwiftUI target) that helps users see whether their symptoms **may be consistent** with patterns seen in an **anonymised dataset** of confirmed cases — framed explicitly as *you may want to speak to a specialist*, not a clinical diagnosis (reflecting the long delay many people face before diagnosis).

A **FastAPI** backend (suitable for **Railway** / **Fly.io**) sits behind **JWT**-protected routes, with room for **PostgreSQL**, **pgvector** / **FAISS**, and **sentence-transformers** for embedding-based cosine similarity. This repo contains a **working API subset** plus **prototype** pieces you can harden for HIPAA/GDPR-oriented deployments.

## Product shape (target)

| Area | Intent |
|------|--------|
| **iOS (SwiftUI)** | 7-screen onboarding (cycle + symptoms), daily **NRS** pain log + tags, **results** (risk band + matched themes + plain-language copy), **MapKit** gynaecologist finder |
| **HealthKit** | Pull cycle data where the user opts in (stub in onboarding copy; wire `HKCategoryType` / flow data) |
| **Sign in with Apple** | Account + **JWT** stored in **Keychain** (`kSecAttrAccessibleWhenUnlockedThisDeviceOnly`); gate sensitive views with **Face ID / Touch ID** via **LocalAuthentication** |
| **Backend** | JWT auth gateway, Postgres for profiles + logs + anonymised reference cases, **embedding + cosine** matching, **PDF** visit report, **Google Places** nearby lookup |
| **Compliance posture** | TLS 1.3 in transit, encryption at rest in DB, de-identification pipeline; legal/clinical review still required |

## Repository layout

| Path | What |
|------|------|
| `ios/` | **SwiftUI** sources + Xcode setup notes — **primary iOS target** |
| `mobile/` | Earlier **Expo / React Native** prototype (optional; not the SwiftUI app) |
| `backend/` | **FastAPI** service: legacy survey flow **and** new analyser endpoints |

## Backend (FastAPI)

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # set JWT_SECRET_KEY, optional DATABASE_URL + GOOGLE_PLACES_API_KEY
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

- OpenAPI: http://127.0.0.1:8000/docs  

**Analyser API (JWT)**

1. `POST /api/v1/auth/apple` — body `{"apple_user_id":"..."}` → `access_token` (**dev stub**; verify Apple `identityToken` in production).  
2. `POST /api/v1/analyzer/analyze` — `Authorization: Bearer …`, body `{"symptom_vector":[5 floats]}` → `risk_band`, `matched_symptoms`, `explanation_markdown`.  
3. `POST /api/v1/reports/visit-summary.pdf` — same auth + vector → PDF bytes.  
4. `GET /api/v1/places/gynecologists?lat=&lng=&radius_m=` — uses **Google Places** when `GOOGLE_PLACES_API_KEY` is set; otherwise falls back to mock data.

**Legacy hackathon routes** under `/api/v1/survey/*` and `/api/v1/providers/suggestions` remain for the Expo app.

**ML / Postgres stack (optional)** — see `backend/requirements-ml.txt` for sentence-transformers + pgvector + SQLAlchemy scaffolding ideas.

## iOS (SwiftUI)

Open **`ios/EndometriosisAnalyser.xcodeproj`** in Xcode (⌘R on a Simulator). If Xcode asks, accept the license with `sudo xcodebuild -license accept` and pick a **Signing Team**. Details: **`ios/README.md`**. Set **`APIConfiguration.baseURL`** for your FastAPI host.

## Disclaimer

This codebase does **not** provide medical diagnosis or treatment. It is a technical foundation only; you are responsible for regulatory, clinical, and privacy review before shipping to users.
