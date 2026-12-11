import { pool } from "../config/database.js";

export interface RegistroResiduoInput {
  id_camion: number;
  id_ruta: number | null;
  id_usuario_registra: number;
  tipo_residuo: "reciclable" | "no_reciclable";
  tipo_movimiento: "recoleccion" | "descarga";
  cantidad_kg: number;
  observaciones: string | null;
}

export interface FiltrosResiduos {
  id_camion?: number;
  tipo_movimiento?: "recoleccion" | "descarga";
  fecha_inicio?: string;
  fecha_fin?: string;
}

export const obtenerRegistrosResiduos = async (
  filtros: FiltrosResiduos = {}
) => {
  const condiciones: string[] = [];
  const valores: unknown[] = [];

  if (filtros.id_camion !== undefined) {
    valores.push(filtros.id_camion);
    condiciones.push(`rc.id_camion = $${valores.length}`);
  }

  if (filtros.tipo_movimiento !== undefined) {
    valores.push(filtros.tipo_movimiento);
    condiciones.push(`rc.tipo_movimiento = $${valores.length}`);
  }

  if (filtros.fecha_inicio) {
    valores.push(filtros.fecha_inicio);
    condiciones.push(`rc.fecha_registro >= $${valores.length}::date`);
  }

  if (filtros.fecha_fin) {
    valores.push(filtros.fecha_fin);
    condiciones.push(
      `rc.fecha_registro < ($${valores.length}::date + INTERVAL '1 day')`
    );
  }

  const where =
    condiciones.length > 0
      ? `WHERE ${condiciones.join(" AND ")}`
      : "";

  const result = await pool.query(
    `SELECT
       rc.id_registro_carga,
       rc.id_camion,
       c.placa,
       rc.id_ruta,
       r.nombre AS nombre_ruta,
       rc.id_usuario_registra,
       CONCAT(u.nombre, ' ', u.apellido) AS registrado_por,
       rc.tipo_residuo,
       rc.tipo_movimiento,
       rc.cantidad_kg,
       rc.observaciones,
       rc.fecha_registro
     FROM registro_carga_residuo rc
     INNER JOIN camion c
       ON c.id_camion = rc.id_camion
     LEFT JOIN ruta r
       ON r.id_ruta = rc.id_ruta
     INNER JOIN usuario u
       ON u.id_usuario = rc.id_usuario_registra
     ${where}
     ORDER BY rc.fecha_registro DESC, rc.id_registro_carga DESC`,
    valores
  );

  return result.rows;
};

export const crearRegistroResiduo = async (
  datos: RegistroResiduoInput
) => {
  const result = await pool.query(
    `INSERT INTO registro_carga_residuo (
       id_camion,
       id_ruta,
       id_usuario_registra,
       tipo_residuo,
       tipo_movimiento,
       cantidad_kg,
       observaciones
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [
      datos.id_camion,
      datos.id_ruta,
      datos.id_usuario_registra,
      datos.tipo_residuo,
      datos.tipo_movimiento,
      datos.cantidad_kg,
      datos.observaciones,
    ]
  );

  return result.rows[0];
};

export const obtenerOpcionesResiduos = async () => {
  const [camiones, rutas] = await Promise.all([
    pool.query(
      `SELECT id_camion, placa
       FROM camion
       WHERE estado = 'activo'
       ORDER BY placa ASC`
    ),
    pool.query(
      `SELECT id_ruta, nombre
       FROM ruta
       WHERE estado = 'activa'
       ORDER BY nombre ASC`
    ),
  ]);

  return {
    camiones: camiones.rows,
    rutas: rutas.rows,
  };
};

export const obtenerResumenResiduos = async () => {
  const result = await pool.query(
    `SELECT
       COUNT(*)::int AS total_registros,
       COALESCE(
         SUM(cantidad_kg) FILTER (
           WHERE tipo_movimiento = 'recoleccion'
         ), 0
       ) AS kilos_recolectados,
       COALESCE(
         SUM(cantidad_kg) FILTER (
           WHERE tipo_movimiento = 'descarga'
         ), 0
       ) AS kilos_descargados,
       COUNT(*) FILTER (
         WHERE tipo_movimiento = 'recoleccion'
       )::int AS total_recolecciones,
       COUNT(*) FILTER (
         WHERE tipo_movimiento = 'descarga'
       )::int AS total_descargas
     FROM registro_carga_residuo`
  );

  return result.rows[0];
};

export const obtenerHistorialFuncionario = async (
  idUsuario: number
) => {
  const result = await pool.query(
    `SELECT
       rc.id_registro_carga,
       rc.id_camion,
       c.placa,
       rc.id_ruta,
       r.nombre AS nombre_ruta,
       rc.tipo_residuo,
       rc.tipo_movimiento,
       rc.cantidad_kg,
       rc.observaciones,
       rc.fecha_registro
     FROM registro_carga_residuo rc
     INNER JOIN camion c
       ON c.id_camion = rc.id_camion
     LEFT JOIN ruta r
       ON r.id_ruta = rc.id_ruta
     WHERE rc.id_usuario_registra = $1
     ORDER BY rc.fecha_registro DESC, rc.id_registro_carga DESC`,
    [idUsuario]
  );
  return result.rows;
  
};
export const obtenerRegistrosPendientesValidacion = async () => {
  const result = await pool.query(
    `SELECT
       rc.id_registro_carga,
       rc.id_camion,
       c.placa,
       rc.id_ruta,
       r.nombre AS nombre_ruta,
       rc.id_usuario_registra,
       CONCAT(u.nombre, ' ', u.apellido) AS registrado_por,
       rc.tipo_residuo,
       rc.tipo_movimiento,
       rc.cantidad_kg,
       rc.observaciones,
       rc.fecha_registro,
       rc.estado_validacion,
       rc.id_usuario_valida,
       rc.fecha_validacion,
       rc.observacion_validacion
     FROM registro_carga_residuo rc
     INNER JOIN camion c
       ON c.id_camion = rc.id_camion
     LEFT JOIN ruta r
       ON r.id_ruta = rc.id_ruta
     INNER JOIN usuario u
       ON u.id_usuario = rc.id_usuario_registra
     WHERE rc.tipo_movimiento = 'recoleccion'
     ORDER BY
       CASE rc.estado_validacion
         WHEN 'pendiente' THEN 1
         WHEN 'validada' THEN 2
         WHEN 'rechazada' THEN 3
       END,
       rc.fecha_registro DESC`
  );

  return result.rows;
};

export const actualizarValidacionResiduo = async (
  idRegistro: number,
  idUsuarioValida: number,
  estado: "validada" | "rechazada",
  observacion: string | null
) => {
  const result = await pool.query(
    `UPDATE registro_carga_residuo
     SET
       estado_validacion = $1,
       id_usuario_valida = $2,
       fecha_validacion = CURRENT_TIMESTAMP,
       observacion_validacion = $3
     WHERE id_registro_carga = $4
       AND tipo_movimiento = 'recoleccion'
       AND estado_validacion = 'pendiente'
     RETURNING *`,
    [estado, idUsuarioValida, observacion, idRegistro]
  );

  return result.rows[0] ?? null;
};