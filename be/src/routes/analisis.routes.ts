import { Router } from "express";

import { authenticateToken } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";
import { getAnalisisResumen } from "../controllers/analisis.controller.js";

const router = Router();

router.use(authenticateToken, authorizeRoles("administrador"));

router.get("/resumen", getAnalisisResumen);

export default router;
