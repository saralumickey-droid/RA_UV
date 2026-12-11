import type { Request, Response, NextFunction } from "express";
import { pool } from "../config/database.js";

const validTypes = ["Camión no pasó", "Acumulación de residuos", "Problema en punto de reciclaje", "Otro"];

export async function createReport(req: Request, res: Response, next: NextFunction) {
  try {
    const { tipo_reporte, descripcion, direccion, latitud, longitud } = req.body ?? {};
    if (typeof tipo_reporte !== "string" || !validTypes.includes(tipo_reporte)) {
      res.status(400).json({ success: false, message: "Selecciona un tipo de reporte válido." }); return;
    }
    if (typeof descripcion !== "string" || !descripcion.trim()) {
      res.status(400).json({ success: false, message: "La descripción es obligatoria." }); return;
    }
    if (direccion != null && (typeof direccion !== "string" || direccion.length > 255)) {
      res.status(400).json({ success: false, message: "La dirección no puede superar 255 caracteres." }); return;
    }
    const lat = latitud === "" || latitud == null ? null : Number(latitud);
    const lon = longitud === "" || longitud == null ? null : Number(longitud);
    if (lat !== null && (!Number.isFinite(lat) || lat < -90 || lat > 90)) {
      res.status(400).json({ success: false, message: "La latitud debe estar entre -90 y 90." }); return;
    }
    if (lon !== null && (!Number.isFinite(lon) || lon < -180 || lon > 180)) {
      res.status(400).json({ success: false, message: "La longitud debe estar entre -180 y 180." }); return;
    }
    const result = await pool.query(
      `INSERT INTO reporte (id_usuario, tipo_reporte, descripcion, direccion, latitud, longitud)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id_reporte, tipo_reporte, descripcion, direccion, latitud, longitud, fecha_reporte, estado`,
      [req.user!.id_usuario, tipo_reporte, descripcion.trim(), direccion?.trim() || null, lat, lon]
    );
    res.status(201).json({ success: true, message: "Reporte registrado correctamente.", reporte: result.rows[0] });
  } catch (error) { next(error); }
}

export async function getMyReports(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await pool.query(
      `SELECT id_reporte, tipo_reporte, descripcion, direccion, latitud, longitud, fecha_reporte, estado
       FROM reporte WHERE id_usuario = $1 ORDER BY fecha_reporte DESC NULLS LAST, id_reporte DESC`,
      [req.user!.id_usuario]
    );
    res.json({ success: true, reportes: result.rows });
  } catch (error) { next(error); }
}

export async function getAllReports(_req: Request, res: Response, next: NextFunction) {
  try {
    const result = await pool.query(
      `SELECT r.id_reporte, r.tipo_reporte, r.descripcion, r.direccion, r.latitud, r.longitud,
       r.fecha_reporte, r.estado, r.prioridad, u.nombre, u.apellido
       FROM reporte r JOIN usuario u ON u.id_usuario = r.id_usuario
       ORDER BY r.fecha_reporte DESC NULLS LAST, r.id_reporte DESC`
    );
    res.json({ success: true, reportes: result.rows });
  } catch (error) { next(error); }
}

export async function updateReportStatus(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = Number(req.params.id);
    const { estado } = req.body ?? {};

    const validStates = [
      "pendiente",
      "en_revision",
      "atendido",
      "rechazado",
    ];

    if (!Number.isSafeInteger(id) || id <= 0) {
      res.status(400).json({
        success: false,
        message: "El identificador del reporte no es válido.",
      });
      return;
    }

    if (typeof estado !== "string" || !validStates.includes(estado)) {
      res.status(400).json({
        success: false,
        message: "El estado seleccionado no es válido.",
      });
      return;
    }

    const result = await pool.query(
      `UPDATE reporte
       SET estado = $1
       WHERE id_reporte = $2
       RETURNING id_reporte, estado`,
      [estado, id]
    );

    if (result.rowCount === 0) {
      res.status(404).json({
        success: false,
        message: "No se encontró el reporte solicitado.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Estado del reporte actualizado correctamente.",
      reporte: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
}


export async function updateReportPriority(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = Number(req.params.id);
    const { prioridad } = req.body ?? {};

    const prioridadesValidas = ["baja", "media", "alta"];

    if (!Number.isSafeInteger(id) || id <= 0) {
      res.status(400).json({
        success: false,
        message: "El identificador del reporte no es válido.",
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

    const result = await pool.query(
      `UPDATE reporte
       SET prioridad = $1
       WHERE id_reporte = $2
       RETURNING id_reporte, prioridad`,
      [prioridad, id]
    );

    if (result.rowCount === 0) {
      res.status(404).json({
        success: false,
        message: "No se encontró el reporte solicitado.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Prioridad del reporte actualizada correctamente.",
      reporte: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
}
