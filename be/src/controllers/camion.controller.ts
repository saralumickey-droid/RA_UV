
import type { Request, Response, NextFunction } from "express";
import { pool } from "../config/database.js";

const ESTADOS_VALIDOS = ["activo", "inactivo", "mantenimiento"];

const obtenerId = (valor: string | string[]): number => {
  if (Array.isArray(valor)) return NaN;
  return Number(valor);
};

export const getCamiones = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await pool.query(
      `SELECT
        id_camion,
        placa,
        modelo,
        marca,
        capacidad,
        tipo_vehiculo,
        estado,
        fecha_registro
       FROM camion
       ORDER BY id_camion DESC`
    );

    res.status(200).json({
      success: true,
      message: "Camiones consultados correctamente.",
      total: result.rowCount ?? 0,
      camiones: result.rows,
    });
  } catch (error) {
    next(error);
  }
};

export const createCamion = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const {
    placa,
    modelo,
    marca,
    capacidad,
    tipo_vehiculo,
    estado,
  } = req.body;

  if (typeof placa !== "string" || !placa.trim()) {
    res.status(400).json({
      success: false,
      message: "La placa es obligatoria.",
    });
    return;
  }

  if (
    estado !== undefined &&
    !ESTADOS_VALIDOS.includes(estado)
  ) {
    res.status(400).json({
      success: false,
      message: "El estado del camión no es válido.",
    });
    return;
  }

  if (
    capacidad !== undefined &&
    capacidad !== null &&
    (!Number.isFinite(Number(capacidad)) || Number(capacidad) < 0)
  ) {
    res.status(400).json({
      success: false,
      message: "La capacidad debe ser un número mayor o igual a cero.",
    });
    return;
  }

  try {
    const result = await pool.query(
      `INSERT INTO camion (
        placa,
        modelo,
        marca,
        capacidad,
        tipo_vehiculo,
        estado
      )
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *`,
      [
        placa.trim().toUpperCase(),
        modelo?.trim() || null,
        marca?.trim() || null,
        capacidad ?? null,
        tipo_vehiculo?.trim() || null,
        estado || "activo",
      ]
    );

    res.status(201).json({
      success: true,
      message: "Camión registrado correctamente.",
      camion: result.rows[0],
    });
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "23505"
    ) {
      res.status(409).json({
        success: false,
        message: "Ya existe un camión registrado con esa placa.",
      });
      return;
    }

    next(error);
  }
};

export const updateCamion = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const idCamion = obtenerId(req.params.id);

  if (!Number.isSafeInteger(idCamion) || idCamion <= 0) {
    res.status(400).json({
      success: false,
      message: "El identificador del camión no es válido.",
    });
    return;
  }

  const {
    placa,
    modelo,
    marca,
    capacidad,
    tipo_vehiculo,
    estado,
  } = req.body;

  if (typeof placa !== "string" || !placa.trim()) {
    res.status(400).json({
      success: false,
      message: "La placa es obligatoria.",
    });
    return;
  }

  if (
    typeof estado !== "string" ||
    !ESTADOS_VALIDOS.includes(estado)
  ) {
    res.status(400).json({
      success: false,
      message: "El estado del camión no es válido.",
    });
    return;
  }

  if (
    capacidad !== undefined &&
    capacidad !== null &&
    (!Number.isFinite(Number(capacidad)) || Number(capacidad) < 0)
  ) {
    res.status(400).json({
      success: false,
      message: "La capacidad debe ser un número mayor o igual a cero.",
    });
    return;
  }

  try {
    const result = await pool.query(
      `UPDATE camion
       SET placa = $1,
           modelo = $2,
           marca = $3,
           capacidad = $4,
           tipo_vehiculo = $5,
           estado = $6
       WHERE id_camion = $7
       RETURNING *`,
      [
        placa.trim().toUpperCase(),
        modelo?.trim() || null,
        marca?.trim() || null,
        capacidad ?? null,
        tipo_vehiculo?.trim() || null,
        estado,
        idCamion,
      ]
    );

    if (result.rowCount === 0) {
      res.status(404).json({
        success: false,
        message: "El camión no existe.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Camión actualizado correctamente.",
      camion: result.rows[0],
    });
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "23505"
    ) {
      res.status(409).json({
        success: false,
        message: "Ya existe otro camión con esa placa.",
      });
      return;
    }

    next(error);
  }
};

export const deleteCamion = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const idCamion = obtenerId(req.params.id);

  if (!Number.isSafeInteger(idCamion) || idCamion <= 0) {
    res.status(400).json({
      success: false,
      message: "El identificador del camión no es válido.",
    });
    return;
  }

  try {
    const result = await pool.query(
      `DELETE FROM camion
       WHERE id_camion = $1
       RETURNING id_camion`,
      [idCamion]
    );

    if (result.rowCount === 0) {
      res.status(404).json({
        success: false,
        message: "El camión no existe.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Camión eliminado correctamente.",
    });
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "23503"
    ) {
      res.status(409).json({
        success: false,
        message:
          "No se puede eliminar el camión porque tiene registros asociados.",
      });
      return;
    }

    next(error);
  }
};

export const getCamionesActivos = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await pool.query(
      `SELECT
        id_camion,
        placa,
        modelo,
        marca,
        capacidad,
        tipo_vehiculo,
        estado
       FROM camion
       WHERE estado = 'activo'
       ORDER BY placa ASC`
    );

    res.status(200).json({
      success: true,
      total: result.rowCount ?? 0,
      camiones: result.rows,
    });
  } catch (error) {
    next(error);
  }
};