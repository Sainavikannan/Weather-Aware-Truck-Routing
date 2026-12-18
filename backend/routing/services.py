
import requests


NOMINATIM_URL = "https://nominatim.openstreetmap.org/search"
OSRM_URL = "https://router.project-osrm.org/route/v1/driving"


def get_coordinates(place):
    """Convert a place name into latitude and longitude."""

    response = requests.get(
        NOMINATIM_URL,
        params={
            "q": place,
            "format": "json",
            "limit": 1
        },
        headers={
            "User-Agent": "WeatherAwareTruckRouting/1.0"
        },
        timeout=20
    )

    response.raise_for_status()
    results = response.json()

    if not results:
        raise ValueError(f"Location not found: {place}")

    return {
        "latitude": float(results[0]["lat"]),
        "longitude": float(results[0]["lon"])
    }


def get_route_options(origin, destination):
    """Get alternative driving routes between two locations."""

    start = get_coordinates(origin)
    end = get_coordinates(destination)

    coordinates = (
        f"{start['longitude']},{start['latitude']};"
        f"{end['longitude']},{end['latitude']}"
    )

    response = requests.get(
        f"{OSRM_URL}/{coordinates}",
        params={
            "alternatives": 3,
            "overview": "full",
            "geometries": "geojson",
            "steps": "false"
        },
        timeout=30
    )

    response.raise_for_status()
    data = response.json()

    if data.get("code") != "Ok":
        raise ValueError("Unable to generate routes.")

    routes = []

    for index, route in enumerate(data.get("routes", []), start=1):
        routes.append({
            "route_id": index,
            "distance_km": round(route["distance"] / 1000, 2),
            "duration_minutes": round(route["duration"] / 60, 2),
            "geometry": route["geometry"]
        })

    if not routes:
        raise ValueError("No routes available.")

    return routes
