import type { Request, Response } from "express";
import { pool } from "../config/database.js";

export async function getMapData(
  _req: Request,
  res: Response
): Promise<void> {
  try {
    const [trucks, recyclingPoints, routes] = await Promise.all([
      // Consultar todos los camiones, tengan o no ubicación GPS.
      pool.query(
        `SELECT DISTINCT ON (cam.id_camion)
           cam.id_camion,
           cam.placa,
           cam.estado AS estado_camion,
           uc.latitud,
           uc.longitud,
           uc.fecha_hora,
           COALESCE(uc.seguimiento_activo, FALSE) AS seguimiento_activo,
           CASE
             WHEN uc.id_ubicacion IS NULL THEN FALSE
             ELSE (
               uc.seguimiento_activo = TRUE
               AND uc.fecha_hora >= CURRENT_TIMESTAMP - INTERVAL '2 minutes'
             )
           END AS gps_reciente
         FROM camion cam
         LEFT JOIN ubicacion_camion uc
           ON uc.id_camion = cam.id_camion
         ORDER BY
           cam.id_camion,
           uc.fecha_hora DESC NULLS LAST,
           uc.id_ubicacion DESC NULLS LAST`
      ),

      // Consultar puntos de reciclaje activos.
      pool.query(
        `SELECT
           id_punto_reciclaje,
           nombre,
           direccion,
           latitud,
           longitud,
           tipo_material,
           descripcion,
           horario_atencion,
           estado
         FROM punto_reciclaje
         WHERE estado IS DISTINCT FROM FALSE
         ORDER BY nombre`
      ),

      // Consultar rutas, puntos de reciclaje y zonas asociadas.
      pool.query(
        `SELECT
           r.id_ruta,
           r.nombre,
           r.descripcion,
           r.estado,

           COALESCE((
             SELECT json_agg(
               json_build_object(
                 'id_punto_reciclaje', p.id_punto_reciclaje,
                 'nombre', p.nombre,
                 'direccion', p.direccion,
                 'latitud', p.latitud,
                 'longitud', p.longitud,
                 'tipo_material', p.tipo_material,
                 'orden_visita', rp.orden_visita
               )
               ORDER BY
                 rp.orden_visita NULLS LAST,
                 p.id_punto_reciclaje
             )
             FROM ruta_punto_reciclaje rp
             INNER JOIN punto_reciclaje p
               ON p.id_punto_reciclaje = rp.id_punto_reciclaje
             WHERE
               rp.id_ruta = r.id_ruta
               AND p.estado IS DISTINCT FROM FALSE
           ), '[]'::json) AS puntos,

           COALESCE((
             SELECT json_agg(
               json_build_object(
                 'id_zona', z.id_zona,
                 'nombre', z.nombre,
                 'localidad', z.localidad,
                 'poligono', z.poligono
               )
               ORDER BY z.nombre
             )
             FROM ruta_zona rz
             INNER JOIN zona z
               ON z.id_zona = rz.id_zona
             WHERE
               rz.id_ruta = r.id_ruta
               AND z.estado IS DISTINCT FROM FALSE
           ), '[]'::json) AS zonas

         FROM ruta r
         ORDER BY r.nombre`
      ),
    ]);

    res.status(200).json({
      success: true,
      camiones: trucks.rows,
      puntos_reciclaje: recyclingPoints.rows,
      rutas: routes.rows,
      actualizado_en: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error consultando datos del mapa:", error);

    res.status(500).json({
      success: false,
      message: "No fue posible cargar la información del mapa.",
    });
  }
}
