
import api from "./api";

export const findRoutes = async (routeData) => {
  const response = await api.post("routes/", {
    origin: routeData.origin,
    destination: routeData.destination,
    departure_time: routeData.departure,
    load_weight_lb: Number(routeData.loadWeight) * 2204.62262,
    interval_miles: 25,
  });

  return response.data;
};


