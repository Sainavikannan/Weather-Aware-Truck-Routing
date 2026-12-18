import { useState } from "react";
import { MapPin, Navigation, Calendar, Truck, Search } from "lucide-react";

function RouteForm({ onSearch, loading }) {
  const [form, setForm] = useState({
    origin: "",
    destination: "",
    departure: "",
    loadWeight: "",
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      !form.origin.trim() ||
      !form.destination.trim() ||
      !form.departure ||
      !form.loadWeight
    ) {
      alert("Please fill all fields");
      return;
    }

    if (Number(form.loadWeight) <= 0) {
      alert("Load weight must be greater than zero");
      return;
    }

    onSearch(form);
  };

  return (
    <form className="route-form" onSubmit={handleSubmit}>
      <div>
        <label><MapPin size={16} /> Origin</label>
        <input
          name="origin"
          value={form.origin}
          onChange={handleChange}
          placeholder="Enter starting location"
          required
        />
      </div>

      <div>
        <label><Navigation size={16} /> Destination</label>
        <input
          name="destination"
          value={form.destination}
          onChange={handleChange}
          placeholder="Enter destination"
          required
        />
      </div>

      <div>
        <label><Calendar size={16} /> Departure</label>
        <input
          type="datetime-local"
          name="departure"
          value={form.departure}
          onChange={handleChange}
          required
        />
      </div>

      <div>
        <label><Truck size={16} /> Load Weight (Tonnes)</label>
        <input
          type="number"
          name="loadWeight"
          value={form.loadWeight}
          onChange={handleChange}
          placeholder="Enter load weight"
          min="0.1"
          step="0.1"
          required
        />
      </div>

      <button type="submit" disabled={loading}>
        <Search size={18} />
        {loading ? "Finding Routes..." : "Find Safest Route"}
      </button>
    </form>
  );
}

export default RouteForm;

