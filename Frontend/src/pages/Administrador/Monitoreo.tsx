import { Link } from "react-router-dom";
import Mapa from "../../components/Mapa";

export default function Monitoreo() {
  return (
    <div className="page-container">
      <Link to="/administrador/dashboard" className="ra-back-link">
        Volver
      </Link>

      <div className="role-title">
        <h2>Monitoreo de camiones</h2>
        <p>
          Consulta la ubicación reportada de los vehículos,
          las rutas registradas y los puntos de reciclaje.
        </p>
      </div>

      <Mapa />
    </div>
  );
}
