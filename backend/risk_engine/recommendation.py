
RISK_SCORES = {
    "Low": 0,
    "Moderate": 1,
    "High": 2,
    "Severe": 3,
    "No Travel": 4,
    "Unknown": None
}


def calculate_route_summary(route):
    checkpoints = route.get("checkpoints", [])

    severe_miles = 0
    high_miles = 0
    no_travel_miles = 0
    total_risk_score = 0
    valid_miles = 0
    unknown_miles = 0

    previous_distance = 0

    for checkpoint in checkpoints:
        current_distance = checkpoint["distance_from_start_miles"]
        segment_miles = current_distance - previous_distance
        previous_distance = current_distance

        risk = checkpoint.get("risk", {})
        level = risk.get("risk_level", "Unknown")

        if level == "Severe":
            severe_miles += segment_miles
        elif level == "High":
            high_miles += segment_miles
        elif level == "No Travel":
            no_travel_miles += segment_miles

        score = RISK_SCORES.get(level)

        if score is None:
            unknown_miles += segment_miles
        else:
            total_risk_score += score * segment_miles
            valid_miles += segment_miles

    average_risk = (
        round(total_risk_score / valid_miles, 2)
        if valid_miles > 0 else None
    )

    summary = {
        "severe_miles": round(severe_miles, 2),
        "high_miles": round(high_miles, 2),
        "no_travel_miles": round(no_travel_miles, 2),
        "unknown_miles": round(unknown_miles, 2),
        "average_risk_score": average_risk
    }

    route["risk_summary"] = summary

    return summary


def recommend_best_route(routes):
    if not routes:
        return None

    for route in routes:
        calculate_route_summary(route)

    safe_routes = [
        route for route in routes
        if route["risk_summary"]["unknown_miles"] == 0
        and route["risk_summary"]["no_travel_miles"] == 0
    ]

    if not safe_routes:
        return None

    ranked_routes = sorted(
        safe_routes,
        key=lambda route: (
            route["risk_summary"]["severe_miles"],
            route["risk_summary"]["high_miles"],
            route["risk_summary"]["average_risk_score"],
            route["duration_minutes"]
        )
    )

    return ranked_routes[0]["route_id"]
