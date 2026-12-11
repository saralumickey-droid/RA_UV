import type { Request, Response, NextFunction } from "express";
import {
  crearRegistroResiduo,
  obtenerOpcionesResiduos,
  obtenerRegistrosResiduos,
  obtenerResumenResiduos,
  obtenerHistorialFuncionario,
  obtenerRegistrosPendientesValidacion,
  actualizarValidacionResiduo,
} from "../models/residuo.model.js";


const TIPOS_RESIDUO = ["reciclable", "no_reciclable"];
const TIPOS_MOVIMIENTO = ["recoleccion", "descarga"];

const esFechaValida = (valor: unknown): valor is string => {
  if (typeof valor !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
    return false;
  }

  const fecha = new Date(`${valor}T00:00:00.000Z`);

  return (
    !Number.isNaN(fecha.getTime()) &&
    fecha.toISOString().slice(0, 10) === valor
  );
};

export const getRegistrosResiduos = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const filtros: {
      id_camion?: number;
      tipo_movimiento?: "recoleccion" | "descarga";
      fecha_inicio?: string;
      fecha_fin?: string;
    } = {};

    if (req.query.id_camion !== undefined) {
      const idCamion = Number(req.query.id_camion);

      if (!Number.isSafeInteger(idCamion) || idCamion <= 0) {
        res.status(400).json({
          success: false,
          message: "El identificador del camión no es válido.",
        });
        return;
      }

      filtros.id_camion = idCamion;
    }

    if (req.query.tipo_movimiento !== undefined) {
      const tipo = req.query.tipo_movimiento;

      if (
        typeof tipo !== "string" ||
        !TIPOS_MOVIMIENTO.includes(tipo)
      ) {
        res.status(400).json({
          success: false,
          message: "El tipo de movimiento no es válido.",
        });
        return;
      }

      filtros.tipo_movimiento = tipo as "recoleccion" | "descarga";
    }

    if (req.query.fecha_inicio !== undefined) {
      if (!esFechaValida(req.query.fecha_inicio)) {
        res.status(400).json({
          success: false,
          message: "La fecha inicial no es válida.",
        });
        return;
      }

      filtros.fecha_inicio = req.query.fecha_inicio;
    }

    if (req.query.fecha_fin !== undefined) {
      if (!esFechaValida(req.query.fecha_fin)) {
        res.status(400).json({
          success: false,
          message: "La fecha final no es válida.",
        });
        return;
      }

      filtros.fecha_fin = req.query.fecha_fin;
    }

    if (
      filtros.fecha_inicio &&
      filtros.fecha_fin &&
      filtros.fecha_inicio > filtros.fecha_fin
    ) {
      res.status(400).json({
        success: false,
        message: "La fecha inicial no puede ser posterior a la fecha final.",
      });
      return;
    }

    const registros = await obtenerRegistrosResiduos(filtros);

    res.status(200).json({
      success: true,
      total: registros.length,
      registros,
    });
  } catch (error) {
    next(error);
  }
};

export const postRegistroResiduo = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const {
    id_camion,
    id_ruta,
    tipo_residuo,
    tipo_movimiento,
    cantidad_kg,
    observaciones,
  } = req.body;

  const idCamion = Number(id_camion);
  const cantidad = Number(cantidad_kg);

  if (!Number.isSafeInteger(idCamion) || idCamion <= 0) {
    res.status(400).json({
      success: false,
      message: "Debes seleccionar un camión válido.",
    });
    return;
  }

  if (
    id_ruta !== undefined &&
    id_ruta !== null &&
    id_ruta !== ""
  ) {
    const idRuta = Number(id_ruta);

    if (!Number.isSafeInteger(idRuta) || idRuta <= 0) {
      res.status(400).json({
        success: false,
        message: "La ruta seleccionada no es válida.",
      });
      return;
    }
  }

  if (!TIPOS_RESIDUO.includes(tipo_residuo)) {
    res.status(400).json({
      success: false,
      message: "El tipo de residuo no es válido.",
    });
    return;
  }

  if (!TIPOS_MOVIMIENTO.includes(tipo_movimiento)) {
    res.status(400).json({
      success: false,
      message: "El tipo de movimiento no es válido.",
    });
    return;
  }

  if (!Number.isFinite(cantidad) || cantidad <= 0) {
    res.status(400).json({
      success: false,
      message: "La cantidad debe ser un número mayor que cero.",
    });
    return;
  }

  if (
    observaciones !== undefined &&
    observaciones !== null &&
    typeof observaciones !== "string"
  ) {
    res.status(400).json({
      success: false,
      message: "Las observaciones deben ser texto.",
    });
    return;
  }

  if (
    typeof observaciones === "string" &&
    observaciones.trim().length > 1000
  ) {
    res.status(400).json({
      success: false,
      message: "Las observaciones no pueden superar 1000 caracteres.",
    });
    return;
  }

  try {
    const rutaId =
      id_ruta === undefined || id_ruta === null || id_ruta === ""
        ? null
        : Number(id_ruta);

    const registro = await crearRegistroResiduo({
      id_camion: idCamion,
      id_ruta: rutaId,
      id_usuario_registra: req.user!.id_usuario,
      tipo_residuo,
      tipo_movimiento,
      cantidad_kg: cantidad,
      observaciones:
        typeof observaciones === "string" && observaciones.trim()
          ? observaciones.trim()
          : null,
    });

    res.status(201).json({
      success: true,
      message: "Registro de residuos guardado correctamente.",
      registro,
    });
  } catch (error) {
    next(error);
  }
};

export const getOpcionesResiduos = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const opciones = await obtenerOpcionesResiduos();

    res.status(200).json({
      success: true,
      ...opciones,
    });
  } catch (error) {
    next(error);
  }
};

export const getResumenResiduos = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const resumen = await obtenerResumenResiduos();

    res.status(200).json({
      success: true,
      resumen,
    });
  } catch (error) {
    next(error);
  }
};

export const getHistorialFuncionario = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const idUsuario = req.user!.id_usuario;

    const historial = await obtenerHistorialFuncionario(idUsuario);

    res.status(200).json({
      success: true,
      total: historial.length,
      historial,
    });
  } catch (error) {
    next(error);
  }
};

export const getRegistrosParaValidar = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const registros = await obtenerRegistrosPendientesValidacion();

    res.status(200).json({
      success: true,
      total: registros.length,
      registros,
    });
  } catch (error) {
    next(error);
  }
};

export const patchValidarResiduo = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const idRegistro = Number(req.params.id);
    const { estado, observacion } = req.body;

    if (!Number.isSafeInteger(idRegistro) || idRegistro <= 0) {
      res.status(400).json({
        success: false,
        message: "El identificador del registro no es válido.",
      });
      return;
    }

    if (estado !== "validada" && estado !== "rechazada") {
      res.status(400).json({
        success: false,
        message: "El estado debe ser validada o rechazada.",
      });
      return;
    }

    if (
      observacion !== undefined &&
      observacion !== null &&
      typeof observacion !== "string"
    ) {
      res.status(400).json({
        success: false,
        message: "La observación debe ser texto.",
      });
      return;
    }

    if (
      typeof observacion === "string" &&
      observacion.trim().length > 1000
    ) {
      res.status(400).json({
        success: false,
        message: "La observación no puede superar 1000 caracteres.",
      });
      return;
    }

    if (estado === "rechazada" && !observacion?.trim()) {
      res.status(400).json({
        success: false,
        message: "Debes indicar el motivo del rechazo.",
      });
      return;
    }

    const registro = await actualizarValidacionResiduo(
      idRegistro,
      req.user!.id_usuario,
      estado,
      typeof observacion === "string" && observacion.trim()
        ? observacion.trim()
        : null
    );

    if (!registro) {
      res.status(404).json({
        success: false,
        message: "El registro no existe, no es una recolección o ya fue validado.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message:
        estado === "validada"
          ? "Recolección validada correctamente."
          : "Recolección rechazada correctamente.",
      registro,
    });
  } catch (error) {
    next(error);
  }
};