from app.schemas.survey import ProviderSuggestion


def list_suggestions(lat: float | None, lng: float | None) -> list[ProviderSuggestion]:
    """
    Placeholder results. Replace with Google Places / Apple MapKit search on the client
    or a geocoding + directory API on the server.
    """
    if lat is not None and lng is not None:
        return [
            ProviderSuggestion(
                name="Nearby Women's Health Clinic (example)",
                address="Enable Places API for real listings",
                distance_km=None,
                note="Mock entry — wire your provider search here.",
            ),
            ProviderSuggestion(
                name="City OB-GYN Group (example)",
                address="Search by your coordinates",
                note="Use device location or ZIP to rank real practices.",
            ),
        ]

    return [
        ProviderSuggestion(
            name="Find a board-certified OB-GYN",
            address=None,
            note="Add your city or enable location to see nearby options.",
        ),
        ProviderSuggestion(
            name="ACOG physician lookup (web)",
            address="https://www.acog.org/womens-health/health-issues",
            note="Use official directories; verify credentials and insurance.",
        ),
    ]
