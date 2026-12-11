import { useEffect, useMemo, useState } from "react";
import * as React from "react";
import { apiRequest } from "../../api/api";
import "../../css/conductor.css";

type Recoleccion = {
  id: number;
  id_camion: number;
  placa: string;
  id_ruta: number | null;
  nombre_ruta: string | null;
  tipo_residuo: string;
  tipo_movimiento: string;
  cantidad_kg: number | string;
  observaciones: string | null;
  estado_validacion: string;
  fecha: string;
};

type Incidencia = {
  id: number;
  id_camion: number | null;
  placa: string | null;
  id_ruta: number | null;
  nombre_ruta: string | null;
  tipo_incidente: string;
  descripcion: string | null;
  estado: string;
  fecha: string;
};

type HistorialResponse = {
  success: boolean;
  resumen: {
    total_recolecciones: number;
    total_incidencias: number;
    kilos_recolectados: number;
  };
  recolecciones: Recoleccion[];
  incidencias: Incidencia[];
};

type TipoFiltro = "todos" | "recolecciones" | "incidencias";

type RegistroHistorial = {
  id: number;
  tipo: "recoleccion" | "incidencia";
  fecha: string;
  titulo: string;
  descripcion: string;
  detalle: string;
  estado: string;
};

const formatearFecha = (fecha: string) =>
  new Date(fecha).toLocaleString("es-CO", {
    dateStyle: "medium",
    timeStyle: "short",
  });

export default function HistorialDesempeno() {
  const [datos, setDatos] = useState<HistorialResponse | null>(null);
  const [filtro, setFiltro] = useState<TipoFiltro>("todos");
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;

    const cargarHistorial = async () => {
      try {
        setCargando(true);
        setError("");

        const respuesta = await apiRequest<HistorialResponse>(
          "/historial-conductor"
        );

        if (activo) {
          setDatos(respuesta);
        }
      } catch (err) {
        if (activo) {
          setError(
            err instanceof Error
              ? err.message
              : "No fue posible cargar el historial."
          );
        }
      } finally {
        if (activo) setCargando(false);
      }
    };

    void cargarHistorial();

    return () => {
      activo = false;
    };
  }, []);

  const registros = useMemo<RegistroHistorial[]>(() => {
    if (!datos) return [];

    const recolecciones: RegistroHistorial[] =
      datos.recolecciones.map((registro) => ({
        id: registro.id,
        tipo: "recoleccion",
        fecha: registro.fecha,
        titulo: `Recolección de ${registro.tipo_residuo.replaceAll("_", " ")}`,
        descripcion: registro.observaciones || "Sin observaciones.",
        detalle: `${Number(registro.cantidad_kg).toLocaleString("es-CO")} kg · Camión ${registro.placa}${registro.nombre_ruta ? ` · ${registro.nombre_ruta}` : ""}`,
        estado: registro.estado_validacion || "pendiente",
      }));

    const incidencias: RegistroHistorial[] =
      datos.incidencias.map((registro) => ({
        id: registro.id,
        tipo: "incidencia",
        fecha: registro.fecha,
        titulo: registro.tipo_incidente.replaceAll("_", " "),
        descripcion: registro.descripcion || "Sin descripción.",
        detalle: [
          registro.placa ? `Camión ${registro.placa}` : "",
          registro.nombre_ruta || "",
        ]
          .filter(Boolean)
          .join(" · ") || "Sin información adicional.",
        estado: registro.estado,
      }));

    return [...recolecciones, ...incidencias].sort(
      (a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime()
    );
  }, [datos]);

  const registrosFiltrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();

    return registros.filter((registro) => {
      const coincideTipo =
        filtro === "todos" ||
        (filtro === "recolecciones" && registro.tipo === "recoleccion") ||
        (filtro === "incidencias" && registro.tipo === "incidencia");

      const contenido = [
        registro.titulo,
        registro.descripcion,
        registro.detalle,
        registro.estado,
      ]
        .join(" ")
        .toLowerCase();

      return coincideTipo && contenido.includes(texto);
    });
  }, [registros, filtro, busqueda]);

  return (
    <div className="conductor-page historial-conductor">
      <header className="conductor-section-header">
        <span className="conductor-section-eyebrow">
          RASTREO AMBIENTAL / CONDUCTOR
        </span>
        <h1>Historial de actividad</h1>
        <p>
          Consulta tus recolecciones e incidencias registradas durante tus
          jornadas de trabajo.
        </p>
      </header>

      {cargando && (
        <p className="historial-mensaje">Cargando historial...</p>
      )}

      {error && (
        <div className="historial-error" role="alert">
          {error}
        </div>
      )}

      {!cargando && !error && datos && (
        <>
          <section className="historial-resumen">
            <article className="historial-stat">
              <span>Recolecciones</span>
              <strong>{datos.resumen.total_recolecciones}</strong>
              <small>Registros realizados</small>
            </article>

            <article className="historial-stat">
              <span>Incidencias</span>
              <strong>{datos.resumen.total_incidencias}</strong>
              <small>Situaciones reportadas</small>
            </article>

            <article className="historial-stat">
              <span>Kilos recolectados</span>
              <strong>
                {Number(datos.resumen.kilos_recolectados).toLocaleString(
                  "es-CO"
                )}
              </strong>
              <small>Total registrado en kilogramos</small>
            </article>
          </section>

          <section className="historial-contenido">
            <div className="historial-toolbar">
              <div>
                <h2>Registro de actividad</h2>
                <p>Consulta y filtra tus movimientos.</p>
              </div>

              <input
                type="search"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar en el historial..."
                aria-label="Buscar en el historial"
              />
            </div>

            <div className="historial-filtros">
              <button
                type="button"
                className={filtro === "todos" ? "activo" : ""}
                onClick={() => setFiltro("todos")}
              >
                Todos
              </button>

              <button
                type="button"
                className={filtro === "recolecciones" ? "activo" : ""}
                onClick={() => setFiltro("recolecciones")}
              >
                Recolecciones
              </button>

              <button
                type="button"
                className={filtro === "incidencias" ? "activo" : ""}
                onClick={() => setFiltro("incidencias")}
              >
                Incidencias
              </button>
            </div>

            {registrosFiltrados.length === 0 ? (
              <div className="historial-vacio">
                No se encontraron registros para esta búsqueda.
              </div>
            ) : (
              <div className="historial-lista">
                {registrosFiltrados.map((registro, indice) => (
                  <article
                    className="historial-registro"
                    key={`${registro.tipo}-${registro.id}-${indice}`}
                  >
                    <div className="historial-registro-principal">
                      <div>
                        <span
                          className={`historial-tipo ${registro.tipo}`}
                        >
                          {registro.tipo === "recoleccion"
                            ? "RECOLECCIÓN"
                            : "INCIDENCIA"}
                        </span>
                        <h3>{registro.titulo}</h3>
                      </div>

                      <time dateTime={registro.fecha}>
                        {formatearFecha(registro.fecha)}
                      </time>
                    </div>

                    <p>{registro.descripcion}</p>

                    <div className="historial-registro-footer">
                      <span>{registro.detalle}</span>
                      <span className="historial-estado">
                        {registro.estado.replaceAll("_", " ")}
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
