
import requests
import time
from datetime import datetime, timezone

OPEN_METEO_URL = "https://api.open-meteo.com/v1/forecast"


def get_weather_for_checkpoint(latitude, longitude, arrival_time):
    target_time = datetime.fromisoformat(
        arrival_time.replace("Z", "+00:00")
    )

    if target_time.tzinfo is None:
        target_time = target_time.replace(tzinfo=timezone.utc)

    target_time = target_time.astimezone(timezone.utc)

    params = {
        "latitude": latitude,
        "longitude": longitude,
        "hourly": "temperature_2m,wind_speed_10m,rain,snowfall,weather_code",
        "wind_speed_unit": "mph",
        "precipitation_unit": "inch",
        "timezone": "UTC",
        "forecast_days": 16
    }

    response = None

    # Retry up to 3 times if the weather API temporarily fails.
    for attempt in range(3):
        try:
            response = requests.get(
                OPEN_METEO_URL,
                params=params,
                timeout=30
            )
            response.raise_for_status()
            break

        except requests.RequestException:
            if attempt == 2:
                raise
            time.sleep(2 * (attempt + 1))

    data = response.json()
    hourly = data.get("hourly", {})
    times = hourly.get("time", [])

    if not times:
        raise ValueError("Weather forecast is unavailable.")

    forecast_times = []

    for time_value in times:
        forecast_dt = datetime.fromisoformat(
            time_value.replace("Z", "+00:00")
        )

        if forecast_dt.tzinfo is None:
            forecast_dt = forecast_dt.replace(tzinfo=timezone.utc)

        forecast_times.append(forecast_dt.astimezone(timezone.utc))

    target_hour = target_time.replace(
        minute=0, second=0, microsecond=0
    )

    closest_index = min(
        range(len(forecast_times)),
        key=lambda i: abs(forecast_times[i] - target_hour)
    )

    temperature_values = hourly.get("temperature_2m", [])

    temperature = (
        temperature_values[closest_index]
        if len(temperature_values) > closest_index
        else None
    )

    wind = hourly["wind_speed_10m"][closest_index]
    rain = hourly["rain"][closest_index]
    snow_cm = hourly["snowfall"][closest_index]
    weather_code = hourly["weather_code"][closest_index]

    snow_inches = (
        round(snow_cm / 2.54, 3)
        if snow_cm is not None else None
    )

    return {
        "forecast_time": times[closest_index],
        "temperature_c": temperature,
        "wind_mph": wind,
        "rain_inches_per_hour": rain,
        "snow_inches_per_hour": snow_inches,
        "weather_code": weather_code
    }
