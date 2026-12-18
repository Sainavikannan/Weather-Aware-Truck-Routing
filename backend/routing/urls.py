
from django.urls import path
from . import views
from weather.views import forecast_api

urlpatterns = [
    # Route Planning
    path("routes/", views.routes_api, name="routes_api"),

    # Weather Forecast - 0 to 48 Hours
    path("weather-forecast/", forecast_api, name="weather_forecast_api"),

    # User Settings
    path("settings/", views.settings_api, name="settings_api"),

    # Admin User Management
    path("users/", views.users_api, name="users_api"),
    path("users/<int:user_id>/", views.user_detail_api, name="user_detail_api"),
]
