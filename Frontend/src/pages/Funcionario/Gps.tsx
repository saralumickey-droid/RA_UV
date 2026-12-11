import Mapa from "../../components/Mapa";
import "../../css/panel.css";

export default function GpsFuncionario() {
  return (
    <section className="ra-citizen-map-page">
      <div className="ra-page-heading">
        <div>
          <span className="ra-eyebrow">
            RASTREO AMBIENTAL / FUNCIONARIO
          </span>

          <h2>Supervisión GPS</h2>

          <p>
            Consulta la ubicación de los vehículos, verifica el estado
            de sus señales GPS y supervisa las rutas y zonas de recolección.
          </p>
        </div>

        <span className="ra-gps-badge">
          SUPERVISIÓN OPERATIVA
        </span>
      </div>

      <Mapa />
    </section>
  );
}
