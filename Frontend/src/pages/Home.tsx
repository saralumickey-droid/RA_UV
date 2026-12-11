
import { useState } from "react";
import { Link } from "react-router-dom";
import logo from "../assets/ambiental2.png";

const features = [
  {
    number: "01",
    title: "Geolocalización",
    description:
      "Consulta la ubicación de los vehículos y conoce su actividad.",
    symbol: "◎",
  },
  {
    number: "02",
    title: "Rutas inteligentes",
    description:
      "Visualiza recorridos y facilita el seguimiento de la recolección.",
    symbol: "↗",
  },
  {
    number: "03",
    title: "Participación ciudadana",
    description:
      "Registra novedades y contribuye a mejorar el servicio.",
    symbol: "＋",
  },
  {
    number: "04",
    title: "Monitoreo ambiental",
    description:
      "Centraliza información para una gestión más organizada.",
    symbol: "◈",
  },
];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <main className="ra-landing">
      {/* NAVEGACIÓN */}
      <header className="ra-header">
        <Link to="/" className="ra-brand" onClick={closeMenu}>
          <img src={logo} alt="Rastreo Ambiental" />
          <span>
            RASTREO
            <strong>AMBIENTAL.</strong>
          </span>
        </Link>

        <button
          className="ra-menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Abrir menú"
          aria-expanded={menuOpen}
        >
          <span></span>
          <span></span>
        </button>

        <nav className={`ra-nav ${menuOpen ? "ra-nav-open" : ""}`}>
          <a href="#inicio" onClick={closeMenu}>Inicio</a>
          <a href="#nosotros" onClick={closeMenu}>Nosotros</a>
          <a href="#funcionalidades" onClick={closeMenu}>
            Funcionalidades
          </a>
          <a href="#impacto" onClick={closeMenu}>Nuestro propósito</a>

          <Link
            to="/register"
            className="ra-nav-register"
            onClick={closeMenu}
          >
            Crear cuenta ↗
          </Link>
        </nav>

        <Link to="/login" className="ra-login-button">
          INGRESAR <span>↗</span>
        </Link>
      </header>

      {/* HERO */}
      <section className="ra-hero" id="inicio">
        <div className="ra-hero-copy">
          <div className="ra-eyebrow">
            <span className="ra-status-dot"></span>
            TECNOLOGÍA PARA LA GESTIÓN AMBIENTAL
          </div>

          <h1>
            EL FUTURO
            <br />
            DE LA GESTIÓN
            <br />
            <span>AMBIENTAL.</span>
          </h1>

          <div className="ra-hero-description">
            <span className="ra-description-line"></span>
            <p>
              Transformamos la gestión de residuos sólidos mediante
              geolocalización, monitoreo inteligente y participación
              ciudadana.
            </p>
          </div>

          <div className="ra-hero-actions">
            <a href="#nosotros" className="ra-button-primary">
              DESCUBRIR RA <span>↗</span>
            </a>

            <Link to="/login" className="ra-button-outline">
              ACCEDER A LA PLATAFORMA
            </Link>
          </div>

          <div className="ra-hero-caption">
            <span>01 / 04</span>
            <span>MONITOREO · TECNOLOGÍA · SOSTENIBILIDAD</span>
          </div>
        </div>

        {/* ELEMENTO VISUAL */}
        <div className="ra-hero-art">
          <div className="ra-art-glow"></div>
          <div className="ra-art-ring ra-ring-one"></div>
          <div className="ra-art-ring ra-ring-two"></div>
          <div className="ra-art-ring ra-ring-three"></div>

          <div className="ra-art-center">
            <img src={logo} alt="" />
          </div>

          <div className="ra-art-label ra-label-top">
            <span>01</span>
            <span>SMART MONITORING</span>
          </div>

          <div className="ra-art-label ra-label-bottom">
            <span>RASTREO AMBIENTAL</span>
            <span>BOGOTÁ · COLOMBIA</span>
          </div>
        </div>

        <div className="ra-hero-index">RA / 2026</div>
      </section>

      {/* PRESENTACIÓN */}
      <section className="ra-about" id="nosotros">
        <div className="ra-section-heading">
          <span className="ra-section-number">01 — SOBRE NOSOTROS</span>
          <span className="ra-section-line"></span>
        </div>

        <div className="ra-about-content">
          <div>
            <span className="ra-small-label">¿QUÉ ES RASTREO AMBIENTAL?</span>
            <h2>
              Información inteligente para
              <span> decisiones sostenibles.</span>
            </h2>
          </div>

          <div className="ra-about-text">
            <p>
              Rastreo Ambiental es una plataforma digital diseñada para
              optimizar el seguimiento y la gestión de la recolección
              de residuos sólidos.
            </p>
            <p>
              Integra herramientas de geolocalización, consulta de rutas,
              monitoreo de vehículos y comunicación ciudadana para
              facilitar el acceso a la información y mejorar la
              organización del servicio.
            </p>
            <a href="#funcionalidades" className="ra-text-link">
              EXPLORAR FUNCIONALIDADES ↗
            </a>
          </div>
        </div>
      </section>

      {/* FUNCIONALIDADES */}
      <section className="ra-features" id="funcionalidades">
        <div className="ra-section-heading">
          <span className="ra-section-number">02 — FUNCIONALIDADES</span>
          <span className="ra-section-line"></span>
        </div>

        <div className="ra-features-heading">
          <div>
            <span className="ra-small-label">UN SISTEMA INTEGRADO</span>
            <h2>
              Tecnología en
              <span> cada recorrido.</span>
            </h2>
          </div>

          <p>
            Herramientas conectadas para facilitar el seguimiento,
            la comunicación y la gestión ambiental.
          </p>
        </div>

        <div className="ra-feature-grid">
          {features.map((feature) => (
            <article className="ra-feature-card" key={feature.number}>
              <div className="ra-feature-top">
                <span>{feature.number}</span>
                <span className="ra-feature-symbol">{feature.symbol}</span>
              </div>

              <div className="ra-feature-bottom">
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
                <span className="ra-feature-arrow">↗</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* PROPÓSITO */}
      <section className="ra-purpose" id="impacto">
        <div className="ra-purpose-visual">
          <div className="ra-purpose-orbit">
            <span>RA</span>
          </div>
          <span className="ra-purpose-caption">
            INNOVACIÓN CON PROPÓSITO AMBIENTAL
          </span>
        </div>

        <div className="ra-purpose-content">
          <span className="ra-small-label">03 — NUESTRO PROPÓSITO</span>

          <h2>
            Una ciudad mejor
            <span> se construye entre todos.</span>
          </h2>

          <p>
            Creemos que la información y la participación son
            fundamentales para mejorar la gestión de los residuos.
            Por eso, conectamos a ciudadanos, conductores y funcionarios
            en un mismo entorno digital.
          </p>

          <Link to="/register" className="ra-button-primary">
            FORMAR PARTE DE RA <span>↗</span>
          </Link>
        </div>
      </section>

      {/* ACCESO */}
      <section className="ra-access">
        <span className="ra-small-label">RASTREO AMBIENTAL · PLATAFORMA DIGITAL</span>
        <h2>
          La gestión inteligente
          <span> comienza aquí.</span>
        </h2>
        <p>
          Accede a las herramientas de acuerdo con tu perfil de usuario.
        </p>
        <Link to="/login" className="ra-button-primary">
          INGRESAR A LA PLATAFORMA ↗
        </Link>
      </section>

      {/* FOOTER */}
      <footer className="ra-footer">
        <Link to="/" className="ra-brand">
          <img src={logo} alt="Logo Rastreo Ambiental" />
          <span>
            RASTREO
            <strong>AMBIENTAL.</strong>
          </span>
        </Link>

        <span>TECNOLOGÍA PARA UN FUTURO MÁS LIMPIO.</span>

        <div className="ra-footer-links">
          <Link to="/terms">Términos</Link>
          <Link to="/login">Ingresar</Link>
          <a href="#inicio">Volver arriba ↑</a>
        </div>

        <p>© 2026 RASTREO AMBIENTAL · PROYECTO SENA</p>
      </footer>
    </main>
  );
}
