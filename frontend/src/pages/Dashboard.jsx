
import { useState } from "react";
import {
  MapPin,
  Navigation,
  Truck,
  CloudRain,
  Route,
  ShieldCheck,
  ArrowUpRight,
  Activity,
  Clock3,
  Gauge,
  Sparkles,
} from "lucide-react";

import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import RouteMap from "./RouteMap";
import RouteForm from "../components/RouteForm";
import RouteCard from "../components/RouteCard";
import WeatherCard from "../components/WeatherCard";

import "./Dashboard.css";

const API_URL = "https://weather-truck-routing-api-sainu.onrender.com/api/routes/";

const RISK_ORDER = {
  Low: 0,
  Moderate: 1,
  High: 2,
  Severe: 3,
  "No Travel": 4,
  Unknown: -1,
};

function getRouteRisk(route) {
  const levels = (route.checkpoints || [])
    .map((checkpoint) => checkpoint.risk?.risk_level)
    .filter((level) => level && level !== "Unknown");

  if (!levels.length) return "Unknown";

  return levels.reduce((highest, current) =>
    RISK_ORDER[current] > RISK_ORDER[highest]
      ? current
      : highest
  );
}

function getWeatherCondition(code) {
  const conditions = {
    0: "Clear",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing rime fog",
    51: "Light drizzle",
    53: "Moderate drizzle",
    55: "Dense drizzle",
    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",
    71: "Slight snow",
    73: "Moderate snow",
    75: "Heavy snow",
    80: "Rain showers",
    81: "Moderate rain showers",
    82: "Heavy rain showers",
    95: "Thunderstorm",
    96: "Thunderstorm with hail",
    99: "Severe thunderstorm",
  };

  return conditions[code] || "Weather available";
}

function formatDuration(minutes) {
  const total = Math.round(Number(minutes) || 0);
  const hours = Math.floor(total / 60);
  const remainingMinutes = total % 60;

  return `${hours}h ${remainingMinutes}m`;
}

function average(values) {
  const validValues = values.filter(
    (value) =>
      value !== null &&
      value !== undefined &&
      Number.isFinite(Number(value))
  );

  if (!validValues.length) return null;

  return (
    validValues.reduce((sum, value) => sum + Number(value), 0) /
    validValues.length
  );
}

function getWeatherSummary(routes, recommendedRouteId) {
  const primaryRoute =
    routes.find((route) => route.route_id === recommendedRouteId) ||
    routes[0];

  if (!primaryRoute) {
    return {
      temperature: "--",
      rainfall: "--",
      windSpeed: "--",
      condition: "Unavailable",
      riskLevel: "Unknown",
    };
  }

  const weatherPoints = (primaryRoute.checkpoints || []).filter(
    (checkpoint) => checkpoint.weather
  );

  const averageTemperature = average(
    weatherPoints.map((point) => point.weather.temperature_c)
  );

  const averageWind = average(
    weatherPoints.map((point) => point.weather.wind_mph)
  );

  const averageRain = average(
    weatherPoints.map((point) => point.weather.rain_inches_per_hour)
  );

  const firstWeather = weatherPoints[0]?.weather;

  return {
    temperature:
      averageTemperature === null ? "--" : averageTemperature.toFixed(1),

    rainfall:
      averageRain === null ? "--" : (averageRain * 25.4).toFixed(2),

    windSpeed:
      averageWind === null
        ? "--"
        : (averageWind * 1.60934).toFixed(1),

    condition: firstWeather
      ? getWeatherCondition(firstWeather.weather_code)
      : "Unavailable",

    riskLevel: getRouteRisk(primaryRoute),
  };
}

function createRouteOptions(routes, recommendedRouteId) {
  return routes.map((route) => {
    const isRecommended = route.route_id === recommendedRouteId;
    const riskLevel = getRouteRisk(route);
    const summary = route.risk_summary || {};

    let recommendation;

    if (isRecommended) {
      recommendation = "Recommended by backend risk analysis.";
    } else if (recommendedRouteId === null) {
      recommendation = "No route passed the backend safety criteria.";
    } else if (summary.no_travel_miles > 0) {
      recommendation = "Contains sections classified as No Travel.";
    } else {
      recommendation = "Alternative route. Compare its risk and distance.";
    }

    return {
      name: `Route ${route.route_id}`,
      type: isRecommended
        ? "Recommended Safest Route"
        : "Alternative Route",
      distance: `${Number(route.distance_km).toFixed(1)} km`,
      duration: formatDuration(route.duration_minutes),
      weather:
        (route.checkpoints || [])
          .filter((point) => point.weather)
          .slice(0, 2)
          .map((point) =>
            getWeatherCondition(point.weather.weather_code)
          )
          .filter((value, index, array) => array.indexOf(value) === index)
          .join(", ") || "Unavailable",
      riskLevel,
      recommendation,
      isRecommended,
      riskSummary: summary,
    };
  });
}

function Dashboard() {
  const [searched, setSearched] = useState(false);
  const [tripDetails, setTripDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [apiData, setApiData] = useState(null);
  const [routeOptions, setRouteOptions] = useState([]);

  const [weatherData, setWeatherData] = useState({
    temperature: "--",
    rainfall: "--",
    windSpeed: "--",
    condition: "Pending",
    riskLevel: "Pending",
  });

  const handleSearch = async (form) => {
    setLoading(true);
    setApiError("");
    setSearched(false);

    try {
      const loadWeightTonnes = Number(form.loadWeight);
      const loadWeightLb = loadWeightTonnes * 2204.62262185;
      const departureTime = new Date(form.departure).toISOString();

      const requestBody = {
        origin: form.origin.trim(),
        destination: form.destination.trim(),
        departure_time: departureTime,
        load_weight_lb: loadWeightLb,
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
        throw new Error(data.error || `Backend error: ${response.status}`);
      }

      const returnedRoutes = data.routes || [];

      setTripDetails(form);
      setApiData(data);

      setRouteOptions(
        createRouteOptions(returnedRoutes, data.recommended_route_id)
      );

      setWeatherData(
        getWeatherSummary(returnedRoutes, data.recommended_route_id)
      );

      setSearched(true);
    } catch (error) {
      console.error("Route search failed:", error);
      setApiError(error.message || "Unable to connect to backend.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="main-content">
        <Header />

        <div className="dashboard-content">
          <section className="welcome-section">
            <div className="welcome-copy">
              <div className="eyebrow">
                <Sparkles size={14} />
                SMART TRANSPORTATION PLATFORM
              </div>

              <h1>
                Smarter routes.
                <br />
                <span>Safer journeys.</span>
              </h1>

              <p>
                Make informed transportation decisions with intelligent
                route planning, real-time weather insights and risk analysis.
              </p>

              <div className="welcome-meta">
                <span><span className="welcome-dot" /> Platform ready</span>
                <span><ShieldCheck size={15} /> Weather-aware intelligence</span>
              </div>
            </div>

            <div className="welcome-visual">
              <div className="visual-glow"></div>
              <div className="visual-route-line"></div>
              <div className="visual-pin visual-pin-start">
                <MapPin size={19} />
              </div>
              <div className="visual-truck">
                <Truck size={37} />
              </div>
              <div className="visual-pin visual-pin-end">
                <Navigation size={18} />
              </div>
              <div className="visual-label">SMART ROUTE</div>
            </div>
          </section>

          <section className="stats-grid">
            <div className="stat-card">
              <div className="stat-top">
                <div className="stat-icon stat-icon-blue">
                  <Navigation size={21} />
                </div>
                <span className="stat-tag">PLANNING</span>
              </div>
              <p>Route Intelligence</p>
              <h2>Smart Routing</h2>
              <span className="stat-description">
                Compare available journey options
              </span>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <div className="stat-icon stat-icon-teal">
                  <CloudRain size={21} />
                </div>
                <span className="stat-tag">WEATHER</span>
              </div>
              <p>Weather Insights</p>
              <h2>Live Conditions</h2>
              <span className="stat-description">
                Monitor weather along your route
              </span>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <div className="stat-icon stat-icon-purple">
                  <ShieldCheck size={21} />
                </div>
                <span className="stat-tag">SAFETY</span>
              </div>
              <p>Risk Intelligence</p>
              <h2>Route Safety</h2>
              <span className="stat-description">
                Identify potentially risky sections
              </span>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <div className="stat-icon stat-icon-orange">
                  <Truck size={21} />
                </div>
                <span className="stat-tag">LOGISTICS</span>
              </div>
              <p>Transportation</p>
              <h2>Trip Management</h2>
              <span className="stat-description">
                Plan journeys with load details
              </span>
            </div>
          </section>

          <section className="planning-card">
            <div className="section-heading">
              <div className="section-title-group">
                <div className="section-icon">
                  <Route size={21} />
                </div>
                <div>
                  <span className="section-kicker">JOURNEY CONFIGURATION</span>
                  <h2>Plan your journey</h2>
                  <p>Enter your trip details to discover suitable routes.</p>
                </div>
              </div>

              <div className="section-step">
                <span>01</span> ROUTE DETAILS
              </div>
            </div>

            <RouteForm onSearch={handleSearch} loading={loading} />

            {apiError && (
              <div className="result-message error-message">
                <h3>Route search failed</h3>
                <p>{apiError}</p>
              </div>
            )}
          </section>

          <section className="map-section">
            <div className="section-heading">
              <div className="section-title-group">
                <div className="section-icon">
                  <MapPin size={21} />
                </div>
                <div>
                  <span className="section-kicker">GEOGRAPHIC OVERVIEW</span>
                  <h2>Route map</h2>
                  <p>Explore the available journey routes.</p>
                </div>
              </div>

              <span className="map-live-label">
                <span className="welcome-dot"></span>
                MAP VIEW
              </span>
            </div>

            <RouteMap
              routes={apiData?.routes || []}
              recommendedRouteId={apiData?.recommended_route_id}
            />
          </section>

          {searched && tripDetails && apiData && (
            <>
              <section className="analysis-summary">
                <div className="analysis-summary-heading">
                  <div>
                    <span className="section-kicker">ANALYSIS REPORT</span>
                    <h2>Journey analysis completed</h2>
                  </div>
                  <div className="analysis-complete">
                    <ShieldCheck size={16} />
                    Analysis complete
                  </div>
                </div>

                <div className="trip-summary-grid">
                  <div>
                    <span>ORIGIN</span>
                    <strong>{tripDetails.origin}</strong>
                  </div>
                  <div>
                    <span>DESTINATION</span>
                    <strong>{tripDetails.destination}</strong>
                  </div>
                  <div>
                    <span>DEPARTURE</span>
                    <strong>{tripDetails.departure}</strong>
                  </div>
                  <div>
                    <span>LOAD WEIGHT</span>
                    <strong>{tripDetails.loadWeight} tonnes</strong>
                  </div>
                  <div>
                    <span>ROUTES ANALYZED</span>
                    <strong>{apiData.route_count}</strong>
                  </div>
                  <div>
                    <span>RECOMMENDED ROUTE</span>
                    <strong>
                      {apiData.recommended_route_id ?? "No safe route found"}
                    </strong>
                  </div>
                </div>
              </section>

              <section className="route-results">
                <div className="section-heading">
                  <div className="section-title-group">
                    <div className="section-icon">
                      <Navigation size={21} />
                    </div>
                    <div>
                      <span className="section-kicker">ROUTE COMPARISON</span>
                      <h2>Available route options</h2>
                      <p>Compare distance, travel time and safety levels.</p>
                    </div>
                  </div>

                  <span className="results-count">
                    {routeOptions.length} OPTIONS
                  </span>
                </div>

                <div className="route-results-grid">
                  {routeOptions.map((route, index) => (
                    <RouteCard key={index} route={route} />
                  ))}
                </div>
              </section>

              <section className="weather-section">
                <div className="section-heading">
                  <div className="section-title-group">
                    <div className="section-icon">
                      <CloudRain size={21} />
                    </div>
                    <div>
                      <span className="section-kicker">WEATHER INTELLIGENCE</span>
                      <h2>Weather overview</h2>
                      <p>
                        Weather summary for the recommended route, or the
                        first available route.
                      </p>
                    </div>
                  </div>
                </div>

                <WeatherCard weather={weatherData} />
              </section>
            </>
          )}

          {!searched && (
            <section className="dashboard-info-strip">
              <div className="info-strip-icon">
                <Activity size={20} />
              </div>
              <div>
                <strong>Ready to analyze your next journey?</strong>
                <p>
                  Submit your origin, destination and trip details to begin
                  route and weather analysis.
                </p>
              </div>
              <div className="info-strip-features">
                <span><Clock3 size={14} /> Journey planning</span>
                <span><Gauge size={14} /> Risk assessment</span>
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

export default Dashboard;


