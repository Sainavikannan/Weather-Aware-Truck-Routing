
import time
import requests

from functools import lru_cache


NOMINATIM_URL = "https://nominatim.openstreetmap.org/search"
OSRM_URL = "https://router.project-osrm.org/route/v1/driving"


@lru_cache(maxsize=256)
def _get_coordinates_cached(place):
    """Find coordinates and cache the result for repeated searches."""

    for attempt in range(3):

        # Respect the public geocoding service's request rate.
        time.sleep(1)

        try:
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
                timeout=(5, 30)
            )

            if response.status_code == 429 or response.status_code >= 500:
                if attempt == 2:
                    raise ValueError(
                        "Location service is temporarily unavailable. "
                        "Please try again."
                    )

                time.sleep(2 ** attempt)
                continue

            response.raise_for_status()
            results = response.json()

            if not results:
                raise ValueError(f"Location not found: {place}")

            return {
                "latitude": float(results[0]["lat"]),
                "longitude": float(results[0]["lon"])
            }

        except (
            requests.exceptions.Timeout,
            requests.exceptions.ConnectionError
        ) as error:

            if attempt == 2:
                raise ValueError(
                    f"Location lookup timed out for {place}. "
                    "Please try again."
                ) from error

            time.sleep(2 ** attempt)

    raise ValueError(f"Unable to find coordinates for {place}")


def get_coordinates(place):
    """Convert a place name into latitude and longitude."""

    normalized_place = " ".join(place.strip().split())

    if not normalized_place:
        raise ValueError("Location cannot be empty.")

    return _get_coordinates_cached(normalized_place.casefold())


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
        timeout=60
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
