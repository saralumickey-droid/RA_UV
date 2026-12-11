
import { pool } from "../config/database.js";

export interface ConductorDisponible {
  id_conductor: number;
  id_usuario: number;
  nombre: string;
  apellido: string;
  licencia: string | null;
}

export interface CamionDisponible {
  id_camion: number;
  placa: string;
  marca: string | null;
  modelo: string | null;
  estado: string;
}

export const obtenerConductoresDisponibles = async (): Promise<
  ConductorDisponible[]
> => {
  const result = await pool.query<ConductorDisponible>(
    `SELECT
       c.id_conductor,
       c.id_usuario,
       u.nombre,
       u.apellido,
       c.licencia
     FROM conductor c
     INNER JOIN usuario u ON u.id_usuario = c.id_usuario
     WHERE NOT EXISTS (
       SELECT 1
       FROM camion_conductor cc
       WHERE cc.id_conductor = c.id_conductor
         AND cc.fecha_fin IS NULL
     )
     ORDER BY u.nombre ASC, u.apellido ASC`
  );

  return result.rows;
};

export const obtenerCamionesDisponibles = async (): Promise<
  CamionDisponible[]
> => {
  const result = await pool.query<CamionDisponible>(
    `SELECT
       c.id_camion,
       c.placa,
       c.marca,
       c.modelo,
       c.estado
     FROM camion c
     WHERE c.estado = 'activo'
       AND NOT EXISTS (
         SELECT 1
         FROM camion_conductor cc
         WHERE cc.id_camion = c.id_camion
           AND cc.fecha_fin IS NULL
       )
     ORDER BY c.placa ASC`
  );

  return result.rows;
};

export const obtenerAsignacionesCamion = async () => {
  const result = await pool.query(
    `SELECT
       cc.id_camion_conductor,
       cc.id_conductor,
       cc.id_camion,
       cc.fecha_inicio,
       cc.fecha_fin,
       c.placa,
       c.marca,
       c.modelo,
       u.nombre,
       u.apellido,
       con.licencia
     FROM camion_conductor cc
     INNER JOIN conductor con
       ON con.id_conductor = cc.id_conductor
     INNER JOIN usuario u
       ON u.id_usuario = con.id_usuario
     INNER JOIN camion c
       ON c.id_camion = cc.id_camion
     ORDER BY
       cc.fecha_fin NULLS FIRST,
       cc.fecha_inicio DESC`
  );

  return result.rows;
};

export const crearAsignacionCamion = async (
  idConductor: number,
  idCamion: number
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const conductor = await client.query(
      `SELECT id_conductor
       FROM conductor
       WHERE id_conductor = $1
       FOR UPDATE`,
      [idConductor]
    );

    if (conductor.rowCount === 0) {
      throw new Error("CONDUCTOR_NO_ENCONTRADO");
    }

    const camion = await client.query(
      `SELECT id_camion
       FROM camion
       WHERE id_camion = $1
         AND estado = 'activo'
       FOR UPDATE`,
      [idCamion]
    );

    if (camion.rowCount === 0) {
      throw new Error("CAMION_NO_DISPONIBLE");
    }

    const asignacionExistente = await client.query(
      `SELECT id_camion_conductor
       FROM camion_conductor
       WHERE (id_conductor = $1 OR id_camion = $2)
         AND fecha_fin IS NULL
       LIMIT 1`,
      [idConductor, idCamion]
    );

    if (asignacionExistente.rowCount !== 0) {
      throw new Error("ASIGNACION_EXISTENTE");
    }

    const result = await client.query(
      `INSERT INTO camion_conductor (
         id_camion,
         id_conductor,
         fecha_inicio
       )
       VALUES ($1, $2, CURRENT_TIMESTAMP)
       RETURNING
         id_camion_conductor,
         id_camion,
         id_conductor,
         fecha_inicio,
         fecha_fin`,
      [idCamion, idConductor]
    );

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const finalizarAsignacionCamion = async (
  idAsignacion: number
) => {
  const result = await pool.query(
    `UPDATE camion_conductor
     SET fecha_fin = CURRENT_TIMESTAMP
     WHERE id_camion_conductor = $1
       AND fecha_fin IS NULL
     RETURNING
       id_camion_conductor,
       id_camion,
       id_conductor,
       fecha_inicio,
       fecha_fin`,
    [idAsignacion]
  );

  return result.rows[0] ?? null;
};
