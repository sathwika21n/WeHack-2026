from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings
from app.routers import (
    analyzer,
    auth,
    health,
    places_analyzer,
    providers,
    reports,
    survey,
)

settings = get_settings()

app = FastAPI(
    title=settings.app_name,
    description=(
        "FastAPI service for the web app: symptom check-in, JWT auth stub, similarity-based "
        "non-diagnostic risk bands, PDF visit summaries, and optional Google Places lookup."
    ),
    version="0.2.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(survey.router, prefix="/api/v1")
app.include_router(providers.router, prefix="/api/v1")
app.include_router(auth.router, prefix="/api/v1")
app.include_router(analyzer.router, prefix="/api/v1")
app.include_router(reports.router, prefix="/api/v1")
app.include_router(places_analyzer.router, prefix="/api/v1")
