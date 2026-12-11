import { Router } from "express";
import { authenticateToken } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";
import { getMapData } from "../controllers/map.controller.js";

const router = Router();

router.get(
  "/datos",
  authenticateToken,
  authorizeRoles(
    "ciudadano",
    "conductor",
    "administrador",
    "funcionario"
  ),
  getMapData
);

export default router;
