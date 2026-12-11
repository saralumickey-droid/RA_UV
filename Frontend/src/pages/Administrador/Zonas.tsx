import { useEffect, useState, type FormEvent } from "react";
import { apiRequest } from "../../api/api";
import "../../css/gestion.css";

type Zona = {
  id_zona: number;
  nombre: string;
  descripcion: string | null;
  localidad: string | null;
  direccion_referencia: string | null;
  poligono: string | null;
  estado: boolean;
};

type ZonasResponse = {
  success: boolean;
  zonas: Zona[];
};

type FormData = {
  nombre: string;
  descripcion: string;
  localidad: string;
  direccion_referencia: string;
};

const FORM_INICIAL: FormData = {
  nombre: "",
  descripcion: "",
  localidad: "",
  direccion_referencia: "",
};

export default function Zonas() {
  const [zonas, setZonas] = useState<Zona[]>([]);
  const [form, setForm] = useState<FormData>(FORM_INICIAL);
  const [editando, setEditando] = useState<number | null>(null);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  async function cargarZonas() {
    try {
      setError("");
      setCargando(true);

      const response = await apiRequest<ZonasResponse>("/zonas");
      setZonas(response.zonas);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible consultar las zonas."
      );
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    void cargarZonas();
  }, []);

  function actualizarCampo(campo: keyof FormData, valor: string) {
    setForm((prev) => ({
      ...prev,
      [campo]: valor,
    }));
  }

  function editarZona(zona: Zona) {
    setEditando(zona.id_zona);

    setForm({
      nombre: zona.nombre,
      descripcion: zona.descripcion || "",
      localidad: zona.localidad || "",
      direccion_referencia: zona.direccion_referencia || "",
    });

    setError("");
    setMensaje("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelarEdicion() {
    setEditando(null);
    setForm(FORM_INICIAL);
    setError("");
    setMensaje("");
  }

  async function guardarZona(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!form.nombre.trim()) {
      setError("Debes ingresar el nombre de la zona.");
      return;
    }

    try {
      setGuardando(true);
      setError("");
      setMensaje("");

      const datos = {
        nombre: form.nombre.trim(),
        descripcion: form.descripcion.trim() || null,
        localidad: form.localidad.trim() || null,
        direccion_referencia:
          form.direccion_referencia.trim() || null,
      };

      if (editando !== null) {
        await apiRequest(`/zonas/${editando}`, {
          method: "PUT",
          body: JSON.stringify(datos),
        });

        setMensaje("Zona actualizada correctamente.");
      } else {
        await apiRequest("/zonas", {
          method: "POST",
          body: JSON.stringify(datos),
        });

        setMensaje("Zona registrada correctamente.");
      }

      setForm(FORM_INICIAL);
      setEditando(null);
      await cargarZonas();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible guardar la zona."
      );
    } finally {
      setGuardando(false);
    }
  }

  async function cambiarEstado(zona: Zona) {
    try {
      setError("");
      setMensaje("");

      await apiRequest(`/zonas/${zona.id_zona}/estado`, {
        method: "PATCH",
        body: JSON.stringify({
          estado: !zona.estado,
        }),
      });

      setMensaje(
        zona.estado
          ? "Zona desactivada correctamente."
          : "Zona activada correctamente."
      );

      await cargarZonas();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible cambiar el estado de la zona."
      );
    }
  }

  async function eliminarZona(zona: Zona) {
    const confirmar = window.confirm(
      `¿Estás seguro de eliminar la zona "${zona.nombre}"? También se eliminarán sus horarios asociados.`
    );

    if (!confirmar) return;

    try {
      setError("");
      setMensaje("");

      await apiRequest(`/zonas/${zona.id_zona}`, {
        method: "DELETE",
      });

      if (editando === zona.id_zona) {
        cancelarEdicion();
      }

      setMensaje("Zona eliminada correctamente.");
      await cargarZonas();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible eliminar la zona."
      );
    }
  }

  return (
    <div className="page-container ra-management">
      <header className="ra-management-header">
        <div>
          <span className="ra-management-eyebrow">
            Administración / Cobertura
          </span>
          <h2>Gestión de zonas</h2>
          <p>
            Administra las zonas de cobertura de Rastreo Ambiental.
          </p>
        </div>

        <div className="ra-management-count">
          <strong>{zonas.length}</strong>
          <span>Zonas registradas</span>
        </div>
      </header>

      <section className="ra-management-form">
        <div className="ra-management-form-heading">
          <h3>
            {editando !== null ? "Editar zona" : "Registrar nueva zona"}
          </h3>
          <span>DATOS DE COBERTURA</span>
        </div>

        <form onSubmit={guardarZona}>
          <div className="ra-management-fields">
            <div className="ra-management-field ra-management-field-full">
              <label htmlFor="nombre-zona">Nombre de la zona</label>
              <input
                id="nombre-zona"
                placeholder="Ej. Zona Engativá Norte"
                value={form.nombre}
                maxLength={150}
                onChange={(e) =>
                  actualizarCampo("nombre", e.target.value)
                }
                required
              />
            </div>

            <div className="ra-management-field ra-management-field-full">
              <label htmlFor="descripcion-zona">Descripción</label>
              <textarea
                id="descripcion-zona"
                placeholder="Describe las características de la zona"
                value={form.descripcion}
                onChange={(e) =>
                  actualizarCampo("descripcion", e.target.value)
                }
                rows={3}
              />
            </div>

            <div className="ra-management-field">
              <label htmlFor="localidad-zona">Localidad</label>
              <input
                id="localidad-zona"
                placeholder="Ej. Engativá"
                value={form.localidad}
                onChange={(e) =>
                  actualizarCampo("localidad", e.target.value)
                }
              />
            </div>

            <div className="ra-management-field">
              <label htmlFor="direccion-zona">
                Dirección de referencia
              </label>
              <input
                id="direccion-zona"
                placeholder="Ej. Centro de Engativá"
                value={form.direccion_referencia}
                onChange={(e) =>
                  actualizarCampo(
                    "direccion_referencia",
                    e.target.value
                  )
                }
              />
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
                : editando !== null
                  ? "Guardar cambios"
                  : "Registrar zona"}
            </button>

            {editando !== null && (
              <button
                type="button"
                className="ra-btn ra-btn-secondary"
                onClick={cancelarEdicion}
                disabled={guardando}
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
            <h3>Zonas registradas</h3>
            <p>Consulta y administra las zonas de cobertura.</p>
          </div>

          <button
            type="button"
            className="ra-btn ra-btn-secondary"
            onClick={() => void cargarZonas()}
            disabled={cargando}
          >
            {cargando ? "Actualizando..." : "Actualizar"}
          </button>
        </div>

        {cargando ? (
          <div className="ra-management-empty">
            <strong>Consultando zonas...</strong>
            <span>Espera mientras se obtiene la información.</span>
          </div>
        ) : zonas.length === 0 ? (
          <div className="ra-management-empty">
            <strong>No hay zonas registradas</strong>
            <span>
              Registra una nueva zona utilizando el formulario superior.
            </span>
          </div>
        ) : (
          <div className="ra-management-table-scroll">
            <table className="ra-management-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Localidad</th>
                  <th>Dirección de referencia</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {zonas.map((zona) => (
                  <tr key={zona.id_zona}>
                    <td>{zona.id_zona}</td>
                    <td>{zona.nombre}</td>
                    <td className="ra-cell-muted">
                      {zona.localidad || "—"}
                    </td>
                    <td className="ra-cell-muted">
                      {zona.direccion_referencia || "—"}
                    </td>
                    <td>
                      <span
                        className={`ra-status ${
                          zona.estado
                            ? "ra-status-activa"
                            : "ra-status-inactiva"
                        }`}
                      >
                        {zona.estado ? "Activa" : "Inactiva"}
                      </span>
                    </td>
                    <td>
                      <div className="ra-management-row-actions">
                        <button
                          type="button"
                          className="ra-btn ra-btn-secondary"
                          onClick={() => editarZona(zona)}
                        >
                          Editar
                        </button>

                        <button
                          type="button"
                          className="ra-btn ra-btn-secondary"
                          onClick={() => void cambiarEstado(zona)}
                        >
                          {zona.estado ? "Desactivar" : "Activar"}
                        </button>

                        <button
                          type="button"
                          className="ra-btn ra-btn-danger"
                          onClick={() => void eliminarZona(zona)}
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
