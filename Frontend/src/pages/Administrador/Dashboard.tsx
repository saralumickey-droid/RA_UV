import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../../api/api";

type AdminSummaryResponse = {
  success: boolean;
  resumen: {
    usuarios_registrados: number;
    camiones_activos: number;
    alertas_activas: number;
    reportes_pendientes: number;
  };
  actualizado_en: string;
};

const accesos = [
  {
    numero: "01",
    titulo: "Gestión de camiones",
    descripcion:
      "Consulta la flota vehicular, sus capacidades y el estado de cada vehículo.",
    ruta: "/administrador/camiones",
    categoria: "OPERACIÓN",
  },
  {
    numero: "02",
    titulo: "Conductores",
    descripcion:
      "Administra el personal encargado de los recorridos de recolección.",
    ruta: "/administrador/conductores",
    categoria: "PERSONAL",
  },
  {
    numero: "03",
    titulo: "Rutas de recolección",
    descripcion:
      "Revisa los recorridos establecidos y la organización de sus puntos.",
    ruta: "/administrador/rutas",
    categoria: "PLANIFICACIÓN",
  },
  {
    numero: "04",
    titulo: "Zonas de cobertura",
    descripcion:
      "Consulta las zonas registradas y su disponibilidad operativa.",
    ruta: "/administrador/zonas",
    categoria: "TERRITORIO",
  },
  {
    numero: "05",
    titulo: "Horarios",
    descripcion:
      "Supervisa la programación de las actividades de recolección.",
    ruta: "/administrador/horarios",
    categoria: "PLANIFICACIÓN",
  },
  {
    numero: "06",
    titulo: "Monitoreo",
    descripcion:
      "Consulta ubicaciones reportadas, recorridos y puntos de reciclaje.",
    ruta: "/administrador/monitoreo",
    categoria: "SEGUIMIENTO",
  },
  {
    numero: "07",
    titulo: "Reportes ciudadanos",
    descripcion:
      "Revisa las novedades reportadas por la comunidad y su atención.",
    ruta: "/administrador/reportes",
    categoria: "PARTICIPACIÓN",
  },
  {
    numero: "08",
    titulo: "Alertas del sistema",
    descripcion:
      "Identifica situaciones que requieren seguimiento y atención.",
    ruta: "/administrador/alertas",
    categoria: "SUPERVISIÓN",
  },
  {
    numero: "09",
    titulo: "Notificaciones",
    descripcion:
      "Consulta los mensajes y avisos registrados para los usuarios.",
    ruta: "/administrador/notificaciones",
    categoria: "COMUNICACIÓN",
  },
  {
    numero: "10",
    titulo: "Usuarios",
    descripcion:
      "Administra las cuentas y los perfiles registrados en la plataforma.",
    ruta: "/administrador/usuarios",
    categoria: "ADMINISTRACIÓN",
  },
  {
    numero: "11",
    titulo: "Análisis del sistema",
    descripcion:
      "Explora indicadores y distribuciones de los datos registrados.",
    ruta: "/administrador/analisis",
    categoria: "INFORMACIÓN",
  },
  {
    numero: "12",
    titulo: "Configuración",
    descripcion:
      "Gestiona los parámetros generales y las opciones del sistema.",
    ruta: "/administrador/configuracion",
    categoria: "SISTEMA",
  },
];

export default function Dashboard() {
  const [resumen, setResumen] =
    useState<AdminSummaryResponse["resumen"] | null>(null);

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;

    async function cargarResumen() {
      try {
        setCargando(true);
        setError("");

        const response =
          await apiRequest<AdminSummaryResponse>(
            "/admin/resumen"
          );

        if (activo && response.success) {
          setResumen(response.resumen);
        }
      } catch (err) {
        if (activo) {
          setError(
            err instanceof Error
              ? err.message
              : "No fue posible cargar las estadísticas."
          );
        }
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    }

    cargarResumen();

    return () => {
      activo = false;
    };
  }, []);

  const estadisticas = [
    {
      numero: "01",
      titulo: "Usuarios registrados",
      valor: resumen?.usuarios_registrados,
      descripcion: "Cuentas registradas en la plataforma",
    },
    {
      numero: "02",
      titulo: "Camiones activos",
      valor: resumen?.camiones_activos,
      descripcion: "Vehículos activos en el sistema",
    },
    {
      numero: "03",
      titulo: "Alertas activas",
      valor: resumen?.alertas_activas,
      descripcion: "Situaciones pendientes de seguimiento",
    },
    {
      numero: "04",
      titulo: "Reportes pendientes",
      valor: resumen?.reportes_pendientes,
      descripcion: "Solicitudes que requieren atención",
    },
  ];

  return (
    <section className="ra-admin-dashboard">
      <div className="ra-admin-welcome">
        <span className="ra-admin-eyebrow">
          RASTREO AMBIENTAL / CENTRO DE ADMINISTRACIÓN
        </span>

        <h2>
          Gestiona una ciudad más limpia, conectada y eficiente.
        </h2>

        <p>
          Supervisa la operación de recolección, administra los
          recursos del sistema y consulta la información que
          permite mejorar la gestión de residuos sólidos.
        </p>

        <Link
          to="/administrador/analisis"
          className="ra-admin-primary-link"
        >
          Explorar análisis del sistema
          <span>→</span>
        </Link>
      </div>

      {error && (
        <div className="ra-admin-inline-error" role="alert">
          {error}
        </div>
      )}

      <div className="ra-admin-section-heading">
        <div>
          <span className="ra-admin-eyebrow">
            INDICADORES GENERALES
          </span>
          <h3>Estado de la plataforma</h3>
        </div>
        <span className="ra-admin-section-note">
          Información registrada
        </span>
      </div>

      <div className="ra-admin-stat-grid">
        {estadisticas.map((item) => (
          <article
            className="ra-admin-stat-card"
            key={item.numero}
          >
            <span className="ra-admin-stat-index">
              {item.numero}
            </span>

            <span className="ra-admin-stat-title">
              {item.titulo}
            </span>

            <strong>
              {cargando ? "..." : item.valor ?? "—"}
            </strong>

            <small>{item.descripcion}</small>
          </article>
        ))}
      </div>

      <div className="ra-admin-section-heading">
        <div>
          <span className="ra-admin-eyebrow">
            CENTRO DE GESTIÓN
          </span>
          <h3>Explora los módulos del sistema</h3>
          <p>
            Accede a las herramientas de administración,
            operación y seguimiento de Rastreo Ambiental.
          </p>
        </div>
      </div>

      <div className="ra-admin-actions-grid">
        {accesos.map((acceso) => (
          <Link
            to={acceso.ruta}
            className="ra-admin-action-card"
            key={acceso.numero}
          >
            <span className="ra-admin-action-index">
              {acceso.numero}
            </span>

            <span className="ra-admin-action-category">
              {acceso.categoria}
            </span>

            <strong>{acceso.titulo}</strong>

            <small>{acceso.descripcion}</small>

            <span className="ra-admin-action-arrow">
              ↗
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
