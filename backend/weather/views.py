
import json
from datetime import datetime, timedelta, timezone
from concurrent.futures import ThreadPoolExecutor

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST

from .services import get_weather_for_checkpoint
from risk_engine.services import calculate_checkpoint_risk


def fetch_forecast(checkpoint, forecast_hour, load_weight_lb):
    try:
        base_time = checkpoint.get("estimated_arrival")

        if not base_time:
            return None, "Checkpoint arrival time is missing."

        target_time = datetime.fromisoformat(
            base_time.replace("Z", "+00:00")
        )

        target_time += timedelta(hours=forecast_hour)

        weather = get_weather_for_checkpoint(
            latitude=float(checkpoint["latitude"]),
            longitude=float(checkpoint["longitude"]),
            arrival_time=target_time.isoformat()
        )

        risk = calculate_checkpoint_risk(
            weather=weather,
            load_weight_lb=load_weight_lb
        )

        return {
            **checkpoint,
            "weather": weather,
            "risk": risk
        }, None

    except Exception as error:
        return None, str(error)


@csrf_exempt
@require_POST
def forecast_api(request):
    try:
        body = json.loads(request.body)

        checkpoints = body.get("checkpoints", [])
        forecast_hour = body.get("forecast_hour", 0)
        load_weight_lb = body.get("load_weight_lb")

        if not isinstance(checkpoints, list) or not checkpoints:
            return JsonResponse({
                "success": False,
                "error": "Checkpoints are required."
            }, status=400)

        if (
            isinstance(forecast_hour, bool)
            or not isinstance(forecast_hour, int)
            or not 0 <= forecast_hour <= 48
        ):
            return JsonResponse({
                "success": False,
                "error": "Forecast hour must be between 0 and 48."
            }, status=400)

        if (
            isinstance(load_weight_lb, bool)
            or not isinstance(load_weight_lb, (int, float))
            or load_weight_lb < 0
        ):
            return JsonResponse({
                "success": False,
                "error": "Valid load weight is required."
            }, status=400)

        with ThreadPoolExecutor(max_workers=5) as executor:
            results = list(executor.map(
                lambda point: fetch_forecast(
                    point, forecast_hour, load_weight_lb
                ),
                checkpoints
            ))

        forecast_points = [
            result for result, error in results if result
        ]

        return JsonResponse({
            "success": True,
            "forecast_hour": forecast_hour,
            "checkpoint_count": len(forecast_points),
            "checkpoints": forecast_points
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
