import { Router } from "express";
import { authenticateToken } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

import {
  getCamiones,
  getCamionesActivos,
  createCamion,
  updateCamion,
  deleteCamion,
} from "../controllers/camion.controller.js";

const router = Router();

router.use(authenticateToken);

// Consulta general: solo administrador.
router.get(
  "/",
  authorizeRoles("administrador"),
  getCamiones
);

// Consulta de vehículos activos: administrador y funcionario.
router.get(
  "/activos",
  authorizeRoles("administrador", "funcionario"),
  getCamionesActivos
);

// Operaciones administrativas.
router.post("/", authorizeRoles("administrador"), createCamion);
router.put("/:id", authorizeRoles("administrador"), updateCamion);
router.delete("/:id", authorizeRoles("administrador"), deleteCamion);

export default router;
