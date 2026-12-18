
import {
  Thermometer,
  CloudRain,
  Wind,
  Cloud,
  ShieldAlert
} from "lucide-react";
import "./WeatherCard.css";

function WeatherCard({ weather }) {
  return (
    <div className="weather-card">
      <div className="weather-card-heading">
        <div>
          <h3>Weather Conditions</h3>
          <p>Route weather monitoring</p>
        </div>
        <Cloud size={28} />
      </div>

      <div className="weather-grid">
        <div className="weather-item">
          <Thermometer />
          <span>Temperature</span>
          <strong>{weather?.temperature ?? "--"} °C</strong>
        </div>

        <div className="weather-item">
          <CloudRain />
          <span>Rainfall</span>
          <strong>{weather?.rainfall ?? "--"} mm</strong>
        </div>

        <div className="weather-item">
          <Wind />
          <span>Wind Speed</span>
          <strong>{weather?.windSpeed ?? "--"} km/h</strong>
        </div>

        <div className="weather-item">
          <Cloud />
          <span>Condition</span>
          <strong>{weather?.condition || "Pending"}</strong>
        </div>
      </div>

      <div className="weather-risk">
        <ShieldAlert />
        <span>
          Weather Risk: {weather?.riskLevel || "Pending"}
        </span>
      </div>
    </div>
  );
}

export default WeatherCard;


