
import {
  ShieldCheck,
  AlertTriangle,
  ShieldAlert,
  Clock
} from "lucide-react";

import "./RiskBadge.css";

function RiskBadge({ level }) {
  const risk = level || "Pending";

  const getIcon = () => {
    switch (risk.toLowerCase()) {
      case "low":
        return <ShieldCheck size={18} />;
      case "medium":
        return <AlertTriangle size={18} />;
      case "high":
        return <ShieldAlert size={18} />;
      default:
        return <Clock size={18} />;
    }
  };

  return (
    <span className={`risk-indicator ${risk.toLowerCase()}`}>
      {getIcon()}
      {risk === "Pending" ? "Risk Pending" : `${risk} Risk`}
    </span>
  );
}

export default RiskBadge;


