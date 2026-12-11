
import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../../api/api";
import "../../css/gestion.css";

interface RegistroHistorial {
  id_registro_carga: number;
  id_camion: number;
  placa: string;
  id_ruta: number | null;
  nombre_ruta: string | null;
  tipo_residuo: "reciclable" | "no_reciclable";
  tipo_movimiento: "recoleccion" | "descarga";
  cantidad_kg: number;
  observaciones: string | null;
  fecha_registro: string;
}

interface HistorialResponse {
  success: boolean;
  total: number;
  historial: RegistroHistorial[];
}

export default function HistorialFuncionario() {
  const [registros, setRegistros] = useState<RegistroHistorial[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const cargarHistorial = useCallback(async () => {
    try {
      setCargando(true);
      setError("");

      const datos = await apiRequest<HistorialResponse>("/residuos/historial");

        if (!datos.success) {
            throw new Error("No fue posible consultar el historial.");
        }

    setRegistros(datos.historial);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ocurrió un error al cargar el historial."
      );
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void cargarHistorial();
  }, [cargarHistorial]);

  const totalKg = registros.reduce(
    (total, registro) => total + Number(registro.cantidad_kg),
    0
  );

  const recolecciones = registros.filter(
    (registro) => registro.tipo_movimiento === "recoleccion"
  ).length;

  const descargas = registros.filter(
    (registro) => registro.tipo_movimiento === "descarga"
  ).length;

  return (
    <section className="ra-residuos-page">
      <div className="ra-page-heading">
        <div>
          <span className="ra-eyebrow">RASTREO AMBIENTAL / FUNCIONARIO</span>
          <h2>Mi historial de actividades</h2>
          <p>
            Consulta los movimientos de residuos que has registrado
            en el sistema.
          </p>
        </div>

        <button
          type="button"
          className="ra-btn ra-btn-secondary"
          onClick={() => void cargarHistorial()}
          disabled={cargando}
        >
          Actualizar historial
        </button>
      </div>

      <div className="ra-residuos-stats">
        <article className="ra-residuos-stat">
          <span>Registros realizados</span>
          <strong>{registros.length}</strong>
        </article>

        <article className="ra-residuos-stat">
          <span>Recolecciones</span>
          <strong>{recolecciones}</strong>
        </article>

        <article className="ra-residuos-stat">
          <span>Descargas</span>
          <strong>{descargas}</strong>
        </article>

        <article className="ra-residuos-stat">
          <span>Total registrado</span>
          <strong>{totalKg.toLocaleString("es-CO")} kg</strong>
        </article>
      </div>

      <div className="ra-residuos-section">
        <div className="ra-residuos-section-header">
          <div>
            <h3>Registro de actividades</h3>
            <p>Historial asociado a tu cuenta.</p>
          </div>
          <span>{registros.length} registros</span>
        </div>

        {cargando ? (
          <p className="ra-residuos-message">Cargando historial...</p>
        ) : error ? (
          <div className="ra-residuos-error">{error}</div>
        ) : registros.length === 0 ? (
          <div className="ra-residuos-empty">
            <h3>Sin actividades registradas</h3>
            <p>
              Cuando registres una recolección o descarga,
              aparecerá aquí.
            </p>
          </div>
        ) : (
          <div className="ra-residuos-table-wrapper">
            <table className="ra-residuos-table">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Camión</th>
                  <th>Ruta</th>
                  <th>Movimiento</th>
                  <th>Residuo</th>
                  <th>Cantidad</th>
                  <th>Observaciones</th>
                </tr>
              </thead>

              <tbody>
                {registros.map((registro) => (
                  <tr key={registro.id_registro_carga}>
                    <td>
                      {new Date(registro.fecha_registro).toLocaleString(
                        "es-CO"
                      )}
                    </td>
                    <td>{registro.placa}</td>
                    <td>{registro.nombre_ruta || "Sin ruta"}</td>
                    <td>{registro.tipo_movimiento}</td>
                    <td>
                      {registro.tipo_residuo === "reciclable"
                        ? "Reciclable"
                        : "No reciclable"}
                    </td>
                    <td>
                      {Number(registro.cantidad_kg).toLocaleString("es-CO")} kg
                    </td>
                    <td>{registro.observaciones || "Sin observaciones"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
