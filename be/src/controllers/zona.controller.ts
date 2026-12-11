
import type { Request, Response, NextFunction } from "express";
import { pool } from "../config/database.js";

const obtenerId = (valor: string | string[]): number => {
  if (Array.isArray(valor)) return NaN;
  return Number(valor);
};

export async function getZonas(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const resultado = await pool.query(`
      SELECT
        id_zona,
        nombre,
        descripcion,
        localidad,
        direccion_referencia,
        poligono,
        estado
      FROM zona
      ORDER BY id_zona DESC
    `);

    res.status(200).json({
      success: true,
      zonas: resultado.rows,
    });
  } catch (error) {
    next(error);
  }
}

export async function createZona(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const {
      nombre,
      descripcion,
      localidad,
      direccion_referencia,
      poligono,
    } = req.body;

    if (typeof nombre !== "string" || !nombre.trim()) {
      res.status(400).json({
        success: false,
        message: "El nombre de la zona es obligatorio.",
      });
      return;
    }

    const resultado = await pool.query(
      `INSERT INTO zona
        (nombre, descripcion, localidad, direccion_referencia, poligono)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        nombre.trim(),
        descripcion?.trim() || null,
        localidad?.trim() || null,
        direccion_referencia?.trim() || null,
        poligono?.trim() || null,
      ]
    );

    res.status(201).json({
      success: true,
      message: "Zona creada correctamente.",
      zona: resultado.rows[0],
    });
  } catch (error) {
    next(error);
  }
}

export async function updateZona(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = obtenerId(req.params.id);

    const {
      nombre,
      descripcion,
      localidad,
      direccion_referencia,
      poligono,
    } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({
        success: false,
        message: "El identificador de la zona no es válido.",
      });
      return;
    }

    if (typeof nombre !== "string" || !nombre.trim()) {
      res.status(400).json({
        success: false,
        message: "El nombre de la zona es obligatorio.",
      });
      return;
    }

    const resultado = await pool.query(
      `UPDATE zona
       SET nombre = $1,
           descripcion = $2,
           localidad = $3,
           direccion_referencia = $4,
           poligono = $5
       WHERE id_zona = $6
       RETURNING *`,
      [
        nombre.trim(),
        descripcion?.trim() || null,
        localidad?.trim() || null,
        direccion_referencia?.trim() || null,
        poligono?.trim() || null,
        id,
      ]
    );

    if (resultado.rowCount === 0) {
      res.status(404).json({
        success: false,
        message: "La zona no existe.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Zona actualizada correctamente.",
      zona: resultado.rows[0],
    });
  } catch (error) {
    next(error);
  }
}

export async function changeZonaEstado(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = obtenerId(req.params.id);
    const { estado } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({
        success: false,
        message: "El identificador de la zona no es válido.",
      });
      return;
    }

    if (typeof estado !== "boolean") {
      res.status(400).json({
        success: false,
        message: "El estado debe ser verdadero o falso.",
      });
      return;
    }

    const resultado = await pool.query(
      `UPDATE zona
       SET estado = $1
       WHERE id_zona = $2
       RETURNING *`,
      [estado, id]
    );

    if (resultado.rowCount === 0) {
      res.status(404).json({
        success: false,
        message: "La zona no existe.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Estado de la zona actualizado correctamente.",
      zona: resultado.rows[0],
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteZona(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = obtenerId(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({
        success: false,
        message: "El identificador de la zona no es válido.",
      });
      return;
    }

    const resultado = await pool.query(
      "DELETE FROM zona WHERE id_zona = $1 RETURNING id_zona",
      [id]
    );

    if (resultado.rowCount === 0) {
      res.status(404).json({
        success: false,
        message: "La zona no existe.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Zona eliminada correctamente.",
    });
  } catch (error) {
    next(error);
  }
}
