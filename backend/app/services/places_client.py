import httpx

from app.core.config import get_settings


async def nearby_gynecologists(lat: float, lng: float, radius_m: int = 5000) -> list[dict]:
    """
    Places API (New) text search. Returns [] when the key is missing or Google rejects the
    request so callers can fall back to a curated list.
    """
    settings = get_settings()
    key = settings.google_places_api_key
    if not key:
        return []

    url = "https://places.googleapis.com/v1/places:searchText"
    headers = {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": key,
        "X-Goog-FieldMask": ",".join(
            [
                "places.displayName",
                "places.formattedAddress",
                "places.location",
                "places.googleMapsUri",
                "places.primaryType",
            ]
        ),
    }
    body = {
        "textQuery": "gynecologist OR OB-GYN",
        "maxResultCount": 10,
        "rankPreference": "DISTANCE",
        "locationBias": {
            "circle": {
                "center": {
                    "latitude": lat,
                    "longitude": lng,
                },
                "radius": float(radius_m),
            }
        },
    }

    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            r = await client.post(url, headers=headers, json=body)
            r.raise_for_status()
            data = r.json()
    except (httpx.HTTPError, ValueError):
        return []

    out: list[dict] = []
    for place in data.get("places", []):
        loc = place.get("location", {})
        out.append(
            {
                "name": place.get("displayName", {}).get("text"),
                "vicinity": place.get("formattedAddress"),
                "lat": loc.get("latitude"),
                "lng": loc.get("longitude"),
                "google_maps_uri": place.get("googleMapsUri"),
                "primary_type": place.get("primaryType"),
            }
        )
    return out
