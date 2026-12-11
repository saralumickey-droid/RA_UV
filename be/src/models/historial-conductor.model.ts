import { pool } from "../config/database.js";

export const obtenerHistorialConductor = async (idUsuario: number) => {
  const [recolecciones, incidencias] = await Promise.all([
    pool.query(
      `SELECT
         rc.id_registro_carga AS id,
         rc.id_camion,
         c.placa,
         rc.id_ruta,
         r.nombre AS nombre_ruta,
         rc.tipo_residuo,
         rc.tipo_movimiento,
         rc.cantidad_kg,
         rc.observaciones,
         rc.estado_validacion,
         rc.fecha_registro AS fecha
       FROM registro_carga_residuo rc
       INNER JOIN camion c
         ON c.id_camion = rc.id_camion
       LEFT JOIN ruta r
         ON r.id_ruta = rc.id_ruta
       WHERE rc.id_usuario_registra = $1
         AND rc.tipo_movimiento = 'recoleccion'
       ORDER BY rc.fecha_registro DESC, rc.id_registro_carga DESC`,
      [idUsuario]
    ),

    pool.query(
      `SELECT
         i.id_incidente AS id,
         i.id_camion,
         c.placa,
         i.id_ruta,
         r.nombre AS nombre_ruta,
         i.tipo_incidente,
         i.descripcion,
         i.estado,
         i.fecha_incidente AS fecha
       FROM incidente i
       LEFT JOIN camion c
         ON c.id_camion = i.id_camion
       LEFT JOIN ruta r
         ON r.id_ruta = i.id_ruta
       WHERE i.id_usuario = $1
       ORDER BY i.fecha_incidente DESC, i.id_incidente DESC`,
      [idUsuario]
    ),
  ]);

  return {
    recolecciones: recolecciones.rows,
    incidencias: incidencias.rows,
  };
};
