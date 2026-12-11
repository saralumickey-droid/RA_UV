import { Router } from "express";
import { crearIncidente } from "../controllers/incidente.controller.js";
import { authenticateToken } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = Router();

router.post(
  "/",
  authenticateToken,
  authorizeRoles("conductor"),
  crearIncidente
);

export default router;
