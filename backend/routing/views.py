import json

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST

from routing.services import get_route_options
from routing.analysis import analyze_route_weather
from risk_engine.recommendation import recommend_best_route

from .models import UserSettings, RouteWiseUser
from .serializers import RouteWiseUserSerializer


# ==========================================
# ROUTE PLANNING API
# ==========================================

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


# ==========================================
# USER SETTINGS API
# ==========================================

@csrf_exempt
def settings_api(request):

    if request.method == "GET":

        email = request.GET.get("email", "").strip().lower()

        if not email:
            return JsonResponse({
                "success": False,
                "error": "Email is required."
            }, status=400)

        try:
            setting = UserSettings.objects.get(email=email)

            return JsonResponse({
                "success": True,
                "settings": {
                    "name": setting.display_name,
                    "email": setting.email,
                    "emailNotifications": setting.email_notifications,
                    "dailyReport": setting.daily_reports,
                    "weatherAlerts": setting.weather_alerts,
                    "highRiskAlerts": setting.high_risk_alerts,
                    "temperatureUnit": setting.temperature_unit,
                    "windUnit": setting.wind_unit,
                }
            })

        except UserSettings.DoesNotExist:
            return JsonResponse({
                "success": False,
                "error": "Settings not found."
            }, status=404)

    elif request.method == "POST":

        try:
            body = json.loads(request.body)

            email = body.get("email", "").strip().lower()
            name = body.get("name", "").strip()

            if not email or not name:
                return JsonResponse({
                    "success": False,
                    "error": "Name and email are required."
                }, status=400)

            temperature_unit = body.get("temperatureUnit", "Celsius")
            wind_unit = body.get("windUnit", "km/h")

            if temperature_unit not in ["Celsius", "Fahrenheit"]:
                return JsonResponse({
                    "success": False,
                    "error": "Invalid temperature unit."
                }, status=400)

            if wind_unit not in ["km/h", "mph"]:
                return JsonResponse({
                    "success": False,
                    "error": "Invalid wind speed unit."
                }, status=400)

            setting, created = UserSettings.objects.update_or_create(
                email=email,
                defaults={
                    "display_name": name,
                    "email_notifications": body.get("emailNotifications", True),
                    "daily_reports": body.get("dailyReport", False),
                    "weather_alerts": body.get("weatherAlerts", True),
                    "high_risk_alerts": body.get("highRiskAlerts", True),
                    "temperature_unit": temperature_unit,
                    "wind_unit": wind_unit,
                }
            )

            return JsonResponse({
                "success": True,
                "message": "Settings saved successfully.",
                "settings": {
                    "name": setting.display_name,
                    "email": setting.email,
                    "emailNotifications": setting.email_notifications,
                    "dailyReport": setting.daily_reports,
                    "weatherAlerts": setting.weather_alerts,
                    "highRiskAlerts": setting.high_risk_alerts,
                    "temperatureUnit": setting.temperature_unit,
                    "windUnit": setting.wind_unit,
                }
            })

        except json.JSONDecodeError:
            return JsonResponse({
                "success": False,
                "error": "Invalid JSON request."
            }, status=400)

    return JsonResponse({
        "success": False,
        "error": "Method not allowed."
    }, status=405)


# ==========================================
# ADMIN - GET ALL USERS / CREATE USER
# ==========================================

@csrf_exempt
def users_api(request):

    if request.method == "GET":

        users = RouteWiseUser.objects.all().order_by("-created_at")

        serializer = RouteWiseUserSerializer(users, many=True)

        return JsonResponse({
            "success": True,
            "users": serializer.data
        })

    elif request.method == "POST":

        try:
            body = json.loads(request.body)

            name = body.get("name", "").strip()
            email = body.get("email", "").strip().lower()
            role = body.get("role", "Staff")
            status = body.get("status", "Active")

            if not name or not email:
                return JsonResponse({
                    "success": False,
                    "error": "Name and email are required."
                }, status=400)

            if role not in ["Admin", "Manager", "Staff"]:
                return JsonResponse({
                    "success": False,
                    "error": "Invalid role."
                }, status=400)

            if status not in ["Active", "Inactive"]:
                return JsonResponse({
                    "success": False,
                    "error": "Invalid status."
                }, status=400)

            if RouteWiseUser.objects.filter(email=email).exists():
                return JsonResponse({
                    "success": False,
                    "error": "Email already exists."
                }, status=409)

            user = RouteWiseUser.objects.create(
                name=name,
                email=email,
                role=role,
                status=status
            )

            serializer = RouteWiseUserSerializer(user)

            return JsonResponse({
                "success": True,
                "message": "User created successfully.",
                "user": serializer.data
            }, status=201)

        except json.JSONDecodeError:
            return JsonResponse({
                "success": False,
                "error": "Invalid JSON request."
            }, status=400)

    return JsonResponse({
        "success": False,
        "error": "Method not allowed."
    }, status=405)


# ==========================================
# ADMIN - UPDATE / DELETE USER
# ==========================================

@csrf_exempt
def user_detail_api(request, user_id):

    try:
        user = RouteWiseUser.objects.get(id=user_id)

    except RouteWiseUser.DoesNotExist:
        return JsonResponse({
            "success": False,
            "error": "User not found."
        }, status=404)

    if request.method == "PUT":

        try:
            body = json.loads(request.body)

            name = body.get("name", user.name).strip()
            email = body.get("email", user.email).strip().lower()
            role = body.get("role", user.role)
            status = body.get("status", user.status)

            if not name or not email:
                return JsonResponse({
                    "success": False,
                    "error": "Name and email are required."
                }, status=400)

            if role not in ["Admin", "Manager", "Staff"]:
                return JsonResponse({
                    "success": False,
                    "error": "Invalid role."
                }, status=400)

            if status not in ["Active", "Inactive"]:
                return JsonResponse({
                    "success": False,
                    "error": "Invalid status."
                }, status=400)

            if RouteWiseUser.objects.filter(
                email=email
            ).exclude(id=user.id).exists():

                return JsonResponse({
                    "success": False,
                    "error": "Email already exists."
                }, status=409)

            user.name = name
            user.email = email
            user.role = role
            user.status = status

            user.save()

            return JsonResponse({
                "success": True,
                "message": "User updated successfully.",
                "user": RouteWiseUserSerializer(user).data
            })

        except json.JSONDecodeError:
            return JsonResponse({
                "success": False,
                "error": "Invalid JSON request."
            }, status=400)

    elif request.method == "DELETE":

        user.delete()

        return JsonResponse({
            "success": True,
            "message": "User deleted successfully."
        })

    return JsonResponse({
        "success": False,
        "error": "Method not allowed."
    }, status=405)