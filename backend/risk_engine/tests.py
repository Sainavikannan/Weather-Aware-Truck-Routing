
from django.test import SimpleTestCase
from risk_engine.recommendation import recommend_best_route


class RouteRecommendationTests(SimpleTestCase):

    def test_no_travel_route_is_not_recommended(self):
        routes = [
            {
                "route_id": 1,
                "duration_minutes": 300,
                "checkpoints": [
                    {
                        "distance_from_start_miles": 25,
                        "risk": {"risk_level": "No Travel"}
                    }
                ]
            },
            {
                "route_id": 2,
                "duration_minutes": 400,
                "checkpoints": [
                    {
                        "distance_from_start_miles": 25,
                        "risk": {"risk_level": "Low"}
                    }
                ]
            }
        ]

        result = recommend_best_route(routes)

        self.assertEqual(result, 2)

    def test_no_route_recommended_when_all_routes_have_no_travel_risk(self):
        routes = [
            {
                "route_id": 1,
                "duration_minutes": 300,
                "checkpoints": [
                    {
                        "distance_from_start_miles": 25,
                        "risk": {"risk_level": "No Travel"}
                    }
                ]
            },
            {
                "route_id": 2,
                "duration_minutes": 400,
                "checkpoints": [
                    {
                        "distance_from_start_miles": 25,
                        "risk": {"risk_level": "No Travel"}
                    }
                ]
            }
        ]

        result = recommend_best_route(routes)

        self.assertIsNone(result)
