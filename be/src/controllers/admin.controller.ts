
import type { Request, Response } from "express";
import { pool } from "../config/database.js";

export async function getAdminSummary(
  _req: Request,
  res: Response
): Promise<void> {
  try {
    const [users, trucks, alerts, reports] = await Promise.all([
      pool.query(
        `SELECT COUNT(*)::int AS total
         FROM usuario`
      ),
      pool.query(
        `SELECT COUNT(*)::int AS total
         FROM camion
         WHERE LOWER(estado) = 'activo'`
      ),
      pool.query(
        `SELECT COUNT(*)::int AS total
         FROM alerta
         WHERE LOWER(estado) = 'activa'`
      ),
      pool.query(
        `SELECT COUNT(*)::int AS total
         FROM reporte
         WHERE LOWER(estado) = 'pendiente'`
      ),
    ]);

    res.status(200).json({
      success: true,
      resumen: {
        usuarios_registrados: users.rows[0].total,
        camiones_activos: trucks.rows[0].total,
        alertas_activas: alerts.rows[0].total,
        reportes_pendientes: reports.rows[0].total,
      },
      actualizado_en: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error consultando el resumen administrativo:", error);

    res.status(500).json({
      success: false,
      message: "No fue posible cargar el resumen administrativo.",
    });
  }
}
