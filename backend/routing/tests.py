
import json
from django.test import SimpleTestCase, Client


class RouteAPITests(SimpleTestCase):

    def setUp(self):
        self.client = Client()
        self.url = "/api/routes/"

    def test_missing_origin_returns_400(self):
        data = {
            "destination": "Chennai",
            "departure_time": "2026-12-18T12:00:00+05:30",
            "load_weight_lb": 25000
        }

        response = self.client.post(
            self.url,
            data=json.dumps(data),
            content_type="application/json"
        )

        self.assertEqual(response.status_code, 400)
        self.assertFalse(response.json()["success"])

    def test_missing_departure_time_returns_400(self):
        data = {
            "origin": "Coimbatore",
            "destination": "Chennai",
            "load_weight_lb": 25000
        }

        response = self.client.post(
            self.url,
            data=json.dumps(data),
            content_type="application/json"
        )

        self.assertEqual(response.status_code, 400)
        self.assertFalse(response.json()["success"])

    def test_invalid_load_weight_returns_400(self):
        data = {
            "origin": "Coimbatore",
            "destination": "Chennai",
            "departure_time": "2026-12-18T12:00:00+05:30",
            "load_weight_lb": -100
        }

        response = self.client.post(
            self.url,
            data=json.dumps(data),
            content_type="application/json"
        )

        self.assertEqual(response.status_code, 400)
        self.assertFalse(response.json()["success"])

    def test_invalid_interval_returns_400(self):
        data = {
            "origin": "Coimbatore",
            "destination": "Chennai",
            "departure_time": "2026-12-18T12:00:00+05:30",
            "load_weight_lb": 25000,
            "interval_miles": 0
        }

        response = self.client.post(
            self.url,
            data=json.dumps(data),
            content_type="application/json"
        )

        self.assertEqual(response.status_code, 400)
        self.assertFalse(response.json()["success"])
