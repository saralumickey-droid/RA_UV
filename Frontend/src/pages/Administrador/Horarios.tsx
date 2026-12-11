import { useEffect, useState } from "react";
import { apiRequest } from "../../api/api";
import "../../css/gestion.css";

type Ruta = {
  id_ruta: number;
  nombre: string;
};

type Zona = {
  id_zona: number;
  nombre: string;
  localidad: string | null;
};

type Horario = {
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
};

type OpcionesResponse = {
  success: boolean;
  rutas: Ruta[];
  zonas: Zona[];
};

type HorariosResponse = {
  success: boolean;
  horarios: Horario[];
};

type FormData = {
  id_ruta: string;
  id_zona: string;
  dia_semana: string;
  hora_inicio: string;
  hora_fin: string;
};

const FORM_INICIAL: FormData = {
  id_ruta: "",
  id_zona: "",
  dia_semana: "lunes",
  hora_inicio: "",
  hora_fin: "",
};

const DIAS = [
  { valor: "lunes", etiqueta: "Lunes" },
  { valor: "martes", etiqueta: "Martes" },
  { valor: "miercoles", etiqueta: "Miércoles" },
  { valor: "jueves", etiqueta: "Jueves" },
  { valor: "viernes", etiqueta: "Viernes" },
  { valor: "sabado", etiqueta: "Sábado" },
  { valor: "domingo", etiqueta: "Domingo" },
];

export default function Horarios() {
  const [horarios, setHorarios] = useState<Horario[]>([]);
  const [rutas, setRutas] = useState<Ruta[]>([]);
  const [zonas, setZonas] = useState<Zona[]>([]);
  const [form, setForm] = useState<FormData>(FORM_INICIAL);
  const [idEdicion, setIdEdicion] = useState<number | null>(null);

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  async function cargarOpciones() {
    const response = await apiRequest<OpcionesResponse>(
      "/horarios/opciones"
    );

    setRutas(response.rutas);
    setZonas(response.zonas);
  }

  async function cargarHorarios() {
    const response = await apiRequest<HorariosResponse>("/horarios");
    setHorarios(response.horarios);
  }

  async function cargarDatosIniciales() {
    try {
      setCargando(true);
      setError("");

      await Promise.all([cargarOpciones(), cargarHorarios()]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible cargar los datos."
      );
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    void cargarDatosIniciales();
  }, []);

  function actualizarCampo(campo: keyof FormData, valor: string) {
    setForm((prev) => ({
      ...prev,
      [campo]: valor,
    }));
  }

  function limpiarFormulario() {
    setForm(FORM_INICIAL);
    setIdEdicion(null);
  }

  async function guardarHorario(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!form.id_ruta || !form.id_zona) {
      setError("Debes seleccionar una ruta y una zona.");
      return;
    }

    if (!form.hora_inicio || !form.hora_fin) {
      setError("Debes ingresar las dos horas.");
      return;
    }

    if (form.hora_fin <= form.hora_inicio) {
      setError(
        "La hora de finalización debe ser posterior a la de inicio."
      );
      return;
    }

    try {
      setGuardando(true);
      setError("");
      setMensaje("");

      const datos = {
        id_ruta: Number(form.id_ruta),
        id_zona: Number(form.id_zona),
        dia_semana: form.dia_semana,
        hora_inicio: form.hora_inicio,
        hora_fin: form.hora_fin,
      };

      let mensajeExito: string;

      if (idEdicion !== null) {
        await apiRequest(`/horarios/${idEdicion}`, {
          method: "PUT",
          body: JSON.stringify(datos),
        });

        mensajeExito = "Horario actualizado correctamente.";
      } else {
        await apiRequest("/horarios", {
          method: "POST",
          body: JSON.stringify(datos),
        });

        mensajeExito = "Horario registrado correctamente.";
      }

      limpiarFormulario();
      setMensaje(mensajeExito);
      await cargarHorarios();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible guardar el horario."
      );
    } finally {
      setGuardando(false);
    }
  }

  function editarHorario(horario: Horario) {
    setIdEdicion(horario.id_horario);

    setForm({
      id_ruta: String(horario.id_ruta),
      id_zona: String(horario.id_zona),
      dia_semana: horario.dia_semana,
      hora_inicio: horario.hora_inicio.slice(0, 5),
      hora_fin: horario.hora_fin.slice(0, 5),
    });

    setError("");
    setMensaje("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function cambiarEstado(horario: Horario) {
    try {
      setError("");
      setMensaje("");

      await apiRequest(`/horarios/${horario.id_horario}/estado`, {
        method: "PATCH",
        body: JSON.stringify({
          estado: !horario.estado,
        }),
      });

      setMensaje(
        horario.estado
          ? "Horario desactivado correctamente."
          : "Horario activado correctamente."
      );

      await cargarHorarios();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible cambiar el estado."
      );
    }
  }

  async function eliminarHorario(horario: Horario) {
    const confirmar = window.confirm(
      `¿Estás seguro de eliminar el horario de ${horario.nombre_ruta} para ${horario.nombre_zona}?`
    );

    if (!confirmar) return;

    try {
      setError("");
      setMensaje("");

      await apiRequest(`/horarios/${horario.id_horario}`, {
        method: "DELETE",
      });

      if (idEdicion === horario.id_horario) {
        limpiarFormulario();
      }

      setMensaje("Horario eliminado correctamente.");
      await cargarHorarios();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible eliminar el horario."
      );
    }
  }

  return (
    <div className="ra-management">
      <div className="ra-management-header">
        <div>
          <span className="ra-management-eyebrow">
            ADMINISTRACIÓN / PROGRAMACIÓN
          </span>
          <h2>Gestión de horarios</h2>
          <p>
            Administra los días y horarios de recolección asociados
            a las rutas y zonas registradas.
          </p>
        </div>

        <div className="ra-management-count">
          {horarios.length} horarios
        </div>
      </div>

      <section className="ra-management-form">
        <div className="ra-management-section-title">
          <div>
            <h3>
              {idEdicion !== null
                ? "Editar horario"
                : "Registrar nuevo horario"}
            </h3>
            <p>
              Configura la programación de recolección para cada ruta y zona.
            </p>
          </div>
        </div>

        <form onSubmit={guardarHorario}>
          <div className="ra-management-fields">
            <div className="ra-management-field">
              <label htmlFor="id_ruta">Ruta *</label>
              <select
                id="id_ruta"
                value={form.id_ruta}
                onChange={(e) =>
                  actualizarCampo("id_ruta", e.target.value)
                }
                required
              >
                <option value="">Seleccionar ruta</option>
                {rutas.map((ruta) => (
                  <option key={ruta.id_ruta} value={ruta.id_ruta}>
                    {ruta.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div className="ra-management-field">
              <label htmlFor="id_zona">Zona *</label>
              <select
                id="id_zona"
                value={form.id_zona}
                onChange={(e) =>
                  actualizarCampo("id_zona", e.target.value)
                }
                required
              >
                <option value="">Seleccionar zona</option>
                {zonas.map((zona) => (
                  <option key={zona.id_zona} value={zona.id_zona}>
                    {zona.nombre}
                    {zona.localidad ? ` - ${zona.localidad}` : ""}
                  </option>
                ))}
              </select>
            </div>

            <div className="ra-management-field">
              <label htmlFor="dia_semana">Día de recolección *</label>
              <select
                id="dia_semana"
                value={form.dia_semana}
                onChange={(e) =>
                  actualizarCampo("dia_semana", e.target.value)
                }
                required
              >
                {DIAS.map((dia) => (
                  <option key={dia.valor} value={dia.valor}>
                    {dia.etiqueta}
                  </option>
                ))}
              </select>
            </div>

            <div className="ra-management-field">
              <label htmlFor="hora_inicio">Hora de inicio *</label>
              <input
                id="hora_inicio"
                type="time"
                value={form.hora_inicio}
                onChange={(e) =>
                  actualizarCampo("hora_inicio", e.target.value)
                }
                required
              />
            </div>

            <div className="ra-management-field">
              <label htmlFor="hora_fin">Hora de finalización *</label>
              <input
                id="hora_fin"
                type="time"
                value={form.hora_fin}
                onChange={(e) =>
                  actualizarCampo("hora_fin", e.target.value)
                }
                required
              />
            </div>
          </div>

          <div className="ra-management-actions">
            <button
              type="submit"
              className="ra-btn ra-btn-primary"
              disabled={
                guardando || rutas.length === 0 || zonas.length === 0
              }
            >
              {guardando
                ? "Guardando..."
                : idEdicion !== null
                  ? "Guardar cambios"
                  : "Registrar horario"}
            </button>

            {idEdicion !== null && (
              <button
                type="button"
                className="ra-btn ra-btn-secondary"
                onClick={limpiarFormulario}
                disabled={guardando}
              >
                Cancelar edición
              </button>
            )}
          </div>
        </form>

        {rutas.length === 0 && (
          <div className="admin-error">
            No hay rutas activas registradas. Debes registrar una ruta primero.
          </div>
        )}

        {zonas.length === 0 && (
          <div className="admin-error">
            No hay zonas activas registradas. Debes registrar una zona primero.
          </div>
        )}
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
            <h3>Listado de horarios</h3>
            <p>
              Consulta y administra la programación de recolección.
            </p>
          </div>

          <span className="ra-management-count">
            {horarios.length} registros
          </span>
        </div>

        {cargando ? (
          <div className="ra-schedules-empty">
            <p>Consultando horarios...</p>
          </div>
        ) : error && horarios.length === 0 ? (
          <div className="ra-schedules-empty">
            <h4>No fue posible cargar los horarios</h4>
            <p>Verifica la conexión e intenta nuevamente.</p>
            <button
              type="button"
              className="ra-btn ra-btn-secondary"
              onClick={() => void cargarDatosIniciales()}
            >
              Reintentar
            </button>
          </div>
        ) : horarios.length === 0 ? (
          <div className="ra-schedules-empty">
            <div className="ra-schedules-empty-icon">
              <span>02</span>
            </div>
            <h4>No hay horarios registrados</h4>
            <p>
              Todavía no existen horarios de recolección.
              Registra uno para comenzar a organizar la programación.
            </p>
          </div>
        ) : (
          <div className="ra-management-table-scroll">
            <table className="ra-management-table">
              <thead>
                <tr>
                  <th>Ruta</th>
                  <th>Zona</th>
                  <th>Día</th>
                  <th>Hora de inicio</th>
                  <th>Hora de finalización</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {horarios.map((horario) => (
                  <tr key={horario.id_horario}>
                    <td>
                      <strong>{horario.nombre_ruta}</strong>
                    </td>
                    <td>
                      {horario.nombre_zona}
                      {horario.localidad
                        ? ` - ${horario.localidad}`
                        : ""}
                    </td>
                    <td>
                      {DIAS.find(
                        (dia) => dia.valor === horario.dia_semana
                      )?.etiqueta || horario.dia_semana}
                    </td>
                    <td>{horario.hora_inicio.slice(0, 5)}</td>
                    <td>{horario.hora_fin.slice(0, 5)}</td>
                    <td>
                      <span
                        className={`ra-status ${
                          horario.estado
                            ? "ra-status-activa"
                            : "ra-status-inactiva"
                        }`}
                      >
                        {horario.estado ? "Activo" : "Inactivo"}
                      </span>
                    </td>
                    <td>
                      <div className="ra-management-actions">
                        <button
                          type="button"
                          className="ra-btn ra-btn-secondary"
                          onClick={() => editarHorario(horario)}
                        >
                          Editar
                        </button>

                        <button
                          type="button"
                          className="ra-btn ra-btn-secondary"
                          onClick={() => void cambiarEstado(horario)}
                        >
                          {horario.estado ? "Desactivar" : "Activar"}
                        </button>

                        <button
                          type="button"
                          className="ra-btn ra-btn-danger"
                          onClick={() => void eliminarHorario(horario)}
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
