import adminRoutes from "./admin.routes.js";
import { Router } from "express";

import { healthCheck } from "../controllers/health.controller.js";
import {
  getUsers,
  editUser,
  removeUser,
} from "../controllers/user.controller.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

import {
  login,
  logout,
  register,
  getCurrentUser,
} from "../controllers/auth.controller.js";

import { authenticateToken } from "../middlewares/auth.middleware.js";
import gpsRoutes from "./gps.routes.js";
import camionRoutes from "./camion.routes.js";
import mapRoutes from "./map.routes.js";
import reportRoutes from "./report.routes.js";
import novedadRoutes from "./novedad.routes.js";
import notificacionRoutes from "./notificacion.routes.js";
import horarioRoutes from "./horario.routes.js";
import incidenteRoutes from "./incidente.routes.js";
import { getWorkerPerformance } from "../controllers/performance.controller.js";
import rutaRoutes from "./ruta.routes.js";
import analisisRoutes from "./analisis.routes.js";
import zonaRoutes from "./zona.routes.js";
import alertaRoutes from "./alerta.routes.js";
import conductorRoutes from "./conductor.routes.js";
import residuoRoutes from "./residuo.routes.js";
import configuracionRoutes from "./configuracion.routes.js";
import { getCitizenSummary } from "../controllers/citizen.controller.js";
import historialConductorRoutes from "./historial-conductor.routes.js";
import asignacionCamionRoutes from "./asignacion-camion.routes.js";
import asignacionRutaRoutes from "./asignacion-ruta.routes.js";

const router = Router();

router.use("/gps", gpsRoutes);
router.use("/mapa", mapRoutes);
router.use("/reportes", reportRoutes);
router.use("/novedades", novedadRoutes);
router.use("/camiones", camionRoutes);
router.use("/horarios", horarioRoutes);
router.use("/analisis", analisisRoutes);
router.use("/rutas", rutaRoutes);
router.use("/admin", adminRoutes);
router.use("/alertas", alertaRoutes);
router.use("/incidentes", incidenteRoutes);
router.use("/historial-conductor", historialConductorRoutes);
router.use("/residuos", residuoRoutes);
router.use("/zonas", zonaRoutes);
router.use("/conductores", conductorRoutes);
router.use("/configuracion", configuracionRoutes);
router.use("/asignacion-camiones", asignacionCamionRoutes);
router.use("/notificaciones", notificacionRoutes);
router.use("/asignacion-rutas", asignacionRutaRoutes);
router.get("/ciudadano/resumen", authenticateToken, authorizeRoles("ciudadano"), getCitizenSummary);

// Estado del servidor y PostgreSQL
router.get("/health", healthCheck);

// Autenticación
router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);

// Verificar sesión activa
router.get("/me", authenticateToken, getCurrentUser);

// Gestión de usuarios: acceso exclusivo del administrador
router.get(
  "/usuarios",
  authenticateToken,
  authorizeRoles("administrador"),
  getUsers
);

router.put(
  "/usuarios/:id",
  authenticateToken,
  authorizeRoles("administrador"),
  editUser
);

router.delete(
  "/usuarios/:id",
  authenticateToken,
  authorizeRoles("administrador"),
  removeUser
);

// Reporte de desempeño de trabajadores: acceso exclusivo del administrador
router.get(
  "/reportes/desempeno",
  authenticateToken,
  authorizeRoles("administrador"),
  getWorkerPerformance
);

export default router;

