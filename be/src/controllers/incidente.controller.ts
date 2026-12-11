
import type { Request, Response, NextFunction } from "express";
import { pool } from "../config/database.js";

const TIPOS_INCIDENTE = [
  "trafico",
  "accidente",
  "via_cerrada",
  "obras",
  "otro",
] as const;

type TipoIncidente = (typeof TIPOS_INCIDENTE)[number];

export async function crearIncidente(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const { tipo_incidente, descripcion } = req.body ?? {};

  if (
    typeof tipo_incidente !== "string" ||
    !TIPOS_INCIDENTE.includes(tipo_incidente as TipoIncidente)
  ) {
    res.status(400).json({
      success: false,
      message: "Selecciona un tipo de incidencia válido.",
    });
    return;
  }

  if (
    typeof descripcion !== "string" ||
    descripcion.trim().length < 5 ||
    descripcion.trim().length > 2000
  ) {
    res.status(400).json({
      success: false,
      message: "La descripción debe tener entre 5 y 2000 caracteres.",
    });
    return;
  }

  try {
    const asignacion = await pool.query<{
        id_camion: number;
    }>(
        `SELECT cc.id_camion
        FROM conductor c
        INNER JOIN camion_conductor cc
            ON cc.id_conductor = c.id_conductor
        WHERE c.id_usuario = $1
            AND (
            cc.fecha_fin IS NULL
            OR cc.fecha_fin >= CURRENT_TIMESTAMP
            )
        ORDER BY cc.fecha_inicio DESC NULLS LAST
        LIMIT 1`,
        [req.user!.id_usuario]
        );

        const camion = asignacion.rows[0] ?? null;

    const result = await pool.query(
      `INSERT INTO incidente (
         id_camion,
         id_ruta,
         id_usuario,
         tipo_incidente,
         descripcion,
         estado
       )
       VALUES ($1, $2, $3, $4, $5, 'reportado')
       RETURNING
         id_incidente,
         id_camion,
         id_ruta,
         id_usuario,
         tipo_incidente,
         descripcion,
         fecha_incidente,
         estado`,
      [
        camion?.id_camion ?? null,
        null,
        req.user!.id_usuario,
        tipo_incidente,
        descripcion.trim(),
      ]
    );

    res.status(201).json({
      success: true,
      message: "Incidencia reportada correctamente.",
      incidente: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
}
