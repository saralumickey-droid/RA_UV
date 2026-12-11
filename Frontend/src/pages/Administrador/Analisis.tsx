import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../../api/api";

interface Indicador {
  nombre: string;
  cantidad: number;
}

interface Resumen {
  total_reportes: number;
  reportes_pendientes: number;
  total_incidentes: number;
  total_alertas: number;
  alertas_activas: number;
  total_camiones: number;
  camiones_activos: number;
  total_rutas: number;
  rutas_activas: number;
  total_zonas: number;
  zonas_activas: number;
  registros_gps: number;
  seguimientos_activos: number;
}

interface AnalisisResponse {
  success: boolean;
  message: string;
  resumen: Resumen;
  distribuciones: {
    reportesPorEstado: Indicador[];
    reportesPorTipo: Indicador[];
    alertasPorPrioridad: Indicador[];
    alertasPorEstado: Indicador[];
    rutasPorEstado: Indicador[];
    zonasPorEstado: Indicador[];
  };
}

export default function Analisis() {
  const [datos, setDatos] = useState<AnalisisResponse | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;

    async function cargarAnalisis() {
      try {
        setCargando(true);
        setError("");

        const respuesta = await apiRequest<AnalisisResponse>(
          "/analisis/resumen"
        );

        if (activo) {
          setDatos(respuesta);
        }
      } catch (err) {
        if (activo) {
          setError(
            err instanceof Error
              ? err.message
              : "No fue posible cargar el análisis."
          );
        }
      } finally {
        if (activo) setCargando(false);
      }
    }

    cargarAnalisis();

    return () => {
      activo = false;
    };
  }, []);

  const indicadores = useMemo(() => {
    if (!datos) return [];

    const r = datos.resumen;

    return [
      {
        titulo: "Reportes registrados",
        valor: r.total_reportes,
        detalle: `${r.reportes_pendientes} pendientes`,
      },
      {
        titulo: "Alertas registradas",
        valor: r.total_alertas,
        detalle: `${r.alertas_activas} activas`,
      },
      {
        titulo: "Incidentes",
        valor: r.total_incidentes,
        detalle: "Registros en el sistema",
      },
      {
        titulo: "Camiones",
        valor: r.total_camiones,
        detalle: `${r.camiones_activos} activos`,
      },
      {
        titulo: "Rutas",
        valor: r.total_rutas,
        detalle: `${r.rutas_activas} activas`,
      },
      {
        titulo: "Zonas",
        valor: r.total_zonas,
        detalle: `${r.zonas_activas} activas`,
      },
      {
        titulo: "Registros GPS",
        valor: r.registros_gps,
        detalle: `${r.seguimientos_activos} seguimientos activos`,
      },
    ];
  }, [datos]);

  if (cargando) {
    return (
      <div className="analisis-page">
        <p className="analisis-mensaje">Cargando análisis del sistema...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="analisis-page">
        <Link to="/administrador/dashboard" className="ra-back-link">
          Volver
        </Link>
        <div className="analisis-error">
          <h3>No fue posible cargar el análisis</h3>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (!datos) return null;

  const distribuciones = [
    {
      titulo: "Reportes por estado",
      elementos: datos.distribuciones.reportesPorEstado,
    },
    {
      titulo: "Reportes por tipo",
      elementos: datos.distribuciones.reportesPorTipo,
    },
    {
      titulo: "Alertas por prioridad",
      elementos: datos.distribuciones.alertasPorPrioridad,
    },
    {
      titulo: "Alertas por estado",
      elementos: datos.distribuciones.alertasPorEstado,
    },
    {
      titulo: "Rutas por estado",
      elementos: datos.distribuciones.rutasPorEstado,
    },
    {
      titulo: "Zonas por estado",
      elementos: datos.distribuciones.zonasPorEstado,
    },
  ];

  return (
    <div className="analisis-page">
      <div className="analisis-encabezado">
        <div>
          <span className="analisis-etiqueta">ADMINISTRACIÓN</span>
          <h1>Análisis del sistema</h1>
          <p>
            Indicadores y distribución de los registros de Rastreo Ambiental.
          </p>
        </div>

        <Link to="/administrador/dashboard" className="ra-back-link">
          Volver al panel
        </Link>
      </div>

      <section className="analisis-seccion">
        <div className="analisis-seccion-titulo">
          <h2>Resumen general</h2>
          <span>Datos consultados desde la base de datos</span>
        </div>

        <div className="analisis-indicadores">
          {indicadores.map((indicador) => (
            <article className="analisis-indicador" key={indicador.titulo}>
              <span>{indicador.titulo}</span>
              <strong>{indicador.valor}</strong>
              <small>{indicador.detalle}</small>
            </article>
          ))}
        </div>
      </section>

      <section className="analisis-seccion">
        <div className="analisis-seccion-titulo">
          <h2>Distribución de registros</h2>
          <span>Cantidad de registros por categoría</span>
        </div>

        <div className="analisis-distribuciones">
          {distribuciones.map((grupo) => {
            const total = grupo.elementos.reduce(
              (acumulado, elemento) => acumulado + elemento.cantidad,
              0
            );

            return (
              <article className="analisis-distribucion" key={grupo.titulo}>
                <h3>{grupo.titulo}</h3>

                {grupo.elementos.length === 0 ? (
                  <p className="analisis-sin-datos">
                    No hay registros disponibles.
                  </p>
                ) : (
                  <div className="analisis-lista">
                    {grupo.elementos.map((elemento) => {
                      const porcentaje =
                        total > 0
                          ? (elemento.cantidad / total) * 100
                          : 0;

                      return (
                        <div
                          className="analisis-elemento"
                          key={elemento.nombre}
                        >
                          <div className="analisis-elemento-info">
                            <span>{elemento.nombre}</span>
                            <strong>{elemento.cantidad}</strong>
                          </div>

                          <div className="analisis-barra">
                            <div
                              className="analisis-barra-valor"
                              style={{ width: `${porcentaje}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      <p className="analisis-pie">
        Los indicadores representan los registros almacenados actualmente.
        No constituyen predicciones ni tendencias históricas.
      </p>
    </div>
  );
}
