
import {
  LayoutDashboard,
  Map,
  Cloud,
  Settings as SettingsIcon,
  Truck,
  ShieldCheck,
  ChevronRight,
  Activity
} from "lucide-react";

import { NavLink } from "react-router-dom";
import "./Sidebar.css";

function Sidebar() {
  return (
    <aside className="sidebar">

      <div className="sidebar-brand">
        <div className="sidebar-logo">
          <Truck size={25} />
        </div>

        <div className="sidebar-brand-text">
          <h2>RouteWise</h2>
          <span>SMART LOGISTICS</span>
        </div>
      </div>

      <div className="sidebar-divider"></div>

      <p className="sidebar-label">WORKSPACE</p>

      <nav className="sidebar-nav">

        <NavLink to="/" end className={({ isActive }) =>
          isActive ? "sidebar-link active" : "sidebar-link"
        }>
          <LayoutDashboard size={19} />
          <span>Dashboard</span>
          <ChevronRight className="nav-arrow" size={15} />
        </NavLink>

        <NavLink to="/route-planning" className={({ isActive }) =>
          isActive ? "sidebar-link active" : "sidebar-link"
        }>
          <Map size={19} />
          <span>Route Planning</span>
          <ChevronRight className="nav-arrow" size={15} />
        </NavLink>

        <NavLink to="/weather-monitor" className={({ isActive }) =>
          isActive ? "sidebar-link active" : "sidebar-link"
        }>
          <Cloud size={19} />
          <span>Weather Monitor</span>
          <ChevronRight className="nav-arrow" size={15} />
        </NavLink>

      </nav>

      <p className="sidebar-label sidebar-settings-label">
        PREFERENCES
      </p>

      <nav className="sidebar-nav">
        <NavLink to="/settings" className={({ isActive }) =>
          isActive ? "sidebar-link active" : "sidebar-link"
        }>
          <SettingsIcon size={19} />
          <span>Settings</span>
          <ChevronRight className="nav-arrow" size={15} />
        </NavLink>
      </nav>

      <div className="sidebar-spacer"></div>

      <div className="sidebar-status-card">
        <div className="sidebar-status-icon">
          <ShieldCheck size={20} />
        </div>

        <div>
          <h4>System Protected</h4>
          <p>Weather risk monitoring active</p>
        </div>

        <Activity size={16} className="sidebar-activity" />
      </div>

      <div className="sidebar-footer">
        <span>RouteWise Platform</span>
        <span className="sidebar-version">Version 1.0.0</span>
      </div>

    </aside>
  );
}

export default Sidebar;


