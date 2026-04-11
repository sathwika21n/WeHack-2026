import httpx

from app.core.config import get_settings


async def nearby_gynecologists(lat: float, lng: float, radius_m: int = 5000) -> list[dict]:
    """
    Google Places Text Search / Nearby Search. Requires GOOGLE_PLACES_API_KEY.
    Returns [] if key missing (caller should fall back to curated list).
    """
    settings = get_settings()
    key = settings.google_places_api_key
    if not key:
        return []

    # Nearby Search (Places API)
    url = "https://maps.googleapis.com/maps/api/place/nearbysearch/json"
    params = {
        "location": f"{lat},{lng}",
        "radius": radius_m,
        "type": "doctor",
        "keyword": "gynecologist",
        "key": key,
    }
    async with httpx.AsyncClient(timeout=15.0) as client:
        r = await client.get(url, params=params)
        r.raise_for_status()
        data = r.json()
    out: list[dict] = []
    for p in data.get("results", [])[:10]:
        loc = p.get("geometry", {}).get("location", {})
        out.append(
            {
                "name": p.get("name"),
                "place_id": p.get("place_id"),
                "vicinity": p.get("vicinity"),
                "lat": loc.get("lat"),
                "lng": loc.get("lng"),
            }
        )
    return out
