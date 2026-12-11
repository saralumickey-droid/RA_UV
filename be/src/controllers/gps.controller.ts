import type { Request, Response } from "express";
import { pool } from "../config/database.js";

type Coordinates = {
  latitud: number;
  longitud: number;
  precision_metros: number | null;
  velocidad: number | null;
  rumbo_grados: number | null;
};

function readCoordinates(body: unknown): Coordinates | null {
  if (!body || typeof body !== "object") return null;
  const value = body as Record<string, unknown>;
  const latitud = Number(value.latitud);
  const longitud = Number(value.longitud);
  if (!Number.isFinite(latitud) || latitud < -90 || latitud > 90) return null;
  if (!Number.isFinite(longitud) || longitud < -180 || longitud > 180) return null;

  const optionalNumber = (key: string): number | null => {
    const raw = value[key];
    if (raw === undefined || raw === null || raw === "") return null;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : null;
  };

  const precision = optionalNumber("precision_metros");
  const velocidad = optionalNumber("velocidad_m_s");
  const rumbo = optionalNumber("rumbo_grados");
  if (precision !== null && precision < 0) return null;
  if (velocidad !== null && velocidad < 0) return null;
  if (rumbo !== null && (rumbo < 0 || rumbo > 360)) return null;

  return {
    latitud,
    longitud,
    precision_metros: precision,
    // Neon conserva el nombre de columna `velocidad`; el valor se almacena en m/s.
    velocidad,
    rumbo_grados: rumbo,
  };
}

async function getAssignedVehicle(userId: number) {
  const result = await pool.query<{
    id_conductor: number;
    id_camion: number;
    placa: string;
  }>(
    `SELECT c.id_conductor, cc.id_camion, cam.placa
     FROM conductor c
     INNER JOIN camion_conductor cc ON cc.id_conductor = c.id_conductor
     INNER JOIN camion cam ON cam.id_camion = cc.id_camion
     WHERE c.id_usuario = $1
       AND (cc.fecha_fin IS NULL OR cc.fecha_fin >= CURRENT_TIMESTAMP)
     ORDER BY cc.fecha_inicio DESC NULLS LAST
     LIMIT 1`,
    [userId]
  );
  return result.rows[0] ?? null;
}

export async function startTracking(req: Request, res: Response): Promise<void> {
  const coords = readCoordinates(req.body);
  if (!coords) {
    res.status(400).json({ success: false, message: "Las coordenadas GPS o sus datos complementarios no son válidos." });
    return;
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const assignment = await getAssignedVehicle(req.user!.id_usuario);
    if (!assignment) {
      await client.query("ROLLBACK");
      res.status(409).json({ success: false, message: "No tienes un camión asignado actualmente." });
      return;
    }

    // Serializa el inicio para el mismo vehículo y evita dos sesiones activas.
    await client.query("SELECT id_camion FROM camion WHERE id_camion = $1 FOR UPDATE", [assignment.id_camion]);
    await client.query(
      `UPDATE ubicacion_camion
       SET seguimiento_activo = FALSE
       WHERE id_camion = $1 AND seguimiento_activo = TRUE`,
      [assignment.id_camion]
    );
    const result = await client.query(
      `INSERT INTO ubicacion_camion
        (id_camion, id_conductor, latitud, longitud, precision_metros, velocidad, rumbo_grados, seguimiento_activo, fecha_hora)
       VALUES ($1, $2, $3, $4, $5, $6, $7, TRUE, CURRENT_TIMESTAMP)
       RETURNING id_ubicacion, id_camion, id_conductor, latitud, longitud,
                 precision_metros, velocidad, rumbo_grados, fecha_hora, seguimiento_activo`,
      [assignment.id_camion, assignment.id_conductor, coords.latitud, coords.longitud,
        coords.precision_metros, coords.velocidad, coords.rumbo_grados]
    );
    await client.query("COMMIT");

    res.status(201).json({
      success: true,
      message: `Seguimiento iniciado para el vehículo ${assignment.placa}.`,
      ubicacion: result.rows[0],
    });
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    console.error("Error iniciando seguimiento GPS:", error);
    res.status(500).json({ success: false, message: "No fue posible iniciar el seguimiento GPS." });
  } finally {
    client.release();
  }
}

export async function updateLocation(req: Request, res: Response): Promise<void> {
  const coords = readCoordinates(req.body);
  if (!coords) {
    res.status(400).json({ success: false, message: "Las coordenadas GPS o sus datos complementarios no son válidos." });
    return;
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const assignment = await getAssignedVehicle(req.user!.id_usuario);
    if (!assignment) {
      await client.query("ROLLBACK");
      res.status(409).json({ success: false, message: "No tienes un camión asignado actualmente." });
      return;
    }

    // El mismo bloqueo serializa las actualizaciones con la acción de detener GPS.
    await client.query("SELECT id_camion FROM camion WHERE id_camion = $1 FOR UPDATE", [assignment.id_camion]);
    const active = await client.query<{ seguimiento_activo: boolean }>(
      `SELECT seguimiento_activo
       FROM ubicacion_camion
       WHERE id_camion = $1
       ORDER BY fecha_hora DESC, id_ubicacion DESC
       LIMIT 1`,
      [assignment.id_camion]
    );
    if (!active.rows[0]?.seguimiento_activo) {
      await client.query("ROLLBACK");
      res.status(409).json({ success: false, message: "El seguimiento está detenido. Inícialo desde el panel GPS." });
      return;
    }

    const result = await client.query(
      `INSERT INTO ubicacion_camion
        (id_camion, id_conductor, latitud, longitud, precision_metros, velocidad, rumbo_grados, seguimiento_activo, fecha_hora)
       VALUES ($1, $2, $3, $4, $5, $6, $7, TRUE, CURRENT_TIMESTAMP)
       RETURNING id_ubicacion, id_camion, id_conductor, latitud, longitud,
                 precision_metros, velocidad, rumbo_grados, fecha_hora, seguimiento_activo`,
      [assignment.id_camion, assignment.id_conductor, coords.latitud, coords.longitud,
        coords.precision_metros, coords.velocidad, coords.rumbo_grados]
    );
    await client.query("COMMIT");
    res.status(201).json({ success: true, ubicacion: result.rows[0] });
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    console.error("Error guardando ubicación GPS:", error);
    res.status(500).json({ success: false, message: "No fue posible guardar la ubicación GPS." });
  } finally {
    client.release();
  }
}

export async function stopTracking(req: Request, res: Response): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const assignment = await getAssignedVehicle(req.user!.id_usuario);
    if (!assignment) {
      await client.query("ROLLBACK");
      res.status(409).json({ success: false, message: "No tienes un camión asignado actualmente." });
      return;
    }
    await client.query("SELECT id_camion FROM camion WHERE id_camion = $1 FOR UPDATE", [assignment.id_camion]);
    await client.query(
      `UPDATE ubicacion_camion
       SET seguimiento_activo = FALSE
       WHERE id_camion = $1 AND seguimiento_activo = TRUE`,
      [assignment.id_camion]
    );
    await client.query("COMMIT");
    res.status(200).json({ success: true, message: "Seguimiento GPS detenido correctamente." });
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    console.error("Error deteniendo seguimiento GPS:", error);
    res.status(500).json({ success: false, message: "No fue posible detener el seguimiento GPS." });
  } finally {
    client.release();
  }
}

export async function getDriverTrackingStatus(req: Request, res: Response): Promise<void> {
  try {
    const assignment = await getAssignedVehicle(req.user!.id_usuario);
    if (!assignment) {
      res.status(200).json({ success: true, asignacion: null, ubicacion: null, activo: false });
      return;
    }
    const result = await pool.query(
      `SELECT latitud, longitud, precision_metros, velocidad, rumbo_grados,
              fecha_hora, seguimiento_activo,
              (seguimiento_activo = TRUE AND fecha_hora >= CURRENT_TIMESTAMP - INTERVAL '2 minutes') AS gps_reciente
       FROM ubicacion_camion
       WHERE id_camion = $1
       ORDER BY fecha_hora DESC, id_ubicacion DESC
       LIMIT 1`,
      [assignment.id_camion]
    );
    const location = result.rows[0] ?? null;
    res.status(200).json({
      success: true,
      asignacion: { id_camion: assignment.id_camion, placa: assignment.placa },
      ubicacion: location,
      activo: Boolean(location?.gps_reciente),
    });
  } catch (error) {
    console.error("Error consultando estado GPS:", error);
    res.status(500).json({ success: false, message: "No fue posible consultar el estado GPS." });
  }
}
