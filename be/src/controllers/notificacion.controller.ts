import type { Request, Response, NextFunction } from "express";
import { pool } from "../config/database.js";

export async function getNotifications(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await pool.query(`
      SELECT
        n.id_notificacion,
        n.id_usuario,
        u.nombre,
        u.apellido,
        u.correo,
        u.tipo_usuario,
        n.titulo,
        n.mensaje,
        n.tipo_notificacion,
        n.fecha_envio,
        n.leida
      FROM notificacion n
      INNER JOIN usuario u
        ON u.id_usuario = n.id_usuario
      ORDER BY n.fecha_envio DESC NULLS LAST,
               n.id_notificacion DESC
    `);

    res.status(200).json({
      success: true,
      total: result.rows.length,
      notificaciones: result.rows,
    });
  } catch (error) {
    next(error);
  }
}

export async function createNotification(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const {
      id_usuario,
      titulo,
      mensaje,
      tipo_notificacion,
    } = req.body ?? {};

    const usuarioId = Number(id_usuario);

    if (!Number.isSafeInteger(usuarioId) || usuarioId <= 0) {
      res.status(400).json({
        success: false,
        message: "El usuario seleccionado no es válido.",
      });
      return;
    }

    if (typeof titulo !== "string" || !titulo.trim()) {
      res.status(400).json({
        success: false,
        message: "El título es obligatorio.",
      });
      return;
    }

    if (typeof mensaje !== "string" || !mensaje.trim()) {
      res.status(400).json({
        success: false,
        message: "El mensaje es obligatorio.",
      });
      return;
    }

    if (
      tipo_notificacion !== undefined &&
      tipo_notificacion !== null &&
      typeof tipo_notificacion !== "string"
    ) {
      res.status(400).json({
        success: false,
        message: "El tipo de notificación no es válido.",
      });
      return;
    }

    const usuario = await pool.query(
      `SELECT id_usuario
       FROM usuario
       WHERE id_usuario = $1`,
      [usuarioId]
    );

    if (usuario.rowCount === 0) {
      res.status(404).json({
        success: false,
        message: "No se encontró el usuario destinatario.",
      });
      return;
    }

    const result = await pool.query(
      `INSERT INTO notificacion (
        id_usuario,
        titulo,
        mensaje,
        tipo_notificacion
      )
      VALUES ($1, $2, $3, $4)
      RETURNING *`,
      [
        usuarioId,
        titulo.trim(),
        mensaje.trim(),
        tipo_notificacion?.trim() || null,
      ]
    );

    res.status(201).json({
      success: true,
      message: "Notificación enviada correctamente.",
      notificacion: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
}

export async function updateNotificationRead(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = Number(req.params.id);
    const { leida } = req.body ?? {};

    if (!Number.isSafeInteger(id) || id <= 0) {
      res.status(400).json({
        success: false,
        message: "El identificador de la notificación no es válido.",
      });
      return;
    }

    if (typeof leida !== "boolean") {
      res.status(400).json({
        success: false,
        message: "El estado de lectura debe ser verdadero o falso.",
      });
      return;
    }

    const result = await pool.query(
      `UPDATE notificacion
       SET leida = $1
       WHERE id_notificacion = $2
       RETURNING id_notificacion, leida`,
      [leida, id]
    );

    if (result.rowCount === 0) {
      res.status(404).json({
        success: false,
        message: "No se encontró la notificación solicitada.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Estado de lectura actualizado correctamente.",
      notificacion: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
}
