
from django.test import SimpleTestCase
from unittest.mock import patch, Mock
import requests

from weather.services import get_weather_for_checkpoint


class WeatherServiceTests(SimpleTestCase):

    @patch("weather.services.requests.get")
    def test_weather_data_success(self, mock_get):
        mock_response = Mock()

        mock_response.json.return_value = {
            "hourly": {
                "time": [
                    "2026-12-18T07:00",
                    "2026-12-18T08:00"
                ],
                "temperature_2m": [27.9, 28.5],
                "wind_speed_10m": [10.5, 12.0],
                "rain": [0.05, 0.10],
                "snowfall": [0, 0],
                "weather_code": [1, 2]
            }
        }

        mock_response.raise_for_status.return_value = None
        mock_get.return_value = mock_response

        result = get_weather_for_checkpoint(
            latitude=11.0,
            longitude=77.0,
            arrival_time="2026-12-18T12:30:00+05:30"
        )

        self.assertEqual(result["temperature_c"], 27.9)
        self.assertEqual(result["wind_mph"], 10.5)
        self.assertEqual(result["rain_inches_per_hour"], 0.05)
        self.assertEqual(result["snow_inches_per_hour"], 0)
        self.assertEqual(result["weather_code"], 1)

    @patch("weather.services.requests.get")
    def test_temperature_is_requested_and_returned(self, mock_get):
        mock_response = Mock()

        mock_response.json.return_value = {
            "hourly": {
                "time": [
                    "2026-12-18T07:00",
                    "2026-12-18T08:00"
                ],
                "temperature_2m": [27.9, 29.2],
                "wind_speed_10m": [10.5, 12.0],
                "rain": [0.05, 0.10],
                "snowfall": [0, 0],
                "weather_code": [1, 2]
            }
        }

        mock_response.raise_for_status.return_value = None
        mock_get.return_value = mock_response

        result = get_weather_for_checkpoint(
            latitude=11.0,
            longitude=77.0,
            arrival_time="2026-12-18T14:00:00+05:30"
        )

        requested_hourly = mock_get.call_args.kwargs["params"]["hourly"]

        self.assertIn("temperature_2m", requested_hourly)
        self.assertEqual(result["temperature_c"], 29.2)

    @patch("weather.services.time.sleep")
    @patch("weather.services.requests.get")
    def test_weather_api_failure_after_retries(
        self, mock_get, mock_sleep
    ):
        mock_get.side_effect = requests.RequestException(
            "Weather API unavailable"
        )

        with self.assertRaises(requests.RequestException):
            get_weather_for_checkpoint(
                latitude=11.0,
                longitude=77.0,
                arrival_time="2026-12-18T12:30:00+05:30"
            )

        self.assertEqual(mock_get.call_count, 3)
        self.assertEqual(mock_sleep.call_count, 2)

    @patch("weather.services.requests.get")
    def test_empty_forecast_raises_error(self, mock_get):
        mock_response = Mock()

        mock_response.json.return_value = {
            "hourly": {
                "time": []
            }
        }

        mock_response.raise_for_status.return_value = None
        mock_get.return_value = mock_response

        with self.assertRaises(ValueError):
            get_weather_for_checkpoint(
                latitude=11.0,
                longitude=77.0,
                arrival_time="2026-12-18T12:30:00+05:30"
            )
