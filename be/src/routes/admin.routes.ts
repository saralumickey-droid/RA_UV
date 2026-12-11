import { Router } from "express";
import { authenticateToken } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";
import { getAdminSummary } from "../controllers/admin.controller.js";

const router = Router();

router.get(
  "/resumen",
  authenticateToken,
  authorizeRoles("administrador"),
  getAdminSummary
);

export default router;
