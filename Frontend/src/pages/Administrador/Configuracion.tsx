import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../../api/api";

type ClaveConfiguracion =
  | "modo_mantenimiento"
  | "tiempo_actualizacion_gps"
  | "frecuencia_notificaciones"
  | "modulo_mapa"
  | "modulo_reportes"
  | "modulo_notificaciones";

interface Configuracion {
  id_configuracion: number;
  clave: ClaveConfiguracion;
  valor: string;
  descripcion: string | null;
  categoria: string;
  fecha_actualizacion: string;
  actualizado_por: number | null;
}

interface ConfiguracionesResponse {
  success: boolean;
  message: string;
  data: Configuracion[];
}

interface ConfiguracionResponse {
  success: boolean;
  message: string;
  data: Configuracion;
}

type ValoresConfiguracion = Record<ClaveConfiguracion, string>;

const VALORES_INICIALES: ValoresConfiguracion = {
  modo_mantenimiento: "false",
  tiempo_actualizacion_gps: "30",
  frecuencia_notificaciones: "inmediata",
  modulo_mapa: "true",
  modulo_reportes: "true",
  modulo_notificaciones: "true",
};

export default function Configuracion() {
  const [valores, setValores] =
    useState<ValoresConfiguracion>(VALORES_INICIALES);

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] =
    useState<ClaveConfiguracion | null>(null);

  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  useEffect(() => {
    let activo = true;

    async function cargarConfiguraciones() {
      try {
        setCargando(true);
        setError("");

        const respuesta =
          await apiRequest<ConfiguracionesResponse>(
            "/configuracion"
          );

        const valoresCargados = { ...VALORES_INICIALES };

        respuesta.data.forEach((configuracion) => {
          valoresCargados[configuracion.clave] =
            configuracion.valor;
        });

        if (activo) {
          setValores(valoresCargados);
        }
      } catch (err) {
        if (activo) {
          setError(
            err instanceof Error
              ? err.message
              : "No fue posible cargar las configuraciones."
          );
        }
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    }

    cargarConfiguraciones();

    return () => {
      activo = false;
    };
  }, []);

  function cambiarValor(
    clave: ClaveConfiguracion,
    valor: string
  ) {
    setValores((actuales) => ({
      ...actuales,
      [clave]: valor,
    }));

    setMensaje("");
    setError("");
  }

  async function guardarConfiguracion(
    clave: ClaveConfiguracion
  ) {
    try {
      setGuardando(clave);
      setMensaje("");
      setError("");

      const respuesta =
        await apiRequest<ConfiguracionResponse>(
          `/configuracion/${clave}`,
          {
            method: "PUT",
            body: JSON.stringify({
              valor: valores[clave],
            }),
          }
        );

      setValores((actuales) => ({
        ...actuales,
        [clave]: respuesta.data.valor,
      }));

      setMensaje(respuesta.message);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible guardar la configuración."
      );
    } finally {
      setGuardando(null);
    }
  }

  if (cargando) {
    return (
      <div className="configuracion-page">
        <Link
          to="/administrador/dashboard"
          className="ra-back-link"
        >
          Volver
        </Link>

        <p className="configuracion-feedback">
          Cargando configuraciones del sistema...
        </p>
      </div>
    );
  }

  return (
    <div className="configuracion-page">
      <div className="configuracion-header">
        <div>
          <h1>Configuración del sistema</h1>
          <p>
            Administra los parámetros generales y las opciones
            operativas de Rastreo Ambiental.
          </p>
        </div>

        <Link
          to="/administrador/dashboard"
          className="ra-back-link"
        >
          Volver al panel
        </Link>
      </div>

      {mensaje && (
        <div className="configuracion-feedback success">
          {mensaje}
        </div>
      )}

      {error && (
        <div className="configuracion-feedback error">
          {error}
        </div>
      )}

      <section className="configuracion-card">
        <div className="configuracion-card-header">
          <div>
            <h3>Parámetros generales</h3>
            <p>
              Ajustes relacionados con el funcionamiento del
              sistema.
            </p>
          </div>
        </div>

        <div className="configuracion-card-body">
          <div className="configuracion-option">
            <div className="configuracion-option-info">
              <strong>Modo de mantenimiento</strong>
              <span>
                Permite registrar si el sistema se encuentra
                en mantenimiento.
              </span>
            </div>

            <span
              className={`configuracion-status ${
                valores.modo_mantenimiento === "true"
                  ? ""
                  : "inactivo"
              }`}
            >
              {valores.modo_mantenimiento === "true"
                ? "Activado"
                : "Desactivado"}
            </span>
          </div>

          <div className="configuracion-field">
            <label htmlFor="modo-mantenimiento">
              Estado del mantenimiento
            </label>

            <select
              id="modo-mantenimiento"
              value={valores.modo_mantenimiento}
              onChange={(e) =>
                cambiarValor(
                  "modo_mantenimiento",
                  e.target.value
                )
              }
            >
              <option value="false">Desactivado</option>
              <option value="true">Activado</option>
            </select>
          </div>

          <button
            className="configuracion-save"
            onClick={() =>
              guardarConfiguracion("modo_mantenimiento")
            }
            disabled={guardando !== null}
          >
            {guardando === "modo_mantenimiento"
              ? "Guardando..."
              : "Guardar mantenimiento"}
          </button>
        </div>
      </section>

      <section className="configuracion-card">
        <div className="configuracion-card-header">
          <div>
            <h3>Seguimiento GPS</h3>
            <p>
              Define el intervalo de actualización de la
              ubicación reportada.
            </p>
          </div>
        </div>

        <div className="configuracion-card-body">
          <div className="configuracion-field">
            <label htmlFor="tiempo-gps">
              Intervalo de actualización (segundos)
            </label>

            <input
              id="tiempo-gps"
              type="number"
              min="5"
              max="3600"
              step="1"
              value={valores.tiempo_actualizacion_gps}
              onChange={(e) =>
                cambiarValor(
                  "tiempo_actualizacion_gps",
                  e.target.value
                )
              }
            />

            <span className="configuracion-option-info">
              El valor permitido está entre 5 y 3600 segundos.
            </span>
          </div>

          <button
            className="configuracion-save"
            onClick={() =>
              guardarConfiguracion("tiempo_actualizacion_gps")
            }
            disabled={guardando !== null}
          >
            {guardando === "tiempo_actualizacion_gps"
              ? "Guardando..."
              : "Guardar intervalo GPS"}
          </button>
        </div>
      </section>

      <section className="configuracion-card">
        <div className="configuracion-card-header">
          <div>
            <h3>Notificaciones</h3>
            <p>
              Configura la frecuencia de envío registrada para
              las notificaciones.
            </p>
          </div>
        </div>

        <div className="configuracion-card-body">
          <div className="configuracion-field">
            <label htmlFor="frecuencia-notificaciones">
              Frecuencia de notificaciones
            </label>

            <select
              id="frecuencia-notificaciones"
              value={valores.frecuencia_notificaciones}
              onChange={(e) =>
                cambiarValor(
                  "frecuencia_notificaciones",
                  e.target.value
                )
              }
            >
              <option value="inmediata">Inmediata</option>
              <option value="5_minutos">Cada 5 minutos</option>
              <option value="1_hora">Cada hora</option>
            </select>
          </div>

          <button
            className="configuracion-save"
            onClick={() =>
              guardarConfiguracion(
                "frecuencia_notificaciones"
              )
            }
            disabled={guardando !== null}
          >
            {guardando === "frecuencia_notificaciones"
              ? "Guardando..."
              : "Guardar frecuencia"}
          </button>
        </div>
      </section>

      <section className="configuracion-card">
        <div className="configuracion-card-header">
          <div>
            <h3>Módulos del sistema</h3>
            <p>
              Consulta y modifica los estados de disponibilidad
              registrados para cada módulo.
            </p>
          </div>
        </div>

        <div className="configuracion-card-body">
          <div className="configuracion-option">
            <div className="configuracion-option-info">
              <strong>Módulo de mapas</strong>
              <span>
                Disponibilidad del módulo de visualización
                geográfica.
              </span>
            </div>

            <span
              className={`configuracion-status ${
                valores.modulo_mapa === "true"
                  ? ""
                  : "inactivo"
              }`}
            >
              {valores.modulo_mapa === "true"
                ? "Activo"
                : "Inactivo"}
            </span>
          </div>

          <div className="configuracion-field">
            <label htmlFor="modulo-mapa">Estado del módulo</label>
            <select
              id="modulo-mapa"
              value={valores.modulo_mapa}
              onChange={(e) =>
                cambiarValor("modulo_mapa", e.target.value)
              }
            >
              <option value="true">Activo</option>
              <option value="false">Inactivo</option>
            </select>
          </div>

          <button
            className="configuracion-save"
            onClick={() => guardarConfiguracion("modulo_mapa")}
            disabled={guardando !== null}
          >
            {guardando === "modulo_mapa"
              ? "Guardando..."
              : "Guardar módulo de mapas"}
          </button>

          <div className="configuracion-option">
            <div className="configuracion-option-info">
              <strong>Módulo de reportes</strong>
              <span>
                Disponibilidad del registro y consulta de
                reportes ciudadanos.
              </span>
            </div>

            <span
              className={`configuracion-status ${
                valores.modulo_reportes === "true"
                  ? ""
                  : "inactivo"
              }`}
            >
              {valores.modulo_reportes === "true"
                ? "Activo"
                : "Inactivo"}
            </span>
          </div>

          <div className="configuracion-field">
            <label htmlFor="modulo-reportes">
              Estado del módulo
            </label>
            <select
              id="modulo-reportes"
              value={valores.modulo_reportes}
              onChange={(e) =>
                cambiarValor(
                  "modulo_reportes",
                  e.target.value
                )
              }
            >
              <option value="true">Activo</option>
              <option value="false">Inactivo</option>
            </select>
          </div>

          <button
            className="configuracion-save"
            onClick={() =>
              guardarConfiguracion("modulo_reportes")
            }
            disabled={guardando !== null}
          >
            {guardando === "modulo_reportes"
              ? "Guardando..."
              : "Guardar módulo de reportes"}
          </button>

          <div className="configuracion-option">
            <div className="configuracion-option-info">
              <strong>Módulo de notificaciones</strong>
              <span>
                Disponibilidad del módulo de notificaciones
                del sistema.
              </span>
            </div>

            <span
              className={`configuracion-status ${
                valores.modulo_notificaciones === "true"
                  ? ""
                  : "inactivo"
              }`}
            >
              {valores.modulo_notificaciones === "true"
                ? "Activo"
                : "Inactivo"}
            </span>
          </div>

          <div className="configuracion-field">
            <label htmlFor="modulo-notificaciones">
              Estado del módulo
            </label>
            <select
              id="modulo-notificaciones"
              value={valores.modulo_notificaciones}
              onChange={(e) =>
                cambiarValor(
                  "modulo_notificaciones",
                  e.target.value
                )
              }
            >
              <option value="true">Activo</option>
              <option value="false">Inactivo</option>
            </select>
          </div>

          <button
            className="configuracion-save"
            onClick={() =>
              guardarConfiguracion("modulo_notificaciones")
            }
            disabled={guardando !== null}
          >
            {guardando === "modulo_notificaciones"
              ? "Guardando..."
              : "Guardar módulo de notificaciones"}
          </button>
        </div>
      </section>
    </div>
  );
}
