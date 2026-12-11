import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../../api/api";

type Conductor = {
  id_conductor: number;
  id_usuario: number;
  nombre: string;
  apellido: string;
  correo: string;
  telefono: string | null;
  num_documento: string | null;
  licencia: string | null;
  vehiculo_asignado: string | null;
  id_camion_conductor: number | null;
  id_camion: number | null;
  placa: string | null;
  fecha_inicio: string | null;
  fecha_fin: string | null;
};

type ConductoresResponse = {
  success: boolean;
  message: string;
  total: number;
  conductores: Conductor[];
};

export default function Conductores() {
  const [conductores, setConductores] = useState<Conductor[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  async function cargarConductores() {
    try {
      setCargando(true);
      setError("");

      const respuesta =
        await apiRequest<ConductoresResponse>("/conductores");

      setConductores(respuesta.conductores ?? []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible cargar los conductores."
      );
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    void cargarConductores();
  }, []);

  const conductoresFiltrados = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();

    if (!termino) return conductores;

    return conductores.filter((conductor) =>
      [
        conductor.nombre,
        conductor.apellido,
        conductor.correo,
        conductor.num_documento,
        conductor.licencia,
        conductor.placa,
        conductor.vehiculo_asignado,
      ]
        .filter(Boolean)
        .some((dato) => String(dato).toLowerCase().includes(termino))
    );
  }, [conductores, busqueda]);

  const conductoresAsignados = conductores.filter(
    (conductor) => conductor.id_camion_conductor !== null
  ).length;

  const conductoresDisponibles =
    conductores.length - conductoresAsignados;

  return (
    <div className="page-container conductores-page">
      <Link to="/administrador/dashboard" className="ra-back-link">
        Volver
      </Link>

      <div className="page-header">
        <div>
          <h2 className="page-title">Gestión de conductores</h2>
          <p>
            Consulta y administra la información de los conductores
            registrados en el sistema.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => void cargarConductores()}
          disabled={cargando}
        >
          {cargando ? "Cargando..." : "Actualizar"}
        </button>
      </div>

      {/* Indicadores generales */}
      <div className="conductores-stats">
        <div className="conductor-stat total">
          <span>Total de conductores</span>
          <h3>{conductores.length}</h3>
        </div>

        <div className="conductor-stat asignados">
          <span>Con asignación vigente</span>
          <h3>{conductoresAsignados}</h3>
        </div>

        <div className="conductor-stat disponibles">
          <span>Sin asignación vigente</span>
          <h3>{conductoresDisponibles}</h3>
        </div>
      </div>

      {/* Directorio */}
      <div className="conductores-listado">
        <div className="page-header">
          <div>
            <h3>Directorio de conductores</h3>
            <p>
              Información personal, licencia y asignación de vehículos.
            </p>
          </div>

          <input
            type="search"
            className="conductores-buscador"
            placeholder="Buscar conductor..."
            value={busqueda}
            onChange={(event) => setBusqueda(event.target.value)}
          />
        </div>

        {error && (
          <div className="conductores-error" role="alert">
            {error}
          </div>
        )}

        {cargando ? (
          <div className="conductores-vacio">
            Consultando información de conductores...
          </div>
        ) : conductoresFiltrados.length === 0 ? (
          <div className="conductores-vacio">
            {conductores.length === 0
              ? "No hay conductores registrados."
              : "No se encontraron conductores con esa búsqueda."}
          </div>
        ) : (
          <div className="conductores-tabla-contenedor">
            <table className="conductores-tabla">
              <thead>
                <tr>
                  <th>Conductor</th>
                  <th>Documento</th>
                  <th>Licencia</th>
                  <th>Vehículo</th>
                  <th>Estado de asignación</th>
                </tr>
              </thead>

              <tbody>
                {conductoresFiltrados.map((conductor) => {
                  const asignado =
                    conductor.id_camion_conductor !== null;

                  return (
                    <tr key={conductor.id_conductor}>
                      <td className="conductor-identidad">
                        <strong>
                          {conductor.nombre} {conductor.apellido}
                        </strong>
                        <small>{conductor.correo}</small>
                      </td>

                      <td>
                        {conductor.num_documento || "No registrado"}
                      </td>

                      <td>
                        {conductor.licencia || "No registrada"}
                      </td>

                      <td>
                        {conductor.placa ||
                          conductor.vehiculo_asignado ||
                          "Sin vehículo"}
                      </td>

                      <td>
                        <span
                          className={`conductor-estado ${
                            asignado ? "asignado" : "disponible"
                          }`}
                        >
                          {asignado ? "Asignado" : "Disponible"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {!cargando && (
          <p className="conductores-resumen">
            Mostrando {conductoresFiltrados.length} de{" "}
            {conductores.length} conductores.
          </p>
        )}
      </div>
    </div>
  );
}
