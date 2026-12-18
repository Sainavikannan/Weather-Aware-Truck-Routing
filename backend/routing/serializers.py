from rest_framework import serializers
from .models import RouteWiseUser


class RouteWiseUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = RouteWiseUser
        fields = [
            "id",
            "name",
            "email",
            "role",
            "status",
            "created_at",
        ]