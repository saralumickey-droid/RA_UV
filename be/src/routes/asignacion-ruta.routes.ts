
import { Router } from "express";

import {
  getDatosAsignacion,
  postAsignacionRuta,
} from "../controllers/asignacion-ruta.controller.js";

import { authenticateToken } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = Router();

router.use(authenticateToken, authorizeRoles("administrador"));

router.get("/", getDatosAsignacion);
router.post("/", postAsignacionRuta);

export default router;
