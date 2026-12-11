import { Router } from "express";

import { authenticateToken } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

import {
  getAlerts,
  createAlert,
  updateAlertStatus,
} from "../controllers/alerta.controller.js";

const router = Router();

router.use(authenticateToken);
router.use(authorizeRoles("administrador"));

router.get("/", getAlerts);
router.post("/", createAlert);
router.put("/:id/estado", updateAlertStatus);

export default router;
