import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { apiRequest } from "../../api/api";
import "../../css/gestion.css";

interface Camion {
  id_camion: number;
  placa: string;
}

interface Ruta {
  id_ruta: number;
  nombre: string;
}

interface RegistroResiduo {
  id_registro_carga: number;
  id_camion: number;
  placa: string;
  id_ruta: number | null;
  nombre_ruta: string | null;
  registrado_por: string;
  tipo_residuo: "reciclable" | "no_reciclable";
  tipo_movimiento: "recoleccion" | "descarga";
  cantidad_kg: number | string;
  observaciones: string | null;
  fecha_registro: string;
}

interface Resumen {
  total_registros: number;
  kilos_recolectados: number | string;
  kilos_descargados: number | string;
  total_recolecciones: number;
  total_descargas: number;
}

interface OpcionesResponse {
  success: boolean;
  camiones: Camion[];
  rutas: Ruta[];
}

interface RegistrosResponse {
  success: boolean;
  total: number;
  registros: RegistroResiduo[];
}

interface ResumenResponse {
  success: boolean;
  resumen: Resumen;
}

interface FormularioResiduo {
  id_camion: string;
  id_ruta: string;
  tipo_residuo: string;
  tipo_movimiento: string;
  cantidad_kg: string;
  observaciones: string;
}

const FORMULARIO_INICIAL: FormularioResiduo = {
  id_camion: "",
  id_ruta: "",
  tipo_residuo: "reciclable",
  tipo_movimiento: "recoleccion",
  cantidad_kg: "",
  observaciones: "",
};

const RESUMEN_INICIAL: Resumen = {
  total_registros: 0,
  kilos_recolectados: 0,
  kilos_descargados: 0,
  total_recolecciones: 0,
  total_descargas: 0,
};

const formatoNumero = (valor: number | string) =>
  Number(valor || 0).toLocaleString("es-CO", {
    maximumFractionDigits: 2,
  });

const formatoFecha = (fecha: string) =>
  new Date(fecha).toLocaleString("es-CO", {
    dateStyle: "medium",
    timeStyle: "short",
  });

export default function ResiduosFuncionario() {
  const [camiones, setCamiones] = useState<Camion[]>([]);
  const [rutas, setRutas] = useState<Ruta[]>([]);
  const [registros, setRegistros] = useState<RegistroResiduo[]>([]);
  const [resumen, setResumen] = useState<Resumen>(RESUMEN_INICIAL);

  const [formulario, setFormulario] =
    useState<FormularioResiduo>(FORMULARIO_INICIAL);

  const [filtroCamion, setFiltroCamion] = useState("");
  const [filtroMovimiento, setFiltroMovimiento] = useState("");
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const cargarHistorial = useCallback(async () => {
    const parametros = new URLSearchParams();

    if (filtroCamion) {
      parametros.set("id_camion", filtroCamion);
    }

    if (filtroMovimiento) {
      parametros.set("tipo_movimiento", filtroMovimiento);
    }

    if (fechaInicio) {
      parametros.set("fecha_inicio", fechaInicio);
    }

    if (fechaFin) {
      parametros.set("fecha_fin", fechaFin);
    }

    const query = parametros.toString();
    const endpoint = query
      ? `/residuos?${query}`
      : "/residuos";

    const respuesta = await apiRequest<RegistrosResponse>(endpoint);

    setRegistros(respuesta.registros);
  }, [filtroCamion, filtroMovimiento, fechaInicio, fechaFin]);

  const cargarDatos = useCallback(async () => {
    setCargando(true);
    setError("");

    try {
      const [opciones, datosResumen] = await Promise.all([
        apiRequest<OpcionesResponse>("/residuos/opciones"),
        apiRequest<ResumenResponse>("/residuos/resumen"),
      ]);

      setCamiones(opciones.camiones);
      setRutas(opciones.rutas);
      setResumen(datosResumen.resumen);

      await cargarHistorial();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible cargar la información."
      );
    } finally {
      setCargando(false);
    }
  }, [cargarHistorial]);

  useEffect(() => {
    void cargarDatos();
  }, [cargarDatos]);

  const actualizarFormulario = (
    campo: keyof FormularioResiduo,
    valor: string
  ) => {
    setFormulario((anterior) => ({
      ...anterior,
      [campo]: valor,
    }));
  };

  const registrarMovimiento = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setMensaje("");

    if (!formulario.id_camion) {
      setError("Debes seleccionar un camión.");
      return;
    }

    const cantidad = Number(formulario.cantidad_kg);

    if (!Number.isFinite(cantidad) || cantidad <= 0) {
      setError("La cantidad debe ser mayor que cero.");
      return;
    }

    setGuardando(true);

    try {
      await apiRequest("/residuos", {
        method: "POST",
        body: JSON.stringify({
          id_camion: Number(formulario.id_camion),
          id_ruta: formulario.id_ruta
            ? Number(formulario.id_ruta)
            : null,
          tipo_residuo: formulario.tipo_residuo,
          tipo_movimiento: formulario.tipo_movimiento,
          cantidad_kg: cantidad,
          observaciones: formulario.observaciones.trim() || null,
        }),
      });

      setFormulario(FORMULARIO_INICIAL);
      setMensaje("El movimiento se registró correctamente.");

      await cargarDatos();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible registrar el movimiento."
      );
    } finally {
      setGuardando(false);
    }
  };

  const limpiarFiltros = () => {
    setFiltroCamion("");
    setFiltroMovimiento("");
    setFechaInicio("");
    setFechaFin("");
  };

  return (
    <section className="ra-residuos-page">
      <div className="ra-residuos-heading">
        <div>
          <span className="ra-residuos-eyebrow">
            RASTREO AMBIENTAL / FUNCIONARIO
          </span>

          <h2>Gestión de residuos</h2>

          <p>
            Registra los movimientos de residuos y consulta el historial
            de recolección y descarga de los vehículos.
          </p>
        </div>

        <button
          type="button"
          className="ra-residuos-refresh"
          onClick={() => void cargarDatos()}
          disabled={cargando}
        >
          Actualizar información
        </button>
      </div>

      {error && (
        <div className="ra-residuos-alert ra-residuos-alert-error">
          {error}
        </div>
      )}

      {mensaje && (
        <div className="ra-residuos-alert ra-residuos-alert-success">
          {mensaje}
        </div>
      )}

      <div className="ra-residuos-stats">
        <article className="ra-residuos-stat">
          <span>Total de movimientos</span>
          <strong>
            {cargando ? "—" : formatoNumero(resumen.total_registros)}
          </strong>
          <small>Registros almacenados</small>
        </article>

        <article className="ra-residuos-stat">
          <span>Kilos recolectados</span>
          <strong>
            {cargando ? "—" : formatoNumero(resumen.kilos_recolectados)}
            <small> kg</small>
          </strong>
          <small>Movimientos de recolección</small>
        </article>

        <article className="ra-residuos-stat">
          <span>Kilos descargados</span>
          <strong>
            {cargando ? "—" : formatoNumero(resumen.kilos_descargados)}
            <small> kg</small>
          </strong>
          <small>Movimientos de descarga</small>
        </article>

        <article className="ra-residuos-stat">
          <span>Operaciones realizadas</span>
          <strong>
            {cargando
              ? "—"
              : formatoNumero(
                  resumen.total_recolecciones + resumen.total_descargas
                )}
          </strong>
          <small>
            {formatoNumero(resumen.total_recolecciones)} recolecciones ·{" "}
            {formatoNumero(resumen.total_descargas)} descargas
          </small>
        </article>
      </div>

      <div className="ra-residuos-content">
        <section className="ra-residuos-card">
          <div className="ra-residuos-card-heading">
            <div>
              <span className="ra-residuos-section-label">
                NUEVO REGISTRO
              </span>
              <h3>Registrar movimiento</h3>
              <p>
                Ingresa los datos de la operación realizada.
              </p>
            </div>
          </div>

          <form
            className="ra-residuos-form"
            onSubmit={registrarMovimiento}
          >
            <div className="ra-residuos-field">
              <label htmlFor="residuo-camion">Camión</label>
              <select
                id="residuo-camion"
                value={formulario.id_camion}
                onChange={(e) =>
                  actualizarFormulario("id_camion", e.target.value)
                }
                required
              >
                <option value="">Seleccionar camión</option>
                {camiones.map((camion) => (
                  <option
                    key={camion.id_camion}
                    value={camion.id_camion}
                  >
                    {camion.placa}
                  </option>
                ))}
              </select>
            </div>

            <div className="ra-residuos-field">
              <label htmlFor="residuo-ruta">Ruta (opcional)</label>
              <select
                id="residuo-ruta"
                value={formulario.id_ruta}
                onChange={(e) =>
                  actualizarFormulario("id_ruta", e.target.value)
                }
              >
                <option value="">Sin ruta asignada</option>
                {rutas.map((ruta) => (
                  <option
                    key={ruta.id_ruta}
                    value={ruta.id_ruta}
                  >
                    {ruta.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div className="ra-residuos-field">
              <label htmlFor="residuo-movimiento">Tipo de movimiento</label>
              <select
                id="residuo-movimiento"
                value={formulario.tipo_movimiento}
                onChange={(e) =>
                  actualizarFormulario("tipo_movimiento", e.target.value)
                }
                required
              >
                <option value="recoleccion">Recolección</option>
                <option value="descarga">Descarga</option>
              </select>
            </div>

            <div className="ra-residuos-field">
              <label htmlFor="residuo-tipo">Tipo de residuo</label>
              <select
                id="residuo-tipo"
                value={formulario.tipo_residuo}
                onChange={(e) =>
                  actualizarFormulario("tipo_residuo", e.target.value)
                }
                required
              >
                <option value="reciclable">Reciclable</option>
                <option value="no_reciclable">No reciclable</option>
              </select>
            </div>

            <div className="ra-residuos-field">
              <label htmlFor="residuo-cantidad">Cantidad en kilogramos</label>
              <input
                id="residuo-cantidad"
                type="number"
                min="0.01"
                step="0.01"
                placeholder="Ej. 125.50"
                value={formulario.cantidad_kg}
                onChange={(e) =>
                  actualizarFormulario("cantidad_kg", e.target.value)
                }
                required
              />
            </div>

            <div className="ra-residuos-field ra-residuos-field-full">
              <label htmlFor="residuo-observaciones">
                Observaciones
              </label>
              <textarea
                id="residuo-observaciones"
                rows={3}
                maxLength={1000}
                placeholder="Describe alguna novedad de la operación..."
                value={formulario.observaciones}
                onChange={(e) =>
                  actualizarFormulario("observaciones", e.target.value)
                }
              />
            </div>

            <div className="ra-residuos-form-footer">
              <span>El registro quedará asociado a tu usuario.</span>

              <button
                type="submit"
                disabled={guardando || camiones.length === 0}
              >
                {guardando ? "Guardando..." : "Guardar movimiento"}
              </button>
            </div>
          </form>

          {camiones.length === 0 && !cargando && (
            <p className="ra-residuos-empty-note">
              No hay camiones activos disponibles para registrar movimientos.
            </p>
          )}
        </section>

        <section className="ra-residuos-card ra-residuos-history">
          <div className="ra-residuos-card-heading">
            <div>
              <span className="ra-residuos-section-label">
                CONTROL OPERATIVO
              </span>
              <h3>Historial de movimientos</h3>
              <p>
                Consulta los registros almacenados en el sistema.
              </p>
            </div>

            <span className="ra-residuos-count">
              {registros.length} registros
            </span>
          </div>

          <div className="ra-residuos-filters">
            <div className="ra-residuos-field">
              <label htmlFor="filtro-camion">Camión</label>
              <select
                id="filtro-camion"
                value={filtroCamion}
                onChange={(e) => setFiltroCamion(e.target.value)}
              >
                <option value="">Todos los camiones</option>
                {camiones.map((camion) => (
                  <option
                    key={camion.id_camion}
                    value={camion.id_camion}
                  >
                    {camion.placa}
                  </option>
                ))}
              </select>
            </div>

            <div className="ra-residuos-field">
              <label htmlFor="filtro-movimiento">Movimiento</label>
              <select
                id="filtro-movimiento"
                value={filtroMovimiento}
                onChange={(e) => setFiltroMovimiento(e.target.value)}
              >
                <option value="">Todos</option>
                <option value="recoleccion">Recolección</option>
                <option value="descarga">Descarga</option>
              </select>
            </div>

            <div className="ra-residuos-field">
              <label htmlFor="filtro-inicio">Desde</label>
              <input
                id="filtro-inicio"
                type="date"
                value={fechaInicio}
                onChange={(e) => setFechaInicio(e.target.value)}
              />
            </div>

            <div className="ra-residuos-field">
              <label htmlFor="filtro-fin">Hasta</label>
              <input
                id="filtro-fin"
                type="date"
                value={fechaFin}
                onChange={(e) => setFechaFin(e.target.value)}
              />
            </div>

            <button
              type="button"
              className="ra-residuos-clear"
              onClick={limpiarFiltros}
            >
              Limpiar filtros
            </button>
          </div>

          <div className="ra-residuos-table-wrapper">
            <table className="ra-residuos-table">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Camión</th>
                  <th>Ruta</th>
                  <th>Movimiento</th>
                  <th>Residuo</th>
                  <th>Cantidad</th>
                  <th>Registrado por</th>
                </tr>
              </thead>

              <tbody>
                {registros.map((registro) => (
                  <tr key={registro.id_registro_carga}>
                    <td>{formatoFecha(registro.fecha_registro)}</td>
                    <td>{registro.placa}</td>
                    <td>{registro.nombre_ruta || "Sin ruta"}</td>
                    <td>
                      <span
                        className={`ra-residuos-tag ${
                          registro.tipo_movimiento === "recoleccion"
                            ? "ra-residuos-tag-collection"
                            : "ra-residuos-tag-discharge"
                        }`}
                      >
                        {registro.tipo_movimiento === "recoleccion"
                          ? "Recolección"
                          : "Descarga"}
                      </span>
                    </td>
                    <td>
                      {registro.tipo_residuo === "reciclable"
                        ? "Reciclable"
                        : "No reciclable"}
                    </td>
                    <td className="ra-residuos-quantity">
                      {formatoNumero(registro.cantidad_kg)} kg
                    </td>
                    <td>{registro.registrado_por}</td>
                  </tr>
                ))}

                {!cargando && registros.length === 0 && (
                  <tr>
                    <td colSpan={7} className="ra-residuos-empty">
                      No se encontraron movimientos con los filtros seleccionados.
                    </td>
                  </tr>
                )}

                {cargando && (
                  <tr>
                    <td colSpan={7} className="ra-residuos-empty">
                      Cargando información...
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </section>
  );
}
