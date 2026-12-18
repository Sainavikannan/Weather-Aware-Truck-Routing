
import math
from datetime import datetime, timedelta

EARTH_RADIUS_KM = 6371.0
MILES_TO_KM = 1.609344


def calculate_distance(point1, point2):
    lon1, lat1 = point1
    lon2, lat2 = point2

    lat1 = math.radians(lat1)
    lat2 = math.radians(lat2)

    dlat = lat2 - lat1
    dlon = math.radians(lon2 - lon1)

    a = (
        math.sin(dlat / 2) ** 2
        + math.cos(lat1)
        * math.cos(lat2)
        * math.sin(dlon / 2) ** 2
    )

    return 2 * EARTH_RADIUS_KM * math.asin(math.sqrt(a))


def interpolate_point(point1, point2, fraction):
    lon = point1[0] + (point2[0] - point1[0]) * fraction
    lat = point1[1] + (point2[1] - point1[1]) * fraction

    return [lon, lat]


def generate_checkpoints(
    coordinates,
    route_distance_km,
    duration_minutes,
    departure_time,
    interval_miles=25
):
    if not coordinates or len(coordinates) < 2:
        raise ValueError("Route must contain at least two coordinates.")

    if route_distance_km <= 0:
        raise ValueError("Route distance must be positive.")

    if interval_miles <= 0:
        raise ValueError("Checkpoint interval must be positive.")

    departure = datetime.fromisoformat(
        departure_time.replace("Z", "+00:00")
    )

    cumulative = [0.0]

    for i in range(1, len(coordinates)):
        distance = calculate_distance(
            coordinates[i - 1],
            coordinates[i]
        )
        cumulative.append(cumulative[-1] + distance)

    geometry_distance = cumulative[-1]

    if geometry_distance == 0:
        raise ValueError("Route geometry has zero distance.")

    # Scale geometry distance to actual road distance
    scale = route_distance_km / geometry_distance

    interval_km = interval_miles * MILES_TO_KM

    targets = []
    current = interval_km

    while current < route_distance_km:
        targets.append(current)
        current += interval_km

    targets.append(route_distance_km)

    checkpoints = []

    for index, target in enumerate(targets, start=1):

        geometry_target = target / scale

        segment = next(
            (
                i for i in range(1, len(cumulative))
                if cumulative[i] >= geometry_target
            ),
            len(cumulative) - 1
        )

        segment_start = cumulative[segment - 1]
        segment_end = cumulative[segment]

        fraction = (
            (geometry_target - segment_start)
            / (segment_end - segment_start)
            if segment_end > segment_start
            else 0
        )

        point = interpolate_point(
            coordinates[segment - 1],
            coordinates[segment],
            fraction
        )

        progress = target / route_distance_km

        arrival = departure + timedelta(
            minutes=duration_minutes * progress
        )

        checkpoints.append({
            "checkpoint_id": index,
            "distance_from_start_miles": round(
                target / MILES_TO_KM, 2
            ),
            "latitude": point[1],
            "longitude": point[0],
            "estimated_arrival": arrival.isoformat()
        })

    return checkpoints
