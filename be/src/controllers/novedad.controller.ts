import type { Request, Response, NextFunction } from "express";
import { pool } from "../config/database.js";

export async function getNovedades(req: Request, res: Response, next: NextFunction) {
  try {
    const isAdmin = req.user?.tipo_usuario === "administrador";
    const result = await pool.query(
      `SELECT id_novedad, titulo, descripcion, tipo_novedad, fecha_publicacion, estado
       FROM novedad ${isAdmin ? "" : "WHERE estado = 'activa'"}
       ORDER BY fecha_publicacion DESC NULLS LAST, id_novedad DESC`
    );
    res.json({ success: true, novedades: result.rows });
  } catch (error) { next(error); }
}

export async function createNovedad(req: Request, res: Response, next: NextFunction) {
  try {
    const { titulo, descripcion, tipo_novedad } = req.body ?? {};
    if (typeof titulo !== "string" || !titulo.trim() || titulo.trim().length > 150) {
      res.status(400).json({ success: false, message: "El título es obligatorio y admite máximo 150 caracteres." }); return;
    }
    if (typeof descripcion !== "string" || !descripcion.trim()) {
      res.status(400).json({ success: false, message: "La descripción es obligatoria." }); return;
    }
    if (tipo_novedad != null && (typeof tipo_novedad !== "string" || tipo_novedad.length > 50)) {
      res.status(400).json({ success: false, message: "El tipo admite máximo 50 caracteres." }); return;
    }
    const result = await pool.query(
      `INSERT INTO novedad (titulo, descripcion, tipo_novedad)
       VALUES ($1, $2, $3)
       RETURNING id_novedad, titulo, descripcion, tipo_novedad, fecha_publicacion, estado`,
      [titulo.trim(), descripcion.trim(), tipo_novedad?.trim() || null]
    );
    res.status(201).json({ success: true, message: "Novedad publicada correctamente.", novedad: result.rows[0] });
  } catch (error) { next(error); }
}

export async function updateNovedad(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    const { titulo, descripcion, tipo_novedad, estado } = req.body ?? {};
    if (!Number.isSafeInteger(id) || id <= 0) { res.status(400).json({ success: false, message: "Identificador inválido." }); return; }
    if (typeof titulo !== "string" || !titulo.trim() || titulo.trim().length > 150 || typeof descripcion !== "string" || !descripcion.trim()) {
      res.status(400).json({ success: false, message: "Revisa el título y la descripción." }); return;
    }
    if (estado !== "activa" && estado !== "inactiva") { res.status(400).json({ success: false, message: "El estado debe ser activa o inactiva." }); return; }
    if (tipo_novedad != null && (typeof tipo_novedad !== "string" || tipo_novedad.length > 50)) { res.status(400).json({ success: false, message: "El tipo admite máximo 50 caracteres." }); return; }
    const result = await pool.query(
      `UPDATE novedad SET titulo=$1, descripcion=$2, tipo_novedad=$3, estado=$4
       WHERE id_novedad=$5
       RETURNING id_novedad, titulo, descripcion, tipo_novedad, fecha_publicacion, estado`,
      [titulo.trim(), descripcion.trim(), tipo_novedad?.trim() || null, estado, id]
    );
    if (!result.rowCount) { res.status(404).json({ success: false, message: "No se encontró la novedad." }); return; }
    res.json({ success: true, message: "Novedad actualizada.", novedad: result.rows[0] });
  } catch (error) { next(error); }
}

export async function deleteNovedad(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id <= 0) { res.status(400).json({ success: false, message: "Identificador inválido." }); return; }
    const result = await pool.query("DELETE FROM novedad WHERE id_novedad=$1 RETURNING id_novedad", [id]);
    if (!result.rowCount) { res.status(404).json({ success: false, message: "No se encontró la novedad." }); return; }
    res.json({ success: true, message: "Novedad eliminada correctamente." });
  } catch (error) { next(error); }
}
