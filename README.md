# Endometriosis Analyser

A **web application** (React + Vite) that helps users document symptoms and see whether their experiences **may be consistent** with patterns from an **anonymised** reference dataset — always framed as *you may want to speak to a specialist*, not a clinical diagnosis.

A **FastAPI** backend (suitable for **Railway** / **Fly.io**) powers structured check-ins, optional **JWT**-protected similarity insight, PDF reports, and **Google Places** (or mock) care suggestions.

## Quick start

### 1. Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # set JWT_SECRET_KEY; optional GOOGLE_PLACES_API_KEY
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

API docs: http://127.0.0.1:8000/docs

### 2. Web app

```bash
cd web
cp .env.example .env   # VITE_API_URL=http://127.0.0.1:8000
npm install
npm run dev
```

Open the URL Vite prints (usually http://127.0.0.1:5173). For production:

```bash
cd web && npm run build
```

Serve `web/dist/` behind HTTPS (e.g. Netlify, Vercel, Cloudflare Pages, or nginx).

## Web features

| Route | Purpose |
|-------|---------|
| `/` | Landing + entry points |
| `/welcome` | Short informational tour (7 steps) |
| `/check-in` | Dynamic questionnaire from `GET /api/v1/survey/schema` |
| `/summary` | Markdown visit notes from `POST /api/v1/survey/responses` |
| `/insights` | Demo similarity band via `POST /api/v1/analyzer/analyze` (JWT stub) |
| `/care` | Nearby or general provider list (Places + fallbacks) |
| `/about` | Disclaimer and privacy notes |

Configure the API base with **`VITE_API_URL`** (see `web/.env.example`).

## Backend API (summary)

- **Survey:** `GET /api/v1/survey/schema`, `POST /api/v1/survey/responses`
- **Auth (dev stub):** `POST /api/v1/auth/apple` → JWT
- **Analyzer:** `POST /api/v1/analyzer/analyze` (Bearer + 5-D vector)
- **PDF:** `POST /api/v1/reports/visit-summary.pdf`
- **Places:** `GET /api/v1/places/gynecologists?lat=&lng=` (optional key); **`GET /api/v1/providers/suggestions`** as a simpler fallback

Optional ML/Postgres stack: `backend/requirements-ml.txt`.

## Repository layout

| Path | What |
|------|------|
| **`web/`** | **Product UI** — React + TypeScript + Vite SPA |
| `backend/` | FastAPI service |

## Disclaimer

This codebase does **not** provide medical diagnosis or treatment. It is a technical foundation only; you are responsible for regulatory, clinical, and privacy review before shipping to users.
