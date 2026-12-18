import { useEffect, useMemo } from "react";
import {
  MapContainer,
  TileLayer,
  Polyline,
  useMap
} from "react-leaflet";

const DEFAULT_CENTER = [11.0168, 76.9558];

function convertCoordinates(route) {
  const coordinates = route?.geometry?.coordinates;

  if (!Array.isArray(coordinates)) {
    return [];
  }

  return coordinates
    .filter(
      (point) =>
        Array.isArray(point) &&
        point.length >= 2
    )
    .map(([longitude, latitude]) => [
      Number(latitude),
      Number(longitude)
    ])
    .filter(
      ([latitude, longitude]) =>
        Number.isFinite(latitude) &&
        Number.isFinite(longitude)
    );
}

function MapController({ routeLines }) {
  const map = useMap();

  useEffect(() => {
    const allPositions = routeLines.flatMap(
      (route) => route.positions
    );

    const timer = setTimeout(() => {
      map.invalidateSize(true);

      if (allPositions.length > 1) {
        map.fitBounds(allPositions, {
          padding: [35, 35],
          maxZoom: 10
        });
      } else {
        map.setView(DEFAULT_CENTER, 7);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [map, routeLines]);

  return null;
}

function RouteMap({
  routes = [],
  recommendedRouteId = null
}) {
  const routeLines = useMemo(() => {
    return routes
      .map((route) => ({
        routeId: route.route_id,
        positions: convertCoordinates(route),
        isRecommended:
          route.route_id === recommendedRouteId
      }))
      .filter((route) => route.positions.length > 1);
  }, [routes, recommendedRouteId]);

  // Draw alternative routes first and recommended route last.
  const sortedRouteLines = [...routeLines].sort(
    (a, b) =>
      Number(a.isRecommended) - Number(b.isRecommended)
  );

  return (
    <div>
      <MapContainer
        center={DEFAULT_CENTER}
        zoom={7}
        style={{
          height: "400px",
          width: "100%"
        }}
        scrollWheelZoom
      >
        <MapController routeLines={routeLines} />

        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap contributors"
        />

        {sortedRouteLines.map((route) => (
          <Polyline
            key={route.routeId}
            positions={route.positions}
            pathOptions={{
              color: route.isRecommended
                ? "#16a34a"
                : "#2563eb",
              weight: route.isRecommended ? 6 : 4,
              opacity: route.isRecommended ? 0.95 : 0.65
            }}
          />
        ))}
      </MapContainer>

      <div
        style={{
          display: "flex",
          gap: "20px",
          marginTop: "12px",
          flexWrap: "wrap"
        }}
      >
        <span>
          <span style={{ color: "#16a34a" }}>●</span>
          {" "}Recommended Route
        </span>

        <span>
          <span style={{ color: "#2563eb" }}>●</span>
          {" "}Alternative Route
        </span>
      </div>

      {routes.length > 0 && routeLines.length === 0 && (
        <p>
          Route geometry is not available for map display.
        </p>
      )}
    </div>
  );
}

export default RouteMap;

