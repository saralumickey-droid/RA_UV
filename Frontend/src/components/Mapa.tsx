
import { useEffect, useState } from "react";
import {
  CircleMarker,
  MapContainer,
  Marker,
  Popup,
  Polyline,
  Polygon,
  TileLayer,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { apiRequest } from "../api/api";

// Configuración de iconos de Leaflet.
delete (L.Icon.Default.prototype as unknown as {
  _getIconUrl?: unknown;
})._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Tipos de datos.
type Truck = {
  id_camion: number;
  placa: string;
  estado_camion: string | null;
  latitud: number | string | null;
  longitud: number | string | null;
  fecha_hora: string | null;
  seguimiento_activo: boolean;
  gps_reciente: boolean;
};

type RecyclingPoint = {
  id_punto_reciclaje: number;
  nombre: string;
  direccion: string;
  latitud: number | string | null;
  longitud: number | string | null;
  tipo_material: string | null;
  descripcion: string | null;
  horario_atencion: string | null;
};

type RoutePoint = {
  id_punto_reciclaje: number;
  nombre: string;
  direccion: string;
  latitud: number | string | null;
  longitud: number | string | null;
  tipo_material: string | null;
  orden_visita: number | null;
};

type RouteZone = {
  id_zona: number;
  nombre: string;
  localidad: string | null;
  poligono: string | null;
};

type RouteInfo = {
  id_ruta: number;
  nombre: string;
  descripcion: string | null;
  estado: string | null;
  puntos: RoutePoint[];
  zonas: RouteZone[];
};

type MapResponse = {
  success: boolean;
  camiones: Truck[];
  puntos_reciclaje: RecyclingPoint[];
  rutas: RouteInfo[];
  actualizado_en: string;
};

const bogota: [number, number] = [4.711, -74.0721];

// Comprueba que las coordenadas sean válidas.
function coordenadasValidas(
  latitud: number | string | null | undefined,
  longitud: number | string | null | undefined
): boolean {
  if (
    latitud === null ||
    latitud === undefined ||
    longitud === null ||
    longitud === undefined ||
    String(latitud).trim() === "" ||
    String(longitud).trim() === ""
  ) {
    return false;
  }

  const lat = Number(latitud);
  const lng = Number(longitud);

  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

// Convierte las coordenadas de las zonas a formato Leaflet.
function parseZonePolygon(
  raw: string | null
): [number, number][][] {
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    const geometry =
      parsed.type === "Feature" ? parsed.geometry : parsed;

    let rings: unknown =
      geometry?.type === "Polygon"
        ? geometry.coordinates
        : geometry?.type === "MultiPolygon"
          ? geometry.coordinates?.[0]
          : parsed;

    if (
      Array.isArray(rings) &&
      Array.isArray(rings[0]) &&
      typeof rings[0][0] === "number"
    ) {
      rings = [rings];
    }

    if (!Array.isArray(rings)) return [];

    const ring = (rings as unknown[][])[0];

    if (!Array.isArray(ring)) return [];

    const coordinates = ring
      .map((coordinate) => {
        if (!Array.isArray(coordinate) || coordinate.length < 2) {
          return null;
        }

        const lng = Number(coordinate[0]);
        const lat = Number(coordinate[1]);

        if (!coordenadasValidas(lat, lng)) return null;

        return [lat, lng] as [number, number];
      })
      .filter(
        (coordinate): coordinate is [number, number] =>
          coordinate !== null
      );

    return coordinates.length >= 3 ? [coordinates] : [];
  } catch {
    // Compatibilidad con polígonos almacenados como WKT.
    const match = raw.match(/POLYGON\s*\(\(([^)]+)\)\)/i);

    if (!match) return [];

    const ring = match[1]
      .split(",")
      .map((pair) => {
        const [lng, lat] = pair.trim().split(/\s+/).map(Number);

        if (!coordenadasValidas(lat, lng)) return null;

        return [lat, lng] as [number, number];
      })
      .filter(
        (coordinate): coordinate is [number, number] =>
          coordinate !== null
      );

    return ring.length >= 3 ? [ring] : [];
  }
}

export default function Mapa() {
  const [data, setData] = useState<MapResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showTrucks, setShowTrucks] = useState(true);
  const [showRecycling, setShowRecycling] = useState(true);
  const [showRoutes, setShowRoutes] = useState(true);
  const [showZones, setShowZones] = useState(true);

  // Consulta el mapa y actualiza la información cada 15 segundos.
  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        const response = await apiRequest<MapResponse>("/mapa/datos");

        if (!response.success) {
          throw new Error(
            "No fue posible obtener los datos del mapa."
          );
        }

        if (mounted) {
          setData(response);
          setError("");
        }
      } catch (err) {
        if (mounted) {
          setError(
            err instanceof Error
              ? err.message
              : "No fue posible cargar el mapa."
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    void load();

    const timer = window.setInterval(() => {
      void load();
    }, 15000);

    return () => {
      mounted = false;
      window.clearInterval(timer);
    };
  }, []);

  const trucks = data?.camiones ?? [];
  const points = data?.puntos_reciclaje ?? [];
  const routes = data?.rutas ?? [];

  // Elementos que tienen coordenadas válidas.
  const validTrucks = trucks.filter((truck) =>
    coordenadasValidas(truck.latitud, truck.longitud)
  );

  const validRecyclingPoints = points.filter((point) =>
    coordenadasValidas(point.latitud, point.longitud)
  );

  // Estadísticas de seguimiento GPS.
  const trucksWithoutLocation =
    trucks.length - validTrucks.length;

  const trucksWithRecentGps = validTrucks.filter(
    (truck) => truck.gps_reciente
  ).length;

  const trucksWithoutRecentGps =
    validTrucks.length - trucksWithRecentGps;

  return (
    <section className="ra-citizen-map-page">
      <div className="ra-page-heading">
        <div>
          <span className="ra-eyebrow">
            RASTREO AMBIENTAL / MONITOREO
          </span>

          <h2>Mapa de seguimiento</h2>

          <p>
            Consulta camiones, puntos de reciclaje y rutas registradas
            en el sistema.
          </p>
        </div>

        <span className="ra-map-refresh">
          Actualización automática · 15 s
        </span>
      </div>

      {/* Filtros del mapa */}
      <div className="ra-map-toolbar">
        <label>
          <input
            type="checkbox"
            checked={showTrucks}
            onChange={(e) => setShowTrucks(e.target.checked)}
          />
          Camiones
        </label>

        <label>
          <input
            type="checkbox"
            checked={showRecycling}
            onChange={(e) => setShowRecycling(e.target.checked)}
          />
          Puntos de reciclaje
        </label>

        <label>
          <input
            type="checkbox"
            checked={showRoutes}
            onChange={(e) => setShowRoutes(e.target.checked)}
          />
          Rutas
        </label>

        <label>
          <input
            type="checkbox"
            checked={showZones}
            onChange={(e) => setShowZones(e.target.checked)}
          />
          Zonas
        </label>

        <span className="ra-map-count">
          {trucks.length} camiones · {points.length} puntos ·{" "}
          {routes.length} rutas
        </span>
      </div>

      {/* Mensajes de estado */}
      {error && (
        <div className="ra-inline-error" role="alert">
          {error}
        </div>
      )}

      {loading && (
        <p className="ra-map-loading">
          Cargando información del mapa...
        </p>
      )}

      {!loading && !error && !data && (
        <p className="ra-map-loading">
          No hay información disponible.
        </p>
      )}

      {/* Mapa y panel lateral */}
      <div className="ra-map-layout">
        <div className="ra-map-canvas">
          <MapContainer
            center={bogota}
            zoom={12}
            scrollWheelZoom
            style={{ height: "560px", width: "100%" }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {/* Camiones con coordenadas válidas */}
            {showTrucks &&
              validTrucks.map((truck) => {
                const position: [number, number] = [
                  Number(truck.latitud),
                  Number(truck.longitud),
                ];

                return (
                  <Marker
                    key={truck.id_camion}
                    position={position}
                  >
                    <Popup>
                      <strong>Camión {truck.placa}</strong>
                      <br />
                      Estado: {truck.estado_camion || "No registrado"}
                      <br />
                      GPS:{" "}
                      {truck.gps_reciente
                        ? "Transmitiendo"
                        : "Sin señal reciente"}
                      <br />
                      Seguimiento:{" "}
                      {truck.seguimiento_activo ? "Activo" : "Inactivo"}
                      <br />
                      Último dato:{" "}
                      {truck.fecha_hora
                        ? new Date(truck.fecha_hora).toLocaleString("es-CO")
                        : "Sin fecha registrada"}
                    </Popup>
                  </Marker>
                );
              })}

            {/* Rutas */}
            {showRoutes &&
              routes.map((route) => {
                const validPoints = (route.puntos ?? []).filter(
                  (point) =>
                    coordenadasValidas(
                      point.latitud,
                      point.longitud
                    )
                );

                if (validPoints.length < 2) return null;

                return (
                  <Polyline
                    key={`ruta-${route.id_ruta}`}
                    positions={validPoints.map(
                      (point) =>
                        [
                          Number(point.latitud),
                          Number(point.longitud),
                        ] as [number, number]
                    )}
                    pathOptions={{
                      color: "#76a438",
                      weight: 5,
                      opacity: 0.85,
                    }}
                  >
                    <Popup>
                      <strong>{route.nombre}</strong>
                      <br />
                      Recorrido por {validPoints.length} puntos de reciclaje.
                    </Popup>
                  </Polyline>
                );
              })}

            {/* Zonas */}
            {showZones &&
              routes.flatMap((route) =>
                (route.zonas ?? []).map((zone) => {
                  const rings = parseZonePolygon(zone.poligono);

                  if (!rings.length || rings[0].length < 3) {
                    return null;
                  }

                  return (
                    <Polygon
                      key={`zona-${route.id_ruta}-${zone.id_zona}`}
                      positions={rings}
                      pathOptions={{
                        color: "#376f2f",
                        weight: 2,
                        fillColor: "#cee040",
                        fillOpacity: 0.13,
                      }}
                    >
                      <Popup>
                        <strong>{zone.nombre}</strong>
                        <br />
                        {zone.localidad || "Localidad no registrada"}
                        <br />
                        Ruta: {route.nombre}
                      </Popup>
                    </Polygon>
                  );
                })
              )}

            {/* Puntos de reciclaje */}
            {showRecycling &&
              validRecyclingPoints.map((point) => (
                <CircleMarker
                  key={point.id_punto_reciclaje}
                  center={[
                    Number(point.latitud),
                    Number(point.longitud),
                  ]}
                  radius={8}
                  pathOptions={{
                    color: "#376f2f",
                    fillColor: "#cee040",
                    fillOpacity: 0.9,
                  }}
                >
                  <Popup>
                    <strong>{point.nombre}</strong>
                    <br />
                    {point.direccion}
                    <br />
                    Material: {point.tipo_material || "No especificado"}
                    <br />
                    {point.horario_atencion || "Horario no registrado"}
                  </Popup>
                </CircleMarker>
              ))}
          </MapContainer>
        </div>

        {/* Panel lateral */}
        <aside className="ra-map-sidepanel">
          <div className="ra-map-side-section">
            <h3>Estado de camiones</h3>

            <div className="ra-map-list-item">
              <strong>Total registrados</strong>
              <span>{trucks.length} vehículos</span>
            </div>

            <div className="ra-map-list-item">
              <strong>Con ubicación válida</strong>
              <span className="is-online">
                {validTrucks.length} vehículos
              </span>
            </div>

            <div className="ra-map-list-item">
              <strong>GPS reciente</strong>
              <span className="is-online">
                {trucksWithRecentGps} vehículos
              </span>
            </div>

            <div className="ra-map-list-item">
              <strong>Sin señal reciente</strong>
              <span className="is-offline">
                {trucksWithoutRecentGps} vehículos
              </span>
            </div>

            <div className="ra-map-list-item">
              <strong>Sin coordenadas válidas</strong>
              <span className="is-offline">
                {trucksWithoutLocation} vehículos
              </span>
            </div>

            {trucks.length === 0 && (
              <p>No hay camiones registrados en el sistema.</p>
            )}

            {trucks.map((truck) => {
              const hasLocation = coordenadasValidas(
                truck.latitud,
                truck.longitud
              );

              return (
                <div
                  className="ra-map-list-item"
                  key={truck.id_camion}
                >
                  <strong>{truck.placa}</strong>

                  <span
                    className={
                      hasLocation && truck.gps_reciente
                        ? "is-online"
                        : "is-offline"
                    }
                  >
                    {!hasLocation
                      ? "Sin ubicación GPS"
                      : truck.gps_reciente
                        ? "Transmitiendo"
                        : "Sin señal reciente"}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="ra-map-side-section">
            <h3>Rutas registradas</h3>

            {routes.length === 0 ? (
              <p>No hay rutas registradas.</p>
            ) : (
              routes.map((route) => (
                <div
                  className="ra-map-list-item"
                  key={route.id_ruta}
                >
                  <strong>{route.nombre}</strong>

                  <span>
                    {(route.puntos ?? []).length} puntos ·{" "}
                    {(route.zonas ?? []).length} zonas
                  </span>
                </div>
              ))
            )}

            <p className="ra-map-note">
              Los recorridos se trazan siguiendo el orden de visita
              configurado para cada punto.
            </p>
          </div>

          <div className="ra-map-side-section">
            <h3>Puntos de reciclaje</h3>

            <div className="ra-map-list-item">
              <strong>Total registrados</strong>
              <span>{points.length} puntos</span>
            </div>

            <div className="ra-map-list-item">
              <strong>Con ubicación válida</strong>
              <span className="is-online">
                {validRecyclingPoints.length} puntos
              </span>
            </div>

            <div className="ra-map-list-item">
              <strong>Sin ubicación válida</strong>
              <span className="is-offline">
                {points.length - validRecyclingPoints.length} puntos
              </span>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
