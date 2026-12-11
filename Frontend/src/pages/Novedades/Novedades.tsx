import { FormEvent, useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { apiRequest, getCurrentUser, UserRole } from "../../api/api";

type Novedad = { id_novedad: number; titulo: string; descripcion: string; tipo_novedad: string | null; fecha_publicacion: string | null; estado: "activa" | "inactiva" };
type FormState = { titulo: string; descripcion: string; tipo_novedad: string; estado: "activa" | "inactiva" };
const blank: FormState = { titulo: "", descripcion: "", tipo_novedad: "", estado: "activa" };

export default function Novedades() {
  const location = useLocation();
  const [role, setRole] = useState<UserRole | null>(null);
  const [items, setItems] = useState<Novedad[]>([]);
  const [form, setForm] = useState<FormState>(blank);
  const [editing, setEditing] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const canPublish = role === "administrador" || role === "conductor";
  const isAdmin = role === "administrador";

  const load = useCallback(async () => {
    try {
      const data = await apiRequest<{ success: boolean; novedades: Novedad[] }>("/novedades");
      setItems(data.novedades ?? []);
    } catch (err) { setError(err instanceof Error ? err.message : "No fue posible cargar las novedades."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    getCurrentUser().then((data) => setRole(data.user.tipo_usuario)).catch(() => setRole(null));
  }, []);
  useEffect(() => { void load(); }, [load, location.pathname]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError(""); setMessage("");
    try {
      if (editing !== null) {
        await apiRequest(`/novedades/${editing}`, { method: "PUT", body: JSON.stringify(form) });
        setMessage("Los cambios de la novedad fueron guardados.");
      } else {
        await apiRequest("/novedades", { method: "POST", body: JSON.stringify({ titulo: form.titulo, descripcion: form.descripcion, tipo_novedad: form.tipo_novedad }) });
        setMessage("La novedad fue publicada correctamente.");
      }
      setForm(blank); setEditing(null); await load();
    } catch (err) { setError(err instanceof Error ? err.message : "No fue posible guardar la novedad."); }
    finally { setSaving(false); }
  }

  function startEdit(item: Novedad) {
    setEditing(item.id_novedad);
    setForm({ titulo: item.titulo, descripcion: item.descripcion, tipo_novedad: item.tipo_novedad ?? "", estado: item.estado });
    setMessage(""); setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function remove(id: number) {
    if (!window.confirm("¿Seguro que deseas eliminar esta novedad? Esta acción no se puede deshacer.")) return;
    setError(""); setMessage("");
    try { await apiRequest(`/novedades/${id}`, { method: "DELETE" }); setMessage("Novedad eliminada."); await load(); }
    catch (err) { setError(err instanceof Error ? err.message : "No fue posible eliminar la novedad."); }
  }

  return (
    <section className="feature-page">
      <div className="feature-heading"><div><span className="feature-eyebrow">COMUNICACIÓN DEL SISTEMA</span><h2>Novedades</h2><p>Consulta avisos, cambios operativos e información importante de Rastreo Ambiental.</p></div></div>
      {canPublish && <form className="feature-card news-form" onSubmit={submit}>
        <div className="feature-card-title"><h3>{editing !== null ? "Editar novedad" : "Publicar una novedad"}</h3>{editing !== null && <button type="button" className="feature-text-button" onClick={() => { setEditing(null); setForm(blank); }}>Cancelar edición</button>}</div>
        <label>Título<input required maxLength={150} value={form.titulo} onChange={(e) => setForm({ ...form, titulo: e.target.value })} placeholder="Ej. Actualización de horarios de recolección" /></label>
        <label>Tipo de novedad<input maxLength={50} value={form.tipo_novedad} onChange={(e) => setForm({ ...form, tipo_novedad: e.target.value })} placeholder="Ej. Operativa, mantenimiento, información" /></label>
        <label>Descripción<textarea required rows={4} value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} placeholder="Escribe la información que deben conocer los usuarios" /></label>
        {editing !== null && isAdmin && <label>Estado<select value={form.estado} onChange={(e) => setForm({ ...form, estado: e.target.value as "activa" | "inactiva" })}><option value="activa">Activa</option><option value="inactiva">Inactiva</option></select></label>}
        {error && <p className="feature-error">{error}</p>}{message && <p className="feature-success">{message}</p>}
        <button className="feature-primary" disabled={saving}>{saving ? "Guardando…" : editing !== null ? "Guardar cambios" : "Publicar novedad"}</button>
        <small>{isAdmin ? "Como administrador puedes publicar, editar, desactivar y eliminar novedades." : "Como conductor puedes publicar novedades. La edición y eliminación están reservadas al administrador."}</small>
      </form>}
      {!canPublish && message && <p className="feature-success">{message}</p>}{!canPublish && error && <p className="feature-error">{error}</p>}
      <div className="news-list-heading"><h3>Últimas publicaciones</h3><span>{items.length} novedades</span></div>
      {loading ? <div className="feature-card"><p className="feature-muted">Cargando novedades…</p></div> : items.length === 0 ? <div className="feature-card news-empty"><h3>No hay novedades publicadas</h3><p>Cuando se publique información nueva, aparecerá aquí.</p></div> : <div className="news-list">{items.map((item) => <article className={`feature-card news-item ${item.estado === "inactiva" ? "news-inactive" : ""}`} key={item.id_novedad}>
        <div className="news-item-top"><div><span className="feature-eyebrow">{item.tipo_novedad || "INFORMACIÓN GENERAL"}</span><h3>{item.titulo}</h3></div><span className={`report-status ${item.estado === "activa" ? "status-atendido" : "status-rechazado"}`}>{item.estado}</span></div>
        <p>{item.descripcion}</p><div className="news-item-footer"><small>{item.fecha_publicacion ? new Date(item.fecha_publicacion).toLocaleString("es-CO") : "Fecha no disponible"}</small>{isAdmin && <div className="news-actions"><button type="button" className="feature-text-button" onClick={() => startEdit(item)}>Editar</button><button type="button" className="feature-danger-button" onClick={() => void remove(item.id_novedad)}>Eliminar</button></div>}</div>
      </article>)}</div>}
    </section>
  );
}
