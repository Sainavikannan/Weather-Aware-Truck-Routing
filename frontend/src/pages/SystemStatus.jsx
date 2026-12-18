
import {
  Activity,
  Server,
  Database,
  Cloud,
  ShieldCheck,
  CheckCircle,
  Clock,
  RefreshCw,
} from "lucide-react";

import Header from "../components/Header";
import Sidebar from "../components/Sidebar";

import "./SystemStatus.css";

function SystemStatus() {
  const services = [
    {
      name: "Frontend Application",
      description: "React application and user interface",
      icon: <Cloud />,
      status: "Operational",
    },
    {
      name: "Backend API",
      description: "Django REST API service",
      icon: <Server />,
      status: "Operational",
    },
    {
      name: "Database",
      description: "Application database connectivity",
      icon: <Database />,
      status: "Operational",
    },
    {
      name: "Weather Monitoring",
      description: "Weather and route risk analysis",
      icon: <Activity />,
      status: "Operational",
    },
  ];

  const lastChecked = new Date().toLocaleString();

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Header />

        <div className="system-container">
          <div className="system-heading">
            <div>
              <span className="system-eyebrow">ADMINISTRATION</span>
              <h1>System Status</h1>
              <p>Monitor RouteWise services and application health.</p>
            </div>

            <div className="system-live-status">
              <span></span>
              System Overview
            </div>
          </div>

          <div className="system-overview-card">
            <div className="overview-icon">
              <ShieldCheck size={30} />
            </div>

            <div className="overview-content">
              <span>APPLICATION STATUS</span>
              <h2>All Systems Operational</h2>
              <p>RouteWise service overview</p>
            </div>

            <div className="overview-check">
              <CheckCircle size={34} />
            </div>
          </div>

          <div className="system-stats">
            <div className="system-stat-card">
              <div className="system-stat-icon"><Activity /></div>
              <div>
                <span>Services</span>
                <h2>04</h2>
              </div>
            </div>

            <div className="system-stat-card">
              <div className="system-stat-icon"><CheckCircle /></div>
              <div>
                <span>Operational</span>
                <h2>04</h2>
              </div>
            </div>

            <div className="system-stat-card">
              <div className="system-stat-icon"><Clock /></div>
              <div>
                <span>Last Checked</span>
                <h2>Now</h2>
              </div>
            </div>
          </div>

          <section className="system-services-card">
            <div className="system-section-heading">
              <div>
                <h2>Service Health</h2>
                <p>Current application service overview</p>
              </div>

              <button
                className="system-refresh-btn"
                onClick={() => window.location.reload()}
              >
                <RefreshCw size={15} />
                Refresh
              </button>
            </div>

            <div className="system-service-list">
              {services.map((service, index) => (
                <div className="system-service-item" key={index}>
                  <div className="service-icon">{service.icon}</div>

                  <div className="service-details">
                    <h3>{service.name}</h3>
                    <p>{service.description}</p>
                  </div>

                  <span className="service-status">
                    <span></span>
                    {service.status}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <div className="system-info-card">
            <div className="system-info-icon">
              <Clock size={20} />
            </div>

            <div>
              <h3>System Information</h3>
              <p>Last page check: {lastChecked}</p>
              <p>Application: RouteWise</p>
              <p>Version: 1.0.0</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default SystemStatus;


