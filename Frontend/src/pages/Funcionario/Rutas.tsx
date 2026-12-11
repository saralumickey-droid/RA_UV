import { useCallback, useEffect, useMemo, useState } from "react";
import { apiRequest } from "../../api/api";
import "../../css/gestion.css";
import "../../css/panel.css";

interface Ruta {
  id_ruta: number;
  nombre: string;
  descripcion: string | null;
  fecha_creacion: string | null;
  hora_inicio: string | null;
  hora_fin: string | null;
  estado: "activa" | "inactiva" | "finalizada";
}

interface RutasResponse {
  success: boolean;
  rutas: Ruta[];
}

export default function RutasFuncionario() {
  const [rutas, setRutas] = useState<Ruta[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("todos");

  const cargarRutas = useCallback(async () => {
    try {
      setCargando(true);
      setError("");

      const respuesta = await apiRequest<RutasResponse>("/rutas");

      setRutas(respuesta.rutas ?? []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible consultar las rutas."
      );
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void cargarRutas();
  }, [cargarRutas]);

  const activas = rutas.filter(
    (ruta) => ruta.estado === "activa"
  ).length;

  const inactivas = rutas.filter(
    (ruta) => ruta.estado === "inactiva"
  ).length;

  const finalizadas = rutas.filter(
    (ruta) => ruta.estado === "finalizada"
  ).length;

  const rutasFiltradas = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();

    return rutas.filter((ruta) => {
      const coincideEstado =
        filtroEstado === "todos" ||
        ruta.estado === filtroEstado;

      const texto = [
        ruta.id_ruta,
        ruta.nombre,
        ruta.descripcion ?? "",
      ]
        .join(" ")
        .toLowerCase();

      return coincideEstado && texto.includes(termino);
    });
  }, [rutas, busqueda, filtroEstado]);

  const formatearHora = (hora: string | null) => {
    if (!hora) return "No definida";
    return hora.slice(0, 5);
  };

  const formatearFecha = (fecha: string | null) => {
    if (!fecha) return "No disponible";

    return new Date(fecha).toLocaleDateString("es-CO");
  };

  return (
    <section className="ra-residuos-page ra-rutas-page">
      <div className="ra-page-heading">
        <div>
          <span className="ra-eyebrow">
            RASTREO AMBIENTAL / FUNCIONARIO
          </span>
          <h2>Rutas de recolección</h2>
          <p>
            Consulta las rutas registradas, sus horarios y
            su estado de operación.
          </p>
        </div>

        <button
          type="button"
          className="ra-btn ra-btn-secondary"
          onClick={() => void cargarRutas()}
          disabled={cargando}
        >
          {cargando ? "Consultando..." : "Actualizar"}
        </button>
      </div>

      <div className="ra-residuos-stats">
        <article className="ra-residuos-stat">
          <span>Total de rutas</span>
          <strong>{rutas.length}</strong>
        </article>

        <article className="ra-residuos-stat">
          <span>Activas</span>
          <strong>{activas}</strong>
        </article>

        <article className="ra-residuos-stat">
          <span>Inactivas</span>
          <strong>{inactivas}</strong>
        </article>

        <article className="ra-residuos-stat">
          <span>Finalizadas</span>
          <strong>{finalizadas}</strong>
        </article>
      </div>

      {error && (
        <div className="ra-residuos-message ra-residuos-error">
          {error}
        </div>
      )}

      <div className="ra-rutas-filtros">
        <input
          type="search"
          placeholder="Buscar ruta por nombre o descripción..."
          value={busqueda}
          onChange={(event) => setBusqueda(event.target.value)}
          aria-label="Buscar rutas"
        />

        <select
          value={filtroEstado}
          onChange={(event) => setFiltroEstado(event.target.value)}
          aria-label="Filtrar rutas por estado"
        >
          <option value="todos">Todos los estados</option>
          <option value="activa">Activas</option>
          <option value="inactiva">Inactivas</option>
          <option value="finalizada">Finalizadas</option>
        </select>
      </div>

      {cargando ? (
        <div className="ra-residuos-empty">
          Consultando rutas...
        </div>
      ) : rutasFiltradas.length === 0 ? (
        <div className="ra-residuos-empty">
          {rutas.length === 0
            ? "No hay rutas registradas."
            : "No se encontraron rutas con esos filtros."}
        </div>
      ) : (
        <div className="ra-rutas-list">
          {rutasFiltradas.map((ruta) => (
            <article className="ra-rutas-card" key={ruta.id_ruta}>
              <div className="ra-rutas-card-header">
                <div>
                  <span className="ra-eyebrow">
                    RUTA #{ruta.id_ruta}
                  </span>
                  <h3>{ruta.nombre}</h3>
                </div>

                <span
                  className={`ra-rutas-estado ${ruta.estado}`}
                >
                  {ruta.estado.toUpperCase()}
                </span>
              </div>

              <p className="ra-rutas-descripcion">
                {ruta.descripcion || "Sin descripción registrada."}
              </p>

              <div className="ra-rutas-detalles">
                <span>
                  <strong>Hora de inicio:</strong>{" "}
                  {formatearHora(ruta.hora_inicio)}
                </span>

                <span>
                  <strong>Hora de finalización:</strong>{" "}
                  {formatearHora(ruta.hora_fin)}
                </span>

                <span>
                  <strong>Fecha de creación:</strong>{" "}
                  {formatearFecha(ruta.fecha_creacion)}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="ra-rutas-total">
        Mostrando {rutasFiltradas.length} de {rutas.length} rutas
      </div>
    </section>
  );
}
