import type { Request, Response, NextFunction } from "express";
import { obtenerHistorialConductor } from "../models/historial-conductor.model.js";

export const getHistorialConductor = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const idUsuario = req.user!.id_usuario;

    const historial = await obtenerHistorialConductor(idUsuario);

    const totalKilos = historial.recolecciones.reduce(
      (total, registro) => total + Number(registro.cantidad_kg || 0),
      0
    );

    res.status(200).json({
      success: true,
      resumen: {
        total_recolecciones: historial.recolecciones.length,
        total_incidencias: historial.incidencias.length,
        kilos_recolectados: Number(totalKilos.toFixed(2)),
      },
      recolecciones: historial.recolecciones,
      incidencias: historial.incidencias,
    });
  } catch (error) {
    next(error);
  }
};
