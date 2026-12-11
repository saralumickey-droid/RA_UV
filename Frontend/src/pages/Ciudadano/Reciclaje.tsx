import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CircleMarker,
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { apiRequest } from "../../api/api";

type RecyclingPoint = {
  id_punto_reciclaje: number;
  nombre: string;
  direccion: string | null;
  latitud: number | string | null;
  longitud: number | string | null;
  tipo_material: string | null;
  descripcion: string | null;
  horario_atencion: string | null;
};

type MapResponse = {
  success: boolean;
  puntos_reciclaje: RecyclingPoint[];
};
type Coordinates = { lat: number; lng: number };

const bogota: [number, number] = [4.711, -74.0721];

// Configuración de iconos de Leaflet para Vite.
delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

function validCoordinates(point: RecyclingPoint): Coordinates | null {
  const lat = Number(point.latitud);
  const lng = Number(point.longitud);
  if (point.latitud === null || point.longitud === null || !Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180 || (lat === 0 && lng === 0)) return null;
  return { lat, lng };
}

function distanceKm(from: Coordinates, to: Coordinates): number {
  const rad = (value: number) => (value * Math.PI) / 180;
  const earthRadius = 6371;
  const dLat = rad(to.lat - from.lat);
  const dLng = rad(to.lng - from.lng);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(from.lat)) * Math.cos(rad(to.lat)) * Math.sin(dLng / 2) ** 2;
  return earthRadius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function FocusPoint({ point }: { point: Coordinates | null }) {
  const map = useMap();
  useEffect(() => {
    if (point) map.flyTo([point.lat, point.lng], 16, { duration: 0.8 });
  }, [map, point]);
  return null;
}

export default function Reciclaje() {
  const navigate = useNavigate();
  const [points, setPoints] = useState<RecyclingPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [material, setMaterial] = useState("todos");
  const [userLocation, setUserLocation] = useState<Coordinates | null>(null);
  const [locationMessage, setLocationMessage] = useState("");
  const [locating, setLocating] = useState(false);
  const [selectedPoint, setSelectedPoint] = useState<RecyclingPoint | null>(null);

  async function loadPoints() {
    setLoading(true);
    setError("");
    try {
      const response = await apiRequest<MapResponse>("/mapa/datos");
      setPoints((response.puntos_reciclaje ?? []).filter((point) => validCoordinates(point) !== null));
    } catch (err) {
      setError(err instanceof Error ? err.message : "No fue posible cargar los puntos de reciclaje.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadPoints();
  }, []);

  function detectLocation() {
    if (!navigator.geolocation) {
      setLocationMessage("Este navegador no permite consultar la ubicación.");
      return;
    }
    setLocating(true);
    setLocationMessage("Solicitando permiso de ubicación…");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({ lat: position.coords.latitude, lng: position.coords.longitude });
        setLocationMessage("Ubicación detectada. Los puntos se ordenaron por cercanía.");
        setLocating(false);
      },
      (geoError) => {
        const message = geoError.code === geoError.PERMISSION_DENIED
          ? "No se concedió permiso de ubicación. Puedes consultar los puntos sin activar el GPS."
          : geoError.code === geoError.POSITION_UNAVAILABLE
            ? "No fue posible determinar tu ubicación en este momento."
            : "La solicitud de ubicación tardó demasiado. Inténtalo de nuevo.";
        setLocationMessage(message);
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
    );
  }

  const materials = useMemo(() => Array.from(new Set(points.map((point) => point.tipo_material?.trim()).filter((value): value is string => Boolean(value)))), [points]);

  const visiblePoints = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase("es-CO");
    return points
      .filter((point) => material === "todos" || point.tipo_material === material)
      .filter((point) => !normalizedSearch || [point.nombre, point.direccion, point.descripcion, point.tipo_material].some((value) => value?.toLocaleLowerCase("es-CO").includes(normalizedSearch)))
      .map((point) => {
        const coordinates = validCoordinates(point)!;
        return { ...point, coordinates, distance: userLocation ? distanceKm(userLocation, coordinates) : null };
      })
      .sort((a, b) => userLocation ? (a.distance ?? Infinity) - (b.distance ?? Infinity) : a.nombre.localeCompare(b.nombre, "es"));
  }, [points, search, material, userLocation]);

  const selectedCoordinates = selectedPoint ? validCoordinates(selectedPoint) : null;

  return (
    <section className="ra-recycling-page">
      <div className="ra-recycling-heading">
        <div>
          <span className="ra-eyebrow">RASTREO AMBIENTAL / CIUDADANO</span>
          <h2>Puntos de reciclaje</h2>
          <p>Encuentra puntos disponibles, consulta qué materiales reciben y revisa cómo llegar.</p>
        </div>
        <button type="button" className="feature-back" onClick={() => navigate("/ciudadano/dashboard", { replace: true })}>
          <span aria-hidden="true">←</span> Volver al panel
        </button>
      </div>

      <div className="ra-recycling-location-card">
        <div>
          <span className="ra-eyebrow">BÚSQUEDA POR CERCANÍA</span>
          <h3>Encuentra un punto cerca de ti</h3>
          <p>Activa tu ubicación para calcular distancias aproximadas y ordenar los puntos desde el más cercano.</p>
          {locationMessage && <small className="ra-recycling-location-message" role="status">{locationMessage}</small>}
        </div>
        <button type="button" className="feature-primary" onClick={detectLocation} disabled={locating}>
          {locating ? "Detectando ubicación…" : userLocation ? "Actualizar ubicación" : "Usar mi ubicación"}
        </button>
      </div>

      <div className="ra-recycling-toolbar">
        <label className="ra-recycling-search">
          <span>Buscar punto</span>
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Nombre, dirección o material…" />
        </label>
        <label className="ra-recycling-filter">
          <span>Material</span>
          <select value={material} onChange={(event) => setMaterial(event.target.value)}>
            <option value="todos">Todos los materiales</option>
            {materials.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>
        <span className="ra-recycling-count">{visiblePoints.length} de {points.length} puntos</span>
      </div>

      {error && <div className="feature-error" role="alert">{error} <button type="button" className="feature-text-button" onClick={() => void loadPoints()}>Reintentar</button></div>}
      {loading ? <p className="ra-map-loading">Cargando puntos de reciclaje…</p> : null}

      <div className="ra-recycling-layout">
        <div className="ra-recycling-map">
          <MapContainer center={userLocation ? [userLocation.lat, userLocation.lng] : bogota} zoom={12} scrollWheelZoom style={{ height: "100%", minHeight: "440px", width: "100%" }}>
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <FocusPoint point={selectedCoordinates ?? userLocation} />
            {userLocation && <CircleMarker center={[userLocation.lat, userLocation.lng]} radius={9} pathOptions={{ color: "#cee040", fillColor: "#cee040", fillOpacity: 0.9 }}><Popup>Tu ubicación aproximada</Popup></CircleMarker>}
            {visiblePoints.map((point) => (
              <Marker key={point.id_punto_reciclaje} position={[point.coordinates.lat, point.coordinates.lng]} eventHandlers={{ click: () => setSelectedPoint(point) }}>
                <Popup>
                  <strong>{point.nombre}</strong><br />
                  {point.direccion || "Dirección no registrada"}<br />
                  Material: {point.tipo_material || "No especificado"}
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

        <aside className="ra-recycling-results">
          <div className="ra-recycling-results-heading">
            <h3>Puntos disponibles</h3>
            <span>{userLocation ? "Ordenados por cercanía" : "Ordenados por nombre"}</span>
          </div>
          {!loading && visiblePoints.length === 0 ? (
            <div className="ra-recycling-empty"><strong>No hay puntos para mostrar</strong><p>{points.length === 0 ? "Aún no hay puntos de reciclaje activos con coordenadas registradas." : "Prueba con otro término o selecciona otro material."}</p></div>
          ) : visiblePoints.map((point) => (
            <article className={`ra-recycling-point ${selectedPoint?.id_punto_reciclaje === point.id_punto_reciclaje ? "is-selected" : ""}`} key={point.id_punto_reciclaje}>
              <button type="button" className="ra-recycling-point-select" onClick={() => setSelectedPoint(point)}>
                <span className="ra-recycling-point-material">{point.tipo_material || "Material no especificado"}</span>
                <strong>{point.nombre}</strong>
                <span>{point.direccion || "Dirección no registrada"}</span>
                {point.distance !== null && <small>A {point.distance < 1 ? `${Math.round(point.distance * 1000)} m` : `${point.distance.toFixed(1)} km`} de tu ubicación</small>}
              </button>
              {point.descripcion && <p>{point.descripcion}</p>}
              {point.horario_atencion && <small className="ra-recycling-hours">Horario: {point.horario_atencion}</small>}
              <a className="ra-recycling-directions" href={`https://www.google.com/maps/dir/?api=1&destination=${point.coordinates.lat},${point.coordinates.lng}`} target="_blank" rel="noreferrer">Cómo llegar ↗</a>
            </article>
          ))}
        </aside>
      </div>
      <p className="ra-recycling-footnote">Las distancias son aproximadas y se calculan en línea recta. Verifica los horarios antes de desplazarte.</p>
    </section>
  );
}
