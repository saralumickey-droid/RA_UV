import { Router } from "express";

import { authenticateToken } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

import {
  createReport,
  getAllReports,
  getMyReports,
  updateReportStatus,
  updateReportPriority,

} from "../controllers/report.controller.js";

const router = Router();

router.use(authenticateToken);

// Crear y consultar reportes propios.
router.post("/", authorizeRoles("ciudadano"), createReport);
router.get("/mis-reportes", authorizeRoles("ciudadano"), getMyReports);

// Consultar y gestionar reportes.
router.get(
  "/",
  authorizeRoles("administrador", "funcionario"),
  getAllReports
);

router.put(
  "/:id/estado",
  authorizeRoles("administrador"),
  updateReportStatus
);

router.patch(
  "/:id/prioridad",
  authorizeRoles("administrador", "funcionario"),
  updateReportPriority
);

export default router;

