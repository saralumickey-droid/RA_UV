import { pool } from "../config/database.js";

export interface Configuracion {
  id_configuracion: number;
  clave: string;
  valor: string;
  descripcion: string | null;
  categoria: string;
  fecha_actualizacion: Date;
  actualizado_por: number | null;
}

export async function getAllConfiguraciones(): Promise<Configuracion[]> {
  const result = await pool.query(
    `SELECT
       id_configuracion,
       clave,
       valor,
       descripcion,
       categoria,
       fecha_actualizacion,
       actualizado_por
     FROM configuracion_sistema
     ORDER BY categoria, clave`
  );

  return result.rows;
}

export async function updateConfiguracion(
  clave: string,
  valor: string,
  usuarioId: number
): Promise<Configuracion | null> {
  const result = await pool.query(
    `UPDATE configuracion_sistema
     SET valor = $1,
         fecha_actualizacion = CURRENT_TIMESTAMP,
         actualizado_por = $2
     WHERE clave = $3
     RETURNING
       id_configuracion,
       clave,
       valor,
       descripcion,
       categoria,
       fecha_actualizacion,
       actualizado_por`,
    [valor, usuarioId, clave]
  );

  return result.rows[0] ?? null;
}
