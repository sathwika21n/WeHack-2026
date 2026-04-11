from fastapi import APIRouter, Query

from app.schemas.survey import ProviderSuggestion
from app.services.providers_mock import list_suggestions

router = APIRouter(prefix="/providers", tags=["providers"])


@router.get("/suggestions", response_model=list[ProviderSuggestion])
def provider_suggestions(
    lat: float | None = Query(default=None),
    lng: float | None = Query(default=None),
) -> list[ProviderSuggestion]:
    return list_suggestions(lat, lng)
