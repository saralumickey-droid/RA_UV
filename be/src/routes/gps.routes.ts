import { Router } from "express";
import { authenticateToken } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";
import {
  startTracking,
  updateLocation,
  stopTracking,
  getDriverTrackingStatus,
} from "../controllers/gps.controller.js";

const router = Router();
router.use(authenticateToken, authorizeRoles("conductor"));
router.get("/estado", getDriverTrackingStatus);
router.post("/iniciar", startTracking);
router.post("/ubicacion", updateLocation);
router.post("/detener", stopTracking);
export default router;
