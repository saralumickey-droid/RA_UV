import { Router } from "express";
import { authenticateToken } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

import {
  getZonas,
  createZona,
  updateZona,
  changeZonaEstado,
  deleteZona,
} from "../controllers/zona.controller.js";

const router = Router();

router.use(authenticateToken, authorizeRoles("administrador"));

router.get("/", getZonas);
router.post("/", createZona);
router.put("/:id", updateZona);
router.patch("/:id/estado", changeZonaEstado);
router.delete("/:id", deleteZona);

export default router;
