
import { useEffect, useState } from "react";
import { apiRequest } from "../../api/api";
import "../../css/gestion.css";

type Truck = {
  id_camion: number;
  placa: string;
  modelo: string | null;
  marca: string | null;
  capacidad: number | null;
  tipo_vehiculo: string | null;
  estado: string;
  fecha_registro: string;
};

type CamionesResponse = {
  success: boolean;
  camiones: Truck[];
};

type FormData = {
  placa: string;
  modelo: string;
  marca: string;
  capacidad: string;
  tipo_vehiculo: string;
  estado: string;
};

const FORM_INICIAL: FormData = {
  placa: "",
  modelo: "",
  marca: "",
  capacidad: "",
  tipo_vehiculo: "",
  estado: "activo",
};

export default function Camiones() {
  const [camiones, setCamiones] = useState<Truck[]>([]);
  const [form, setForm] = useState<FormData>(FORM_INICIAL);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  async function cargarCamiones() {
    try {
      setError("");

      const response = await apiRequest<CamionesResponse>("/camiones");

      setCamiones(response.camiones);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible consultar los camiones."
      );
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    void cargarCamiones();
  }, []);

  function actualizarCampo(campo: keyof FormData, valor: string) {
    setForm((prev) => ({
      ...prev,
      [campo]: valor,
    }));
  }

  async function agregarCamion(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!form.placa.trim()) {
      setError("Debes ingresar la placa del camión.");
      return;
    }

    if (
      form.capacidad.trim() !== "" &&
      (!Number.isFinite(Number(form.capacidad)) ||
        Number(form.capacidad) < 0)
    ) {
      setError("La capacidad debe ser un número válido mayor o igual a cero.");
      return;
    }

    try {
      setGuardando(true);
      setError("");
      setMensaje("");

      await apiRequest("/camiones", {
        method: "POST",
        body: JSON.stringify({
          placa: form.placa.trim().toUpperCase(),
          modelo: form.modelo.trim() || null,
          marca: form.marca.trim() || null,
          capacidad:
            form.capacidad.trim() === ""
              ? null
              : Number(form.capacidad),
          tipo_vehiculo: form.tipo_vehiculo.trim() || null,
          estado: form.estado,
        }),
      });

      setForm(FORM_INICIAL);
      setMensaje("Camión registrado correctamente.");

      await cargarCamiones();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible registrar el camión."
      );
    } finally {
      setGuardando(false);
    }
  }

  async function cambiarEstado(camion: Truck) {
    const estados = ["activo", "mantenimiento", "inactivo"];
    const indice = estados.indexOf(camion.estado);
    const nuevoEstado = estados[(indice + 1) % estados.length];

    try {
      setError("");
      setMensaje("");

      await apiRequest(`/camiones/${camion.id_camion}`, {
        method: "PUT",
        body: JSON.stringify({
          placa: camion.placa,
          modelo: camion.modelo,
          marca: camion.marca,
          capacidad: camion.capacidad,
          tipo_vehiculo: camion.tipo_vehiculo,
          estado: nuevoEstado,
        }),
      });

      setMensaje(`Estado actualizado a ${nuevoEstado}.`);
      await cargarCamiones();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible actualizar el estado."
      );
    }
  }

  async function eliminarCamion(camion: Truck) {
    const confirmar = window.confirm(
      `¿Estás seguro de eliminar el camión ${camion.placa}?`
    );

    if (!confirmar) return;

    try {
      setError("");
      setMensaje("");

      await apiRequest(`/camiones/${camion.id_camion}`, {
        method: "DELETE",
      });

      setMensaje("Camión eliminado correctamente.");
      await cargarCamiones();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible eliminar el camión."
      );
    }
  }

  return (
    <div className="ra-management">
      <div className="ra-management-header">
        <div>
          <span className="ra-management-eyebrow">
            ADMINISTRACIÓN / FLOTA VEHICULAR
          </span>
          <h2>Gestión de camiones</h2>
          <p>
            Administra los vehículos registrados en Rastreo Ambiental.
          </p>
        </div>

        <div className="ra-management-count">
          {camiones.length} vehículos
        </div>
      </div>

      <section className="ra-management-form">
        <div className="ra-management-section-title">
          <div>
            <h3>Registrar nuevo camión</h3>
            <p>Completa la información del vehículo para registrarlo.</p>
          </div>
        </div>

        <form onSubmit={agregarCamion}>
          <div className="ra-management-fields">
            <div className="ra-management-field">
              <label htmlFor="placa">Placa *</label>
              <input
                id="placa"
                type="text"
                placeholder="Ej. RA-001"
                value={form.placa}
                maxLength={10}
                onChange={(e) => actualizarCampo("placa", e.target.value)}
                required
              />
            </div>

            <div className="ra-management-field">
              <label htmlFor="marca">Marca</label>
              <input
                id="marca"
                type="text"
                placeholder="Marca del vehículo"
                value={form.marca}
                onChange={(e) => actualizarCampo("marca", e.target.value)}
              />
            </div>

            <div className="ra-management-field">
              <label htmlFor="modelo">Modelo</label>
              <input
                id="modelo"
                type="text"
                placeholder="Año o modelo"
                value={form.modelo}
                onChange={(e) => actualizarCampo("modelo", e.target.value)}
              />
            </div>

            <div className="ra-management-field">
              <label htmlFor="capacidad">Capacidad</label>
              <input
                id="capacidad"
                type="number"
                min="0"
                step="any"
                placeholder="Capacidad del vehículo"
                value={form.capacidad}
                onChange={(e) =>
                  actualizarCampo("capacidad", e.target.value)
                }
              />
            </div>

            <div className="ra-management-field">
              <label htmlFor="tipo_vehiculo">Tipo de vehículo</label>
              <input
                id="tipo_vehiculo"
                type="text"
                placeholder="Ej. Recolector"
                value={form.tipo_vehiculo}
                onChange={(e) =>
                  actualizarCampo("tipo_vehiculo", e.target.value)
                }
              />
            </div>

            <div className="ra-management-field">
              <label htmlFor="estado">Estado</label>
              <select
                id="estado"
                value={form.estado}
                onChange={(e) => actualizarCampo("estado", e.target.value)}
              >
                <option value="activo">Activo</option>
                <option value="mantenimiento">Mantenimiento</option>
                <option value="inactivo">Inactivo</option>
              </select>
            </div>
          </div>

          <div className="ra-management-actions">
            <button
              type="submit"
              className="ra-btn ra-btn-primary"
              disabled={guardando}
            >
              {guardando ? "Guardando..." : "Registrar camión"}
            </button>
          </div>
        </form>
      </section>

      {error && (
        <div className="admin-error" role="alert">
          {error}
        </div>
      )}

      {mensaje && (
        <div className="admin-success" role="status">
          {mensaje}
        </div>
      )}

      <section className="ra-management-table-card">
        <div className="ra-management-table-header">
          <div>
            <h3>Listado de camiones</h3>
            <p>Consulta y administra los vehículos registrados.</p>
          </div>

          <span className="ra-management-count">
            {camiones.length} registros
          </span>
        </div>

        {cargando ? (
          <div className="ra-trucks-empty">
            <p>Consultando camiones...</p>
          </div>
        ) : error && camiones.length === 0 ? (
          <div className="ra-trucks-empty">
            <h4>No fue posible cargar los camiones</h4>
            <p>Verifica la conexión e intenta nuevamente.</p>
            <button
              type="button"
              className="ra-btn ra-btn-secondary"
              onClick={() => void cargarCamiones()}
            >
              Reintentar
            </button>
          </div>
        ) : camiones.length === 0 ? (
          <div className="ra-trucks-empty">
            <div className="ra-trucks-empty-icon">
              <span>01</span>
            </div>
            <h4>No hay camiones registrados</h4>
            <p>
              Todavía no existen vehículos registrados en el sistema.
              Cuando registres uno, aparecerá en este listado.
            </p>
          </div>
        ) : (
          <div className="ra-management-table-scroll">
            <table className="ra-management-table">
              <thead>
                <tr>
                  <th>Placa</th>
                  <th>Marca</th>
                  <th>Modelo</th>
                  <th>Capacidad</th>
                  <th>Tipo de vehículo</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {camiones.map((camion) => (
                  <tr key={camion.id_camion}>
                    <td>
                      <strong>{camion.placa}</strong>
                    </td>
                    <td>{camion.marca || "—"}</td>
                    <td>{camion.modelo || "—"}</td>
                    <td>{camion.capacidad ?? "—"}</td>
                    <td>{camion.tipo_vehiculo || "—"}</td>
                    <td>
                      <span
                        className={`ra-status ra-status-${camion.estado}`}
                      >
                        {camion.estado}
                      </span>
                    </td>
                    <td>
                      <div className="ra-management-actions">
                        <button
                          type="button"
                          className="ra-btn ra-btn-secondary"
                          onClick={() => void cambiarEstado(camion)}
                        >
                          Cambiar estado
                        </button>

                        <button
                          type="button"
                          className="ra-btn ra-btn-danger"
                          onClick={() => void eliminarCamion(camion)}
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
