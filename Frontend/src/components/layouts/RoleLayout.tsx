import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import logo from "../../assets/ambiental2.png";
import { logout } from "../../api/api";
import "../../css/panel.css";

type Props = {
  role: string;
  subtitle: string;
};

type MenuItem = {
  label: string;
  path: string;
  symbol: string;
};

const menus: Record<string, MenuItem[]> = {
  CIUDADANO: [
    { label: "Panel principal", path: "dashboard", symbol: "01" },
    { label: "Mapa de seguimiento", path: "mapa", symbol: "02" },
    { label: "Puntos de reciclaje", path: "reciclaje", symbol: "03" },
    { label: "Mis reportes", path: "reportes", symbol: "04" },
    { label: "Novedades", path: "novedades", symbol: "05" },
  ],

  CONDUCTOR: [
    { label: "Panel principal", path: "dashboard", symbol: "01" },
    { label: "Control GPS", path: "gps", symbol: "02" },
    { label: "Reportar incidencia", path: "reportes", symbol: "03" },
    { label: "Novedades", path: "novedades", symbol: "11" },
    { label: "Historial", path: "historial", symbol: "04" },
    { label: "Gestionar ruta", path: "rutas", symbol: "05" },
    { label: "Registrar recolección", path: "recoleccion", symbol: "06" },
    { label: "Validar recolección", path: "validacion", symbol: "07" },
    { label: "Priorizar reportes", path: "prioridad", symbol: "08" },
    { label: "Horario laboral", path: "horario", symbol: "09" },
    { label: "Reportar fallas", path: "fallas", symbol: "10" },
  ],

  FUNCIONARIO: [
    { label: "Panel principal", path: "dashboard", symbol: "01" },
    { label: "Control GPS", path: "gps", symbol: "02" },
    { label: "Gestión de residuos", path: "basura", symbol: "03" },
    { label: "Historial", path: "historial", symbol: "04" },
    { label: "Horario", path: "horario", symbol: "05" },
    { label: "Prioridad", path: "prioridad", symbol: "06" },
    { label: "Reportes", path: "reportes", symbol: "07" },
    { label: "Rutas", path: "rutas", symbol: "08" },
    { label: "Validación", path: "validacion", symbol: "09" },
    { label: "Novedades", path: "novedades", symbol: "10" },
  ],
};

const roleNames: Record<string, string> = {
  CIUDADANO: "Ciudadano",
  CONDUCTOR: "Conductor",
  FUNCIONARIO: "Funcionario",
};

export default function RoleLayout({ role, subtitle }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const normalizedRole = role.toUpperCase();
  const basePath = `/${normalizedRole.toLowerCase()}`;
  const menuItems = menus[normalizedRole] ?? [];

  const currentItem = menuItems.find(
    (item) => `${basePath}/${item.path}` === location.pathname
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
          <span className="ra-sidebar-caption">
            MENÚ {roleNames[normalizedRole]?.toUpperCase() ?? normalizedRole}
          </span>

          <nav className="ra-sidebar-nav">
            {menuItems.map((item) => (
              <NavLink
                key={item.path}
                to={`${basePath}/${item.path}`}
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
            <span className="ra-user-avatar">
              {roleNames[normalizedRole]?.charAt(0) ?? "U"}
            </span>
            <div>
              <strong>{roleNames[normalizedRole] ?? role}</strong>
              <span>Cuenta de usuario</span>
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
            <span>
              RASTREO AMBIENTAL / {roleNames[normalizedRole]?.toUpperCase()}
            </span>
            <h1>{currentItem?.label ?? subtitle}</h1>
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