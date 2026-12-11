import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../../api/api";
import "../../css/validacion.css";

type EstadoValidacion = "pendiente" | "validada" | "rechazada";

interface Registro {
  id_registro_carga: number;
  placa: string;
  nombre_ruta: string | null;
  registrado_por: string;
  tipo_residuo: string;
  cantidad_kg: number;
  observaciones: string | null;
  fecha_registro: string;
  estado_validacion: EstadoValidacion;
  observacion_validacion: string | null;
}

interface Respuesta {
  success: boolean;
  total: number;
  registros: Registro[];
}

export default function ValidacionFuncionario() {
  const [registros, setRegistros] = useState<Registro[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [registroSeleccionado, setRegistroSeleccionado] =
    useState<Registro | null>(null);
  const [estado, setEstado] = useState<"validada" | "rechazada">("validada");
  const [observacion, setObservacion] = useState("");
  const [guardando, setGuardando] = useState(false);

  const cargarRegistros = useCallback(async () => {
    try {
      setCargando(true);
      setError("");

      const respuesta = await apiRequest<Respuesta>(
        "/residuos/validaciones"
      );

      setRegistros(respuesta.registros);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible cargar los registros."
      );
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void cargarRegistros();
  }, [cargarRegistros]);

  const abrirValidacion = (
    registro: Registro,
    nuevoEstado: "validada" | "rechazada"
  ) => {
    setRegistroSeleccionado(registro);
    setEstado(nuevoEstado);
    setObservacion("");
    setMensaje("");
  };

  const guardarValidacion = async () => {
    if (!registroSeleccionado) return;

    if (estado === "rechazada" && !observacion.trim()) {
      setError("Debes escribir una observación para rechazar el registro.");
      return;
    }

    try {
      setGuardando(true);
      setError("");
      setMensaje("");

      await apiRequest(
        `/residuos/${registroSeleccionado.id_registro_carga}/validar`,
        {
          method: "PATCH",
          body: JSON.stringify({
            estado,
            observacion: observacion.trim() || null,
          }),
        }
      );

      setMensaje(
        estado === "validada"
          ? "Registro validado correctamente."
          : "Registro rechazado correctamente."
      );

      setRegistroSeleccionado(null);
      await cargarRegistros();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible guardar la validación."
      );
    } finally {
      setGuardando(false);
    }
  };

  const pendientes = registros.filter(
    (registro) => registro.estado_validacion === "pendiente"
  );

  const validados = registros.filter(
    (registro) => registro.estado_validacion !== "pendiente"
  );

  const formatoFecha = (fecha: string) =>
    new Date(fecha).toLocaleString("es-CO", {
      dateStyle: "short",
      timeStyle: "short",
    });

  return (
    <section className="ra-panel-content ra-validacion">
      <header className="ra-page-header">
        <div>
          <span className="ra-eyebrow">GESTIÓN OPERATIVA</span>
          <h1>Validación de recolecciones</h1>
          <p>
            Revisa los registros de recolección y confirma su información.
          </p>
        </div>

        <button
          type="button"
          className="ra-btn ra-btn-secondary"
          onClick={() => void cargarRegistros()}
          disabled={cargando}
        >
          Actualizar
        </button>
      </header>

      <div className="ra-validacion-resumen">
        <article>
          <span>Pendientes</span>
          <strong>{pendientes.length}</strong>
        </article>
        <article>
          <span>Validados</span>
          <strong>
            {registros.filter((r) => r.estado_validacion === "validada").length}
          </strong>
        </article>
        <article>
          <span>Rechazados</span>
          <strong>
            {registros.filter((r) => r.estado_validacion === "rechazada").length}
          </strong>
        </article>
      </div>

      {mensaje && <p className="ra-validacion-mensaje">{mensaje}</p>}
      {error && <p className="ra-validacion-error">{error}</p>}

      {registroSeleccionado && (
        <section className="ra-validacion-formulario">
          <h2>
            {estado === "validada" ? "Confirmar recolección" : "Rechazar recolección"}
          </h2>

          <p>
            Registro #{registroSeleccionado.id_registro_carga} ·{" "}
            {registroSeleccionado.placa}
          </p>

          <label htmlFor="observacion-validacion">
            Observación {estado === "rechazada" ? "(obligatoria)" : "(opcional)"}
          </label>

          <textarea
            id="observacion-validacion"
            value={observacion}
            onChange={(e) => setObservacion(e.target.value)}
            maxLength={1000}
            placeholder="Escribe una observación..."
          />

          <div className="ra-validacion-acciones">
            <button
              type="button"
              className="ra-btn ra-btn-secondary"
              onClick={() => setRegistroSeleccionado(null)}
              disabled={guardando}
            >
              Cancelar
            </button>
            <button
              type="button"
              className="ra-btn ra-btn-primary"
              onClick={() => void guardarValidacion()}
              disabled={guardando}
            >
              {guardando ? "Guardando..." : "Confirmar"}
            </button>
          </div>
        </section>
      )}

      <section className="ra-validacion-seccion">
        <h2>Registros pendientes</h2>

        {cargando ? (
          <p>Cargando registros...</p>
        ) : pendientes.length === 0 ? (
          <p>No hay recolecciones pendientes de validación.</p>
        ) : (
          <div className="ra-table-wrapper">
            <table className="ra-table">
              <thead>
                <tr>
                  <th>Camión</th>
                  <th>Ruta</th>
                  <th>Funcionario</th>
                  <th>Residuo</th>
                  <th>Cantidad</th>
                  <th>Fecha</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {pendientes.map((registro) => (
                  <tr key={registro.id_registro_carga}>
                    <td>{registro.placa}</td>
                    <td>{registro.nombre_ruta || "Sin ruta"}</td>
                    <td>{registro.registrado_por}</td>
                    <td>{registro.tipo_residuo}</td>
                    <td>{Number(registro.cantidad_kg).toFixed(2)} kg</td>
                    <td>{formatoFecha(registro.fecha_registro)}</td>
                    <td>
                      <div className="ra-validacion-acciones">
                        <button
                          type="button"
                          className="ra-btn ra-btn-primary"
                          onClick={() => abrirValidacion(registro, "validada")}
                        >
                          Validar
                        </button>
                        <button
                          type="button"
                          className="ra-btn ra-btn-secondary"
                          onClick={() => abrirValidacion(registro, "rechazada")}
                        >
                          Rechazar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="ra-validacion-seccion">
        <h2>Historial de validaciones</h2>

        {validados.length === 0 ? (
          <p>Aún no hay registros validados o rechazados.</p>
        ) : (
          <div className="ra-table-wrapper">
            <table className="ra-table">
              <thead>
                <tr>
                  <th>Camión</th>
                  <th>Ruta</th>
                  <th>Residuo</th>
                  <th>Cantidad</th>
                  <th>Estado</th>
                  <th>Fecha de registro</th>
                  <th>Observación</th>
                </tr>
              </thead>
              <tbody>
                {validados.map((registro) => (
                  <tr key={registro.id_registro_carga}>
                    <td>{registro.placa}</td>
                    <td>{registro.nombre_ruta || "Sin ruta"}</td>
                    <td>{registro.tipo_residuo}</td>
                    <td>{Number(registro.cantidad_kg).toFixed(2)} kg</td>
                    <td>
                      <span
                        className={`ra-validacion-estado ${registro.estado_validacion}`}
                      >
                        {registro.estado_validacion}
                      </span>
                    </td>
                    <td>{formatoFecha(registro.fecha_registro)}</td>
                    <td>{registro.observacion_validacion || "Sin observación"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </section>
  );
}
