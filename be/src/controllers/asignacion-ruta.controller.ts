import type { Request, Response, NextFunction } from "express";

import {
  obtenerRutasDisponibles,
  obtenerCamionesDisponibles,
  obtenerAsignaciones,
  crearAsignacionRuta,
} from "../models/asignacion-ruta.model.js";

export async function getDatosAsignacion(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const [rutas, camiones, asignaciones] = await Promise.all([
      obtenerRutasDisponibles(),
      obtenerCamionesDisponibles(),
      obtenerAsignaciones(),
    ]);

    res.status(200).json({
      success: true,
      rutas,
      camiones,
      asignaciones,
    });
  } catch (error) {
    next(error);
  }
}

export async function postAsignacionRuta(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const idRuta = Number(req.body?.id_ruta);
  const idCamion = Number(req.body?.id_camion);

  if (
    !Number.isSafeInteger(idRuta) ||
    idRuta <= 0 ||
    !Number.isSafeInteger(idCamion) ||
    idCamion <= 0
  ) {
    res.status(400).json({
      success: false,
      message: "Selecciona una ruta y un camión válidos.",
    });
    return;
  }

  try {
    const asignacion = await crearAsignacionRuta(
      idRuta,
      idCamion,
      req.user!.id_usuario
    );

    res.status(201).json({
      success: true,
      message: "Ruta asignada al camión correctamente.",
      asignacion,
    });
  } catch (error) {
    if (error instanceof Error) {
      const errores: Record<string, { status: number; message: string }> = {
        ADMINISTRADOR_NO_ENCONTRADO: {
          status: 403,
          message: "No se encontró el registro del administrador autenticado.",
        },
        RUTA_NO_DISPONIBLE: {
          status: 404,
          message: "La ruta no existe o no está activa.",
        },
        CAMION_NO_DISPONIBLE: {
          status: 404,
          message: "El camión no existe o no está activo.",
        },
        CAMION_YA_ASIGNADO: {
          status: 409,
          message: "El camión ya tiene una ruta activa asignada.",
        },
      };

      const conocido = errores[error.message];

      if (conocido) {
        res.status(conocido.status).json({
          success: false,
          message: conocido.message,
        });
        return;
      }

      if ("code" in error && error.code === "23505") {
        res.status(409).json({
          success: false,
          message: "El camión ya tiene una asignación activa.",
        });
        return;
      }
    }

    next(error);
  }
}
