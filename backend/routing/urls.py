from django.urls import path
from . import views

urlpatterns = [
    # Route Planning
    path("routes/", views.routes_api, name="routes_api"),

    # User Settings
    path("settings/", views.settings_api, name="settings_api"),

    # Admin User Management
    path("users/", views.users_api, name="users_api"),
    path("users/<int:user_id>/", views.user_detail_api, name="user_detail_api"),
]