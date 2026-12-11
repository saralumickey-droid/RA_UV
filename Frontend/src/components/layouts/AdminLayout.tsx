import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import logo from "../../assets/ambiental2.png";
import { logout } from "../../api/api";
import "../../css/panel.css";

const menuItems = [
  { label: "Panel principal", path: "/administrador/dashboard", symbol: "01" },
  { label: "Monitoreo", path: "/administrador/monitoreo", symbol: "02" },
  { label: "Camiones", path: "/administrador/camiones", symbol: "03" },
  { label: "Conductores", path: "/administrador/conductores", symbol: "04" },
  { label: "Rutas", path: "/administrador/rutas", symbol: "05" },
  { label: "Zonas", path: "/administrador/zonas", symbol: "06" },
  { label: "Horarios", path: "/administrador/horarios", symbol: "07" },
  { label: "Usuarios", path: "/administrador/usuarios", symbol: "08" },
  { label: "Reportes", path: "/administrador/reportes", symbol: "09" },
  { label: "Alertas", path: "/administrador/alertas", symbol: "10" },
  { label: "Notificaciones", path: "/administrador/notificaciones", symbol: "11" },
  { label: "Novedades", path: "/administrador/novedades", symbol: "12" },
  { label: "Análisis", path: "/administrador/analisis", symbol: "13" },
  { label: "Configuración", path: "/administrador/configuracion", symbol: "14" },
];

export default function AdminLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const currentItem = menuItems.find(
    (item) => item.path === location.pathname
  );

  async function handleLogout() {
    try {
      await logout();
    } catch (error) {
      console.error("No fue posible cerrar la sesión en el servidor:", error);
    } finally {
      localStorage.removeItem("usuario");
      navigate("/login", { replace: true });
    }
  }

  return (
    <div className="ra-panel">
      <aside className={`ra-sidebar ${menuOpen ? "ra-sidebar-open" : ""}`}>
        <div className="ra-sidebar-brand">
          <img src={logo} alt="Rastreo Ambiental" />
          <div>
            <strong>RASTREO</strong>
            <span>AMBIENTAL</span>
          </div>
        </div>

        <div className="ra-sidebar-section">
          <span className="ra-sidebar-caption">ADMINISTRACIÓN</span>

          <nav className="ra-sidebar-nav">
            {menuItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `ra-sidebar-link ${isActive ? "active" : ""}`
                }
              >
                <span className="ra-sidebar-number">{item.symbol}</span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="ra-sidebar-bottom">
          <span className="ra-sidebar-caption">SESIÓN ACTIVA</span>
          <div className="ra-user-info">
            <span className="ra-user-avatar">A</span>
            <div>
              <strong>Administrador</strong>
              <span>Panel de control</span>
            </div>
          </div>

          <button className="ra-logout-button" onClick={handleLogout}>
            <span>Cerrar sesión</span>
            <span>↗</span>
          </button>
        </div>
      </aside>

      {menuOpen && (
        <button
          className="ra-sidebar-overlay"
          aria-label="Cerrar menú"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <div className="ra-panel-content">
        <header className="ra-panel-header">
          <button
            className="ra-mobile-menu"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Abrir menú"
            aria-expanded={menuOpen}
          >
            <span />
            <span />
            <span />
          </button>

          <div className="ra-header-title">
            <span>RASTREO AMBIENTAL / ADMINISTRACIÓN</span>
            <h1>{currentItem?.label ?? "Panel administrativo"}</h1>
          </div>

          <div className="ra-header-status">
            <span className="ra-status-indicator" />
            SISTEMA
          </div>
        </header>

        <main className="ra-panel-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
