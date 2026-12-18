
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import RoutePlanning from "./pages/RoutePlanning";
import WeatherMonitor from "./pages/WeatherMonitor";
import Settings from "./pages/Settings";
import UserManagement from "./pages/UserManagement";
import SystemStatus from "./pages/SystemStatus";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/route-planning" element={<RoutePlanning />} />
        <Route path="/weather-monitor" element={<WeatherMonitor />} />
        <Route path="/settings" element={<Settings />} />

        {/* Admin Pages */}
        <Route path="/admin/users" element={<UserManagement />} />
        <Route path="/admin/system" element={<SystemStatus />} />

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;


