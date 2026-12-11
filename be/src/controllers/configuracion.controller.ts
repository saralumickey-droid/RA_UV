import type { Request, Response, NextFunction } from "express";

import {
  getAllConfiguraciones,
  updateConfiguracion,
} from "../models/configuracion.model.js";

const VALORES_PERMITIDOS: Record<string, string[]> = {
  modo_mantenimiento: ["true", "false"],
  frecuencia_notificaciones: ["inmediata", "5_minutos", "1_hora"],
  modulo_mapa: ["true", "false"],
  modulo_reportes: ["true", "false"],
  modulo_notificaciones: ["true", "false"],
};

const CLAVES_PERMITIDAS = [
  "modo_mantenimiento",
  "tiempo_actualizacion_gps",
  "frecuencia_notificaciones",
  "modulo_mapa",
  "modulo_reportes",
  "modulo_notificaciones",
];

export async function getConfiguraciones(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const configuraciones = await getAllConfiguraciones();

    res.status(200).json({
      success: true,
      message: "Configuraciones consultadas correctamente.",
      data: configuraciones,
    });
  } catch (error) {
    next(error);
  }
}

export async function editConfiguracion(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const clave = String(req.params.clave ?? "").trim();
    const { valor } = req.body;

    if (!CLAVES_PERMITIDAS.includes(clave)) {
      res.status(400).json({
        success: false,
        message: "La configuración solicitada no está permitida.",
      });
      return;
    }

    if (typeof valor !== "string" || !valor.trim()) {
      res.status(400).json({
        success: false,
        message: "El valor de configuración es obligatorio.",
      });
      return;
    }

    const valorNormalizado = valor.trim();

    if (clave === "tiempo_actualizacion_gps") {
      const segundos = Number(valorNormalizado);

      if (
        !Number.isInteger(segundos) ||
        segundos < 5 ||
        segundos > 3600
      ) {
        res.status(400).json({
          success: false,
          message: "El intervalo GPS debe estar entre 5 y 3600 segundos.",
        });
        return;
      }
    } else {
      const permitidos = VALORES_PERMITIDOS[clave];

      if (!permitidos || !permitidos.includes(valorNormalizado)) {
        res.status(400).json({
          success: false,
          message: "El valor enviado no es válido para esta configuración.",
        });
        return;
      }
    }

    const usuarioId = Number(req.user?.id_usuario);

    if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
      res.status(401).json({
        success: false,
        message: "No se pudo identificar al usuario autenticado.",
      });
      return;
    }

    const configuracion = await updateConfiguracion(
      clave,
      valorNormalizado,
      usuarioId
    );

    if (!configuracion) {
      res.status(404).json({
        success: false,
        message: "No se encontró la configuración solicitada.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Configuración actualizada correctamente.",
      data: configuracion,
    });
  } catch (error) {
    next(error);
  }
}
