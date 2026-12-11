import { Router } from "express";

import { authenticateToken } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

import {
  getConfiguraciones,
  editConfiguracion,
} from "../controllers/configuracion.controller.js";

const router = Router();

router.use(authenticateToken, authorizeRoles("administrador"));

router.get("/", getConfiguraciones);
router.put("/:clave", editConfiguracion);

export default router;
