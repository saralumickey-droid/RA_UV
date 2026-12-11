
import { Router } from "express";

import {
  getDatosAsignacionCamion,
  postAsignacionCamion,
  finalizarAsignacionCamionController,
} from "../controllers/asignacion-camion.controller.js";

import { authenticateToken } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = Router();

router.use(authenticateToken, authorizeRoles("administrador"));

router.get("/", getDatosAsignacionCamion);
router.post("/", postAsignacionCamion);
router.patch("/:id/finalizar", finalizarAsignacionCamionController);

export default router;
