import { Router } from "express";

import { authenticateToken } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

import {
  getConductores,
  getAvailableDriverUsers,
  createConductor,
  updateConductor,
} from "../controllers/conductor.controller.js";

const router = Router();

router.use(authenticateToken, authorizeRoles("administrador"));

// Consultar usuarios disponibles antes de registrar conductores.
router.get("/usuarios-disponibles", getAvailableDriverUsers);

// Consultar todos los conductores.
router.get("/", getConductores);

// Registrar un conductor.
router.post("/", createConductor);

// Actualizar los datos de un conductor.
router.put("/:id", updateConductor);

export default router;
