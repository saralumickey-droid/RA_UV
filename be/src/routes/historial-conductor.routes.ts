import { Router } from "express";
import { getHistorialConductor } from "../controllers/historial-conductor.controller.js";
import { authenticateToken } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = Router();

router.get(
  "/",
  authenticateToken,
  authorizeRoles("conductor"),
  getHistorialConductor
);

export default router;
