import { Router } from "express";
import { authenticateToken } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

import {
  getRegistrosResiduos,
  postRegistroResiduo,
  getOpcionesResiduos,
  getResumenResiduos,
  getHistorialFuncionario,
  getRegistrosParaValidar,
  patchValidarResiduo,
} from "../controllers/residuo.controller.js";

const router = Router();

router.use(
  authenticateToken,
  authorizeRoles("funcionario", "administrador")
);

// Consultar camiones y rutas disponibles.
router.get("/opciones", getOpcionesResiduos);

// Consultar resumen de movimientos.
router.get("/resumen", getResumenResiduos);

// Consultar historial de registros.
router.get("/", getRegistrosResiduos);

// Registrar una recolección o descarga.
router.post("/", postRegistroResiduo);

// Historial personal del funcionario
router.get("/historial", getHistorialFuncionario);

// Consultar registros para validar.
router.get("/validaciones", getRegistrosParaValidar);

// Aprobar o rechazar una recolección.
router.patch("/:id/validar", patchValidarResiduo);

export default router;
