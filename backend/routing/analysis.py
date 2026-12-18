
from concurrent.futures import ThreadPoolExecutor

from routing.checkpoints import generate_checkpoints
from weather.services import get_weather_for_checkpoint
from risk_engine.services import calculate_checkpoint_risk


def fetch_checkpoint_weather(checkpoint):
    try:
        weather = get_weather_for_checkpoint(
            latitude=checkpoint["latitude"],
            longitude=checkpoint["longitude"],
            arrival_time=checkpoint["estimated_arrival"]
        )
        return weather, None

    except Exception as error:
        return None, str(error)


def analyze_route_weather(
    route,
    departure_time,
    load_weight_lb,
    interval_miles=25
):
    geometry = route.get("geometry", {})
    coordinates = geometry.get("coordinates", [])

    route_distance_km = route.get("distance_km", 0)
    duration_minutes = route.get("duration_minutes", 0)

    checkpoints = generate_checkpoints(
        coordinates=coordinates,
        route_distance_km=route_distance_km,
        duration_minutes=duration_minutes,
        departure_time=departure_time,
        interval_miles=interval_miles
    )

    with ThreadPoolExecutor(max_workers=5) as executor:
        weather_results = list(
            executor.map(fetch_checkpoint_weather, checkpoints)
        )

    for checkpoint, (weather, error) in zip(
        checkpoints, weather_results
    ):
        checkpoint["weather"] = weather
        checkpoint["weather_error"] = error

        checkpoint["risk"] = calculate_checkpoint_risk(
            weather=weather,
            load_weight_lb=load_weight_lb
        )

    return {
        "route_id": route.get("route_id"),
        "distance_km": route_distance_km,
        "duration_minutes": duration_minutes,
        "geometry": geometry,
        "checkpoint_count": len(checkpoints),
        "checkpoints": checkpoints
    }
