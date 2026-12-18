
RISK_LEVELS = {
    "Low": 0,
    "Moderate": 1,
    "High": 2,
    "Severe": 3,
    "No Travel": 4
}


def classify_wind(wind_mph):
    if wind_mph is None:
        return "Unknown"

    if wind_mph < 25:
        return "Low"
    elif wind_mph < 35:
        return "Moderate"
    elif wind_mph < 45:
        return "High"
    elif wind_mph < 55:
        return "Severe"
    else:
        return "No Travel"


def classify_rain(rain_inches):
    if rain_inches is None:
        return "Unknown"

    if rain_inches < 0.10:
        return "Low"
    elif rain_inches < 0.25:
        return "Moderate"
    elif rain_inches < 0.50:
        return "High"
    elif rain_inches <= 1.00:
        return "Severe"
    else:
        return "No Travel"


def classify_snow(snow_inches):
    if snow_inches is None:
        return "Unknown"

    if snow_inches < 0.5:
        return "Low"
    elif snow_inches < 1.0:
        return "Moderate"
    elif snow_inches < 2.0:
        return "High"
    elif snow_inches <= 3.0:
        return "Severe"
    else:
        return "No Travel"


def calculate_checkpoint_risk(weather, load_weight_lb):
    if not weather:
        return {
            "risk_level": "Unknown",
            "risk_score": None,
            "reasons": ["Weather data unavailable."]
        }

    wind = weather.get("wind_mph")
    rain = weather.get("rain_inches_per_hour")
    snow = weather.get("snow_inches_per_hour")

    hazards = {
        "Wind": classify_wind(wind),
        "Rain": classify_rain(rain),
        "Snow": classify_snow(snow)
    }

    valid_levels = [
        level for level in hazards.values()
        if level != "Unknown"
    ]

    if not valid_levels:
        return {
            "risk_level": "Unknown",
            "risk_score": None,
            "hazards": hazards,
            "reasons": ["Weather measurements unavailable."]
        }

    # Select the highest weather risk
    risk_level = max(
        valid_levels,
        key=lambda level: RISK_LEVELS[level]
    )

    reasons = []

    # Apply truck load rules based on wind speed
    if wind is not None:
        if wind >= 55:
            risk_level = "No Travel"
            reasons.append("Wind speed is 55 mph or higher.")

        elif 45 <= wind < 55 and load_weight_lb > 30000:
            risk_level = "No Travel"
            reasons.append(
                "Wind speed is 45-54 mph and load exceeds 30,000 lb."
            )

        elif 35 <= wind < 45 and load_weight_lb > 40000:
            if RISK_LEVELS[risk_level] < RISK_LEVELS["Severe"]:
                risk_level = "Severe"

            reasons.append(
                "Wind speed is 35-44 mph and load exceeds 40,000 lb."
            )

    # Explain weather risks
    for hazard, level in hazards.items():
        if level not in ("Low", "Unknown"):
            reasons.append(f"{hazard} risk is {level}.")

    if not reasons:
        reasons.append("Weather conditions are within low-risk limits.")

    return {
        "risk_level": risk_level,
        "risk_score": RISK_LEVELS[risk_level],
        "hazards": hazards,
        "reasons": reasons
    }
