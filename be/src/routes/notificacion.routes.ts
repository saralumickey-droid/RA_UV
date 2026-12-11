import { Router } from "express";

import { authenticateToken } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

import {
  getNotifications,
  createNotification,
  updateNotificationRead,
} from "../controllers/notificacion.controller.js";

const router = Router();

router.use(authenticateToken);
router.use(authorizeRoles("administrador"));

router.get("/", getNotifications);
router.post("/", createNotification);
router.put("/:id/lectura", updateNotificationRead);

export default router;
