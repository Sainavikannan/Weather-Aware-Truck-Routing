
import { useState } from "react";

import {
  CloudRain, Thermometer, Wind, Droplets, ShieldCheck,
  MapPin, Calendar, Truck, Search, AlertTriangle,
  Activity, Cloud, RefreshCw, Navigation, Gauge,
} from "lucide-react";

import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import "./WeatherMonitor.css";

const API_URL =
  "https://weather-truck-routing-api-sainu.onrender.com/api/routes/";

const FORECAST_API_URL =
  "https://weather-truck-routing-api-sainu.onrender.com/api/weather-forecast/";

const RISK_ORDER = {
  Low: 0,
  Moderate: 1,
  High: 2,
  Severe: 3,
  "No Travel": 4,
  Unknown: -1,
};

function getWeatherCondition(code) {
  const conditions = {
    0: "Clear",
    1: "Mainly Clear",
    2: "Partly Cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Rime Fog",
    51: "Light Drizzle",
    53: "Moderate Drizzle",
    55: "Heavy Drizzle",
    61: "Slight Rain",
    63: "Moderate Rain",
    65: "Heavy Rain",
    71: "Slight Snow",
    73: "Moderate Snow",
    75: "Heavy Snow",
    80: "Rain Showers",
    81: "Moderate Rain Showers",
    82: "Heavy Rain Showers",
    95: "Thunderstorm",
    96: "Thunderstorm with Hail",
    99: "Severe Thunderstorm",
  };

  return conditions[code] || "Weather Available";
}

function average(values) {
  const valid = values.filter(
    (value) =>
      value !== null &&
      value !== undefined &&
      Number.isFinite(Number(value))
  );

  if (!valid.length) return null;

  return valid.reduce(
    (sum, value) => sum + Number(value),
    0
  ) / valid.length;
}

function getRouteRisk(route) {
  const levels = (route.checkpoints || [])
    .map((point) => point.risk?.risk_level)
    .filter((level) => level && level !== "Unknown");

  if (!levels.length) return "Unknown";

  return levels.reduce((highest, current) =>
    RISK_ORDER[current] > RISK_ORDER[highest]
      ? current
      : highest
  );
}

function getRiskClass(level) {
  return (level || "Unknown")
    .toLowerCase()
    .replaceAll(" ", "-");
}

function saveWeatherNotifications(route, origin, destination) {
  try {
    const checkpoints = route.checkpoints || [];
    const overallRisk = getRouteRisk(route);

    const notificationDetails = {
      Low: {
        title: "Route Analysis Completed",
        message: `${origin} to ${destination}: Low weather risk. Safe conditions reported across the route.`,
      },
      Moderate: {
        title: "Moderate Weather Advisory",
        message: `${origin} to ${destination}: Moderate weather conditions detected. Drive carefully.`,
      },
      High: {
        title: "High Weather Risk",
        message: `${origin} to ${destination}: High-risk weather conditions detected. Review the route before travel.`,
      },
      Severe: {
        title: "Severe Weather Risk",
        message: `${origin} to ${destination}: Severe weather conditions detected. Take safety precautions.`,
      },
      "No Travel": {
        title: "Travel Not Recommended",
        message: `${origin} to ${destination}: Dangerous conditions detected. Avoid travelling on this route.`,
      },
      Unknown: {
        title: "Route Analysis Completed",
        message: `${origin} to ${destination}: Route analysis completed, but risk information is unavailable.`,
      },
    };

    const routeDetails =
      notificationDetails[overallRisk] ||
      notificationDetails.Unknown;

    const routeNotification = {
      id: `weather-route-${Date.now()}`,
      title: routeDetails.title,
      message: routeDetails.message,
      time: "Just now",
      read: false,
      icon: "weather",
    };

    const checkpointNotifications = checkpoints
      .filter((point) =>
        ["High", "Severe", "No Travel"].includes(
          point.risk?.risk_level
        )
      )
      .map((point, index) => ({
        id: `weather-checkpoint-${Date.now()}-${index}`,
        title: `${point.risk.risk_level} Checkpoint Alert`,
        message: `${origin} to ${destination}: ${
          point.location ||
          point.name ||
          `Checkpoint ${index + 1}`
        } requires attention.`,
        time: "Just now",
        read: false,
        icon: "weather",
      }));

    const saved = JSON.parse(
      localStorage.getItem("routewise_notifications") || "[]"
    );

    const otherNotifications = Array.isArray(saved)
      ? saved.filter(
          (item) => !String(item.id).startsWith("weather-")
        )
      : [];

    const updated = [
      ...checkpointNotifications,
      routeNotification,
      ...otherNotifications,
    ];

    localStorage.setItem(
      "routewise_notifications",
      JSON.stringify(updated)
    );

    window.dispatchEvent(
      new Event("routewise-notifications-updated")
    );
  } catch (error) {
    console.error(
      "Unable to save weather notifications:",
      error
    );
  }
}

function WeatherMonitor() {
  const [form, setForm] = useState({
    origin: "",
    destination: "",
    departure: "",
    loadWeight: "",
  });

  const [routes, setRoutes] = useState([]);
  const [selectedRouteId, setSelectedRouteId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  // 48-hour forecast states
  const [forecastHour, setForecastHour] = useState(0);
  const [forecastPoints, setForecastPoints] = useState([]);
  const [forecastLoading, setForecastLoading] = useState(false);
  const [forecastError, setForecastError] = useState("");
  const [forecastUpdated, setForecastUpdated] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSearch = async (e) => {
    e.preventDefault();

    if (
      !form.origin.trim() ||
      !form.destination.trim() ||
      !form.departure ||
      !form.loadWeight
    ) {
      setError(
        "Please fill in all fields before checking weather."
      );
      return;
    }

    if (
      form.origin.trim().toLowerCase() ===
      form.destination.trim().toLowerCase()
    ) {
      setError(
        "Origin and destination cannot be the same."
      );
      return;
    }

    if (
      !Number.isFinite(Number(form.loadWeight)) ||
      Number(form.loadWeight) <= 0
    ) {
      setError("Load weight must be greater than zero.");
      return;
    }

    setLoading(true);
    setError("");
    setSearched(false);

    setForecastPoints([]);
    setForecastError("");
    setForecastUpdated(false);
    setForecastHour(0);

    try {
      const requestBody = {
        origin: form.origin.trim(),
        destination: form.destination.trim(),
        departure_time: new Date(
          form.departure
        ).toISOString(),
        load_weight_lb:
          Number(form.loadWeight) * 2204.62262185,
        interval_miles: 25,
      };

      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || `Backend error: ${response.status}`
        );
      }

      const returnedRoutes = data.routes || [];
      const recommendedId = data.recommended_route_id;

      const initialRoute =
        returnedRoutes.find(
          (route) => route.route_id === recommendedId
        ) || returnedRoutes[0];

      setRoutes(returnedRoutes);

      setSelectedRouteId(
        initialRoute ? String(initialRoute.route_id) : ""
      );

      if (initialRoute) {
        saveWeatherNotifications(
          initialRoute,
          form.origin.trim(),
          form.destination.trim()
        );
      }

      setSearched(true);
    } catch (err) {
      console.error("Weather monitor error:", err);
      setError(
        err.message || "Unable to connect to backend."
      );
    } finally {
      setLoading(false);
    }
  };

  const selectedRoute = routes.find(
    (route) => String(route.route_id) === selectedRouteId
  );

  const checkpoints = selectedRoute?.checkpoints || [];

  const weatherPoints = checkpoints.filter(
    (point) => point.weather
  );

  const temperature = average(
    weatherPoints.map(
      (point) => point.weather.temperature_c
    )
  );

  const rainfall = average(
    weatherPoints.map(
      (point) => point.weather.rain_inches_per_hour
    )
  );

  const windSpeed = average(
    weatherPoints.map(
      (point) => point.weather.wind_mph
    )
  );

  const riskLevel = selectedRoute
    ? getRouteRisk(selectedRoute)
    : "Unknown";

  const weatherCondition = weatherPoints[0]?.weather
    ? getWeatherCondition(
        weatherPoints[0].weather.weather_code
      )
    : "Unavailable";

  const alerts = checkpoints.filter((point) =>
    ["High", "Severe", "No Travel"].includes(
      point.risk?.risk_level
    )
  );

  // Request forecast for the selected route
  const handleForecastUpdate = async () => {
    if (!selectedRoute || !checkpoints.length) {
      setForecastError("Please analyze a route first.");
      return;
    }

    setForecastLoading(true);
    setForecastError("");
    setForecastUpdated(false);

    try {
      const requestBody = {
        checkpoints: checkpoints.map((point) => ({
          checkpoint_id: point.checkpoint_id,
          distance_from_start_miles:
            point.distance_from_start_miles,
          latitude: point.latitude,
          longitude: point.longitude,
          estimated_arrival: point.estimated_arrival,
        })),

        forecast_hour: forecastHour,

        load_weight_lb:
          Number(form.loadWeight) * 2204.62262185,
      };

      const response = await fetch(FORECAST_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Unable to update forecast."
        );
      }

      setForecastPoints(data.checkpoints || []);
      setForecastUpdated(true);

      if (
        !data.checkpoints ||
        data.checkpoints.length === 0
      ) {
        setForecastError(
          "No forecast data is available for these checkpoints."
        );
      }
    } catch (err) {
      console.error("Forecast error:", err);
      setForecastError(
        err.message || "Forecast request failed."
      );
      setForecastPoints([]);
    } finally {
      setForecastLoading(false);
    }
  };

  const handleRouteChange = (e) => {
    const nextRouteId = e.target.value;

    setSelectedRouteId(nextRouteId);

    // Clear old forecast when route changes
    setForecastPoints([]);
    setForecastError("");
    setForecastUpdated(false);

    const nextRoute = routes.find(
      (route) => String(route.route_id) === nextRouteId
    );

    if (nextRoute) {
      saveWeatherNotifications(
        nextRoute,
        form.origin.trim(),
        form.destination.trim()
      );
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="main-content">
        <Header />

        <div className="weather-page">
          <section className="weather-hero">
            <div className="weather-hero-content">
              <span className="weather-hero-kicker">
                <Activity size={15} />
                WEATHER INTELLIGENCE
              </span>

              <h1>Weather Monitoring</h1>

              <p>
                Monitor real-time route weather conditions,
                analyze environmental risks and make safer
                transportation decisions.
              </p>

              <div className="weather-hero-stats">
                <span>
                  <Cloud size={16} />
                  Weather Analysis
                </span>

                <span>
                  <ShieldCheck size={16} />
                  Route Risk Assessment
                </span>
              </div>
            </div>

            <div className="weather-hero-visual">
              <div className="weather-visual-circle">
                <CloudRain size={65} />
              </div>

              <div className="weather-visual-small">
                <Thermometer size={20} />
              </div>
            </div>
          </section>

          <section className="weather-search-card">
            <div className="weather-section-heading">
              <div className="weather-heading-icon">
                <Navigation size={21} />
              </div>

              <div>
                <span className="weather-kicker">
                  ROUTE ANALYSIS
                </span>

                <h2>Check Route Weather</h2>

                <p>
                  Enter your journey details to analyze weather
                  conditions along the route.
                </p>
              </div>
            </div>

            <form onSubmit={handleSearch}>
              <div className="weather-form-grid">
                <div className="weather-field">
                  <label>Origin</label>

                  <div className="weather-input">
                    <MapPin size={17} />

                    <input
                      name="origin"
                      placeholder="Starting location"
                      value={form.origin}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="weather-field">
                  <label>Destination</label>

                  <div className="weather-input">
                    <MapPin size={17} />

                    <input
                      name="destination"
                      placeholder="Destination location"
                      value={form.destination}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="weather-field">
                  <label>Departure Date & Time</label>

                  <div className="weather-input">
                    <Calendar size={17} />

                    <input
                      type="datetime-local"
                      name="departure"
                      value={form.departure}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="weather-field">
                  <label>Truck Load Weight (Tonnes)</label>

                  <div className="weather-input">
                    <Truck size={17} />

                    <input
                      type="number"
                      name="loadWeight"
                      min="0.1"
                      step="0.1"
                      placeholder="Enter truck load"
                      value={form.loadWeight}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>

              {error && (
                <div className="weather-error">
                  <AlertTriangle size={18} />
                  <p>{error}</p>
                </div>
              )}

              <div className="weather-form-footer">
                <p>
                  <ShieldCheck size={15} />
                  Weather data is analyzed using backend route
                  checkpoints.
                </p>

                <button
                  type="submit"
                  className="weather-search-btn"
                  disabled={loading}
                >
                  {loading ? (
                    <RefreshCw
                      size={17}
                      className="weather-spin"
                    />
                  ) : (
                    <Search size={17} />
                  )}

                  {loading
                    ? "Analyzing Route..."
                    : "Check Weather"}
                </button>
              </div>
            </form>
          </section>

          {loading && (
            <div className="weather-loading">
              <RefreshCw
                size={22}
                className="weather-spin"
              />

              <div>
                <strong>
                  Analyzing weather conditions
                </strong>

                <p>
                  Fetching route and checkpoint information...
                </p>
              </div>
            </div>
          )}

          {searched && (
            <div className="weather-results">
              <div className="weather-results-heading">
                <div>
                  <span className="weather-kicker">
                    ANALYSIS REPORT
                  </span>

                  <h2>Weather Overview</h2>

                  <p>
                    <MapPin size={15} />
                    {form.origin} → {form.destination}
                  </p>
                </div>

                <span className="weather-report-label">
                  <Activity size={15} />
                  Analysis Complete
                </span>
              </div>

              {routes.length > 0 && (
                <>
                  <div className="weather-route-select">
                    <label htmlFor="weather-route">
                      Select Route
                    </label>

                    <select
                      id="weather-route"
                      value={selectedRouteId}
                      onChange={handleRouteChange}
                    >
                      {routes.map((route) => (
                        <option
                          key={route.route_id}
                          value={String(route.route_id)}
                        >
                          Route {route.route_id}
                        </option>
                      ))}
                    </select>
                  </div>

                  {selectedRoute && (
                    <>
                      {/* 48-HOUR FORECAST SECTION */}
                      <section className="weather-forecast-section">
                        <div className="weather-subheading">
                          <div>
                            <h2>
                              <CloudRain size={21} />
                              48-Hour Weather Forecast
                            </h2>

                            <p>
                              View forecast weather and risk
                              conditions at route checkpoints.
                            </p>
                          </div>
                        </div>

                        <div className="forecast-slider-container">
                          <div className="forecast-slider-label">
                            <strong>
                              Forecast Timeline
                            </strong>

                            <strong>
                              {forecastHour} Hours
                            </strong>
                          </div>

                          <input
                            type="range"
                            min="0"
                            max="48"
                            step="1"
                            value={forecastHour}
                            onChange={(e) => {
                              setForecastHour(
                                Number(e.target.value)
                              );

                              setForecastPoints([]);
                              setForecastError("");
                              setForecastUpdated(false);
                            }}
                          />

                          <div className="forecast-slider-label">
                            <span>Now</span>
                            <span>24 Hours</span>
                            <span>48 Hours</span>
                          </div>

                          <button
                            type="button"
                            className="weather-search-btn"
                            onClick={handleForecastUpdate}
                            disabled={forecastLoading}
                          >
                            {forecastLoading ? (
                              <RefreshCw
                                size={17}
                                className="weather-spin"
                              />
                            ) : (
                              <CloudRain size={17} />
                            )}

                            {forecastLoading
                              ? "Updating Forecast..."
                              : "Update Forecast"}
                          </button>

                          {forecastError && (
                            <div className="weather-error">
                              <AlertTriangle size={18} />
                              <p>{forecastError}</p>
                            </div>
                          )}

                          {forecastUpdated && (
                            <p className="forecast-success">
                              <ShieldCheck size={17} />
                              Forecast updated successfully for{" "}
                              {forecastHour} hours.
                            </p>
                          )}
                        </div>

                        {forecastPoints.length > 0 && (
                          <div className="forecast-results">
                            <div className="weather-subheading">
                              <h3>
                                Forecast Checkpoint Details
                              </h3>

                              <span className="checkpoint-count">
                                {forecastPoints.length} Checkpoints
                              </span>
                            </div>

                            <div className="checkpoint-list">
                              {forecastPoints.map(
                                (point, index) => (
                                  <div
                                    className="checkpoint-card"
                                    key={
                                      point.checkpoint_id || index
                                    }
                                  >
                                    <div className="checkpoint-title">
                                      <div className="checkpoint-name">
                                        <span className="checkpoint-number">
                                          {index + 1}
                                        </span>

                                        <div>
                                          <span className="checkpoint-label">
                                            FORECAST CHECKPOINT
                                          </span>

                                          <h3>
                                            {point.distance_from_start_miles ??
                                              `Checkpoint ${index + 1}`}{" "}
                                            {point.distance_from_start_miles !=
                                            null
                                              ? "miles"
                                              : ""}
                                          </h3>
                                        </div>
                                      </div>

                                      <span
                                        className={`weather-risk-badge risk-${getRiskClass(
                                          point.risk?.risk_level
                                        )}`}
                                      >
                                        {point.risk?.risk_level ||
                                          "Unknown"}
                                      </span>
                                    </div>

                                    {point.weather ? (
                                      <div className="checkpoint-weather">
                                        <div>
                                          <Thermometer size={17} />

                                          <span>
                                            <small>
                                              Temperature
                                            </small>

                                            <strong>
                                              {point.weather.temperature_c ??
                                                "--"}{" "}
                                              °C
                                            </strong>
                                          </span>
                                        </div>

                                        <div>
                                          <Droplets size={17} />

                                          <span>
                                            <small>Rainfall</small>

                                            <strong>
                                              {point.weather.rain_inches_per_hour ==
                                              null
                                                ? "--"
                                                : (
                                                    point.weather
                                                      .rain_inches_per_hour *
                                                    25.4
                                                  ).toFixed(2)}{" "}
                                              mm/hr
                                            </strong>
                                          </span>
                                        </div>

                                        <div>
                                          <Wind size={17} />

                                          <span>
                                            <small>
                                              Wind Speed
                                            </small>

                                            <strong>
                                              {point.weather.wind_mph ==
                                              null
                                                ? "--"
                                                : (
                                                    point.weather
                                                      .wind_mph *
                                                    1.60934
                                                  ).toFixed(1)}{" "}
                                              km/h
                                            </strong>
                                          </span>
                                        </div>

                                        <div>
                                          <CloudRain size={17} />

                                          <span>
                                            <small>Condition</small>

                                            <strong>
                                              {getWeatherCondition(
                                                point.weather
                                                  .weather_code
                                              )}
                                            </strong>
                                          </span>
                                        </div>
                                      </div>
                                    ) : (
                                      <p className="no-weather-data">
                                        Forecast weather unavailable
                                        for this checkpoint.
                                      </p>
                                    )}
                                  </div>
                                )
                              )}
                            </div>
                          </div>
                        )}
                      </section>

                      {/* EXISTING WEATHER METRICS */}
                      <section className="weather-metrics-section">
                        <div className="weather-subheading">
                          <h2>Weather Conditions</h2>

                          <p>
                            Average readings across available route
                            checkpoints.
                          </p>
                        </div>

                        <div className="weather-metrics-grid">
                          <div className="weather-metric-card">
                            <div className="weather-metric-top">
                              <div className="weather-metric-icon temperature-icon">
                                <Thermometer size={22} />
                              </div>

                              <span>Temperature</span>
                            </div>

                            <h2>
                              {temperature === null
                                ? "--"
                                : `${temperature.toFixed(1)}°C`}
                            </h2>

                            <p>Average temperature</p>
                          </div>

                          <div className="weather-metric-card">
                            <div className="weather-metric-top">
                              <div className="weather-metric-icon rain-icon">
                                <Droplets size={22} />
                              </div>

                              <span>Rainfall</span>
                            </div>

                            <h2>
                              {rainfall === null
                                ? "--"
                                : `${(
                                    rainfall * 25.4
                                  ).toFixed(2)} mm`}
                            </h2>

                            <p>Average rainfall per hour</p>
                          </div>

                          <div className="weather-metric-card">
                            <div className="weather-metric-top">
                              <div className="weather-metric-icon wind-icon">
                                <Wind size={22} />
                              </div>

                              <span>Wind Speed</span>
                            </div>

                            <h2>
                              {windSpeed === null
                                ? "--"
                                : `${(
                                    windSpeed * 1.60934
                                  ).toFixed(1)} km/h`}
                            </h2>

                            <p>Average wind speed</p>
                          </div>

                          <div className="weather-metric-card">
                            <div className="weather-metric-top">
                              <div className="weather-metric-icon condition-icon">
                                <CloudRain size={22} />
                              </div>

                              <span>Condition</span>
                            </div>

                            <h2 className="condition-value">
                              {weatherCondition}
                            </h2>

                            <p>Reported weather condition</p>
                          </div>
                        </div>
                      </section>

                      {/* EXISTING OVERALL RISK */}
                      <section className="weather-risk-card">
                        <div className="weather-risk-info">
                          <div className="weather-risk-icon">
                            <ShieldCheck size={27} />
                          </div>

                          <div>
                            <span className="weather-kicker">
                              SAFETY ASSESSMENT
                            </span>

                            <h3>Overall Route Risk</h3>

                            <p>
                              Based on weather and risk information
                              from route checkpoints.
                            </p>
                          </div>
                        </div>

                        <span
                          className={`weather-risk-badge risk-${getRiskClass(
                            riskLevel
                          )}`}
                        >
                          {riskLevel}
                        </span>
                      </section>

                      {/* EXISTING CHECKPOINT DETAILS */}
                      <section className="checkpoint-section">
                        <div className="weather-subheading">
                          <div>
                            <h2>
                              Checkpoint Weather Details
                            </h2>

                            <p>
                              Weather and risk readings at each route
                              checkpoint.
                            </p>
                          </div>

                          <span className="checkpoint-count">
                            {checkpoints.length} Checkpoints
                          </span>
                        </div>

                        {checkpoints.length > 0 ? (
                          <div className="checkpoint-list">
                            {checkpoints.map(
                              (point, index) => (
                                <div
                                  className="checkpoint-card"
                                  key={index}
                                >
                                  <div className="checkpoint-title">
                                    <div className="checkpoint-name">
                                      <span className="checkpoint-number">
                                        {index + 1}
                                      </span>

                                      <div>
                                        <span className="checkpoint-label">
                                          CHECKPOINT {index + 1}
                                        </span>

                                        <h3>
                                          {point.location ||
                                            point.name ||
                                            `Checkpoint ${index + 1}`}
                                        </h3>
                                      </div>
                                    </div>

                                    <span
                                      className={`weather-risk-badge risk-${getRiskClass(
                                        point.risk?.risk_level
                                      )}`}
                                    >
                                      {point.risk?.risk_level ||
                                        "Unknown"}
                                    </span>
                                  </div>

                                  {point.weather ? (
                                    <div className="checkpoint-weather">
                                      <div>
                                        <Thermometer size={17} />

                                        <span>
                                          <small>
                                            Temperature
                                          </small>

                                          <strong>
                                            {point.weather.temperature_c ??
                                              "--"}{" "}
                                            °C
                                          </strong>
                                        </span>
                                      </div>

                                      <div>
                                        <Droplets size={17} />

                                        <span>
                                          <small>Rainfall</small>

                                          <strong>
                                            {point.weather.rain_inches_per_hour ==
                                            null
                                              ? "--"
                                              : (
                                                  point.weather
                                                    .rain_inches_per_hour *
                                                  25.4
                                                ).toFixed(2)}{" "}
                                            mm/hr
                                          </strong>
                                        </span>
                                      </div>

                                      <div>
                                        <Wind size={17} />

                                        <span>
                                          <small>Wind Speed</small>

                                          <strong>
                                            {point.weather.wind_mph ==
                                            null
                                              ? "--"
                                              : (
                                                  point.weather
                                                    .wind_mph *
                                                  1.60934
                                                ).toFixed(1)}{" "}
                                            km/h
                                          </strong>
                                        </span>
                                      </div>

                                      <div>
                                        <CloudRain size={17} />

                                        <span>
                                          <small>Condition</small>

                                          <strong>
                                            {getWeatherCondition(
                                              point.weather
                                                .weather_code
                                            )}
                                          </strong>
                                        </span>
                                      </div>
                                    </div>
                                  ) : (
                                    <p className="no-weather-data">
                                      Weather data unavailable for
                                      this checkpoint.
                                    </p>
                                  )}
                                </div>
                              )
                            )}
                          </div>
                        ) : (
                          <div className="weather-empty-message">
                            No checkpoint information available.
                          </div>
                        )}
                      </section>

                      {/* EXISTING WEATHER ALERTS */}
                      <section className="weather-alert-section">
                        <div className="weather-subheading">
                          <div>
                            <h2>
                              <AlertTriangle size={21} />
                              Weather Risk Alerts
                            </h2>

                            <p>
                              Checkpoints requiring additional
                              attention before travel.
                            </p>
                          </div>

                          <span className="alert-count">
                            {alerts.length} Alerts
                          </span>
                        </div>

                        {alerts.length > 0 ? (
                          <div className="weather-alert-list">
                            {alerts.map((point, index) => (
                              <div
                                className="weather-alert"
                                key={index}
                              >
                                <div className="weather-alert-icon">
                                  <AlertTriangle size={19} />
                                </div>

                                <div className="weather-alert-content">
                                  <strong>
                                    {point.location ||
                                      point.name ||
                                      `Checkpoint ${index + 1}`}
                                  </strong>

                                  <p>
                                    Risk level:{" "}
                                    {point.risk.risk_level}.
                                    Please review this checkpoint
                                    before travel.
                                  </p>
                                </div>

                                <span
                                  className={`weather-risk-badge risk-${getRiskClass(
                                    point.risk?.risk_level
                                  )}`}
                                >
                                  {point.risk?.risk_level}
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="no-weather-alert">
                            <ShieldCheck size={22} />

                            <div>
                              <strong>
                                No High-Risk Alerts
                              </strong>

                              <p>
                                No High, Severe or No Travel risk
                                checkpoints were reported for this
                                route.
                              </p>
                            </div>
                          </div>
                        )}
                      </section>
                    </>
                  )}
                </>
              )}

              {routes.length === 0 && (
                <div className="weather-empty-message">
                  No route or weather information was returned.
                </div>
              )}
            </div>
          )}

          {!searched && !loading && (
            <section className="weather-initial-state">
              <div className="weather-empty-icon">
                <Gauge size={32} />
              </div>

              <h2>
                Ready to Analyze Route Weather?
              </h2>

              <p>
                Enter your origin, destination and journey details
                above. The system will evaluate weather conditions,
                checkpoint risks and route safety.
              </p>

              <div className="weather-empty-features">
                <span>
                  <Thermometer size={16} />
                  Temperature
                </span>

                <span>
                  <Droplets size={16} />
                  Rainfall
                </span>

                <span>
                  <Wind size={16} />
                  Wind Speed
                </span>

                <span>
                  <ShieldCheck size={16} />
                  Risk Analysis
                </span>
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

export default WeatherMonitor;
