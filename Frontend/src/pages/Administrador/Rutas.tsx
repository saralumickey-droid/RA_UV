import { useEffect, useState, type FormEvent } from "react";
import { apiRequest } from "../../api/api";
import "../../css/gestion.css";

type Ruta = {
  id_ruta: number;
  nombre: string;
  descripcion: string | null;
  fecha_creacion: string;
  hora_inicio: string | null;
  hora_fin: string | null;
  estado: "activa" | "inactiva" | "finalizada";
};

type RutasResponse = {
  success: boolean;
  rutas: Ruta[];
};

type RutaResponse = {
  success: boolean;
  message: string;
  ruta: Ruta;
};

type FormularioRuta = {
  nombre: string;
  descripcion: string;
  hora_inicio: string;
  hora_fin: string;
  estado: "activa" | "inactiva" | "finalizada";
};

const formularioInicial: FormularioRuta = {
  nombre: "",
  descripcion: "",
  hora_inicio: "",
  hora_fin: "",
  estado: "activa",
};

export default function Rutas() {
  const [rutas, setRutas] = useState<Ruta[]>([]);
  const [formulario, setFormulario] =
    useState<FormularioRuta>(formularioInicial);
  const [idEdicion, setIdEdicion] = useState<number | null>(null);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  async function cargarRutas() {
    try {
      setCargando(true);
      setError("");

      const response = await apiRequest<RutasResponse>("/rutas");
      setRutas(response.rutas);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible consultar las rutas."
      );
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    void cargarRutas();
  }, []);

  function actualizarCampo(campo: keyof FormularioRuta, valor: string) {
    setFormulario((actual) => ({
      ...actual,
      [campo]: valor,
    }));
  }

  function limpiarFormulario() {
    setFormulario(formularioInicial);
    setIdEdicion(null);
    setMensaje("");
  }

  async function guardarRuta(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setMensaje("");

    if (
      formulario.hora_inicio &&
      formulario.hora_fin &&
      formulario.hora_fin <= formulario.hora_inicio
    ) {
      setError("La hora final debe ser posterior a la hora inicial.");
      return;
    }

    try {
      setGuardando(true);

      const datos = {
        ...formulario,
        nombre: formulario.nombre.trim(),
        descripcion: formulario.descripcion.trim(),
        hora_inicio: formulario.hora_inicio || null,
        hora_fin: formulario.hora_fin || null,
      };

      let response: RutaResponse;

      if (idEdicion !== null) {
        response = await apiRequest<RutaResponse>(`/rutas/${idEdicion}`, {
          method: "PUT",
          body: JSON.stringify(datos),
        });
      } else {
        response = await apiRequest<RutaResponse>("/rutas", {
          method: "POST",
          body: JSON.stringify(datos),
        });
      }

      setMensaje(response.message);
      limpiarFormulario();
      await cargarRutas();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible guardar la ruta."
      );
    } finally {
      setGuardando(false);
    }
  }

  function editarRuta(ruta: Ruta) {
    setIdEdicion(ruta.id_ruta);
    setFormulario({
      nombre: ruta.nombre,
      descripcion: ruta.descripcion ?? "",
      hora_inicio: ruta.hora_inicio?.slice(0, 5) ?? "",
      hora_fin: ruta.hora_fin?.slice(0, 5) ?? "",
      estado: ruta.estado,
    });
    setMensaje("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function eliminarRuta(ruta: Ruta) {
    const confirmar = window.confirm(
      `¿Estás seguro de eliminar la ruta "${ruta.nombre}"? También se eliminarán sus horarios asociados.`
    );

    if (!confirmar) return;

    try {
      setError("");
      setMensaje("");

      const response = await apiRequest<{ message: string }>(
        `/rutas/${ruta.id_ruta}`,
        { method: "DELETE" }
      );

      setMensaje(response.message);

      if (idEdicion === ruta.id_ruta) {
        limpiarFormulario();
      }

      await cargarRutas();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible eliminar la ruta."
      );
    }
  }

  async function cambiarEstado(ruta: Ruta) {
    const estados: Ruta["estado"][] = [
      "activa",
      "inactiva",
      "finalizada",
    ];

    const siguiente =
      estados[(estados.indexOf(ruta.estado) + 1) % estados.length];

    try {
      setError("");
      setMensaje("");

      const datos = {
        nombre: ruta.nombre,
        descripcion: ruta.descripcion ?? "",
        hora_inicio: ruta.hora_inicio?.slice(0, 5) ?? null,
        hora_fin: ruta.hora_fin?.slice(0, 5) ?? null,
        estado: siguiente,
      };

      const response = await apiRequest<RutaResponse>(
        `/rutas/${ruta.id_ruta}`,
        {
          method: "PUT",
          body: JSON.stringify(datos),
        }
      );

      setMensaje(response.message);
      await cargarRutas();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible cambiar el estado."
      );
    }
  }

  return (
    <div className="page-container ra-management">
      <header className="ra-management-header">
        <div>
          <span className="ra-management-eyebrow">
            Administración / Operación
          </span>
          <h2>Gestión de rutas</h2>
          <p>
            Administra los recorridos y sus horarios generales de operación.
          </p>
        </div>

        <div className="ra-management-count">
          <strong>{rutas.length}</strong>
          <span>Rutas registradas</span>
        </div>
      </header>

      <section className="ra-management-form">
        <div className="ra-management-form-heading">
          <h3>
            {idEdicion !== null ? "Editar ruta" : "Registrar nueva ruta"}
          </h3>
          <span>DATOS DEL RECORRIDO</span>
        </div>

        <form onSubmit={guardarRuta}>
          <div className="ra-management-fields">
            <div className="ra-management-field ra-management-field-full">
              <label htmlFor="nombre-ruta">Nombre de la ruta</label>
              <input
                id="nombre-ruta"
                value={formulario.nombre}
                onChange={(e) => actualizarCampo("nombre", e.target.value)}
                placeholder="Ej. Ruta Engativá Norte"
                maxLength={120}
                required
              />
            </div>

            <div className="ra-management-field ra-management-field-full">
              <label htmlFor="descripcion-ruta">
                Descripción / trayecto
              </label>
              <textarea
                id="descripcion-ruta"
                value={formulario.descripcion}
                onChange={(e) =>
                  actualizarCampo("descripcion", e.target.value)
                }
                placeholder="Describe el recorrido de la ruta"
                rows={3}
              />
            </div>

            <div className="ra-management-field">
              <label htmlFor="hora-inicio-ruta">Hora de inicio</label>
              <input
                id="hora-inicio-ruta"
                type="time"
                value={formulario.hora_inicio}
                onChange={(e) =>
                  actualizarCampo("hora_inicio", e.target.value)
                }
              />
            </div>

            <div className="ra-management-field">
              <label htmlFor="hora-fin-ruta">
                Hora de finalización
              </label>
              <input
                id="hora-fin-ruta"
                type="time"
                value={formulario.hora_fin}
                onChange={(e) =>
                  actualizarCampo("hora_fin", e.target.value)
                }
              />
            </div>

            <div className="ra-management-field">
              <label htmlFor="estado-ruta">Estado</label>
              <select
                id="estado-ruta"
                value={formulario.estado}
                onChange={(e) =>
                  actualizarCampo(
                    "estado",
                    e.target.value as FormularioRuta["estado"]
                  )
                }
              >
                <option value="activa">Activa</option>
                <option value="inactiva">Inactiva</option>
                <option value="finalizada">Finalizada</option>
              </select>
            </div>
          </div>

          {error && (
            <p className="ra-management-message ra-management-error">
              {error}
            </p>
          )}

          {mensaje && (
            <p className="ra-management-message ra-management-success">
              {mensaje}
            </p>
          )}

          <div className="ra-management-actions">
            <button
              type="submit"
              className="ra-btn ra-btn-primary"
              disabled={guardando}
            >
              {guardando
                ? "Guardando..."
                : idEdicion !== null
                  ? "Actualizar ruta"
                  : "Guardar ruta"}
            </button>

            {idEdicion !== null && (
              <button
                type="button"
                className="ra-btn ra-btn-secondary"
                onClick={limpiarFormulario}
              >
                Cancelar edición
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="ra-management-table-card">
        <div className="ra-management-table-heading">
          <div>
            <h3>Rutas registradas</h3>
            <p>Consulta y administra los recorridos registrados.</p>
          </div>

          <button
            type="button"
            className="ra-btn ra-btn-secondary"
            onClick={() => void cargarRutas()}
            disabled={cargando}
          >
            {cargando ? "Actualizando..." : "Actualizar"}
          </button>
        </div>

        {cargando ? (
          <div className="ra-management-empty">
            <strong>Consultando rutas...</strong>
            <span>Espera mientras se obtiene la información.</span>
          </div>
        ) : rutas.length === 0 ? (
          <div className="ra-management-empty">
            <strong>No hay rutas registradas</strong>
            <span>
              Registra una nueva ruta utilizando el formulario superior.
            </span>
          </div>
        ) : (
          <div className="ra-management-table-scroll">
            <table className="ra-management-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Descripción</th>
                  <th>Horario general</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {rutas.map((ruta) => (
                  <tr key={ruta.id_ruta}>
                    <td>{ruta.id_ruta}</td>
                    <td>{ruta.nombre}</td>
                    <td className="ra-cell-muted">
                      {ruta.descripcion || "Sin descripción"}
                    </td>
                    <td>
                      {ruta.hora_inicio && ruta.hora_fin
                        ? `${ruta.hora_inicio.slice(0, 5)} - ${ruta.hora_fin.slice(0, 5)}`
                        : "No definido"}
                    </td>
                    <td>
                      <span className={`ra-status ra-status-${ruta.estado}`}>
                        {ruta.estado}
                      </span>
                    </td>
                    <td>
                      <div className="ra-management-row-actions">
                        <button
                          type="button"
                          className="ra-btn ra-btn-secondary"
                          onClick={() => editarRuta(ruta)}
                        >
                          Editar
                        </button>

                        <button
                          type="button"
                          className="ra-btn ra-btn-secondary"
                          onClick={() => void cambiarEstado(ruta)}
                        >
                          Estado
                        </button>

                        <button
                          type="button"
                          className="ra-btn ra-btn-danger"
                          onClick={() => void eliminarRuta(ruta)}
                        >
                          Eliminar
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
    </div>
  );
}
