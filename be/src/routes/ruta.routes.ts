import { Router } from "express";
import { authenticateToken } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

import {
  getRutas,
  createRuta,
  updateRuta,
  deleteRuta,
} from "../controllers/ruta.controller.js";

const router = Router();

router.use(authenticateToken);

// Consultar rutas: administrador y funcionario.
router.get(
  "/",
  authorizeRoles("administrador", "funcionario"),
  getRutas
);

// Gestión de rutas: únicamente administrador.
router.post(
  "/",
  authorizeRoles("administrador"),
  createRuta
);

router.put(
  "/:id",
  authorizeRoles("administrador"),
  updateRuta
);

router.delete(
  "/:id",
  authorizeRoles("administrador"),
  deleteRuta
);

export default router;
