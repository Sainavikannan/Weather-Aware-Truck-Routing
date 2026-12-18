
import {
  Route,
  Clock,
  MapPin,
  CloudRain,
  ShieldCheck
} from "lucide-react";

import RiskBadge from "./RiskBadge";
import "./RouteCard.css";

function RouteCard({ route }) {
  return (
    <div className="route-card">
      <div className="route-card-header">
        <div className="route-icon">
          <Route size={22} />
        </div>

        <div>
          <h3>{route?.name || "Route Option"}</h3>
          <p>{route?.type || "Alternative Route"}</p>
        </div>

        <RiskBadge level={route?.riskLevel} />
      </div>

      <div className="route-metrics">
        <div>
          <MapPin size={19} />
          <span>Distance</span>
          <strong>{route?.distance || "--"}</strong>
        </div>

        <div>
          <Clock size={19} />
          <span>Duration</span>
          <strong>{route?.duration || "--"}</strong>
        </div>

        <div>
          <CloudRain size={19} />
          <span>Weather</span>
          <strong>{route?.weather || "Pending"}</strong>
        </div>
      </div>

      <div className="route-safety">
        <ShieldCheck size={19} />
        <span>
          {route?.recommendation || "Waiting for backend analysis"}
        </span>
      </div>
    </div>
  );
}

export default RouteCard;


