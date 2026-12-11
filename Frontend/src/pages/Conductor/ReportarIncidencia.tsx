import { useState, type FormEvent } from "react";
import { apiRequest } from "../../api/api";
import "../../css/conductor.css";
import * as React from "react";

type IncidenteResponse = {
  success: boolean;
  message: string;
  incidente: {
    id_incidente: number;
    tipo_incidente: string;
    descripcion: string;
    fecha_incidente: string;
    estado: string;
  };
};

const TIPOS_INCIDENTE = [
  { value: "trafico", label: "Tráfico" },
  { value: "accidente", label: "Accidente" },
  { value: "via_cerrada", label: "Vía cerrada" },
  { value: "obras", label: "Obras" },
  { value: "otro", label: "Otro" },
];

export default function ReportarIncidencia() {
  const [tipo, setTipo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const enviarReporte = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setMensaje("");
    setError("");

    if (descripcion.trim().length < 5) {
      setError("La descripción debe tener al menos 5 caracteres.");
      return;
    }

    try {
      setCargando(true);

      const respuesta = await apiRequest<IncidenteResponse>(
        "/incidentes",
        {
          method: "POST",
          body: JSON.stringify({
            tipo_incidente: tipo,
            descripcion: descripcion.trim(),
          }),
        }
      );

      setMensaje(respuesta.message);
      setTipo("");
      setDescripcion("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible registrar la incidencia."
      );
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="conductor-page">
      <header className="conductor-section-header">
        <span className="conductor-section-eyebrow">
          RASTREO AMBIENTAL / CONDUCTOR
        </span>

        <h1>Reportar incidencias</h1>

        <p>
          Registra situaciones de tráfico, accidentes, cierres viales u
          otros acontecimientos durante tu jornada de recolección.
        </p>
      </header>

      <form className="form-card" onSubmit={enviarReporte}>
        <label htmlFor="tipo-incidente">Tipo de incidencia</label>

        <select
          id="tipo-incidente"
          value={tipo}
          onChange={(e) => setTipo(e.target.value)}
          required
        >
          <option value="">Seleccione</option>

          {TIPOS_INCIDENTE.map((opcion) => (
            <option key={opcion.value} value={opcion.value}>
              {opcion.label}
            </option>
          ))}
        </select>

        <label htmlFor="descripcion-incidente">Descripción</label>

        <textarea
          id="descripcion-incidente"
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          placeholder="Describe la situación..."
          minLength={5}
          maxLength={2000}
          required
        />

        <button type="submit" disabled={cargando}>
          {cargando ? "Enviando..." : "Reportar incidencia"}
        </button>

        {mensaje && (
          <p className="mensaje" role="status">
            {mensaje}
          </p>
        )}

        {error && (
          <p className="mensaje error" role="alert">
            {error}
          </p>
        )}
      </form>
    </div>
  );
}
