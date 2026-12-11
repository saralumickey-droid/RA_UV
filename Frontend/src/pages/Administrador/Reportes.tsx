import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "../../api/api";
import "../../css/gestion.css";

type Pestaña = "desempeno" | "atencion";

type Trabajador = {
  id_usuario: number;
  nombre: string;
  apellido: string;
  correo: string;
  tipo_usuario: string;
  tipo_trabajador: string;
  id_conductor: number | null;
  licencia: string | null;
  cargo: string | null;
  dependencia: string | null;
  asignaciones_activas: number | string;
  registros_gps: number | string;
  incidentes_reportados: number | string;
};

type Reporte = {
  id_reporte: number;
  tipo_reporte: string;
  descripcion: string;
  direccion: string | null;
  latitud: number | string | null;
  longitud: number | string | null;
  fecha_reporte: string | null;
  estado: EstadoReporte;
  nombre: string;
  apellido: string;
};

type EstadoReporte =
  | "pendiente"
  | "en_revision"
  | "atendido"
  | "rechazado";

type DesempenoResponse = {
  success: boolean;
  total: number;
  trabajadores: Trabajador[];
};

type ReportesResponse = {
  success: boolean;
  reportes: Reporte[];
};

const ESTADOS: { valor: EstadoReporte; etiqueta: string }[] = [
  { valor: "pendiente", etiqueta: "Pendiente" },
  { valor: "en_revision", etiqueta: "En revisión" },
  { valor: "atendido", etiqueta: "Atendido" },
  { valor: "rechazado", etiqueta: "Rechazado" },
];

function numero(valor: number | string | null | undefined): number {
  return Number(valor ?? 0);
}

function formatoFecha(fecha: string | null): string {
  if (!fecha) return "—";

  const valor = new Date(fecha);

  if (Number.isNaN(valor.getTime())) return "—";

  return valor.toLocaleString("es-CO", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function etiquetaEstado(estado: EstadoReporte): string {
  return ESTADOS.find((item) => item.valor === estado)?.etiqueta ?? estado;
}

export default function Reportes() {
  const [pestana, setPestana] = useState<Pestaña>("desempeno");

  const [trabajadores, setTrabajadores] = useState<Trabajador[]>([]);
  const [reportes, setReportes] = useState<Reporte[]>([]);

  const [cargandoDesempeno, setCargandoDesempeno] = useState(true);
  const [cargandoReportes, setCargandoReportes] = useState(true);

  const [actualizando, setActualizando] = useState<number | null>(null);

  const [busquedaTrabajadores, setBusquedaTrabajadores] = useState("");
  const [busquedaReportes, setBusquedaReportes] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("todos");

  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  async function cargarDesempeno() {
    try {
      setError("");

      const response = await apiRequest<DesempenoResponse>(
        "/reportes/desempeno"
      );

      setTrabajadores(response.trabajadores ?? []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible consultar el desempeño."
      );
    } finally {
      setCargandoDesempeno(false);
    }
  }

  async function cargarReportes() {
    try {
      const response = await apiRequest<ReportesResponse>("/reportes");

      setReportes(response.reportes ?? []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible consultar los reportes."
      );
    } finally {
      setCargandoReportes(false);
    }
  }

  useEffect(() => {
    void cargarDesempeno();
    void cargarReportes();
  }, []);

  async function cambiarEstado(
    reporte: Reporte,
    nuevoEstado: EstadoReporte
  ) {
    if (reporte.estado === nuevoEstado) return;

    try {
      setActualizando(reporte.id_reporte);
      setError("");
      setMensaje("");

      await apiRequest(`/reportes/${reporte.id_reporte}/estado`, {
        method: "PUT",
        body: JSON.stringify({ estado: nuevoEstado }),
      });

      setReportes((anteriores) =>
        anteriores.map((item) =>
          item.id_reporte === reporte.id_reporte
            ? { ...item, estado: nuevoEstado }
            : item
        )
      );

      setMensaje(
        `El reporte #${reporte.id_reporte} ahora está ${etiquetaEstado(nuevoEstado).toLowerCase()}.`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible actualizar el estado."
      );
    } finally {
      setActualizando(null);
    }
  }

  const trabajadoresFiltrados = useMemo(() => {
    const termino = busquedaTrabajadores.toLowerCase().trim();

    return trabajadores.filter((trabajador) =>
      `${trabajador.nombre} ${trabajador.apellido} ${trabajador.correo} ${trabajador.tipo_trabajador}`
        .toLowerCase()
        .includes(termino)
    );
  }, [trabajadores, busquedaTrabajadores]);

  const reportesFiltrados = useMemo(() => {
    const termino = busquedaReportes.toLowerCase().trim();

    return reportes.filter((reporte) => {
      const texto =
        `${reporte.id_reporte} ${reporte.nombre} ${reporte.apellido} ${reporte.tipo_reporte} ${reporte.descripcion} ${reporte.direccion ?? ""}`
          .toLowerCase();

      const coincideBusqueda = texto.includes(termino);

      const coincideEstado =
        filtroEstado === "todos" || reporte.estado === filtroEstado;

      return coincideBusqueda && coincideEstado;
    });
  }, [reportes, busquedaReportes, filtroEstado]);

  const pendientes = reportes.filter(
    (reporte) => reporte.estado === "pendiente"
  ).length;

  const enRevision = reportes.filter(
    (reporte) => reporte.estado === "en_revision"
  ).length;

  const atendidos = reportes.filter(
    (reporte) => reporte.estado === "atendido"
  ).length;

  const rechazados = reportes.filter(
    (reporte) => reporte.estado === "rechazado"
  ).length;

  const totalGPS = trabajadores.reduce(
    (total, trabajador) => total + numero(trabajador.registros_gps),
    0
  );

  const totalAsignaciones = trabajadores.reduce(
    (total, trabajador) => total + numero(trabajador.asignaciones_activas),
    0
  );

  return (
    <main className="ra-management ra-reports">
      <header className="ra-management-header">
        <div>
          <span className="ra-management-eyebrow">
            ADMINISTRACIÓN / INFORMES Y SEGUIMIENTO
          </span>
          <h1>Reportes</h1>
          <p>
            Consulta la actividad operativa de los trabajadores y gestiona
            los reportes registrados en Rastreo Ambiental.
          </p>
        </div>

        <div className="ra-management-count">
          {reportes.length} reportes registrados
        </div>
      </header>

      <nav className="ra-reports-tabs" aria-label="Secciones de reportes">
        <button
          type="button"
          className={pestana === "desempeno" ? "active" : ""}
          onClick={() => {
            setPestana("desempeno");
            setError("");
            setMensaje("");
          }}
        >
          Desempeño de trabajadores
        </button>

        <button
          type="button"
          className={pestana === "atencion" ? "active" : ""}
          onClick={() => {
            setPestana("atencion");
            setError("");
            setMensaje("");
          }}
        >
          Atención de reportes
        </button>
      </nav>

      {error && (
        <div className="admin-error" role="alert">
          {error}
        </div>
      )}

      {mensaje && (
        <div className="admin-success" role="status">
          {mensaje}
        </div>
      )}

      {pestana === "desempeno" ? (
        <>
          <section className="ra-report-stats">
            <article className="ra-report-stat">
              <span>Trabajadores registrados</span>
              <strong>{trabajadores.length}</strong>
              <small>Conductores y funcionarios</small>
            </article>

            <article className="ra-report-stat">
              <span>Asignaciones activas</span>
              <strong>{totalAsignaciones}</strong>
              <small>Según registros de vehículos</small>
            </article>

            <article className="ra-report-stat">
              <span>Registros GPS</span>
              <strong>{totalGPS}</strong>
              <small>Ubicaciones almacenadas</small>
            </article>
          </section>

          <section className="ra-management-table-card">
            <div className="ra-management-table-header">
              <div>
                <h3>Desempeño del personal</h3>
                <p>
                  Indicadores basados exclusivamente en registros de la base
                  de datos.
                </p>
              </div>

              <span className="ra-management-count">
                {trabajadoresFiltrados.length} trabajadores
              </span>
            </div>

            <div className="ra-users-filters">
              <input
                type="search"
                placeholder="Buscar trabajador..."
                value={busquedaTrabajadores}
                onChange={(e) => setBusquedaTrabajadores(e.target.value)}
                aria-label="Buscar trabajador"
              />
            </div>

            {cargandoDesempeno ? (
              <div className="ra-management-empty">
                Consultando desempeño...
              </div>
            ) : trabajadoresFiltrados.length === 0 ? (
              <div className="ra-management-empty">
                <h4>No hay trabajadores para mostrar</h4>
                <p>
                  Cuando existan conductores o funcionarios registrados,
                  aparecerán en esta sección.
                </p>
              </div>
            ) : (
              <div className="ra-management-table-scroll">
                <table className="ra-management-table">
                  <thead>
                    <tr>
                      <th>Trabajador</th>
                      <th>Tipo</th>
                      <th>Información laboral</th>
                      <th>Asignaciones</th>
                      <th>Registros GPS</th>
                      <th>Incidentes</th>
                    </tr>
                  </thead>

                  <tbody>
                    {trabajadoresFiltrados.map((trabajador) => (
                      <tr key={trabajador.id_usuario}>
                        <td>
                          <strong>
                            {trabajador.nombre} {trabajador.apellido}
                          </strong>
                          <br />
                          <small>{trabajador.correo}</small>
                        </td>

                        <td>{trabajador.tipo_trabajador}</td>

                        <td>
                          {trabajador.tipo_usuario === "conductor" ? (
                            <span>
                              Licencia: {trabajador.licencia || "Sin registrar"}
                            </span>
                          ) : (
                            <span>
                              {trabajador.cargo || "Cargo sin registrar"}
                              <br />
                              <small>
                                {trabajador.dependencia || "Sin dependencia"}
                              </small>
                            </span>
                          )}
                        </td>

                        <td>
                          {numero(trabajador.asignaciones_activas)}
                        </td>

                        <td>{numero(trabajador.registros_gps)}</td>

                        <td>
                          {numero(trabajador.incidentes_reportados)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <p className="ra-report-note">
              Estos indicadores reflejan registros existentes. No representan
              porcentajes de eficiencia ni evaluaciones de productividad.
            </p>
          </section>
        </>
      ) : (
        <>
          <section className="ra-report-stats">
            <article className="ra-report-stat">
              <span>Total de reportes</span>
              <strong>{reportes.length}</strong>
              <small>Registros recibidos</small>
            </article>

            <article className="ra-report-stat">
              <span>Pendientes</span>
              <strong>{pendientes}</strong>
              <small>Esperan revisión</small>
            </article>

            <article className="ra-report-stat">
              <span>En revisión</span>
              <strong>{enRevision}</strong>
              <small>En proceso de gestión</small>
            </article>

            <article className="ra-report-stat">
              <span>Atendidos</span>
              <strong>{atendidos}</strong>
              <small>Gestión finalizada</small>
            </article>

            <article className="ra-report-stat">
              <span>Rechazados</span>
              <strong>{rechazados}</strong>
              <small>No proceden</small>
            </article>
          </section>

          <section className="ra-management-table-card">
            <div className="ra-management-table-header">
              <div>
                <h3>Atención de reportes ciudadanos y operativos</h3>
                <p>
                  Consulta los registros y actualiza su estado de atención.
                </p>
              </div>

              <span className="ra-management-count">
                {reportesFiltrados.length} resultados
              </span>
            </div>

            <div className="ra-users-filters">
              <input
                type="search"
                placeholder="Buscar por persona, tipo o descripción..."
                value={busquedaReportes}
                onChange={(e) => setBusquedaReportes(e.target.value)}
                aria-label="Buscar reportes"
              />

              <select
                value={filtroEstado}
                onChange={(e) => setFiltroEstado(e.target.value)}
                aria-label="Filtrar por estado"
              >
                <option value="todos">Todos los estados</option>
                {ESTADOS.map((estado) => (
                  <option key={estado.valor} value={estado.valor}>
                    {estado.etiqueta}
                  </option>
                ))}
              </select>
            </div>

            {cargandoReportes ? (
              <div className="ra-management-empty">
                Consultando reportes...
              </div>
            ) : reportesFiltrados.length === 0 ? (
              <div className="ra-management-empty">
                <h4>No se encontraron reportes</h4>
                <p>
                  No hay registros que coincidan con la búsqueda o el filtro
                  seleccionado.
                </p>
              </div>
            ) : (
              <div className="ra-management-table-scroll">
                <table className="ra-management-table ra-reports-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Reportado por</th>
                      <th>Tipo y descripción</th>
                      <th>Ubicación</th>
                      <th>Fecha</th>
                      <th>Estado</th>
                    </tr>
                  </thead>

                  <tbody>
                    {reportesFiltrados.map((reporte) => (
                      <tr key={reporte.id_reporte}>
                        <td>#{reporte.id_reporte}</td>

                        <td>
                          <strong>
                            {reporte.nombre} {reporte.apellido}
                          </strong>
                        </td>

                        <td>
                          <strong>{reporte.tipo_reporte}</strong>
                          <br />
                          <small>{reporte.descripcion}</small>
                        </td>

                        <td>
                          {reporte.direccion || "Sin dirección"}
                          {reporte.latitud != null &&
                            reporte.longitud != null && (
                              <small className="ra-report-coordinates">
                                {Number(reporte.latitud).toFixed(5)},{" "}
                                {Number(reporte.longitud).toFixed(5)}
                              </small>
                            )}
                        </td>

                        <td>{formatoFecha(reporte.fecha_reporte)}</td>

                        <td>
                          <select
                            className={`ra-report-status ra-status-${reporte.estado}`}
                            value={reporte.estado}
                            disabled={actualizando === reporte.id_reporte}
                            onChange={(e) =>
                              void cambiarEstado(
                                reporte,
                                e.target.value as EstadoReporte
                              )
                            }
                            aria-label={`Estado del reporte ${reporte.id_reporte}`}
                          >
                            {ESTADOS.map((estado) => (
                              <option
                                key={estado.valor}
                                value={estado.valor}
                              >
                                {estado.etiqueta}
                              </option>
                            ))}
                          </select>

                          {actualizando === reporte.id_reporte && (
                            <small>Actualizando...</small>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}
