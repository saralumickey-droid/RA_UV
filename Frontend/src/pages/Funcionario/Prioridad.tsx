import { useCallback, useEffect, useState } from "react";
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

export default function PrioridadFuncionario() {
  const [reportes, setReportes] = useState<Reporte[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [actualizando, setActualizando] = useState<number | null>(null);
  const [mensaje, setMensaje] = useState("");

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

  const cambiarPrioridad = async (
    idReporte: number,
    prioridad: "baja" | "media" | "alta"
  ) => {
    try {
      setActualizando(idReporte);
      setError("");
      setMensaje("");

      await apiRequest(`/reportes/${idReporte}/prioridad`, {
        method: "PATCH",
        body: JSON.stringify({ prioridad }),
      });

      setReportes((actuales) =>
        actuales.map((reporte) =>
          reporte.id_reporte === idReporte
            ? { ...reporte, prioridad }
            : reporte
        )
      );

      setMensaje("La prioridad se actualizó correctamente.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible actualizar la prioridad."
      );
    } finally {
      setActualizando(null);
    }
  };

  const pendientes = reportes.filter(
    (reporte) => reporte.estado === "pendiente"
  ).length;

  const altas = reportes.filter(
    (reporte) => reporte.prioridad === "alta"
  ).length;

  const prioridadClase = (prioridad: string) =>
    `ra-prioridad-badge ${prioridad}`;

  return (
    <section className="ra-residuos-page ra-prioridad-page">
      <div className="ra-page-heading">
        <div>
          <span className="ra-eyebrow">
            RASTREO AMBIENTAL / FUNCIONARIO
          </span>
          <h2>Priorización de reportes</h2>
          <p>
            Consulta los reportes ciudadanos y asigna su nivel de
            prioridad para organizar la atención operativa.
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
          <span>Prioridad alta</span>
          <strong>{altas}</strong>
        </article>
      </div>

      {error && (
        <div className="ra-residuos-message ra-residuos-error">
          {error}
        </div>
      )}

      {mensaje && (
        <div className="ra-residuos-message">
          {mensaje}
        </div>
      )}

      {cargando ? (
        <div className="ra-residuos-empty">
          Consultando reportes...
        </div>
      ) : reportes.length === 0 ? (
        <div className="ra-residuos-empty">
          No hay reportes registrados para priorizar.
        </div>
      ) : (
        <div className="ra-prioridad-list">
          {reportes.map((reporte) => (
            <article
              className="ra-prioridad-card"
              key={reporte.id_reporte}
            >
              <div className="ra-prioridad-card-header">
                <div>
                  <span className="ra-eyebrow">
                    REPORTE #{reporte.id_reporte}
                  </span>
                  <h3>{reporte.tipo_reporte}</h3>
                </div>

                <span className={prioridadClase(reporte.prioridad)}>
                  {reporte.prioridad.toUpperCase()}
                </span>
              </div>

              <p className="ra-prioridad-description">
                {reporte.descripcion}
              </p>

              <div className="ra-prioridad-details">
                <span>
                  <strong>Ciudadano:</strong>{" "}
                  {reporte.nombre} {reporte.apellido}
                </span>

                <span>
                  <strong>Dirección:</strong>{" "}
                  {reporte.direccion || "No especificada"}
                </span>

                <span>
                  <strong>Estado:</strong>{" "}
                  {reporte.estado.replace("_", " ")}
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

              <div className="ra-prioridad-actions">
                <label htmlFor={`prioridad-${reporte.id_reporte}`}>
                  Nivel de prioridad
                </label>

                <select
                  id={`prioridad-${reporte.id_reporte}`}
                  value={reporte.prioridad}
                  disabled={actualizando === reporte.id_reporte}
                  onChange={(event) =>
                    void cambiarPrioridad(
                      reporte.id_reporte,
                      event.target.value as "baja" | "media" | "alta"
                    )
                  }
                >
                  <option value="baja">Baja</option>
                  <option value="media">Media</option>
                  <option value="alta">Alta</option>
                </select>

                {actualizando === reporte.id_reporte && (
                  <span>Guardando...</span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
