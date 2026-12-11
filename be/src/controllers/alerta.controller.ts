import type { Request, Response, NextFunction } from "express";
import { pool } from "../config/database.js";

const prioridadesValidas = ["baja", "media", "alta"];
const estadosValidos = ["activa", "atendida", "cerrada"];

export async function getAlerts(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await pool.query(`
      SELECT
        a.id_alerta,
        a.id_camion,
        c.placa,
        a.id_ruta,
        r.nombre AS nombre_ruta,
        a.tipo_alerta,
        a.descripcion,
        a.fecha_alerta,
        a.prioridad,
        a.estado
      FROM alerta a
      LEFT JOIN camion c ON c.id_camion = a.id_camion
      LEFT JOIN ruta r ON r.id_ruta = a.id_ruta
      ORDER BY a.fecha_alerta DESC NULLS LAST, a.id_alerta DESC
    `);

    res.status(200).json({
      success: true,
      total: result.rows.length,
      alertas: result.rows,
    });
  } catch (error) {
    next(error);
  }
}

export async function createAlert(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const {
      tipo_alerta,
      descripcion,
      prioridad = "media",
      id_camion,
      id_ruta,
    } = req.body ?? {};

    if (typeof tipo_alerta !== "string" || !tipo_alerta.trim()) {
      res.status(400).json({
        success: false,
        message: "El tipo de alerta es obligatorio.",
      });
      return;
    }

    if (typeof descripcion !== "string" || !descripcion.trim()) {
      res.status(400).json({
        success: false,
        message: "La descripción es obligatoria.",
      });
      return;
    }

    if (
      typeof prioridad !== "string" ||
      !prioridadesValidas.includes(prioridad)
    ) {
      res.status(400).json({
        success: false,
        message: "La prioridad seleccionada no es válida.",
      });
      return;
    }

    const camionId =
      id_camion === "" || id_camion == null ? null : Number(id_camion);

    const rutaId =
      id_ruta === "" || id_ruta == null ? null : Number(id_ruta);

    if (
      camionId !== null &&
      (!Number.isSafeInteger(camionId) || camionId <= 0)
    ) {
      res.status(400).json({
        success: false,
        message: "El identificador del camión no es válido.",
      });
      return;
    }

    if (rutaId !== null && (!Number.isSafeInteger(rutaId) || rutaId <= 0)) {
      res.status(400).json({
        success: false,
        message: "El identificador de la ruta no es válido.",
      });
      return;
    }

    const result = await pool.query(
      `INSERT INTO alerta (
        id_camion,
        id_ruta,
        tipo_alerta,
        descripcion,
        prioridad,
        estado
      )
      VALUES ($1, $2, $3, $4, $5, 'activa')
      RETURNING *`,
      [camionId, rutaId, tipo_alerta.trim(), descripcion.trim(), prioridad]
    );

    res.status(201).json({
      success: true,
      message: "Alerta registrada correctamente.",
      alerta: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
}

export async function updateAlertStatus(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = Number(req.params.id);
    const { estado } = req.body ?? {};

    if (!Number.isSafeInteger(id) || id <= 0) {
      res.status(400).json({
        success: false,
        message: "El identificador de la alerta no es válido.",
      });
      return;
    }

    if (typeof estado !== "string" || !estadosValidos.includes(estado)) {
      res.status(400).json({
        success: false,
        message: "El estado seleccionado no es válido.",
      });
      return;
    }

    const result = await pool.query(
      `UPDATE alerta
       SET estado = $1
       WHERE id_alerta = $2
       RETURNING id_alerta, estado`,
      [estado, id]
    );

    if (result.rowCount === 0) {
      res.status(404).json({
        success: false,
        message: "No se encontró la alerta solicitada.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Estado de la alerta actualizado correctamente.",
      alerta: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
}
