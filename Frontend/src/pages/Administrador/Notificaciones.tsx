import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { apiRequest } from "../../api/api";
import "../../css/gestion.css";

type Usuario = {
  id_usuario: number;
  nombre: string;
  apellido: string;
  correo: string;
  tipo_usuario: string;
};

type Notificacion = {
  id_notificacion: number;
  id_usuario: number;
  nombre: string;
  apellido: string;
  correo: string;
  tipo_usuario: string;
  titulo: string;
  mensaje: string;
  tipo_notificacion: string | null;
  fecha_envio: string | null;
  leida: boolean | null;
};

type ApiResponse<T> = {
  success: boolean;
  total?: number;
  usuarios?: T[];
  notificaciones?: T[];
  message?: string;
};

export default function Notificaciones() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [notificaciones, setNotificaciones] = useState<Notificacion[]>([]);

  const [idUsuario, setIdUsuario] = useState("");
  const [titulo, setTitulo] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [tipo, setTipo] = useState("general");

  const [busqueda, setBusqueda] = useState("");
  const [filtroLectura, setFiltroLectura] = useState("todas");
  const [filtroTipo, setFiltroTipo] = useState("todos");

  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [actualizando, setActualizando] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [exito, setExito] = useState("");

  const cargarDatos = useCallback(async () => {
    setCargando(true);
    setError("");

    try {
      const [usuariosRes, notificacionesRes] = await Promise.all([
        apiRequest<ApiResponse<Usuario>>("/usuarios"),
        apiRequest<ApiResponse<Notificacion>>("/notificaciones"),
      ]);

      setUsuarios(usuariosRes.usuarios ?? []);
      setNotificaciones(notificacionesRes.notificaciones ?? []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible cargar las notificaciones."
      );
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void cargarDatos();
  }, [cargarDatos]);

  const estadisticas = useMemo(() => {
    const leidas = notificaciones.filter((n) => n.leida === true).length;
    const noLeidas = notificaciones.filter((n) => n.leida !== true).length;

    return {
      total: notificaciones.length,
      leidas,
      noLeidas,
      usuarios: usuarios.length,
    };
  }, [notificaciones, usuarios]);

  const filtradas = useMemo(() => {
    const termino = busqueda.toLowerCase().trim();

    return notificaciones.filter((n) => {
      const coincideBusqueda =
        !termino ||
        n.titulo.toLowerCase().includes(termino) ||
        n.mensaje.toLowerCase().includes(termino) ||
        `${n.nombre} ${n.apellido}`.toLowerCase().includes(termino) ||
        n.correo.toLowerCase().includes(termino);

      const coincideLectura =
        filtroLectura === "todas" ||
        (filtroLectura === "leidas" && n.leida === true) ||
        (filtroLectura === "no_leidas" && n.leida !== true);

      const coincideTipo =
        filtroTipo === "todos" ||
        (n.tipo_notificacion ?? "general") === filtroTipo;

      return coincideBusqueda && coincideLectura && coincideTipo;
    });
  }, [notificaciones, busqueda, filtroLectura, filtroTipo]);

  async function enviarNotificacion(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setExito("");

    if (!idUsuario || !titulo.trim() || !mensaje.trim()) {
      setError("Completa el destinatario, el título y el mensaje.");
      return;
    }

    setEnviando(true);

    try {
      await apiRequest("/notificaciones", {
        method: "POST",
        body: JSON.stringify({
          id_usuario: Number(idUsuario),
          titulo: titulo.trim(),
          mensaje: mensaje.trim(),
          tipo_notificacion: tipo,
        }),
      });

      setTitulo("");
      setMensaje("");
      setIdUsuario("");
      setTipo("general");
      setExito("Notificación enviada y guardada correctamente.");

      await cargarDatos();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible enviar la notificación."
      );
    } finally {
      setEnviando(false);
    }
  }

  async function cambiarLectura(n: Notificacion) {
    setError("");
    setExito("");
    setActualizando(n.id_notificacion);

    try {
      await apiRequest(
        `/notificaciones/${n.id_notificacion}/lectura`,
        {
          method: "PUT",
          body: JSON.stringify({ leida: n.leida !== true }),
        }
      );

      setExito("Estado de lectura actualizado correctamente.");
      await cargarDatos();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible actualizar la notificación."
      );
    } finally {
      setActualizando(null);
    }
  }

  function formatoFecha(fecha: string | null) {
    if (!fecha) return "Sin fecha";

    return new Date(fecha).toLocaleString("es-CO", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  return (
    <section className="ra-management ra-notifications">
      <header className="ra-management-header">
        <div>
          <span className="ra-management-eyebrow">
            Centro de comunicaciones
          </span>
          <h2>Notificaciones</h2>
          <p>
            Envía mensajes a los usuarios y consulta el historial de
            notificaciones del sistema.
          </p>
        </div>

        <div className="ra-management-count">
          <strong>{estadisticas.total}</strong>
          <span>Notificaciones</span>
        </div>
      </header>

      <div className="ra-alert-stats">
        <article className="ra-alert-stat">
          <span>Total registradas</span>
          <strong>{estadisticas.total}</strong>
        </article>

        <article className="ra-alert-stat">
          <span>Leídas</span>
          <strong>{estadisticas.leidas}</strong>
        </article>

        <article className="ra-alert-stat">
          <span>No leídas</span>
          <strong>{estadisticas.noLeidas}</strong>
        </article>

        <article className="ra-alert-stat">
          <span>Usuarios disponibles</span>
          <strong>{estadisticas.usuarios}</strong>
        </article>
      </div>

      <form
        className="ra-management-form"
        onSubmit={enviarNotificacion}
      >
        <div className="ra-management-form-heading">
          <div>
            <span className="ra-management-eyebrow">
              Nueva comunicación
            </span>
            <h3>Enviar notificación</h3>
          </div>
        </div>

        <div className="ra-notification-form-grid">
          <label className="ra-notification-field">
            <span>Destinatario</span>
            <select
              value={idUsuario}
              onChange={(e) => setIdUsuario(e.target.value)}
              required
            >
              <option value="">Seleccionar usuario</option>
              {usuarios.map((u) => (
                <option key={u.id_usuario} value={u.id_usuario}>
                  {u.nombre} {u.apellido} — {u.tipo_usuario}
                </option>
              ))}
            </select>
          </label>

          <label className="ra-notification-field">
            <span>Tipo de notificación</span>
            <select
              value={tipo}
              onChange={(e) => setTipo(e.target.value)}
            >
              <option value="general">General</option>
              <option value="informativa">Informativa</option>
              <option value="operativa">Operativa</option>
              <option value="recordatorio">Recordatorio</option>
              <option value="incidencia">Incidencia</option>
            </select>
          </label>

          <label className="ra-notification-field ra-notification-full">
            <span>Título</span>
            <input
              type="text"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ej. Actualización del servicio de recolección"
              maxLength={150}
              required
            />
          </label>

          <label className="ra-notification-field ra-notification-full">
            <span>Mensaje</span>
            <textarea
              value={mensaje}
              onChange={(e) => setMensaje(e.target.value)}
              placeholder="Escribe el contenido de la notificación..."
              rows={4}
              required
            />
          </label>
        </div>

        <div className="ra-notification-submit">
          <button type="submit" disabled={enviando || cargando}>
            {enviando ? "Enviando..." : "Enviar notificación"}
          </button>
        </div>
      </form>

      {error && (
        <div className="ra-notification-feedback error">
          {error}
        </div>
      )}

      {exito && (
        <div className="ra-notification-feedback success">
          {exito}
        </div>
      )}

      <section className="ra-notification-history">
        <div className="ra-notification-history-heading">
          <div>
            <span className="ra-management-eyebrow">
              Registro del sistema
            </span>
            <h3>Historial de notificaciones</h3>
          </div>

          <button
            type="button"
            onClick={() => void cargarDatos()}
            disabled={cargando}
          >
            {cargando ? "Actualizando..." : "Actualizar"}
          </button>
        </div>

        <div className="ra-alert-filters">
          <input
            type="search"
            placeholder="Buscar por título, mensaje o destinatario..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />

          <select
            value={filtroLectura}
            onChange={(e) => setFiltroLectura(e.target.value)}
          >
            <option value="todas">Todos los estados</option>
            <option value="leidas">Leídas</option>
            <option value="no_leidas">No leídas</option>
          </select>

          <select
            value={filtroTipo}
            onChange={(e) => setFiltroTipo(e.target.value)}
          >
            <option value="todos">Todos los tipos</option>
            <option value="general">General</option>
            <option value="informativa">Informativa</option>
            <option value="operativa">Operativa</option>
            <option value="recordatorio">Recordatorio</option>
            <option value="incidencia">Incidencia</option>
          </select>
        </div>

        {cargando ? (
          <p className="ra-notification-empty">
            Cargando notificaciones...
          </p>
        ) : filtradas.length === 0 ? (
          <p className="ra-notification-empty">
            No hay notificaciones que coincidan con la búsqueda.
          </p>
        ) : (
          <div className="ra-notification-list">
            {filtradas.map((n) => (
              <article
                className={`ra-notification-card ${
                  n.leida === true ? "is-read" : "is-unread"
                }`}
                key={n.id_notificacion}
              >
                <div className="ra-notification-card-top">
                  <div>
                    <span className="ra-notification-type">
                      {n.tipo_notificacion || "General"}
                    </span>
                    <h4>{n.titulo}</h4>
                  </div>

                  <span
                    className={`ra-notification-read ${
                      n.leida === true ? "read" : "unread"
                    }`}
                  >
                    {n.leida === true ? "Leída" : "No leída"}
                  </span>
                </div>

                <p className="ra-notification-message">{n.mensaje}</p>

                <div className="ra-notification-card-footer">
                  <div>
                    <strong>
                      {n.nombre} {n.apellido}
                    </strong>
                    <span>{n.correo}</span>
                    <small>
                      {formatoFecha(n.fecha_envio)}
                    </small>
                  </div>

                  <button
                    type="button"
                    onClick={() => void cambiarLectura(n)}
                    disabled={actualizando === n.id_notificacion}
                  >
                    {actualizando === n.id_notificacion
                      ? "Actualizando..."
                      : n.leida === true
                        ? "Marcar no leída"
                        : "Marcar como leída"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}
