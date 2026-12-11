import { Link } from "react-router-dom";
import "../../css/funcionario-dashboard.css";

const accesos = [
  {
    numero: "01",
    categoria: "SEGUIMIENTO",
    titulo: "Control GPS",
    descripcion:
      "Consulta la ubicación de los camiones, revisa los recorridos y supervisa el seguimiento de la operación.",
    ruta: "/funcionario/gps",
  },
  {
    numero: "02",
    categoria: "OPERACIÓN",
    titulo: "Reportar operación",
    descripcion:
      "Registra situaciones e informa novedades que puedan afectar el desarrollo de las actividades.",
    ruta: "/funcionario/reportes",
  },
  {
    numero: "03",
    categoria: "DESEMPEÑO",
    titulo: "Historial de desempeño",
    descripcion:
      "Revisa los registros de actividades y consulta el historial de operaciones realizadas.",
    ruta: "/funcionario/historial",
  },
  {
    numero: "04",
    categoria: "PLANIFICACIÓN",
    titulo: "Gestionar rutas",
    descripcion:
      "Explora los recorridos establecidos y consulta las zonas asignadas para la recolección.",
    ruta: "/funcionario/rutas",
  },
  {
    numero: "05",
    categoria: "REGISTROS",
    titulo: "Registrar residuos",
    descripcion:
      "Consulta los registros de recolección y descarga para mantener actualizada la información operativa.",
    ruta: "/funcionario/basura",
  },
  {
    numero: "06",
    categoria: "CONTROL",
    titulo: "Validar recolección",
    descripcion:
      "Verifica los registros realizados y revisa cuáles requieren una validación.",
    ruta: "/funcionario/validacion",
  },
  {
    numero: "07",
    categoria: "PRIORIZACIÓN",
    titulo: "Priorizar reportes",
    descripcion:
      "Identifica los reportes que requieren mayor atención y consulta su nivel de prioridad.",
    ruta: "/funcionario/prioridad",
  },
  {
    numero: "08",
    categoria: "ORGANIZACIÓN",
    titulo: "Horario laboral",
    descripcion:
      "Consulta la programación de las actividades y los horarios establecidos para la recolección.",
    ruta: "/funcionario/horario",
  },
  {
    numero: "09",
    categoria: "SEGUIMIENTO",
    titulo: "Novedades",
    descripcion:
      "Mantente informado sobre las situaciones y novedades relacionadas con la operación.",
    ruta: "/funcionario/novedades",
  },
];

export default function Dashboard() {
  return (
    <section className="ra-funcionario-dashboard">
      <div className="ra-funcionario-welcome">
        <span className="ra-funcionario-eyebrow">
          RASTREO AMBIENTAL / CENTRO OPERATIVO
        </span>

        <h2>
          Cada recorrido cuenta para construir una ciudad más limpia.
        </h2>

        <p>
          Supervisa las actividades de recolección, registra los residuos,
          verifica la información operativa y consulta las novedades que
          permiten mantener el seguimiento de la gestión ambiental.
        </p>

        <Link
          to="/funcionario/gps"
          className="ra-funcionario-primary-link"
        >
          Consultar seguimiento GPS
          <span>↗</span>
        </Link>
      </div>

      <div className="ra-funcionario-section-heading">
        <div>
          <span className="ra-funcionario-eyebrow">
            PUNTOS CLAVE DE LA OPERACIÓN
          </span>
          <h3>¿Qué requiere tu atención?</h3>
          <p>
            Accede directamente a las herramientas de control y seguimiento.
          </p>
        </div>
      </div>

      <div className="ra-funcionario-highlight-grid">
        <Link
          to="/funcionario/validacion"
          className="ra-funcionario-highlight-card"
        >
          <span>01 / CONTROL</span>
          <strong>Validación de registros</strong>
          <small>
            Revisa la información de recolección y consulta los registros
            pendientes de validación.
          </small>
          <b>Consultar validaciones ↗</b>
        </Link>

        <Link
          to="/funcionario/prioridad"
          className="ra-funcionario-highlight-card"
        >
          <span>02 / ATENCIÓN</span>
          <strong>Reportes prioritarios</strong>
          <small>
            Identifica situaciones reportadas por la comunidad y revisa
            cuáles necesitan seguimiento.
          </small>
          <b>Revisar reportes ↗</b>
        </Link>

        <Link
          to="/funcionario/historial"
          className="ra-funcionario-highlight-card"
        >
          <span>03 / ACTIVIDAD</span>
          <strong>Historial operativo</strong>
          <small>
            Consulta los registros de actividades y conoce el historial
            de operaciones realizadas.
          </small>
          <b>Ver historial ↗</b>
        </Link>
      </div>

      <div className="ra-funcionario-section-heading">
        <div>
          <span className="ra-funcionario-eyebrow">
            CENTRO DE OPERACIONES
          </span>
          <h3>Explora los módulos disponibles</h3>
          <p>
            Cada herramienta permite consultar y gestionar una parte
            fundamental del proceso de recolección.
          </p>
        </div>
      </div>

      <div className="ra-funcionario-actions-grid">
        {accesos.map((acceso) => (
          <Link
            to={acceso.ruta}
            className="ra-funcionario-action-card"
            key={acceso.numero}
          >
            <span className="ra-funcionario-action-index">
              {acceso.numero}
            </span>

            <span className="ra-funcionario-action-category">
              {acceso.categoria}
            </span>

            <strong>{acceso.titulo}</strong>

            <small>{acceso.descripcion}</small>

            <span className="ra-funcionario-action-arrow">↗</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
