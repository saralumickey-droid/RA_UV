import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../../api/api";
import "../../css/gestion.css";
import "../../css/panel.css";

interface Horario {
  id_horario: number;
  id_ruta: number;
  nombre_ruta: string;
  id_zona: number;
  nombre_zona: string;
  localidad: string | null;
  dia_semana: string;
  hora_inicio: string;
  hora_fin: string;
  estado: boolean;
}

interface HorariosResponse {
  success: boolean;
  total: number;
  horarios: Horario[];
}

const dias = [
  "lunes",
  "martes",
  "miercoles",
  "jueves",
  "viernes",
  "sabado",
  "domingo",
];

export default function HorarioFuncionario() {
  const [horarios, setHorarios] = useState<Horario[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const cargarHorarios = useCallback(async () => {
    try {
      setCargando(true);
      setError("");

      const respuesta =
        await apiRequest<HorariosResponse>("/horarios");

      setHorarios(respuesta.horarios ?? []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible consultar los horarios."
      );
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void cargarHorarios();
  }, [cargarHorarios]);

  const activos = horarios.filter((horario) => horario.estado).length;
  const inactivos = horarios.length - activos;

  const ordenarPorDia = (a: Horario, b: Horario) => {
    return (
      dias.indexOf(a.dia_semana.toLowerCase()) -
        dias.indexOf(b.dia_semana.toLowerCase()) ||
      a.hora_inicio.localeCompare(b.hora_inicio)
    );
  };

  return (
    <section className="ra-residuos-page">
      <div className="ra-page-heading">
        <div>
          <span className="ra-eyebrow">
            RASTREO AMBIENTAL / FUNCIONARIO
          </span>
          <h2>Horario de recolección</h2>
          <p>
            Consulta los días, horarios, rutas y zonas programadas
            para las actividades de recolección.
          </p>
        </div>

        <button
          type="button"
          className="ra-btn ra-btn-secondary"
          onClick={() => void cargarHorarios()}
          disabled={cargando}
        >
          {cargando ? "Consultando..." : "Actualizar"}
        </button>
      </div>

      <div className="ra-residuos-stats">
        <article className="ra-residuos-stat">
          <span>Total de horarios</span>
          <strong>{horarios.length}</strong>
        </article>

        <article className="ra-residuos-stat">
          <span>Horarios activos</span>
          <strong>{activos}</strong>
        </article>

        <article className="ra-residuos-stat">
          <span>Horarios inactivos</span>
          <strong>{inactivos}</strong>
        </article>
      </div>

      {error && (
        <div className="ra-residuos-message ra-residuos-error">
          {error}
        </div>
      )}

      {cargando ? (
        <div className="ra-residuos-empty">
          Consultando los horarios...
        </div>
      ) : horarios.length === 0 ? (
        <div className="ra-residuos-empty">
          No hay horarios de recolección registrados.
        </div>
      ) : (
        <div className="ra-residuos-table-wrap">
          <table className="ra-residuos-table">
            <thead>
              <tr>
                <th>Día</th>
                <th>Horario</th>
                <th>Ruta</th>
                <th>Zona</th>
                <th>Localidad</th>
                <th>Estado</th>
              </tr>
            </thead>

            <tbody>
              {[...horarios].sort(ordenarPorDia).map((horario) => (
                <tr key={horario.id_horario}>
                  <td>
                    {horario.dia_semana.charAt(0).toUpperCase() +
                      horario.dia_semana.slice(1)}
                  </td>
                  <td>
                    {horario.hora_inicio} - {horario.hora_fin}
                  </td>
                  <td>{horario.nombre_ruta}</td>
                  <td>{horario.nombre_zona}</td>
                  <td>{horario.localidad || "No especificada"}</td>
                  <td>
                    <span
                      className={
                        horario.estado
                          ? "ra-residuos-status active"
                          : "ra-residuos-status inactive"
                      }
                    >
                      {horario.estado ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
