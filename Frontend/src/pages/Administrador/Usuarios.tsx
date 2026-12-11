import { useEffect, useState } from "react";
import { apiRequest } from "../../api/api";
import "../../css/gestion.css";

type Usuario = {
  id_usuario: number;
  nombre: string;
  apellido: string;
  correo: string;
  telefono: string | null;
  direccion: string | null;
  tipo_usuario: string;
  fecha_registro: string | null;
};

type UsuariosResponse = {
  success: boolean;
  total: number;
  usuarios: Usuario[];
};

type FormularioUsuario = {
  nombre: string;
  apellido: string;
  correo: string;
  telefono: string;
  direccion: string;
};

const FORM_INICIAL: FormularioUsuario = {
  nombre: "",
  apellido: "",
  correo: "",
  telefono: "",
  direccion: "",
};

const FORMATEAR_FECHA = (fecha: string | null) => {
  if (!fecha) return "—";

  const valor = new Date(fecha);

  if (Number.isNaN(valor.getTime())) return "—";

  return valor.toLocaleDateString("es-CO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [form, setForm] = useState<FormularioUsuario>(FORM_INICIAL);
  const [editando, setEditando] = useState<number | null>(null);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [eliminando, setEliminando] = useState<number | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const [filtroTipo, setFiltroTipo] = useState("todos");
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  async function cargarUsuarios() {
    try {
      setError("");

      const response = await apiRequest<UsuariosResponse>("/usuarios");

      setUsuarios(response.usuarios);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible consultar los usuarios."
      );
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    void cargarUsuarios();
  }, []);

  function actualizarCampo(
    campo: keyof FormularioUsuario,
    valor: string
  ) {
    setForm((prev) => ({
      ...prev,
      [campo]: valor,
    }));
  }

  function editarUsuario(usuario: Usuario) {
    setEditando(usuario.id_usuario);

    setForm({
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      correo: usuario.correo,
      telefono: usuario.telefono || "",
      direccion: usuario.direccion || "",
    });

    setError("");
    setMensaje("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelarEdicion() {
    setEditando(null);
    setForm(FORM_INICIAL);
    setError("");
  }

  async function guardarUsuario(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (form.nombre.trim().length < 2) {
      setError("El nombre debe tener al menos 2 caracteres.");
      return;
    }

    if (form.apellido.trim().length < 2) {
      setError("El apellido debe tener al menos 2 caracteres.");
      return;
    }

    try {
      setGuardando(true);
      setError("");
      setMensaje("");

      const datos = {
        nombre: form.nombre.trim(),
        apellido: form.apellido.trim(),
        correo: form.correo.trim(),
        telefono: form.telefono.trim() || null,
        direccion: form.direccion.trim() || null,
      };

      await apiRequest(`/usuarios/${editando}`, {
        method: "PUT",
        body: JSON.stringify(datos),
      });

      setEditando(null);
      setForm(FORM_INICIAL);
      setMensaje("Usuario actualizado correctamente.");

      await cargarUsuarios();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible actualizar el usuario."
      );
    } finally {
      setGuardando(false);
    }
  }

  async function eliminarUsuario(usuario: Usuario) {
    const confirmar = window.confirm(
      `¿Estás seguro de eliminar a ${usuario.nombre} ${usuario.apellido}? Esta operación puede estar bloqueada si tiene registros históricos o protecciones administrativas.`
    );

    if (!confirmar) return;

    try {
      setEliminando(usuario.id_usuario);
      setError("");
      setMensaje("");

      await apiRequest(`/usuarios/${usuario.id_usuario}`, {
        method: "DELETE",
      });

      if (editando === usuario.id_usuario) {
        cancelarEdicion();
      }

      setMensaje("Usuario eliminado correctamente.");

      await cargarUsuarios();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible eliminar el usuario."
      );
    } finally {
      setEliminando(null);
    }
  }

  const usuariosFiltrados = usuarios.filter((usuario) => {
    const termino = busqueda.toLowerCase().trim();

    const coincideBusqueda =
      `${usuario.nombre} ${usuario.apellido} ${usuario.correo}`
        .toLowerCase()
        .includes(termino);

    const coincideTipo =
      filtroTipo === "todos" || usuario.tipo_usuario === filtroTipo;

    return coincideBusqueda && coincideTipo;
  });

  return (
    <main className="ra-management">
      <header className="ra-management-header">
        <div>
          <span className="ra-management-eyebrow">
            ADMINISTRACIÓN / CONTROL DE ACCESOS
          </span>
          <h1>Gestión de usuarios</h1>
          <p>
            Consulta y administra la información de las cuentas registradas
            en Rastreo Ambiental.
          </p>
        </div>

        <div className="ra-management-count">
          {usuarios.length} usuarios registrados
        </div>
      </header>

      {editando !== null && (
        <section className="ra-management-form">
          <div className="ra-management-section-title">
            <div>
              <span>EDICIÓN DE REGISTRO</span>
              <h2>Actualizar usuario</h2>
              <p>Modifica los datos personales y de contacto.</p>
            </div>
          </div>

          <form onSubmit={guardarUsuario}>
            <div className="ra-management-fields">
              <label className="ra-management-field">
                Nombre *
                <input
                  type="text"
                  value={form.nombre}
                  maxLength={100}
                  minLength={2}
                  required
                  onChange={(e) =>
                    actualizarCampo("nombre", e.target.value)
                  }
                />
              </label>

              <label className="ra-management-field">
                Apellido *
                <input
                  type="text"
                  value={form.apellido}
                  maxLength={100}
                  minLength={2}
                  required
                  onChange={(e) =>
                    actualizarCampo("apellido", e.target.value)
                  }
                />
              </label>

              <label className="ra-management-field">
                Correo electrónico *
                <input
                  type="email"
                  value={form.correo}
                  maxLength={150}
                  required
                  onChange={(e) =>
                    actualizarCampo("correo", e.target.value)
                  }
                />
              </label>

              <label className="ra-management-field">
                Teléfono
                <input
                  type="tel"
                  value={form.telefono}
                  maxLength={30}
                  onChange={(e) =>
                    actualizarCampo("telefono", e.target.value)
                  }
                />
              </label>

              <label className="ra-management-field ra-user-address">
                Dirección
                <input
                  type="text"
                  value={form.direccion}
                  maxLength={255}
                  onChange={(e) =>
                    actualizarCampo("direccion", e.target.value)
                  }
                />
              </label>
            </div>

            <div className="ra-management-form-actions">
              <button
                type="submit"
                className="ra-btn ra-btn-primary"
                disabled={guardando}
              >
                {guardando ? "Guardando..." : "Guardar cambios"}
              </button>

              <button
                type="button"
                className="ra-btn ra-btn-secondary"
                onClick={cancelarEdicion}
                disabled={guardando}
              >
                Cancelar
              </button>
            </div>
          </form>
        </section>
      )}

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
            <h3>Usuarios registrados</h3>
            <p>Información obtenida directamente de la base de datos.</p>
          </div>

          <span className="ra-management-count">
            {usuariosFiltrados.length} resultados
          </span>
        </div>

        <div className="ra-users-filters">
          <input
            type="search"
            placeholder="Buscar por nombre o correo..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            aria-label="Buscar usuarios"
          />

          <select
            value={filtroTipo}
            onChange={(e) => setFiltroTipo(e.target.value)}
            aria-label="Filtrar por tipo de usuario"
          >
            <option value="todos">Todos los roles</option>
            <option value="administrador">Administradores</option>
            <option value="ciudadano">Ciudadanos</option>
            <option value="funcionario">Funcionarios</option>
            <option value="conductor">Conductores</option>
          </select>

          <button
            type="button"
            className="ra-btn ra-btn-secondary"
            onClick={() => {
              setBusqueda("");
              setFiltroTipo("todos");
            }}
          >
            Limpiar filtros
          </button>
        </div>

        {cargando ? (
          <div className="ra-users-empty">
            <p>Consultando usuarios...</p>
          </div>
        ) : usuariosFiltrados.length === 0 ? (
          <div className="ra-users-empty">
            <h4>
              {usuarios.length === 0
                ? "No hay usuarios registrados"
                : "No se encontraron resultados"}
            </h4>
            <p>
              {usuarios.length === 0
                ? "Los usuarios registrados aparecerán aquí."
                : "Prueba con otro nombre, correo o tipo de usuario."}
            </p>
          </div>
        ) : (
          <div className="ra-management-table-scroll">
            <table className="ra-management-table ra-users-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Usuario</th>
                  <th>Correo</th>
                  <th>Teléfono</th>
                  <th>Rol</th>
                  <th>Registro</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {usuariosFiltrados.map((usuario) => (
                  <tr key={usuario.id_usuario}>
                    <td>#{usuario.id_usuario}</td>

                    <td>
                      <div className="ra-user-name">
                        <strong>
                          {usuario.nombre} {usuario.apellido}
                        </strong>
                        <span>
                          {usuario.direccion || "Sin dirección registrada"}
                        </span>
                      </div>
                    </td>

                    <td>{usuario.correo}</td>
                    <td>{usuario.telefono || "—"}</td>

                    <td>
                      <span
                        className={`ra-user-role ra-user-role-${usuario.tipo_usuario}`}
                      >
                        {usuario.tipo_usuario}
                      </span>
                    </td>

                    <td>{FORMATEAR_FECHA(usuario.fecha_registro)}</td>

                    <td>
                      <div className="ra-management-actions">
                        <button
                          type="button"
                          className="ra-btn ra-btn-secondary"
                          onClick={() => editarUsuario(usuario)}
                        >
                          Editar
                        </button>

                        <button
                          type="button"
                          className="ra-btn ra-btn-danger"
                          onClick={() => eliminarUsuario(usuario)}
                          disabled={eliminando === usuario.id_usuario}
                        >
                          {eliminando === usuario.id_usuario
                            ? "Eliminando..."
                            : "Eliminar"}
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
    </main>
  );
}
