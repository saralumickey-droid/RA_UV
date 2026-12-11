import { pool } from "../config/database.js";

export interface RutaDisponible {
  id_ruta: number;
  nombre: string;
  descripcion: string | null;
  hora_inicio: string | null;
  hora_fin: string | null;
  estado: string | null;
}

export interface CamionDisponible {
  id_camion: number;
  placa: string;
  modelo: string | null;
  marca: string | null;
  capacidad: number | null;
  tipo_vehiculo: string | null;
  estado: string | null;
}

export const obtenerRutasDisponibles = async (): Promise<RutaDisponible[]> => {
  const result = await pool.query<RutaDisponible>(
    `SELECT
       id_ruta,
       nombre,
       descripcion,
       hora_inicio,
       hora_fin,
       estado
     FROM ruta
     WHERE estado = 'activa'
     ORDER BY nombre ASC`
  );

  return result.rows;
};

export const obtenerCamionesDisponibles = async (): Promise<CamionDisponible[]> => {
  const result = await pool.query<CamionDisponible>(
    `SELECT
       c.id_camion,
       c.placa,
       c.modelo,
       c.marca,
       c.capacidad,
       c.tipo_vehiculo,
       c.estado
     FROM camion c
     WHERE c.estado = 'activo'
       AND NOT EXISTS (
         SELECT 1
         FROM ruta_camion rc
         WHERE rc.id_camion = c.id_camion
           AND rc.estado = 'activa'
           AND rc.fecha_fin IS NULL
       )
     ORDER BY c.placa ASC`
  );

  return result.rows;
};

export const obtenerAsignaciones = async () => {
  const result = await pool.query(
    `SELECT
       rc.id_ruta_camion,
       rc.id_ruta,
       r.nombre AS nombre_ruta,
       rc.id_camion,
       c.placa,
       rc.fecha_inicio,
       rc.fecha_fin,
       rc.estado
     FROM ruta_camion rc
     INNER JOIN ruta r ON r.id_ruta = rc.id_ruta
     INNER JOIN camion c ON c.id_camion = rc.id_camion
     ORDER BY rc.fecha_inicio DESC, rc.id_ruta_camion DESC`
  );

  return result.rows;
};

export const crearAsignacionRuta = async (
  idRuta: number,
  idCamion: number,
  idUsuario: number
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const administrador = await client.query<{ id_administrador: number }>(
      `SELECT id_administrador
       FROM administrador
       WHERE id_usuario = $1
       LIMIT 1`,
      [idUsuario]
    );

    const idAdministrador = administrador.rows[0]?.id_administrador;

    if (!idAdministrador) {
      throw new Error("ADMINISTRADOR_NO_ENCONTRADO");
    }

    const ruta = await client.query(
      `SELECT id_ruta
       FROM ruta
       WHERE id_ruta = $1
         AND estado = 'activa'
       FOR UPDATE`,
      [idRuta]
    );

    if (ruta.rowCount === 0) {
      throw new Error("RUTA_NO_DISPONIBLE");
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
      `SELECT id_ruta_camion
       FROM ruta_camion
       WHERE id_camion = $1
         AND estado = 'activa'
         AND fecha_fin IS NULL
       LIMIT 1`,
      [idCamion]
    );

    if (asignacionExistente.rowCount !== 0) {
      throw new Error("CAMION_YA_ASIGNADO");
    }

    const nuevaAsignacion = await client.query(
      `INSERT INTO ruta_camion (
         id_ruta,
         id_camion,
         id_administrador,
         estado
       )
       VALUES ($1, $2, $3, 'activa')
       RETURNING
         id_ruta_camion,
         id_ruta,
         id_camion,
         id_administrador,
         fecha_inicio,
         fecha_fin,
         estado`,
      [idRuta, idCamion, idAdministrador]
    );

    await client.query("COMMIT");

    return nuevaAsignacion.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
