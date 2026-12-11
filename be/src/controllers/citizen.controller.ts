import type { Request, Response } from "express";
import { pool } from "../config/database.js";

export async function getCitizenSummary(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.id_usuario;
    const [reports, unreadNotifications, news] = await Promise.all([
      pool.query<{ total: string }>(
        "SELECT COUNT(*)::text AS total FROM reporte WHERE id_usuario = $1",
        [userId]
      ),
      pool.query<{ total: string }>(
        "SELECT COUNT(*)::text AS total FROM notificacion WHERE id_usuario = $1 AND COALESCE(leida, FALSE) = FALSE",
        [userId]
      ),
      pool.query<{ total: string }>(
        "SELECT COUNT(*)::text AS total FROM novedad"
      ),
    ]);

    res.status(200).json({
      success: true,
      resumen: {
        reportes: Number(reports.rows[0]?.total ?? 0),
        notificaciones_pendientes: Number(unreadNotifications.rows[0]?.total ?? 0),
        novedades: Number(news.rows[0]?.total ?? 0),
      },
    });
  } catch (error) {
    console.error("Error consultando resumen ciudadano:", error);
    res.status(500).json({ success: false, message: "No fue posible cargar el resumen del ciudadano." });
  }
}
