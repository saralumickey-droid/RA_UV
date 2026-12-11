import * as React from "react";
import Mapa from "../../components/Mapa";
import "../../css/conductor-dashboard.css";

const secciones = [
  {
    numero: "01",
    categoria: "OPERACIÓN",
    titulo: "Control GPS",
    descripcion:
      "Consulta y controla el seguimiento de tu ubicación durante el recorrido.",
    ruta: "/conductor/gps",
    accion: "Abrir seguimiento",
  },
  {
    numero: "02",
    categoria: "OPERACIÓN",
    titulo: "Gestionar ruta asignada",
    descripcion:
      "Revisa tu ruta, los sectores programados y los puntos de recolección.",
    ruta: "/conductor/rutas",
    accion: "Consultar mi ruta",
  },
  {
    numero: "03",
    categoria: "RECOLECCIÓN",
    titulo: "Registrar recolección",
    descripcion:
      "Registra los puntos atendidos y la cantidad de residuos recolectados.",
    ruta: "/conductor/recoleccion",
    accion: "Registrar actividad",
  },
  {
    numero: "04",
    categoria: "RECOLECCIÓN",
    titulo: "Validar recolección",
    descripcion:
      "Consulta y valida los registros correspondientes a la recolección.",
    ruta: "/conductor/validacion",
    accion: "Ir a validación",
  },
  {
    numero: "05",
    categoria: "SEGUIMIENTO",
    titulo: "Historial de desempeño",
    descripcion:
      "Consulta el registro de tus actividades e incidencias reportadas.",
    ruta: "/conductor/historial",
    accion: "Ver historial",
  },
  {
    numero: "06",
    categoria: "SEGUIMIENTO",
    titulo: "Horario laboral",
    descripcion:
      "Revisa la programación y los horarios establecidos para tu jornada.",
    ruta: "/conductor/horario",
    accion: "Consultar horario",
  },
  {
    numero: "07",
    categoria: "ATENCIÓN CIUDADANA",
    titulo: "Priorizar reportes",
    descripcion:
      "Revisa los reportes ciudadanos y consulta las situaciones pendientes.",
    ruta: "/conductor/prioridad",
    accion: "Revisar reportes",
  },
  {
    numero: "08",
    categoria: "ATENCIÓN CIUDADANA",
    titulo: "Reportar incidencias",
    descripcion:
      "Informa sobre tráfico, accidentes, cierres viales y otras novedades.",
    ruta: "/conductor/reportes",
    accion: "Reportar incidencia",
  },
  {
    numero: "09",
    categoria: "VEHÍCULO",
    titulo: "Reportar fallas",
    descripcion:
      "Registra novedades relacionadas con el estado y funcionamiento del vehículo.",
    ruta: "/conductor/fallas",
    accion: "Reportar falla",
  },
];

const grupos = [
  {
    titulo: "Operación y recolección",
    descripcion: "Herramientas principales para desarrollar tu recorrido.",
    categoria: ["OPERACIÓN", "RECOLECCIÓN"],
  },
  {
    titulo: "Seguimiento de jornada",
    descripcion: "Consulta tu actividad y la programación de trabajo.",
    categoria: ["SEGUIMIENTO"],
  },
  {
    titulo: "Atención y novedades",
    descripcion: "Gestiona reportes ciudadanos y situaciones del vehículo.",
    categoria: ["ATENCIÓN CIUDADANA", "VEHÍCULO"],
  },
];

export default function Dashboard() {
  return (
    <main className="conductor-dashboard">
      <section className="conductor-dashboard-hero">
        <div className="conductor-dashboard-hero-content">
          <span className="conductor-dashboard-eyebrow">
            RASTREO AMBIENTAL / PANEL DEL CONDUCTOR
          </span>

          <h1>
            Tu recorrido.
            <br />
            <span>Tu operación.</span>
          </h1>

          <p>
            Administra tus actividades, consulta tu ruta y mantén
            actualizado el seguimiento de la operación de recolección.
          </p>

          <a href="#accesos-conductor" className="conductor-dashboard-cta">
            Explorar módulos
            <span>↓</span>
          </a>
        </div>

        <div className="conductor-dashboard-hero-decoration">
          <span className="conductor-dashboard-hero-number">RA</span>
          <span className="conductor-dashboard-hero-caption">
            OPERACIÓN AMBIENTAL
          </span>
          <div className="conductor-dashboard-hero-line" />
        </div>
      </section>

      <section
        className="conductor-dashboard-access"
        id="accesos-conductor"
      >
        <div className="conductor-dashboard-section-heading">
          <div>
            <span className="conductor-dashboard-eyebrow">
              CENTRO DE OPERACIONES
            </span>
            <h2>Acceso rápido</h2>
            <p>
              Selecciona un módulo para consultar o gestionar tus
              actividades como conductor.
            </p>
          </div>

          <span className="conductor-dashboard-total">
            09 MÓDULOS
          </span>
        </div>

        {grupos.map((grupo) => {
          const elementos = secciones.filter((seccion) =>
            grupo.categoria.includes(seccion.categoria)
          );

          return (
            <section
              className="conductor-dashboard-group"
              key={grupo.titulo}
            >
              <div className="conductor-dashboard-group-heading">
                <div>
                  <h3>{grupo.titulo}</h3>
                  <p>{grupo.descripcion}</p>
                </div>
                <span>{String(elementos.length).padStart(2, "0")}</span>
              </div>

              <div className="conductor-dashboard-grid">
                {elementos.map((modulo) => (
                  <a
                    href={modulo.ruta}
                    className="conductor-dashboard-card"
                    key={modulo.numero}
                  >
                    <div className="conductor-dashboard-card-top">
                      <span className="conductor-dashboard-card-number">
                        {modulo.numero}
                      </span>
                      <span className="conductor-dashboard-card-category">
                        {modulo.categoria}
                      </span>
                    </div>

                    <div className="conductor-dashboard-card-content">
                      <h4>{modulo.titulo}</h4>
                      <p>{modulo.descripcion}</p>
                    </div>

                    <div className="conductor-dashboard-card-bottom">
                      <span>{modulo.accion}</span>
                      <span className="conductor-dashboard-card-arrow">
                        →
                      </span>
                    </div>
                  </a>
                ))}
              </div>
            </section>
          );
        })}
      </section>

      <section className="conductor-dashboard-map-section">
        <div className="conductor-dashboard-section-heading">
          <div>
            <span className="conductor-dashboard-eyebrow">
              SEGUIMIENTO EN TIEMPO REAL
            </span>
            <h2>Mi ubicación</h2>
            <p>
              Consulta el mapa de seguimiento y la información geográfica
              disponible para la operación.
            </p>
          </div>
        </div>

        <div className="conductor-dashboard-map">
          <Mapa />
        </div>
      </section>
    </main>
  );
}
