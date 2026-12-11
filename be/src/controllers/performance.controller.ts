import type { Request, Response, NextFunction } from "express";
import { pool } from "../config/database.js";

export async function getWorkerPerformance(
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
        u.tipo_usuario,

        CASE
          WHEN c.id_conductor IS NOT NULL THEN 'Conductor'
          WHEN f.id_funcionario IS NOT NULL THEN 'Funcionario'
        END AS tipo_trabajador,

        c.id_conductor,
        c.licencia,

        f.cargo,
        f.dependencia,

        (
          SELECT COUNT(*)
          FROM camion_conductor cc
          WHERE cc.id_conductor = c.id_conductor
            AND (
              cc.fecha_fin IS NULL
              OR cc.fecha_fin >= CURRENT_TIMESTAMP
            )
        ) AS asignaciones_activas,

        (
          SELECT COUNT(*)
          FROM ubicacion_camion uc
          WHERE uc.id_conductor = c.id_conductor
        ) AS registros_gps,

        (
          SELECT COUNT(*)
          FROM incidente i
          WHERE i.id_usuario = u.id_usuario
        ) AS incidentes_reportados

      FROM usuario u

      LEFT JOIN conductor c
        ON c.id_usuario = u.id_usuario

      LEFT JOIN funcionario f
        ON f.id_usuario = u.id_usuario

      WHERE u.tipo_usuario IN ('conductor', 'funcionario')

      ORDER BY u.nombre ASC, u.apellido ASC
    `);

    res.status(200).json({
      success: true,
      message: "Desempeño de trabajadores consultado correctamente.",
      total: result.rows.length,
      trabajadores: result.rows,
    });
  } catch (error) {
    next(error);
  }
}
