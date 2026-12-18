
import { useState } from "react";

import {
  MapPin,
  Calendar,
  Truck,
  Search,
  Route,
  CloudRain,
  Timer,
  Navigation,
  ShieldCheck,
  ArrowRight,
  Activity,
  Clock3,
  Gauge,
  CheckCircle2,
  Compass,
} from "lucide-react";

import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import RouteMap from "./RouteMap";

import "./RoutePlanning.css";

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
    .map((point) => point.risk?.risk_level)
    .filter((level) => level && level !== "Unknown");

  if (!levels.length) return "Unknown";

  return levels.reduce((highest, current) =>
    RISK_ORDER[current] > RISK_ORDER[highest]
      ? current
      : highest
  );
}

function formatDuration(minutes) {
  const total = Math.round(Number(minutes) || 0);
  const hours = Math.floor(total / 60);
  const remaining = total % 60;

  return `${hours}h ${remaining}m`;
}

function createRouteOptions(routes, recommendedId) {
  return routes.map((route) => ({
    routeId: route.route_id,
    name: `Route ${route.route_id}`,
    type:
      route.route_id === recommendedId
        ? "Recommended Safest Route"
        : "Alternative Route",
    distance: `${Number(route.distance_km).toFixed(1)} km`,
    duration: formatDuration(route.duration_minutes),
    risk: getRouteRisk(route),
    recommendation:
      route.route_id === recommendedId
        ? "Recommended by backend risk analysis."
        : route.risk_summary?.no_travel_miles > 0
          ? "Contains sections classified as No Travel."
          : "Alternative route. Compare its risk and distance.",
    isRecommended: route.route_id === recommendedId,
  }));
}

function RoutePlanning() {
  const [form, setForm] = useState({
    origin: "",
    destination: "",
    departure: "",
    loadWeight: "",
  });

  const [searched, setSearched] = useState(false);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [routes, setRoutes] = useState([]);
  const [apiData, setApiData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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
      setError("Please fill in all journey details.");
      return;
    }

    if (
      form.origin.trim().toLowerCase() ===
      form.destination.trim().toLowerCase()
    ) {
      setError("Origin and destination cannot be the same.");
      return;
    }

    if (!Number.isFinite(Number(form.loadWeight)) ||
        Number(form.loadWeight) <= 0) {
      setError("Load weight must be greater than zero.");
      return;
    }

    const departureDate = new Date(form.departure);

    if (Number.isNaN(departureDate.getTime())) {
      setError("Please enter a valid departure date and time.");
      return;
    }

    setLoading(true);
    setError("");
    setSearched(false);
    setSelectedRoute(null);

    try {
      const requestBody = {
        origin: form.origin.trim(),
        destination: form.destination.trim(),
        departure_time: departureDate.toISOString(),
        load_weight_lb: Number(form.loadWeight) * 2204.62262185,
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

      setApiData(data);

      setRoutes(
        createRouteOptions(
          returnedRoutes,
          data.recommended_route_id
        )
      );

      setSearched(true);

    } catch (err) {
      console.error("Route planning error:", err);
      setError(err.message || "Unable to connect to backend.");
    } finally {
      setLoading(false);
    }
  };

  const selectedRouteData = routes.find(
    (route) => route.routeId === selectedRoute
  );

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="main-content">
        <Header />

        <div className="route-planning-page">

          <section className="route-hero">
            <div className="route-hero-content">
              <div className="route-hero-kicker">
                <Compass size={15} />
                INTELLIGENT ROUTE MANAGEMENT
              </div>

              <h1>Plan your next journey</h1>

              <p>
                Discover safer and smarter truck routes with
                weather-aware route intelligence and risk analysis.
              </p>

              <div className="route-hero-features">
                <span><CheckCircle2 size={15} /> Smart route comparison</span>
                <span><ShieldCheck size={15} /> Safety analysis</span>
              </div>
            </div>

            <div className="route-hero-visual">
              <div className="hero-route-orbit"></div>
              <div className="hero-route-point point-one">
                <MapPin size={20} />
              </div>
              <div className="hero-route-truck">
                <Truck size={37} />
              </div>
              <div className="hero-route-point point-two">
                <Navigation size={19} />
              </div>
              <span className="hero-route-caption">ROUTEWISE NAVIGATION</span>
            </div>
          </section>

          <section className="route-search-card">
            <div className="route-section-heading">
              <div className="route-heading-icon">
                <Route size={21} />
              </div>

              <div>
                <span className="route-kicker">JOURNEY CONFIGURATION</span>
                <h2>Journey details</h2>
                <p>Provide your trip information to calculate suitable routes.</p>
              </div>

              <span className="route-step-label">STEP 01 / 02</span>
            </div>

            <form onSubmit={handleSearch}>
              <div className="route-form-grid">

                <div className="route-field">
                  <label htmlFor="origin">Origin location</label>
                  <div className="route-input">
                    <MapPin size={18} />
                    <input
                      id="origin"
                      name="origin"
                      value={form.origin}
                      onChange={handleChange}
                      placeholder="Enter starting location"
                    />
                  </div>
                </div>

                <div className="route-field">
                  <label htmlFor="destination">Destination location</label>
                  <div className="route-input">
                    <Navigation size={18} />
                    <input
                      id="destination"
                      name="destination"
                      value={form.destination}
                      onChange={handleChange}
                      placeholder="Enter destination"
                    />
                  </div>
                </div>

                <div className="route-field">
                  <label htmlFor="departure">Departure date & time</label>
                  <div className="route-input">
                    <Calendar size={18} />
                    <input
                      id="departure"
                      type="datetime-local"
                      name="departure"
                      value={form.departure}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="route-field">
                  <label htmlFor="loadWeight">Truck load (Tonnes)</label>
                  <div className="route-input">
                    <Truck size={18} />
                    <input
                      id="loadWeight"
                      type="number"
                      name="loadWeight"
                      min="0.1"
                      step="0.1"
                      value={form.loadWeight}
                      onChange={handleChange}
                      placeholder="Enter load weight"
                    />
                  </div>
                </div>

              </div>

              {error && (
                <div className="route-error-message">
                  <ShieldCheck size={17} />
                  {error}
                </div>
              )}

              <div className="route-form-footer">
                <p>
                  <ShieldCheck size={15} />
                  Your route will be evaluated using backend risk analysis.
                </p>

                <button
                  type="submit"
                  className="find-route-btn"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Activity size={18} />
                      Analyzing routes...
                    </>
                  ) : (
                    <>
                      <Search size={18} />
                      Find safest routes
                      <ArrowRight size={17} />
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>

          {loading && (
            <div className="route-loading">
              <div className="route-loading-icon">
                <Activity size={24} />
              </div>
              <strong>Analyzing your journey</strong>
              <p>Calculating route options and weather-related risks...</p>
            </div>
          )}

          {searched && apiData && (
            <>
              <section className="route-info-grid">

                <div className="route-info-card">
                  <div className="info-icon blue">
                    <Route size={21} />
                  </div>
                  <div>
                    <span>ROUTE OPTIONS</span>
                    <h3>{apiData.route_count}</h3>
                    <p>Routes analyzed</p>
                  </div>
                </div>

                <div className="route-info-card">
                  <div className="info-icon green">
                    <ShieldCheck size={21} />
                  </div>
                  <div>
                    <span>RECOMMENDATION</span>
                    <h3>{apiData.recommended_route_id ?? "None"}</h3>
                    <p>Recommended route ID</p>
                  </div>
                </div>

                <div className="route-info-card">
                  <div className="info-icon orange">
                    <Activity size={21} />
                  </div>
                  <div>
                    <span>ANALYSIS STATUS</span>
                    <h3>Completed</h3>
                    <p>Backend calculation</p>
                  </div>
                </div>

              </section>

              <section className="route-results-section">
                <div className="route-section-heading results-section-heading">
                  <div className="route-heading-icon">
                    <Navigation size={21} />
                  </div>

                  <div>
                    <span className="route-kicker">ROUTE COMPARISON</span>
                    <h2>Available routes</h2>
                    <p>
                      {form.origin} <ArrowRight size={13} /> {form.destination}
                    </p>
                  </div>

                  <span className="route-step-label">
                    {routes.length} OPTIONS
                  </span>
                </div>

                {routes.length === 0 ? (
                  <div className="no-routes-message">
                    <Route size={28} />
                    <h3>No route options returned</h3>
                    <p>Try different locations or check the backend response.</p>
                  </div>
                ) : (
                  <div className="route-results-grid">
                    {routes.map((route) => (
                      <button
                        type="button"
                        key={route.routeId}
                        className={`alternative-route-card ${
                          selectedRoute === route.routeId
                            ? "selected-route"
                            : ""
                        }`}
                        onClick={() => setSelectedRoute(route.routeId)}
                      >
                        <div className="alternative-card-heading">
                          <div>
                            <span className="route-card-kicker">JOURNEY OPTION</span>
                            <h3>{route.name}</h3>
                            <p>{route.type}</p>
                          </div>

                          {route.isRecommended && (
                            <span className="recommended-tag">
                              <ShieldCheck size={13} />
                              Recommended
                            </span>
                          )}
                        </div>

                        <div className="route-card-metrics">
                          <div className="route-metric">
                            <div>
                              <Route size={16} />
                              <span>Distance</span>
                            </div>
                            <strong>{route.distance}</strong>
                          </div>

                          <div className="route-metric">
                            <div>
                              <Timer size={16} />
                              <span>Travel time</span>
                            </div>
                            <strong>{route.duration}</strong>
                          </div>

                          <div className="route-metric">
                            <div>
                              <CloudRain size={16} />
                              <span>Weather risk</span>
                            </div>
                            <strong
                              className={`risk-${route.risk
                                .toLowerCase()
                                .replaceAll(" ", "-")}`}
                            >
                              {route.risk}
                            </strong>
                          </div>
                        </div>

                        <p className="route-recommendation">
                          {route.recommendation}
                        </p>

                        <div className="route-card-select">
                          {selectedRoute === route.routeId ? (
                            <>
                              <CheckCircle2 size={16} />
                              Selected route
                            </>
                          ) : (
                            <>
                              View route details
                              <ArrowRight size={15} />
                            </>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </section>

              {selectedRouteData && (
                <section className="selected-route-details">
                  <div className="route-section-heading">
                    <div className="route-heading-icon">
                      <ShieldCheck size={21} />
                    </div>

                    <div>
                      <span className="route-kicker">ROUTE INFORMATION</span>
                      <h2>Selected route details</h2>
                      <p>
                        {selectedRouteData.name} Â· {selectedRouteData.type}
                      </p>
                    </div>

                    <span className="selected-status">
                      <CheckCircle2 size={14} />
                      Selected
                    </span>
                  </div>

                  <div className="selected-details-grid">
                    <div>
                      <Route size={20} />
                      <p>Distance</p>
                      <h3>{selectedRouteData.distance}</h3>
                    </div>

                    <div>
                      <Clock3 size={20} />
                      <p>Travel duration</p>
                      <h3>{selectedRouteData.duration}</h3>
                    </div>

                    <div>
                      <CloudRain size={20} />
                      <p>Weather risk</p>
                      <h3>{selectedRouteData.risk}</h3>
                    </div>

                    <div>
                      <Gauge size={20} />
                      <p>Fuel estimate</p>
                      <h3>Not available</h3>
                    </div>
                  </div>

                  <div className="selected-recommendation">
                    <ShieldCheck size={18} />
                    <p>{selectedRouteData.recommendation}</p>
                  </div>
                </section>
              )}

              <section className="route-map-section">
                <div className="route-section-heading">
                  <div className="route-heading-icon">
                    <MapPin size={21} />
                  </div>

                  <div>
                    <span className="route-kicker">GEOGRAPHIC OVERVIEW</span>
                    <h2>Route map</h2>
                    <p>Visualize the routes returned by the backend.</p>
                  </div>
                </div>

                <RouteMap
                  routes={apiData.routes || []}
                  recommendedRouteId={apiData.recommended_route_id}
                />
              </section>
            </>
          )}

          {!searched && !loading && (
            <section className="route-empty-state">
              <div className="empty-state-icon">
                <Compass size={27} />
              </div>
              <h3>Your journey starts here</h3>
              <p>
                Enter your origin, destination, departure time and truck load
                to compare available routes.
              </p>
              <div className="empty-state-features">
                <span><Route size={15} /> Route comparison</span>
                <span><CloudRain size={15} /> Weather insights</span>
                <span><ShieldCheck size={15} /> Risk assessment</span>
              </div>
            </section>
          )}

        </div>
      </main>
    </div>
  );
}

export default RoutePlanning;


