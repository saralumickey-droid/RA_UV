
import { useCallback, useEffect, useMemo, useState } from "react";
import { apiRequest } from "../../api/api";
import "../../css/gestion.css";
import "../../css/panel.css";

interface Reporte {
  id_reporte: number;
  tipo_reporte: string;
  descripcion: string;
  direccion: string | null;
  fecha_reporte: string | null;
  estado: string;
  prioridad: "baja" | "media" | "alta";
  nombre: string;
  apellido: string;
}

interface ReportesResponse {
  success: boolean;
  reportes: Reporte[];
}

export default function ReportesFuncionario() {
  const [reportes, setReportes] = useState<Reporte[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("todos");

  const cargarReportes = useCallback(async () => {
    try {
      setCargando(true);
      setError("");

      const respuesta =
        await apiRequest<ReportesResponse>("/reportes");

      setReportes(respuesta.reportes ?? []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible consultar los reportes."
      );
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void cargarReportes();
  }, [cargarReportes]);

  const pendientes = reportes.filter(
    (reporte) => reporte.estado === "pendiente"
  ).length;

  const enRevision = reportes.filter(
    (reporte) => reporte.estado === "en_revision"
  ).length;

  const atendidos = reportes.filter(
    (reporte) => reporte.estado === "atendido"
  ).length;

  const reportesFiltrados = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();

    return reportes.filter((reporte) => {
      const coincideEstado =
        filtroEstado === "todos" ||
        reporte.estado === filtroEstado;

      const texto = [
        reporte.id_reporte,
        reporte.tipo_reporte,
        reporte.descripcion,
        reporte.direccion ?? "",
        reporte.nombre,
        reporte.apellido,
      ]
        .join(" ")
        .toLowerCase();

      return coincideEstado && texto.includes(termino);
    });
  }, [reportes, busqueda, filtroEstado]);

  const estadoClase = (estado: string) => {
    switch (estado) {
      case "pendiente":
        return "pendiente";
      case "en_revision":
        return "revision";
      case "atendido":
        return "atendido";
      case "rechazado":
        return "rechazado";
      default:
        return "pendiente";
    }
  };

  const formatearEstado = (estado: string) =>
    estado.replace("_", " ");

  return (
    <section className="ra-residuos-page ra-reportes-page">
      <div className="ra-page-heading">
        <div>
          <span className="ra-eyebrow">
            RASTREO AMBIENTAL / FUNCIONARIO
          </span>
          <h2>Consulta de reportes</h2>
          <p>
            Consulta los reportes realizados por los ciudadanos
            y realiza seguimiento a su estado de atención.
          </p>
        </div>

        <button
          type="button"
          className="ra-btn ra-btn-secondary"
          onClick={() => void cargarReportes()}
          disabled={cargando}
        >
          {cargando ? "Consultando..." : "Actualizar"}
        </button>
      </div>

      <div className="ra-residuos-stats">
        <article className="ra-residuos-stat">
          <span>Total de reportes</span>
          <strong>{reportes.length}</strong>
        </article>

        <article className="ra-residuos-stat">
          <span>Pendientes</span>
          <strong>{pendientes}</strong>
        </article>

        <article className="ra-residuos-stat">
          <span>En revisión</span>
          <strong>{enRevision}</strong>
        </article>

        <article className="ra-residuos-stat">
          <span>Atendidos</span>
          <strong>{atendidos}</strong>
        </article>
      </div>

      {error && (
        <div className="ra-residuos-message ra-residuos-error">
          {error}
        </div>
      )}

      <div className="ra-reportes-filtros">
        <input
          type="search"
          value={busqueda}
          onChange={(event) => setBusqueda(event.target.value)}
          placeholder="Buscar por tipo, ciudadano, dirección o descripción..."
          aria-label="Buscar reportes"
        />

        <select
          value={filtroEstado}
          onChange={(event) => setFiltroEstado(event.target.value)}
          aria-label="Filtrar por estado"
        >
          <option value="todos">Todos los estados</option>
          <option value="pendiente">Pendientes</option>
          <option value="en_revision">En revisión</option>
          <option value="atendido">Atendidos</option>
          <option value="rechazado">Rechazados</option>
        </select>
      </div>

      {cargando ? (
        <div className="ra-residuos-empty">
          Consultando reportes...
        </div>
      ) : reportesFiltrados.length === 0 ? (
        <div className="ra-residuos-empty">
          {reportes.length === 0
            ? "No hay reportes registrados."
            : "No se encontraron reportes con esos filtros."}
        </div>
      ) : (
        <div className="ra-reportes-list">
          {reportesFiltrados.map((reporte) => (
            <article
              className="ra-reportes-card"
              key={reporte.id_reporte}
            >
              <div className="ra-reportes-card-header">
                <div>
                  <span className="ra-eyebrow">
                    REPORTE #{reporte.id_reporte}
                  </span>
                  <h3>{reporte.tipo_reporte}</h3>
                </div>

                <span
                  className={`ra-reportes-estado ${estadoClase(
                    reporte.estado
                  )}`}
                >
                  {formatearEstado(reporte.estado).toUpperCase()}
                </span>
              </div>

              <p className="ra-reportes-descripcion">
                {reporte.descripcion}
              </p>

              <div className="ra-reportes-detalles">
                <span>
                  <strong>Ciudadano:</strong>{" "}
                  {reporte.nombre} {reporte.apellido}
                </span>

                <span>
                  <strong>Dirección:</strong>{" "}
                  {reporte.direccion || "No especificada"}
                </span>

                <span>
                  <strong>Prioridad:</strong>{" "}
                  {reporte.prioridad?.toUpperCase() ?? "MEDIA"}
                </span>

                <span>
                  <strong>Fecha:</strong>{" "}
                  {reporte.fecha_reporte
                    ? new Date(reporte.fecha_reporte).toLocaleString(
                        "es-CO"
                      )
                    : "No disponible"}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="ra-reportes-total">
        Mostrando {reportesFiltrados.length} de {reportes.length} reportes
      </div>
    </section>
  );
}
