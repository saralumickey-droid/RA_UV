import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../../api/api";

type SummaryResponse = {
  success: boolean;
  resumen: {
    reportes: number;
    notificaciones_pendientes: number;
    novedades: number;
  };
};

export default function Dashboard() {
  const [summary, setSummary] = useState<SummaryResponse["resumen"] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest<SummaryResponse>("/ciudadano/resumen")
      .then((response) => setSummary(response.resumen))
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "No fue posible cargar el panel."));
  }, []);

  return (
    <section className="ra-citizen-dashboard">
      <div className="ra-citizen-welcome">
        <span className="ra-eyebrow">RASTREO AMBIENTAL / PORTAL CIUDADANO</span>
        <h2>Tu ciudad, más limpia y conectada.</h2>
        <p>Consulta recorridos de recolección, encuentra puntos de reciclaje y participa reportando novedades en tu comunidad.</p>
        <Link to="/ciudadano/mapa" className="ra-citizen-primary-link">Abrir mapa de seguimiento <span>→</span></Link>
      </div>

      {error && <div className="ra-inline-error" role="alert">{error}</div>}

      <div className="ra-citizen-stat-grid">
        <article className="ra-citizen-stat-card"><span>Mis reportes</span><strong>{summary?.reportes ?? "—"}</strong><small>Reportes registrados con tu cuenta</small></article>
        <article className="ra-citizen-stat-card"><span>Novedades publicadas</span><strong>{summary?.novedades ?? "—"}</strong><small>Información disponible del sistema</small></article>
        <article className="ra-citizen-stat-card"><span>Notificaciones pendientes</span><strong>{summary?.notificaciones_pendientes ?? "—"}</strong><small>Mensajes que aún no has leído</small></article>
      </div>

      <div className="ra-citizen-section-heading">
        <div><span className="ra-eyebrow">ACCESO RÁPIDO</span><h3>¿Qué necesitas hacer?</h3></div>
      </div>
      <div className="ra-citizen-actions-grid">
        <Link to="/ciudadano/mapa" className="ra-citizen-action-card"><span className="ra-citizen-action-index">01</span><strong>Ver ubicación de camiones</strong><small>Consulta posiciones GPS, rutas y puntos de reciclaje.</small><span className="ra-citizen-action-arrow">↗</span></Link>
        <Link to="/ciudadano/reportes" className="ra-citizen-action-card"><span className="ra-citizen-action-index">02</span><strong>Reportar un incidente</strong><small>Informa problemas relacionados con la recolección.</small><span className="ra-citizen-action-arrow">↗</span></Link>
        <Link to="/ciudadano/reciclaje" className="ra-citizen-action-card"><span className="ra-citizen-action-index">03</span><strong>Puntos de reciclaje</strong><small>Encuentra lugares y materiales que reciben.</small><span className="ra-citizen-action-arrow">↗</span></Link>
        <Link to="/ciudadano/novedades" className="ra-citizen-action-card"><span className="ra-citizen-action-index">04</span><strong>Novedades del sistema</strong><small>Entérate de avisos y publicaciones oficiales.</small><span className="ra-citizen-action-arrow">↗</span></Link>
      </div>
    </section>
  );
}
