
import type { Request, Response, NextFunction } from "express";

import {
  obtenerConductoresDisponibles,
  obtenerCamionesDisponibles,
  obtenerAsignacionesCamion,
  crearAsignacionCamion,
  finalizarAsignacionCamion,
} from "../models/asignacion-camion.model.js";

const obtenerId = (valor: unknown): number => {
  const id = Number(valor);
  return Number.isSafeInteger(id) && id > 0 ? id : NaN;
};

export async function getDatosAsignacionCamion(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const [conductores, camiones, asignaciones] = await Promise.all([
      obtenerConductoresDisponibles(),
      obtenerCamionesDisponibles(),
      obtenerAsignacionesCamion(),
    ]);

    res.status(200).json({
      success: true,
      conductores,
      camiones,
      asignaciones,
    });
  } catch (error) {
    next(error);
  }
}

export async function postAsignacionCamion(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const idConductor = obtenerId(req.body?.id_conductor);
  const idCamion = obtenerId(req.body?.id_camion);

  if (!Number.isSafeInteger(idConductor) || !Number.isSafeInteger(idCamion)) {
    res.status(400).json({
      success: false,
      message: "Selecciona un conductor y un camión válidos.",
    });
    return;
  }

  try {
    const asignacion = await crearAsignacionCamion(idConductor, idCamion);

    res.status(201).json({
      success: true,
      message: "Vehículo asignado al conductor correctamente.",
      asignacion,
    });
  } catch (error) {
    if (error instanceof Error) {
      const errores: Record<string, { status: number; message: string }> = {
        CONDUCTOR_NO_ENCONTRADO: {
          status: 404,
          message: "El conductor seleccionado no existe.",
        },
        CAMION_NO_DISPONIBLE: {
          status: 404,
          message: "El camión no existe o no está activo.",
        },
        ASIGNACION_EXISTENTE: {
          status: 409,
          message: "El conductor o el camión ya tiene una asignación vigente.",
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
          message: "El conductor o el camión ya tiene una asignación vigente.",
        });
        return;
      }
    }

    next(error);
  }
}

export async function finalizarAsignacionCamionController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const idAsignacion = obtenerId(req.params.id);

  if (!Number.isSafeInteger(idAsignacion)) {
    res.status(400).json({
      success: false,
      message: "El identificador de la asignación no es válido.",
    });
    return;
  }

  try {
    const asignacion = await finalizarAsignacionCamion(idAsignacion);

    if (!asignacion) {
      res.status(404).json({
        success: false,
        message: "No existe una asignación vigente con ese identificador.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Asignación finalizada correctamente.",
      asignacion,
    });
  } catch (error) {
    next(error);
  }
}
