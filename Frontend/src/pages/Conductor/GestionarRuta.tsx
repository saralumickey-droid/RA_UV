
import { useEffect, useState } from "react";
import { apiRequest } from "../../api/api";
import "../../css/conductor.css";
import "../../css/conductor-modulos.css";

interface PuntoReciclaje {
  id_punto_reciclaje: number;
  nombre: string;
  direccion: string;
  tipo_material: string | null;
  latitud: number | null;
  longitud: number | null;
  orden_visita: number;
}

interface ZonaRuta {
  id_zona: number;
  nombre: string;
  localidad: string | null;
  descripcion: string | null;
}

interface RutaAsignada {
  id_ruta_camion: number;
  id_ruta: number;
  nombre_ruta: string;
  descripcion: string | null;
  hora_inicio: string | null;
  hora_fin: string | null;
  estado: string;
  fecha_inicio: string;
  fecha_fin: string | null;
  id_camion: number;
  placa: string;
  modelo: string | null;
  marca: string | null;
  puntos: PuntoReciclaje[];
  zonas: ZonaRuta[];
}

interface RutaResponse {
  success: boolean;
  ruta: RutaAsignada | null;
  message?: string;
}

function formatearHora(hora: string | null): string {
  if (!hora) return "No definida";
  return hora.slice(0, 5);
}

function formatearFecha(fecha: string): string {
  const valor = new Date(fecha);

  if (Number.isNaN(valor.getTime())) {
    return fecha;
  }

  return valor.toLocaleDateString("es-CO", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function normalizarEstado(estado: string): string {
  return estado.toLowerCase().replaceAll("_", " ");
}

export default function GestionarRuta() {
  const [ruta, setRuta] = useState<RutaAsignada | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [actualizando, setActualizando] = useState(false);

  const cargarRuta = async () => {
    try {
      setError("");

      const respuesta = await apiRequest<RutaResponse>(
        "/rutas/conductor"
      );

      if (!respuesta.success) {
        throw new Error(
          respuesta.message || "No fue posible consultar la ruta."
        );
      }

      setRuta(respuesta.ruta);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ocurrió un error al consultar la ruta asignada."
      );
    } finally {
      setCargando(false);
      setActualizando(false);
    }
  };

  useEffect(() => {
    void cargarRuta();
  }, []);

  const actualizarRuta = async () => {
    setActualizando(true);
    await cargarRuta();
  };

  if (cargando) {
    return (
      <div className="conductor-page">
        <section className="conductor-modulo">
          <header className="conductor-modulo-header">
            <span className="conductor-modulo-eyebrow">
              RASTREO AMBIENTAL / CONDUCTOR
            </span>
            <h1>Gestionar ruta</h1>
            <p>Consultando la información de tu ruta asignada...</p>
          </header>

          <div className="conductor-modulo-card conductor-modulo-empty">
            Cargando información desde el servidor...
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="conductor-page">
      <section className="conductor-modulo">
        <header className="conductor-modulo-header">
          <span className="conductor-modulo-eyebrow">
            RASTREO AMBIENTAL / CONDUCTOR
          </span>

          <h1>Gestionar ruta asignada</h1>

          <p>
            Consulta la ruta vinculada a tu vehículo, revisa sus zonas
            y conoce los puntos de recolección programados.
          </p>
        </header>

        {error && (
          <div className="conductor-modulo-mensaje conductor-modulo-error">
            {error}
          </div>
        )}

        <div className="conductor-modulo-actions">
          <button
            type="button"
            className="conductor-modulo-btn conductor-modulo-btn-secondary"
            onClick={actualizarRuta}
            disabled={actualizando}
          >
            {actualizando ? "Actualizando..." : "Actualizar información"}
          </button>
        </div>

        {!ruta ? (
          <div className="conductor-modulo-card">
            <div className="conductor-modulo-empty">
              <h3>No tienes una ruta asignada</h3>
              <p>
                Actualmente no existe una asignación de ruta activa
                vinculada a tu vehículo.
              </p>
              <p>
                Comunícate con el administrador para verificar la
                asignación del vehículo y de la ruta.
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="conductor-modulo-stats">
              <article className="conductor-modulo-stat">
                <span>Puntos de recolección</span>
                <strong>{ruta.puntos.length}</strong>
              </article>

              <article className="conductor-modulo-stat">
                <span>Zonas asignadas</span>
                <strong>{ruta.zonas.length}</strong>
              </article>

              <article className="conductor-modulo-stat">
                <span>Vehículo asignado</span>
                <strong>{ruta.placa}</strong>
              </article>
            </div>

            <article className="conductor-modulo-card">
              <div className="conductor-modulo-card-header">
                <div>
                  <h2>{ruta.nombre_ruta}</h2>
                  <p>
                    Código de ruta: RA-{String(ruta.id_ruta).padStart(3, "0")}
                  </p>
                </div>

                <span
                  className={`conductor-modulo-badge ${normalizarEstado(
                    ruta.estado
                  )}`}
                >
                  {normalizarEstado(ruta.estado)}
                </span>
              </div>

              <p>
                {ruta.descripcion || "Esta ruta no tiene descripción registrada."}
              </p>

              <div className="conductor-ruta-info">
                <div className="conductor-ruta-info-item">
                  <span>Vehículo</span>
                  <strong>{ruta.placa}</strong>
                </div>

                <div className="conductor-ruta-info-item">
                  <span>Marca y modelo</span>
                  <strong>
                    {[ruta.marca, ruta.modelo].filter(Boolean).join(" ") ||
                      "No especificado"}
                  </strong>
                </div>

                <div className="conductor-ruta-info-item">
                  <span>Hora programada de inicio</span>
                  <strong>{formatearHora(ruta.hora_inicio)}</strong>
                </div>

                <div className="conductor-ruta-info-item">
                  <span>Hora programada de finalización</span>
                  <strong>{formatearHora(ruta.hora_fin)}</strong>
                </div>

                <div className="conductor-ruta-info-item">
                  <span>Fecha de asignación</span>
                  <strong>{formatearFecha(ruta.fecha_inicio)}</strong>
                </div>

                <div className="conductor-ruta-info-item">
                  <span>Estado de la asignación</span>
                  <strong>{normalizarEstado(ruta.estado)}</strong>
                </div>
              </div>
            </article>

            <article className="conductor-modulo-card">
              <div className="conductor-modulo-card-header">
                <div>
                  <h2>Zonas de cobertura</h2>
                  <p>
                    Sectores relacionados con la ruta asignada.
                  </p>
                </div>
              </div>

              {ruta.zonas.length === 0 ? (
                <div className="conductor-modulo-empty">
                  No hay zonas vinculadas a esta ruta.
                </div>
              ) : (
                <div className="conductor-modulo-list">
                  {ruta.zonas.map((zona) => (
                    <article
                      className="conductor-modulo-item"
                      key={zona.id_zona}
                    >
                      <h3>{zona.nombre}</h3>
                      <p>
                        <strong>Localidad:</strong>{" "}
                        {zona.localidad || "No especificada"}
                      </p>
                      {zona.descripcion && <p>{zona.descripcion}</p>}
                    </article>
                  ))}
                </div>
              )}
            </article>

            <article className="conductor-modulo-card">
              <div className="conductor-modulo-card-header">
                <div>
                  <h2>Puntos de recolección</h2>
                  <p>
                    Lugares registrados y ordenados para el recorrido.
                  </p>
                </div>
              </div>

              {ruta.puntos.length === 0 ? (
                <div className="conductor-modulo-empty">
                  Esta ruta todavía no tiene puntos de recolección registrados.
                </div>
              ) : (
                <div className="conductor-ruta-puntos">
                  {ruta.puntos.map((punto, indice) => (
                    <div
                      className="conductor-ruta-punto"
                      key={punto.id_punto_reciclaje}
                    >
                      <span className="conductor-ruta-punto-numero">
                        {punto.orden_visita || indice + 1}
                      </span>

                      <div className="conductor-ruta-punto-info">
                        <strong>{punto.nombre}</strong>
                        <span>
                          Dirección: {punto.direccion || "No registrada"}
                        </span>
                        <span>
                          Material: {punto.tipo_material || "No especificado"}
                        </span>

                        {punto.latitud !== null &&
                          punto.longitud !== null && (
                            <span>
                              Coordenadas: {punto.latitud}, {punto.longitud}
                            </span>
                          )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </article>
          </>
        )}
      </section>
    </div>
  );
}
