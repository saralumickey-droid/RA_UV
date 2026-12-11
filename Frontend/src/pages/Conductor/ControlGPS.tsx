import { useEffect, useRef, useState } from "react";
import { apiRequest } from "../../api/api";

type TrackingStatus = {
  success: boolean;
  asignacion: { id_camion: number; placa: string } | null;
  ubicacion: {
    latitud: number | string;
    longitud: number | string;
    fecha_hora: string;
  } | null;
  activo: boolean;
};

type GpsPayload = {
  latitud: number;
  longitud: number;
  precision_metros: number | null;
  velocidad_m_s: number | null;
  rumbo_grados: number | null;
};

export default function ControlGPS() {
  const [status, setStatus] = useState<TrackingStatus | null>(null);
  const [tracking, setTracking] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("Consultando asignación del vehículo…");
  const [lastSent, setLastSent] = useState("");
  const watchId = useRef<number | null>(null);
  const firstPoint = useRef(true);
  const sending = useRef(false);

  useEffect(() => {
    let mounted = true;
    apiRequest<TrackingStatus>("/gps/estado")
      .then((result) => {
        if (!mounted) return;
        setStatus(result);
        setTracking(false);
        setMessage(result.asignacion
          ? result.activo
            ? "El servidor conserva una última sesión activa. Inicia el envío desde este dispositivo para continuar transmitiendo."
            : "Vehículo asignado. El seguimiento está detenido."
          : "No tienes un vehículo asignado actualmente.");
      })
      .catch((error: unknown) => {
        if (mounted) setMessage(error instanceof Error ? error.message : "No fue posible consultar el estado GPS.");
      })
      .finally(() => { if (mounted) setLoading(false); });
    return () => {
      mounted = false;
      if (watchId.current !== null) navigator.geolocation?.clearWatch(watchId.current);
    };
  }, []);

  async function sendPosition(position: GeolocationPosition) {
    if (sending.current) return;
    sending.current = true;
    const payload: GpsPayload = {
      latitud: position.coords.latitude,
      longitud: position.coords.longitude,
      precision_metros: Number.isFinite(position.coords.accuracy) ? position.coords.accuracy : null,
      velocidad_m_s: position.coords.speed,
      rumbo_grados: position.coords.heading,
    };
    try {
      if (firstPoint.current) {
        await apiRequest("/gps/iniciar", { method: "POST", body: JSON.stringify(payload) });
        firstPoint.current = false;
        setTracking(true);
        setMessage("Seguimiento GPS activo. Tu ubicación se está compartiendo con el mapa ciudadano.");
      } else {
        await apiRequest("/gps/ubicacion", { method: "POST", body: JSON.stringify(payload) });
      }
      setLastSent(new Date().toLocaleTimeString("es-CO"));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "No fue posible enviar la ubicación.");
      if (watchId.current !== null) navigator.geolocation.clearWatch(watchId.current);
      watchId.current = null;
      setTracking(false);
    } finally {
      sending.current = false;
    }
  }

  function startTracking() {
    if (!navigator.geolocation) {
      setMessage("Este navegador no permite obtener ubicación GPS.");
      return;
    }
    if (!status?.asignacion) {
      setMessage("No puedes iniciar el seguimiento porque no tienes un camión asignado.");
      return;
    }
    if (watchId.current !== null) return;

    firstPoint.current = true;
    setMessage("Solicitando permiso de ubicación al navegador…");
    watchId.current = navigator.geolocation.watchPosition(
      (position) => { void sendPosition(position); },
      (error) => {
        const description = error.code === error.PERMISSION_DENIED
          ? "Debes permitir el acceso a la ubicación para iniciar el seguimiento."
          : error.code === error.POSITION_UNAVAILABLE
            ? "La ubicación no está disponible en este momento."
            : "Se agotó el tiempo de espera al obtener la ubicación.";
        setMessage(description);
        if (watchId.current !== null) navigator.geolocation.clearWatch(watchId.current);
        watchId.current = null;
        setTracking(false);
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 }
    );
  }

  async function stopTracking() {
    if (watchId.current !== null) navigator.geolocation.clearWatch(watchId.current);
    watchId.current = null;
    firstPoint.current = true;
    try {
      await apiRequest("/gps/detener", { method: "POST" });
      setMessage("Seguimiento detenido. El mapa conservará la última ubicación recibida, identificada como desactualizada.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "No fue posible detener el seguimiento en el servidor.");
    } finally {
      setTracking(false);
    }
  }

  return (
    <section className="ra-gps-control-page">
      <div className="ra-page-heading">
        <div>
          <span className="ra-eyebrow">RASTREO AMBIENTAL / CONDUCTOR</span>
          <h2>Control GPS del vehículo</h2>
          <p>Activa el seguimiento únicamente durante tu jornada de recolección.</p>
        </div>
        <span className={`ra-gps-live-pill ${tracking ? "is-live" : "is-stopped"}`}>
          <i /> {tracking ? "TRANSMITIENDO" : "DETENIDO"}
        </span>
      </div>

      <div className="ra-gps-control-card">
        <div className="ra-gps-control-copy">
          <span className="ra-eyebrow">VEHÍCULO ASIGNADO</span>
          <h3>{loading ? "Consultando…" : status?.asignacion?.placa ?? "Sin vehículo asignado"}</h3>
          <p>{message}</p>
          {lastSent && <small>Última coordenada enviada: {lastSent}</small>}
        </div>
        <div className="ra-gps-control-actions">
          {!tracking ? (
            <button type="button" className="ra-gps-start-button" onClick={startTracking} disabled={loading || !status?.asignacion}>
              Iniciar seguimiento
            </button>
          ) : (
            <button type="button" className="ra-gps-stop-button" onClick={stopTracking}>
              Detener seguimiento
            </button>
          )}
        </div>
      </div>

      <div className="ra-gps-privacy-note">
        <strong>Uso responsable de la ubicación</strong>
        <p>El navegador solicitará tu autorización. Las coordenadas se enviarán al servidor mientras el seguimiento esté activo. Para utilizar Geolocation API, la aplicación debe ejecutarse en HTTPS o en localhost.</p>
      </div>
    </section>
  );
}
