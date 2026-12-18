
import { useState } from "react";
import axios from "axios";

import {
  Save,
  User,
  Bell,
  CloudRain,
  Monitor,
  RefreshCw,
  ShieldCheck,
  CheckCircle2,
  Settings as SettingsIcon,
} from "lucide-react";

import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import "./Settings.css";

const API_URL = "https://weather-truck-routing-api-sainu.onrender.com/api/settings/";

const defaultSettings = {
  name: "Admin",
  email: "",
  emailNotifications: true,
  dailyReport: false,
  weatherAlerts: true,
  highRiskAlerts: true,
  temperatureUnit: "Celsius",
  windUnit: "km/h",
};

function normalizeSettings(data) {
  return {
    name: data.display_name ?? data.name ?? "Admin",
    email: data.email ?? "",
    emailNotifications:
      data.email_notifications ?? data.emailNotifications ?? true,
    dailyReport: data.daily_reports ?? data.dailyReport ?? false,
    weatherAlerts: data.weather_alerts ?? data.weatherAlerts ?? true,
    highRiskAlerts: data.high_risk_alerts ?? data.highRiskAlerts ?? true,
    temperatureUnit: data.temperature_unit ?? data.temperatureUnit ?? "Celsius",
    windUnit: data.wind_unit ?? data.windUnit ?? "km/h",
  };
}

function Settings() {
  const [settings, setSettings] = useState(defaultSettings);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setSettings((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const showMessage = (text, type = "success") => {
    setMessage(text);
    setMessageType(type);
  };

  const loadSettings = async () => {
    if (!settings.email.trim()) {
      showMessage("Please enter your email address.", "error");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const response = await axios.get(API_URL, {
        params: {
          email: settings.email.trim().toLowerCase(),
        },
      });

      setSettings(normalizeSettings(response.data.settings));
      showMessage("Your settings have been loaded successfully!");
    } catch (error) {
      showMessage(
        error.response?.status === 404
          ? "No saved settings found. You can create new settings."
          : "Unable to load settings. Check your backend connection.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!settings.name.trim() || !settings.email.trim()) {
      showMessage("Name and email are required.", "error");
      return;
    }

    const payload = {
        name: settings.name.trim(),
        email: settings.email.trim().toLowerCase(),
        emailNotifications: settings.emailNotifications,
        dailyReport: settings.dailyReport,
        weatherAlerts: settings.weatherAlerts,
        highRiskAlerts: settings.highRiskAlerts,
        temperatureUnit: settings.temperatureUnit,
        windUnit: settings.windUnit,
    };

    try {
      setLoading(true);
      setMessage("");

      const response = await axios.post(API_URL, payload);

      setSettings(normalizeSettings(response.data.settings));

      localStorage.setItem(
        "weatherAppSettingsEmail",
        settings.email.trim().toLowerCase()
      );

      showMessage("Settings saved successfully to database!");
    } catch (error) {
      showMessage(
        error.response?.data?.message ||
          "Unable to save settings. Check your backend connection.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-layout">
      <Sidebar />

      <div className="main-content">
        <Header />

        <main className="settings-container">
          <div className="settings-hero">
            <div>
              <span className="settings-hero-label">
                <SettingsIcon size={14} /> PREFERENCES
              </span>

              <h1>Application Settings</h1>

              <p>
                Customize your profile, notifications and weather monitoring
                preferences.
              </p>
            </div>

            <div className="settings-hero-icon">
              <Monitor size={54} />
            </div>
          </div>

          <form onSubmit={handleSave}>
            <div className="settings-content-grid">
              <div className="settings-main-column">

                {/* PROFILE SETTINGS */}

                <section className="settings-card">
                  <div className="settings-card-heading">
                    <div className="settings-card-icon profile-icon">
                      <User size={21} />
                    </div>

                    <div>
                      <h2>Profile Information</h2>
                      <p>Manage your account details.</p>
                    </div>
                  </div>

                  <div className="settings-fields">
                    <div className="settings-field">
                      <label htmlFor="settings-name">Display Name</label>

                      <input
                        id="settings-name"
                        type="text"
                        name="name"
                        value={settings.name}
                        onChange={handleChange}
                        placeholder="Enter your name"
                        required
                      />
                    </div>

                    <div className="settings-field">
                      <label htmlFor="settings-email">Email Address</label>

                      <div className="settings-email-row">
                        <input
                          id="settings-email"
                          type="email"
                          name="email"
                          value={settings.email}
                          onChange={handleChange}
                          placeholder="Enter your email address"
                          required
                        />

                        <button
                          type="button"
                          onClick={loadSettings}
                          disabled={loading}
                          className="load-settings-btn"
                        >
                          <RefreshCw size={16} />
                          Load
                        </button>
                      </div>
                    </div>
                  </div>
                </section>

                {/* NOTIFICATION SETTINGS */}

                <section className="settings-card">
                  <div className="settings-card-heading">
                    <div className="settings-card-icon notification-icon">
                      <Bell size={21} />
                    </div>

                    <div>
                      <h2>Notification Preferences</h2>
                      <p>Control your application notifications.</p>
                    </div>
                  </div>

                  <div className="settings-options">
                    <label className="settings-toggle">
                      <div>
                        <strong>Email Notifications</strong>
                        <p>Receive important updates through email.</p>
                      </div>

                      <input
                        type="checkbox"
                        name="emailNotifications"
                        checked={settings.emailNotifications}
                        onChange={handleChange}
                      />

                      <span className="settings-switch"></span>
                    </label>

                    <label className="settings-toggle">
                      <div>
                        <strong>Daily Reports</strong>
                        <p>Enable daily transportation summary preferences.</p>
                      </div>

                      <input
                        type="checkbox"
                        name="dailyReport"
                        checked={settings.dailyReport}
                        onChange={handleChange}
                      />

                      <span className="settings-switch"></span>
                    </label>
                  </div>
                </section>

                {/* WEATHER ALERT SETTINGS */}

                <section className="settings-card">
                  <div className="settings-card-heading">
                    <div className="settings-card-icon weather-icon">
                      <CloudRain size={21} />
                    </div>

                    <div>
                      <h2>Weather Alert Settings</h2>
                      <p>Choose the weather conditions you want to monitor.</p>
                    </div>
                  </div>

                  <div className="settings-options">
                    <label className="settings-toggle">
                      <div>
                        <strong>Weather Alerts</strong>
                        <p>Enable weather-related alert preferences.</p>
                      </div>

                      <input
                        type="checkbox"
                        name="weatherAlerts"
                        checked={settings.weatherAlerts}
                        onChange={handleChange}
                      />

                      <span className="settings-switch"></span>
                    </label>

                    <label className="settings-toggle">
                      <div>
                        <strong>High Risk Alerts</strong>
                        <p>Prioritize dangerous route condition alerts.</p>
                      </div>

                      <input
                        type="checkbox"
                        name="highRiskAlerts"
                        checked={settings.highRiskAlerts}
                        onChange={handleChange}
                      />

                      <span className="settings-switch"></span>
                    </label>
                  </div>
                </section>

                {/* DISPLAY SETTINGS */}

                <section className="settings-card">
                  <div className="settings-card-heading">
                    <div className="settings-card-icon display-icon">
                      <Monitor size={21} />
                    </div>

                    <div>
                      <h2>Display Preferences</h2>
                      <p>Configure your preferred measurement units.</p>
                    </div>
                  </div>

                  <div className="settings-fields settings-select-grid">
                    <div className="settings-field">
                      <label htmlFor="temperature-unit">
                        Temperature Unit
                      </label>

                      <select
                        id="temperature-unit"
                        name="temperatureUnit"
                        value={settings.temperatureUnit}
                        onChange={handleChange}
                      >
                        <option value="Celsius">Celsius (°C)</option>
                        <option value="Fahrenheit">Fahrenheit (°F)</option>
                      </select>
                    </div>

                    <div className="settings-field">
                      <label htmlFor="wind-unit">Wind Speed Unit</label>

                      <select
                        id="wind-unit"
                        name="windUnit"
                        value={settings.windUnit}
                        onChange={handleChange}
                      >
                        <option value="km/h">Kilometers per hour (km/h)</option>
                        <option value="mph">Miles per hour (mph)</option>
                      </select>
                    </div>
                  </div>
                </section>

                {message && (
                  <div className={`settings-message ${messageType}`}>
                    {messageType === "success" ? (
                      <CheckCircle2 size={18} />
                    ) : (
                      <Bell size={18} />
                    )}
                    <span>{message}</span>
                  </div>
                )}

                <div className="settings-save-area">
                  <p>Your preferences are saved to the application database.</p>

                  <button
                    type="submit"
                    className="save-settings-btn"
                    disabled={loading}
                  >
                    {loading ? (
                      <RefreshCw size={18} className="settings-spin" />
                    ) : (
                      <Save size={18} />
                    )}

                    {loading ? "Please wait..." : "Save Changes"}
                  </button>
                </div>
              </div>

              {/* SIDE INFORMATION */}

              <aside className="settings-side-column">
                <div className="settings-info-card">
                  <div className="settings-info-icon">
                    <ShieldCheck size={27} />
                  </div>

                  <h3>System Preferences</h3>

                  <p>
                    Configure your RouteWise application settings to support
                    your transportation monitoring workflow.
                  </p>

                  <div className="settings-info-divider"></div>

                  <div className="settings-info-item">
                    <CheckCircle2 size={16} />
                    <span>Profile management</span>
                  </div>

                  <div className="settings-info-item">
                    <CheckCircle2 size={16} />
                    <span>Notification preferences</span>
                  </div>

                  <div className="settings-info-item">
                    <CheckCircle2 size={16} />
                    <span>Weather alert preferences</span>
                  </div>

                  <div className="settings-info-item">
                    <CheckCircle2 size={16} />
                    <span>Measurement customization</span>
                  </div>
                </div>
              </aside>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}

export default Settings;


