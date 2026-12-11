import type { Request, Response, NextFunction } from "express";
import { pool } from "../config/database.js";

const obtenerId = (valor: string | string[]): number => {
  if (Array.isArray(valor)) return NaN;
  return Number(valor);
};

// Consultar conductores y sus asignaciones vigentes.
export async function getConductores(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await pool.query(`
      SELECT
        c.id_conductor,
        c.id_usuario,
        u.nombre,
        u.apellido,
        u.correo,
        u.telefono,
        u.tipo_usuario,
        c.num_documento,
        c.licencia,
        c.vehiculo_asignado,

        cc.id_camion_conductor,
        cc.id_camion,
        cam.placa,
        cc.fecha_inicio,
        cc.fecha_fin

      FROM conductor c

      INNER JOIN usuario u
        ON u.id_usuario = c.id_usuario

      LEFT JOIN camion_conductor cc
        ON cc.id_conductor = c.id_conductor
        AND (
          cc.fecha_fin IS NULL
          OR cc.fecha_fin >= CURRENT_TIMESTAMP
        )

      LEFT JOIN camion cam
        ON cam.id_camion = cc.id_camion

      ORDER BY u.nombre ASC, u.apellido ASC
    `);

    res.status(200).json({
      success: true,
      message: "Conductores consultados correctamente.",
      total: result.rows.length,
      conductores: result.rows,
    });
  } catch (error) {
    next(error);
  }
}

// Consultar usuarios con rol conductor que todavía no están registrados.
export async function getAvailableDriverUsers(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await pool.query(`
      SELECT
        u.id_usuario,
        u.nombre,
        u.apellido,
        u.correo,
        u.telefono
      FROM usuario u
      LEFT JOIN conductor c
        ON c.id_usuario = u.id_usuario
      WHERE u.tipo_usuario = 'conductor'
        AND c.id_conductor IS NULL
      ORDER BY u.nombre ASC, u.apellido ASC
    `);

    res.status(200).json({
      success: true,
      total: result.rows.length,
      usuarios: result.rows,
    });
  } catch (error) {
    next(error);
  }
}

// Registrar un conductor asociado a un usuario existente.
export async function createConductor(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const {
    id_usuario,
    num_documento,
    licencia,
    vehiculo_asignado,
  } = req.body ?? {};

  const usuarioId = Number(id_usuario);

  if (!Number.isSafeInteger(usuarioId) || usuarioId <= 0) {
    res.status(400).json({
      success: false,
      message: "El usuario seleccionado no es válido.",
    });
    return;
  }

  const campos = [num_documento, licencia, vehiculo_asignado];

  if (
    campos.some(
      (valor) =>
        valor !== undefined &&
        valor !== null &&
        typeof valor !== "string"
    )
  ) {
    res.status(400).json({
      success: false,
      message: "Los datos del conductor deben ser textos válidos.",
    });
    return;
  }

  try {
    const usuario = await pool.query(
      `SELECT id_usuario
       FROM usuario
       WHERE id_usuario = $1
         AND tipo_usuario = 'conductor'`,
      [usuarioId]
    );

    if (usuario.rowCount === 0) {
      res.status(404).json({
        success: false,
        message: "No existe un usuario disponible con rol de conductor.",
      });
      return;
    }

    const result = await pool.query(
      `INSERT INTO conductor (
        id_usuario,
        num_documento,
        licencia,
        vehiculo_asignado
      )
      VALUES ($1, $2, $3, $4)
      RETURNING *`,
      [
        usuarioId,
        num_documento?.trim() || null,
        licencia?.trim() || null,
        vehiculo_asignado?.trim() || null,
      ]
    );

    res.status(201).json({
      success: true,
      message: "Conductor registrado correctamente.",
      conductor: result.rows[0],
    });
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "23505"
    ) {
      res.status(409).json({
        success: false,
        message: "Este usuario ya está registrado como conductor.",
      });
      return;
    }

    next(error);
  }
}

// Actualizar los datos de un conductor.
export async function updateConductor(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const idConductor = obtenerId(req.params.id);

  if (!Number.isSafeInteger(idConductor) || idConductor <= 0) {
    res.status(400).json({
      success: false,
      message: "El identificador del conductor no es válido.",
    });
    return;
  }

  const {
    num_documento,
    licencia,
    vehiculo_asignado,
  } = req.body ?? {};

  const campos = [num_documento, licencia, vehiculo_asignado];

  if (
    campos.some(
      (valor) =>
        valor !== undefined &&
        valor !== null &&
        typeof valor !== "string"
    )
  ) {
    res.status(400).json({
      success: false,
      message: "Los datos del conductor deben ser textos válidos.",
    });
    return;
  }

  try {
    const result = await pool.query(
      `UPDATE conductor
       SET num_documento = $1,
           licencia = $2,
           vehiculo_asignado = $3
       WHERE id_conductor = $4
       RETURNING *`,
      [
        num_documento?.trim() || null,
        licencia?.trim() || null,
        vehiculo_asignado?.trim() || null,
        idConductor,
      ]
    );

    if (result.rowCount === 0) {
      res.status(404).json({
        success: false,
        message: "El conductor no existe.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Conductor actualizado correctamente.",
      conductor: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
}
