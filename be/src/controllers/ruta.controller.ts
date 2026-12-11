
import type { Request, Response, NextFunction } from "express";
import { pool } from "../config/database.js";

const obtenerId = (valor: string | string[]): number => {
  if (Array.isArray(valor)) return NaN;
  return Number(valor);
};

const ESTADOS_VALIDOS = ["activa", "inactiva", "finalizada"];

export async function getRutas(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const resultado = await pool.query(`
      SELECT
        id_ruta,
        nombre,
        descripcion,
        fecha_creacion,
        hora_inicio,
        hora_fin,
        estado
      FROM ruta
      ORDER BY id_ruta DESC
    `);

    res.status(200).json({
      success: true,
      rutas: resultado.rows,
    });
  } catch (error) {
    next(error);
  }
}

export async function createRuta(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { nombre, descripcion, hora_inicio, hora_fin, estado } = req.body;

    if (!nombre || typeof nombre !== "string" || !nombre.trim()) {
      res.status(400).json({
        success: false,
        message: "El nombre de la ruta es obligatorio.",
      });
      return;
    }

    const estadoRuta = estado ?? "activa";

    if (!ESTADOS_VALIDOS.includes(estadoRuta)) {
      res.status(400).json({
        success: false,
        message: "El estado de la ruta no es válido.",
      });
      return;
    }

    if (hora_inicio && hora_fin && hora_fin <= hora_inicio) {
      res.status(400).json({
        success: false,
        message: "La hora final debe ser posterior a la hora inicial.",
      });
      return;
    }

    const resultado = await pool.query(
      `INSERT INTO ruta
        (nombre, descripcion, hora_inicio, hora_fin, estado)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        nombre.trim(),
        descripcion?.trim() || null,
        hora_inicio || null,
        hora_fin || null,
        estadoRuta,
      ]
    );

    res.status(201).json({
      success: true,
      message: "Ruta creada correctamente.",
      ruta: resultado.rows[0],
    });
  } catch (error) {
    next(error);
  }
}

export async function updateRuta(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = obtenerId(req.params.id);
    const { nombre, descripcion, hora_inicio, hora_fin, estado } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({
        success: false,
        message: "El identificador de la ruta no es válido.",
      });
      return;
    }

    if (!nombre || typeof nombre !== "string" || !nombre.trim()) {
      res.status(400).json({
        success: false,
        message: "El nombre de la ruta es obligatorio.",
      });
      return;
    }

    if (!ESTADOS_VALIDOS.includes(estado)) {
      res.status(400).json({
        success: false,
        message: "El estado de la ruta no es válido.",
      });
      return;
    }

    if (hora_inicio && hora_fin && hora_fin <= hora_inicio) {
      res.status(400).json({
        success: false,
        message: "La hora final debe ser posterior a la hora inicial.",
      });
      return;
    }

    const resultado = await pool.query(
      `UPDATE ruta
       SET nombre = $1,
           descripcion = $2,
           hora_inicio = $3,
           hora_fin = $4,
           estado = $5
       WHERE id_ruta = $6
       RETURNING *`,
      [
        nombre.trim(),
        descripcion?.trim() || null,
        hora_inicio || null,
        hora_fin || null,
        estado,
        id,
      ]
    );

    if (resultado.rowCount === 0) {
      res.status(404).json({
        success: false,
        message: "La ruta no existe.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Ruta actualizada correctamente.",
      ruta: resultado.rows[0],
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteRuta(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = obtenerId(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({
        success: false,
        message: "El identificador de la ruta no es válido.",
      });
      return;
    }

    const resultado = await pool.query(
      "DELETE FROM ruta WHERE id_ruta = $1 RETURNING id_ruta",
      [id]
    );

    if (resultado.rowCount === 0) {
      res.status(404).json({
        success: false,
        message: "La ruta no existe.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Ruta eliminada correctamente.",
    });
  } catch (error) {
    next(error);
  }
}
