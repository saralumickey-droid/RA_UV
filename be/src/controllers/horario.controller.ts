
import type { Request, Response, NextFunction } from "express";
import { pool } from "../config/database.js";

const DIAS_VALIDOS = [
  "lunes",
  "martes",
  "miercoles",
  "jueves",
  "viernes",
  "sabado",
  "domingo",
];

const obtenerId = (valor: string | string[]): number => {
  if (Array.isArray(valor)) return NaN;
  return Number(valor);
};

const validarHorario = (
  dia: unknown,
  horaInicio: unknown,
  horaFin: unknown
): string | null => {
  if (typeof dia !== "string" || !DIAS_VALIDOS.includes(dia)) {
    return "El día de la semana no es válido.";
  }

  const formatoHora = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

  if (
    typeof horaInicio !== "string" ||
    !formatoHora.test(horaInicio)
  ) {
    return "La hora de inicio no es válida.";
  }

  if (
    typeof horaFin !== "string" ||
    !formatoHora.test(horaFin)
  ) {
    return "La hora de finalización no es válida.";
  }

  if (horaFin <= horaInicio) {
    return "La hora de finalización debe ser posterior a la hora de inicio.";
  }

  return null;
};

export const getOpcionesHorario = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const [rutas, zonas] = await Promise.all([
      pool.query(
        `SELECT id_ruta, nombre
         FROM ruta
         WHERE estado = 'activa'
         ORDER BY nombre`
      ),
      pool.query(
        `SELECT id_zona, nombre, localidad
         FROM zona
         WHERE estado IS DISTINCT FROM FALSE
         ORDER BY nombre`
      ),
    ]);

    res.status(200).json({
      success: true,
      rutas: rutas.rows,
      zonas: zonas.rows,
    });
  } catch (error) {
    next(error);
  }
};

export const getHorarios = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await pool.query(
      `SELECT
        h.id_horario,
        h.id_ruta,
        r.nombre AS nombre_ruta,
        h.id_zona,
        z.nombre AS nombre_zona,
        z.localidad,
        h.dia_semana,
        h.hora_inicio,
        h.hora_fin,
        h.estado
       FROM horario_recoleccion h
       INNER JOIN ruta r ON r.id_ruta = h.id_ruta
       INNER JOIN zona z ON z.id_zona = h.id_zona
       ORDER BY
         CASE h.dia_semana
           WHEN 'lunes' THEN 1
           WHEN 'martes' THEN 2
           WHEN 'miercoles' THEN 3
           WHEN 'jueves' THEN 4
           WHEN 'viernes' THEN 5
           WHEN 'sabado' THEN 6
           WHEN 'domingo' THEN 7
         END,
         h.hora_inicio`
    );

    res.status(200).json({
      success: true,
      message: "Horarios consultados correctamente.",
      total: result.rowCount ?? 0,
      horarios: result.rows,
    });
  } catch (error) {
    next(error);
  }
};

export const createHorario = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { id_ruta, id_zona, dia_semana, hora_inicio, hora_fin } = req.body;

  const idRuta = Number(id_ruta);
  const idZona = Number(id_zona);

  if (!Number.isSafeInteger(idRuta) || idRuta <= 0) {
    res.status(400).json({
      success: false,
      message: "Debes seleccionar una ruta válida.",
    });
    return;
  }

  if (!Number.isSafeInteger(idZona) || idZona <= 0) {
    res.status(400).json({
      success: false,
      message: "Debes seleccionar una zona válida.",
    });
    return;
  }

  const errorValidacion = validarHorario(
    dia_semana,
    hora_inicio,
    hora_fin
  );

  if (errorValidacion) {
    res.status(400).json({
      success: false,
      message: errorValidacion,
    });
    return;
  }

  try {
    const result = await pool.query(
      `INSERT INTO horario_recoleccion (
        id_ruta,
        id_zona,
        dia_semana,
        hora_inicio,
        hora_fin,
        estado
      )
      VALUES ($1, $2, $3, $4, $5, TRUE)
      RETURNING *`,
      [idRuta, idZona, dia_semana, hora_inicio, hora_fin]
    );

    res.status(201).json({
      success: true,
      message: "Horario registrado correctamente.",
      horario: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

export const updateHorario = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const idHorario = obtenerId(req.params.id);
  const { id_ruta, id_zona, dia_semana, hora_inicio, hora_fin } = req.body;

  if (!Number.isSafeInteger(idHorario) || idHorario <= 0) {
    res.status(400).json({
      success: false,
      message: "El identificador del horario no es válido.",
    });
    return;
  }

  const idRuta = Number(id_ruta);
  const idZona = Number(id_zona);

  if (!Number.isSafeInteger(idRuta) || idRuta <= 0 ||
      !Number.isSafeInteger(idZona) || idZona <= 0) {
    res.status(400).json({
      success: false,
      message: "La ruta o la zona seleccionada no es válida.",
    });
    return;
  }

  const errorValidacion = validarHorario(
    dia_semana,
    hora_inicio,
    hora_fin
  );

  if (errorValidacion) {
    res.status(400).json({
      success: false,
      message: errorValidacion,
    });
    return;
  }

  try {
    const result = await pool.query(
      `UPDATE horario_recoleccion
       SET id_ruta = $1,
           id_zona = $2,
           dia_semana = $3,
           hora_inicio = $4,
           hora_fin = $5
       WHERE id_horario = $6
       RETURNING *`,
      [idRuta, idZona, dia_semana, hora_inicio, hora_fin, idHorario]
    );

    if (result.rowCount === 0) {
      res.status(404).json({
        success: false,
        message: "El horario no existe.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Horario actualizado correctamente.",
      horario: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

export const changeHorarioEstado = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const idHorario = obtenerId(req.params.id);
  const { estado } = req.body;

  if (!Number.isSafeInteger(idHorario) || idHorario <= 0) {
    res.status(400).json({
      success: false,
      message: "El identificador del horario no es válido.",
    });
    return;
  }

  if (typeof estado !== "boolean") {
    res.status(400).json({
      success: false,
      message: "El estado debe ser verdadero o falso.",
    });
    return;
  }

  try {
    const result = await pool.query(
      `UPDATE horario_recoleccion
       SET estado = $1
       WHERE id_horario = $2
       RETURNING *`,
      [estado, idHorario]
    );

    if (result.rowCount === 0) {
      res.status(404).json({
        success: false,
        message: "El horario no existe.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Estado del horario actualizado correctamente.",
      horario: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

export const deleteHorario = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const idHorario = obtenerId(req.params.id);

  if (!Number.isSafeInteger(idHorario) || idHorario <= 0) {
    res.status(400).json({
      success: false,
      message: "El identificador del horario no es válido.",
    });
    return;
  }

  try {
    const result = await pool.query(
      `DELETE FROM horario_recoleccion
       WHERE id_horario = $1
       RETURNING id_horario`,
      [idHorario]
    );

    if (result.rowCount === 0) {
      res.status(404).json({
        success: false,
        message: "El horario no existe.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Horario eliminado correctamente.",
    });
  } catch (error) {
    next(error);
  }
};
