import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { apiRequest } from "../../api/api";
import "../../css/gestion.css";

type Prioridad = "baja" | "media" | "alta";
type EstadoAlerta = "activa" | "atendida" | "cerrada";

type Alerta = {
  id_alerta: number;
  id_camion: number | null;
  placa: string | null;
  id_ruta: number | null;
  nombre_ruta: string | null;
  tipo_alerta: string;
  descripcion: string;
  fecha_alerta: string | null;
  prioridad: Prioridad;
  estado: EstadoAlerta;
};

type Camion = {
  id_camion: number;
  placa: string;
  estado: string;
};

type Ruta = {
  id_ruta: number;
  nombre: string;
  estado: string;
};

type ApiResponse<T> = {
  success: boolean;
  alertas?: T[];
  camiones?: T[];
  rutas?: T[];
  message?: string;
};

const prioridades: Prioridad[] = ["baja", "media", "alta"];
const estados: EstadoAlerta[] = ["activa", "atendida", "cerrada"];

export default function Alertas() {
  const [alertas, setAlertas] = useState<Alerta[]>([]);
  const [camiones, setCamiones] = useState<Camion[]>([]);
  const [rutas, setRutas] = useState<Ruta[]>([]);

  const [tipo, setTipo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [prioridad, setPrioridad] = useState<Prioridad>("media");
  const [idCamion, setIdCamion] = useState("");
  const [idRuta, setIdRuta] = useState("");

  const [filtroEstado, setFiltroEstado] = useState("todos");
  const [filtroPrioridad, setFiltroPrioridad] = useState("todas");
  const [busqueda, setBusqueda] = useState("");

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [actualizandoId, setActualizandoId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const cargarDatos = useCallback(async () => {
    setCargando(true);
    setError("");

    try {
      const [alertasData, camionesData, rutasData] = await Promise.all([
        apiRequest<ApiResponse<Alerta>>("/alertas"),
        apiRequest<ApiResponse<Camion>>("/camiones"),
        apiRequest<ApiResponse<Ruta>>("/rutas"),
      ]);

      setAlertas(alertasData.alertas ?? []);
      setCamiones(camionesData.camiones ?? []);
      setRutas(rutasData.rutas ?? []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible cargar la información de alertas."
      );
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void cargarDatos();
  }, [cargarDatos]);

  const estadisticas = useMemo(
    () => ({
      total: alertas.length,
      activas: alertas.filter((a) => a.estado === "activa").length,
      atendidas: alertas.filter((a) => a.estado === "atendida").length,
      cerradas: alertas.filter((a) => a.estado === "cerrada").length,
    }),
    [alertas]
  );

  const alertasFiltradas = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();

    return alertas.filter((alerta) => {
      const coincideEstado =
        filtroEstado === "todos" || alerta.estado === filtroEstado;

      const coincidePrioridad =
        filtroPrioridad === "todas" ||
        alerta.prioridad === filtroPrioridad;

      const texto = [
        alerta.tipo_alerta,
        alerta.descripcion,
        alerta.placa ?? "",
        alerta.nombre_ruta ?? "",
        String(alerta.id_alerta),
      ]
        .join(" ")
        .toLowerCase();

      return (
        coincideEstado &&
        coincidePrioridad &&
        (!termino || texto.includes(termino))
      );
    });
  }, [alertas, filtroEstado, filtroPrioridad, busqueda]);

  async function crearAlerta(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMensaje("");
    setError("");

    if (!tipo.trim() || !descripcion.trim()) {
      setError("Completa el tipo y la descripción de la alerta.");
      return;
    }

    setGuardando(true);

    try {
      const respuesta = await apiRequest<{
        success: boolean;
        message: string;
      }>("/alertas", {
        method: "POST",
        body: JSON.stringify({
          tipo_alerta: tipo.trim(),
          descripcion: descripcion.trim(),
          prioridad,
          id_camion: idCamion || null,
          id_ruta: idRuta || null,
        }),
      });

      setTipo("");
      setDescripcion("");
      setPrioridad("media");
      setIdCamion("");
      setIdRuta("");
      setMensaje(respuesta.message || "Alerta registrada correctamente.");

      await cargarDatos();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No fue posible registrar la alerta."
      );
    } finally {
      setGuardando(false);
    }
  }

  async function cambiarEstado(id: number, nuevoEstado: EstadoAlerta) {
    setError("");
    setMensaje("");
    setActualizandoId(id);

    try {
      const respuesta = await apiRequest<{
        success: boolean;
        message: string;
      }>(`/alertas/${id}/estado`, {
        method: "PUT",
        body: JSON.stringify({ estado: nuevoEstado }),
      });

      setMensaje(respuesta.message || "Estado actualizado correctamente.");
      await cargarDatos();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible actualizar el estado."
      );
    } finally {
      setActualizandoId(null);
    }
  }

  function formatearFecha(fecha: string | null) {
    if (!fecha) return "Sin fecha";

    const valor = new Date(fecha);

    if (Number.isNaN(valor.getTime())) return "Fecha no disponible";

    return valor.toLocaleString("es-CO", {
      dateStyle: "short",
      timeStyle: "short",
    });
  }

  return (
    <div className="ra-management ra-alerts">
      <header className="ra-management-header">
        <div>
          <span className="ra-management-eyebrow">
            CONTROL Y SEGUIMIENTO
          </span>
          <h2>Gestión de alertas</h2>
          <p>
            Registro, clasificación y seguimiento de alertas del sistema.
          </p>
        </div>

        <div className="ra-management-count">
          <strong>{estadisticas.total}</strong>
          <span>Alertas registradas</span>
        </div>
      </header>

      <section className="ra-alert-stats">
        <article className="ra-alert-stat">
          <span>Total registradas</span>
          <strong>{estadisticas.total}</strong>
          <small>Registros en PostgreSQL</small>
        </article>

        <article className="ra-alert-stat">
          <span>Activas</span>
          <strong>{estadisticas.activas}</strong>
          <small>Requieren seguimiento</small>
        </article>

        <article className="ra-alert-stat">
          <span>Atendidas</span>
          <strong>{estadisticas.atendidas}</strong>
          <small>Con atención registrada</small>
        </article>

        <article className="ra-alert-stat">
          <span>Cerradas</span>
          <strong>{estadisticas.cerradas}</strong>
          <small>Proceso finalizado</small>
        </article>
      </section>

      {error && (
        <div className="ra-management-message ra-management-error">
          {error}
        </div>
      )}

      {mensaje && (
        <div className="ra-management-message ra-management-success">
          {mensaje}
        </div>
      )}

      <form className="ra-management-form" onSubmit={crearAlerta}>
        <div className="ra-management-form-heading">
          <h3>Registrar nueva alerta</h3>
          <span>NUEVO REGISTRO</span>
        </div>

        <div className="ra-management-fields">
          <div className="ra-management-field">
            <label htmlFor="alerta-tipo">Tipo de alerta *</label>
            <input
              id="alerta-tipo"
              value={tipo}
              onChange={(e) => setTipo(e.target.value)}
              placeholder="Ej. Retraso en recolección"
              maxLength={100}
              required
            />
          </div>

          <div className="ra-management-field">
            <label htmlFor="alerta-prioridad">Prioridad *</label>
            <select
              id="alerta-prioridad"
              value={prioridad}
              onChange={(e) => setPrioridad(e.target.value as Prioridad)}
            >
              <option value="baja">Baja</option>
              <option value="media">Media</option>
              <option value="alta">Alta</option>
            </select>
          </div>

          <div className="ra-management-field">
            <label htmlFor="alerta-camion">Camión relacionado</label>
            <select
              id="alerta-camion"
              value={idCamion}
              onChange={(e) => setIdCamion(e.target.value)}
            >
              <option value="">Sin camión asociado</option>
              {camiones.map((camion) => (
                <option key={camion.id_camion} value={camion.id_camion}>
                  {camion.placa} - {camion.estado}
                </option>
              ))}
            </select>
          </div>

          <div className="ra-management-field">
            <label htmlFor="alerta-ruta">Ruta relacionada</label>
            <select
              id="alerta-ruta"
              value={idRuta}
              onChange={(e) => setIdRuta(e.target.value)}
            >
              <option value="">Sin ruta asociada</option>
              {rutas.map((ruta) => (
                <option key={ruta.id_ruta} value={ruta.id_ruta}>
                  {ruta.nombre} - {ruta.estado}
                </option>
              ))}
            </select>
          </div>

          <div className="ra-management-field ra-management-field-full">
            <label htmlFor="alerta-descripcion">Descripción *</label>
            <textarea
              id="alerta-descripcion"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Describe la situación que requiere atención..."
              required
            />
          </div>
        </div>

        <div className="ra-management-actions">
          <button
            type="submit"
            className="ra-btn ra-btn-primary"
            disabled={guardando}
          >
            {guardando ? "Registrando..." : "Registrar alerta"}
          </button>
        </div>
      </form>

      <section className="ra-management-table-card">
        <div className="ra-management-table-heading">
          <div>
            <h3>Alertas registradas</h3>
            <p>Consulta y actualiza el estado de cada registro.</p>
          </div>
          <button
            type="button"
            className="ra-btn ra-btn-secondary"
            onClick={() => void cargarDatos()}
            disabled={cargando}
          >
            {cargando ? "Actualizando..." : "Actualizar"}
          </button>
        </div>

        <div className="ra-alert-filters">
          <input
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por tipo, descripción, placa o ruta..."
            aria-label="Buscar alertas"
          />

          <select
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
            aria-label="Filtrar por estado"
          >
            <option value="todos">Todos los estados</option>
            {estados.map((estado) => (
              <option key={estado} value={estado}>
                {estado.replace("_", " ")}
              </option>
            ))}
          </select>

          <select
            value={filtroPrioridad}
            onChange={(e) => setFiltroPrioridad(e.target.value)}
            aria-label="Filtrar por prioridad"
          >
            <option value="todas">Todas las prioridades</option>
            {prioridades.map((valor) => (
              <option key={valor} value={valor}>
                Prioridad {valor}
              </option>
            ))}
          </select>
        </div>

        <div className="ra-management-table-scroll">
          <table className="ra-management-table ra-alerts-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Alerta</th>
                <th>Prioridad</th>
                <th>Asociación</th>
                <th>Fecha</th>
                <th>Estado</th>
              </tr>
            </thead>

            <tbody>
              {cargando ? (
                <tr>
                  <td colSpan={6} className="ra-management-empty">
                    Cargando alertas...
                  </td>
                </tr>
              ) : alertasFiltradas.length === 0 ? (
                <tr>
                  <td colSpan={6} className="ra-management-empty">
                    <strong>
                      {alertas.length === 0
                        ? "Todavía no hay alertas registradas"
                        : "No se encontraron alertas"}
                    </strong>
                    <span>
                      {alertas.length === 0
                        ? "Las alertas registradas aparecerán aquí."
                        : "Prueba cambiando los filtros de búsqueda."}
                    </span>
                  </td>
                </tr>
              ) : (
                alertasFiltradas.map((alerta) => (
                  <tr key={alerta.id_alerta}>
                    <td>#{alerta.id_alerta}</td>

                    <td className="ra-alert-description">
                      <strong>{alerta.tipo_alerta}</strong>
                      <span>{alerta.descripcion}</span>
                    </td>

                    <td>
                      <span
                        className={`ra-alert-priority ra-priority-${alerta.prioridad}`}
                      >
                        {alerta.prioridad}
                      </span>
                    </td>

                    <td className="ra-cell-muted">
                      {alerta.placa && <span>Camión: {alerta.placa}</span>}
                      {alerta.placa && alerta.nombre_ruta && <br />}
                      {alerta.nombre_ruta && (
                        <span>Ruta: {alerta.nombre_ruta}</span>
                      )}
                      {!alerta.placa && !alerta.nombre_ruta && "Sin asociación"}
                    </td>

                    <td>{formatearFecha(alerta.fecha_alerta)}</td>

                    <td>
                      <select
                        className={`ra-alert-status ra-alert-status-${alerta.estado}`}
                        value={alerta.estado}
                        disabled={actualizandoId === alerta.id_alerta}
                        onChange={(e) =>
                          void cambiarEstado(
                            alerta.id_alerta,
                            e.target.value as EstadoAlerta
                          )
                        }
                        aria-label={`Estado de alerta ${alerta.id_alerta}`}
                      >
                        {estados.map((estado) => (
                          <option key={estado} value={estado}>
                            {estado.replace("_", " ")}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
