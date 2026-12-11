import { Router } from "express";
import { authenticateToken } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

import {
  getHorarios,
  getOpcionesHorario,
  createHorario,
  updateHorario,
  changeHorarioEstado,
  deleteHorario,
} from "../controllers/horario.controller.js";

const router = Router();

// Todas las rutas requieren autenticación.
router.use(authenticateToken);

// Consulta de horarios: administrador y funcionario.
router.get(
  "/",
  authorizeRoles("administrador", "funcionario"),
  getHorarios
);

// Opciones para gestionar horarios: solo administrador.
router.get(
  "/opciones",
  authorizeRoles("administrador"),
  getOpcionesHorario
);

// Gestión de horarios: solo administrador.
router.post(
  "/",
  authorizeRoles("administrador"),
  createHorario
);

router.put(
  "/:id",
  authorizeRoles("administrador"),
  updateHorario
);

router.patch(
  "/:id/estado",
  authorizeRoles("administrador"),
  changeHorarioEstado
);

router.delete(
  "/:id",
  authorizeRoles("administrador"),
  deleteHorario
);

export default router;
