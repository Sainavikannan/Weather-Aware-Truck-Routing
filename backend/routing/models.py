from django.db import models


class UserSettings(models.Model):
    display_name = models.CharField(max_length=100)
    email = models.EmailField(unique=True)

    email_notifications = models.BooleanField(default=True)
    daily_reports = models.BooleanField(default=False)

    weather_alerts = models.BooleanField(default=True)
    high_risk_alerts = models.BooleanField(default=True)

    temperature_unit = models.CharField(
        max_length=20,
        default="Celsius"
    )

    wind_unit = models.CharField(
        max_length=20,
        default="km/h"
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.email


class RouteWiseUser(models.Model):
    ROLE_CHOICES = [
        ("Admin", "Admin"),
        ("Manager", "Manager"),
        ("Staff", "Staff"),
    ]

    STATUS_CHOICES = [
        ("Active", "Active"),
        ("Inactive", "Inactive"),
    ]

    name = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    role = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES,
        default="Staff"
    )
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="Active"
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} - {self.role}"