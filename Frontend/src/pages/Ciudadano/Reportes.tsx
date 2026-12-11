import { FormEvent, useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../../api/api";

type Report = {
  id_reporte: number;
  tipo_reporte: string;
  descripcion: string;
  direccion: string | null;
  latitud: number | null;
  longitud: number | null;
  fecha_reporte: string | null;
  estado: "pendiente" | "en_revision" | "atendido" | "rechazado";
};

const emptyForm = { tipo_reporte: "", descripcion: "", direccion: "", latitud: "", longitud: "" };

export default function Reportes() {
  const [form, setForm] = useState(emptyForm);
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadReports = useCallback(async () => {
    try {
      const data = await apiRequest<{ success: boolean; reportes: Report[] }>("/reportes/mis-reportes");
      setReports(data.reportes ?? []);
    } catch (err) { setError(err instanceof Error ? err.message : "No fue posible cargar tus reportes."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void loadReports(); }, [loadReports]);

  function useLocation() {
    setError("");
    if (!navigator.geolocation) { setError("Este navegador no permite obtener la ubicación."); return; }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => setForm((old) => ({ ...old, latitud: coords.latitude.toFixed(6), longitud: coords.longitude.toFixed(6) })),
      () => setError("No se pudo obtener la ubicación. Revisa los permisos del navegador."),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setMessage(""); setSending(true);
    try {
      await apiRequest("/reportes", { method: "POST", body: JSON.stringify(form) });
      setForm(emptyForm); setMessage("Tu reporte fue enviado y quedó registrado como pendiente.");
      await loadReports();
    } catch (err) { setError(err instanceof Error ? err.message : "No fue posible enviar el reporte."); }
    finally { setSending(false); }
  }

  return (
    <section className="feature-page">
      <div className="feature-heading">
        <div><span className="feature-eyebrow">PARTICIPACIÓN CIUDADANA</span><h2>Mis reportes</h2><p>Registra incidentes del servicio de recolección y consulta su seguimiento.</p></div>
        <Link to="/ciudadano/dashboard" className="feature-back">Volver al panel</Link>
      </div>
      <div className="feature-grid report-grid">
        <form className="feature-card report-form" onSubmit={submit}>
          <h3>Crear un reporte</h3>
          <label>Tipo de incidente<select required value={form.tipo_reporte} onChange={(e) => setForm({ ...form, tipo_reporte: e.target.value })}><option value="">Selecciona una opción</option><option>Camión no pasó</option><option>Acumulación de residuos</option><option>Problema en punto de reciclaje</option><option>Otro</option></select></label>
          <label>Descripción<textarea required rows={4} maxLength={3000} placeholder="Describe lo ocurrido con el mayor detalle posible" value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} /></label>
          <label>Dirección o sector<input maxLength={255} placeholder="Ej. Calle 80 con carrera 90, Engativá" value={form.direccion} onChange={(e) => setForm({ ...form, direccion: e.target.value })} /></label>
          <div className="report-coordinates"><label>Latitud<input type="number" step="any" min="-90" max="90" value={form.latitud} onChange={(e) => setForm({ ...form, latitud: e.target.value })} /></label><label>Longitud<input type="number" step="any" min="-180" max="180" value={form.longitud} onChange={(e) => setForm({ ...form, longitud: e.target.value })} /></label></div>
          <button type="button" className="feature-secondary" onClick={useLocation}>Usar mi ubicación actual</button>
          {error && <p className="feature-error">{error}</p>}{message && <p className="feature-success">{message}</p>}
          <button className="feature-primary" disabled={sending}>{sending ? "Enviando…" : "Enviar reporte"}</button>
          <small>Los datos de ubicación son opcionales. El sistema registra automáticamente la fecha y el estado inicial.</small>
        </form>
        <div className="feature-card report-history"><div className="feature-card-title"><h3>Historial de reportes</h3><span>{reports.length} registrados</span></div>
          {loading ? <p className="feature-muted">Cargando reportes…</p> : reports.length === 0 ? <p className="feature-muted">Todavía no has enviado reportes.</p> : <div className="feature-records">{reports.map((report) => <article className="feature-record" key={report.id_reporte}><div className="feature-record-top"><strong>{report.tipo_reporte}</strong><span className={`report-status status-${report.estado}`}>{report.estado.replace("_", " ")}</span></div><p>{report.descripcion}</p>{report.direccion && <small>{report.direccion}</small>}<small>{report.fecha_reporte ? new Date(report.fecha_reporte).toLocaleString("es-CO") : "Fecha no disponible"}</small></article>)}</div>}
        </div>
      </div>
    </section>
  );
}
