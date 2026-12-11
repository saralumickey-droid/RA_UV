import type { Request, Response, NextFunction } from "express";
import { pool } from "../config/database.js";

export async function getAnalisisResumen(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const [
      resumen,
      reportesPorEstado,
      reportesPorTipo,
      alertasPorPrioridad,
      alertasPorEstado,
      rutasPorEstado,
      zonasPorEstado,
    ] = await Promise.all([
      pool.query(`
        SELECT
          (SELECT COUNT(*) FROM reporte)::int AS total_reportes,
          (SELECT COUNT(*) FROM reporte
            WHERE estado IN ('pendiente', 'en_revision'))::int
            AS reportes_pendientes,

          (SELECT COUNT(*) FROM incidente)::int AS total_incidentes,

          (SELECT COUNT(*) FROM alerta)::int AS total_alertas,
          (SELECT COUNT(*) FROM alerta
            WHERE estado = 'activa')::int AS alertas_activas,

          (SELECT COUNT(*) FROM camion)::int AS total_camiones,
          (SELECT COUNT(*) FROM camion
            WHERE estado = 'activo')::int AS camiones_activos,

          (SELECT COUNT(*) FROM ruta)::int AS total_rutas,
          (SELECT COUNT(*) FROM ruta
            WHERE estado = 'activa')::int AS rutas_activas,

          (SELECT COUNT(*) FROM zona)::int AS total_zonas,
          (SELECT COUNT(*) FROM zona
            WHERE estado = TRUE)::int AS zonas_activas,

          (SELECT COUNT(*) FROM ubicacion_camion)::int
            AS registros_gps,
          (SELECT COUNT(*) FROM ubicacion_camion
            WHERE seguimiento_activo = TRUE)::int
            AS seguimientos_activos
      `),

      pool.query(`
        SELECT COALESCE(estado, 'Sin estado') AS nombre,
               COUNT(*)::int AS cantidad
        FROM reporte
        GROUP BY estado
        ORDER BY cantidad DESC
      `),

      pool.query(`
        SELECT COALESCE(tipo_reporte, 'Sin tipo') AS nombre,
               COUNT(*)::int AS cantidad
        FROM reporte
        GROUP BY tipo_reporte
        ORDER BY cantidad DESC
      `),

      pool.query(`
        SELECT COALESCE(prioridad, 'Sin prioridad') AS nombre,
               COUNT(*)::int AS cantidad
        FROM alerta
        GROUP BY prioridad
        ORDER BY cantidad DESC
      `),

      pool.query(`
        SELECT COALESCE(estado, 'Sin estado') AS nombre,
               COUNT(*)::int AS cantidad
        FROM alerta
        GROUP BY estado
        ORDER BY cantidad DESC
      `),

      pool.query(`
        SELECT COALESCE(estado, 'Sin estado') AS nombre,
               COUNT(*)::int AS cantidad
        FROM ruta
        GROUP BY estado
        ORDER BY cantidad DESC
      `),

      pool.query(`
        SELECT
          CASE WHEN estado THEN 'Activas' ELSE 'Inactivas' END
            AS nombre,
          COUNT(*)::int AS cantidad
        FROM zona
        GROUP BY estado
        ORDER BY cantidad DESC
      `),
    ]);

    res.status(200).json({
      success: true,
      message: "Análisis del sistema consultado correctamente.",
      resumen: resumen.rows[0],
      distribuciones: {
        reportesPorEstado: reportesPorEstado.rows,
        reportesPorTipo: reportesPorTipo.rows,
        alertasPorPrioridad: alertasPorPrioridad.rows,
        alertasPorEstado: alertasPorEstado.rows,
        rutasPorEstado: rutasPorEstado.rows,
        zonasPorEstado: zonasPorEstado.rows,
      },
    });
  } catch (error) {
    next(error);
  }
}
