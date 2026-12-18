
import json

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST

from routing.services import get_route_options
from routing.analysis import analyze_route_weather
from risk_engine.recommendation import recommend_best_route


@csrf_exempt
@require_POST
def routes_api(request):
    try:
        body = json.loads(request.body)

        origin = body.get("origin")
        destination = body.get("destination")
        departure_time = body.get("departure_time")
        interval_miles = body.get("interval_miles", 25)
        load_weight_lb = body.get("load_weight_lb")

        if not origin or not destination:
            return JsonResponse({
                "success": False,
                "error": "Origin and destination are required."
            }, status=400)

        if not departure_time:
            return JsonResponse({
                "success": False,
                "error": "Departure time is required."
            }, status=400)

        if (
            isinstance(load_weight_lb, bool)
            or not isinstance(load_weight_lb, (int, float))
            or load_weight_lb < 0
        ):
            return JsonResponse({
                "success": False,
                "error": "A valid non-negative load_weight_lb is required."
            }, status=400)

        if (
            isinstance(interval_miles, bool)
            or not isinstance(interval_miles, (int, float))
            or interval_miles <= 0
        ):
            return JsonResponse({
                "success": False,
                "error": "Interval miles must be a positive number."
            }, status=400)

        routes = get_route_options(origin, destination)

        if not routes:
            return JsonResponse({
                "success": False,
                "error": "No routes found."
            }, status=404)

        analyzed_routes = []

        for route in routes:
            analysis = analyze_route_weather(
                route=route,
                departure_time=departure_time,
                load_weight_lb=load_weight_lb,
                interval_miles=interval_miles
            )
            analyzed_routes.append(analysis)

        recommended_route_id = recommend_best_route(analyzed_routes)

        return JsonResponse({
            "success": True,
            "origin": origin,
            "destination": destination,
            "departure_time": departure_time,
            "load_weight_lb": load_weight_lb,
            "route_count": len(analyzed_routes),
            "recommended_route_id": recommended_route_id,
            "routes": analyzed_routes
        })

    except json.JSONDecodeError:
        return JsonResponse({
            "success": False,
            "error": "Invalid JSON request."
        }, status=400)

    except Exception as error:
        return JsonResponse({
            "success": False,
            "error": str(error)
        }, status=500)
