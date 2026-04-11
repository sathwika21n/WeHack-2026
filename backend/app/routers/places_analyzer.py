from fastapi import APIRouter, Query

from app.schemas.survey import ProviderSuggestion
from app.services.places_client import nearby_gynecologists
from app.services.providers_mock import list_suggestions

router = APIRouter(prefix="/places", tags=["places"])


@router.get("/gynecologists", response_model=list[ProviderSuggestion])
async def gynecologists_nearby(
    lat: float = Query(...),
    lng: float = Query(...),
    radius_m: int = Query(default=8000, ge=1000, le=50000),
) -> list[ProviderSuggestion]:
    rows = await nearby_gynecologists(lat, lng, radius_m=radius_m)
    if rows:
        return [
            ProviderSuggestion(
                name=r.get("name") or "Practice",
                address=r.get("vicinity"),
                note=r.get("google_maps_uri") or r.get("primary_type"),
            )
            for r in rows
        ]
    return list_suggestions(lat, lng)
