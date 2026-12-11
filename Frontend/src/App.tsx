import { Routes, Route, Navigate } from "react-router-dom";
import * as React from "react";

import Home from "./pages/Home";
import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";
import Terms from "./pages/Auth/Terms";

import ProtectedRoute from "./components/ProtectedRoute";
import AdminLayout from "./components/layouts/AdminLayout";
import RoleLayout from "./components/layouts/RoleLayout";

// ADMINISTRADOR
import AdminDashboard from "./pages/Administrador/Dashboard";
import Alertas from "./pages/Administrador/Alertas";
import Analisis from "./pages/Administrador/Analisis";
import Camiones from "./pages/Administrador/Camiones";
import Conductores from "./pages/Administrador/Conductores";
import Zonas from "./pages/Administrador/Zonas";
import Configuracion from "./pages/Administrador/Configuracion";
import Horarios from "./pages/Administrador/Horarios";
import Monitoreo from "./pages/Administrador/Monitoreo";
import Notificaciones from "./pages/Administrador/Notificaciones";
import ReportesAdmin from "./pages/Administrador/Reportes";
import RutasAdmin from "./pages/Administrador/Rutas";
import Usuarios from "./pages/Administrador/Usuarios";

// CIUDADANO
import CiudadanoDashboard from "./pages/Ciudadano/Dashboard";
import Mapa from "./components/Mapa";
import Reciclaje from "./pages/Ciudadano/Reciclaje";
import ReportesCiudadano from "./pages/Ciudadano/Reportes";
import Novedades from "./pages/Novedades/Novedades";

// CONDUCTOR
import ConductorDashboard from "./pages/Conductor/Dashboard";
import ControlGPS from "./pages/Conductor/ControlGPS";
import ReportarIncidencia from "./pages/Conductor/ReportarIncidencia";
import HistorialDesempeno from "./pages/Conductor/HistorialDesempeno";
import GestionarRuta from "./pages/Conductor/GestionarRuta";
import RegistrarRecoleccion from "./pages/Conductor/RegistrarRecoleccion";
import ValidarRecoleccion from "./pages/Conductor/ValidarRecoleccion";
import PriorizarReportes from "./pages/Conductor/PriorizarReportes";
import HorarioLaboral from "./pages/Conductor/HorarioLaboral";
import ReportarFalla from "./pages/Conductor/ReportarFalla";

// FUNCIONARIO
import FuncionarioDashboard from "./pages/Funcionario/Dashboard";
import GpsFuncionario from "./pages/Funcionario/Gps";
import ResiduosFuncionario from "./pages/Funcionario/Residuos";
import HistorialFuncionario from "./pages/Funcionario/Historial";
import HorarioFuncionario from "./pages/Funcionario/Horario";
import PrioridadFuncionario from "./pages/Funcionario/Prioridad";
import ReportesFuncionario from "./pages/Funcionario/Reportes";
import RutasFuncionario from "./pages/Funcionario/Rutas";
import ValidacionFuncionario from "./pages/Funcionario/Validacion";


// GENÉRICO
import GenericModule from "./pages/GenericModule";

export default function App() {
  return (
    <Routes>

      {/* ==================== PÚBLICAS ==================== */}

      <Route path="/" element={<Home />} />

      <Route path="/login" element={<Login />} />

      <Route path="/register" element={<Register />} />

      <Route path="/terms" element={<Terms />} />


      {/* ==================== ADMINISTRADOR ==================== */}

      <Route element={<ProtectedRoute role="administrador" />}>
        <Route path="/administrador" element={<AdminLayout />}>

          <Route path="dashboard" element={<AdminDashboard />} />

          <Route path="alertas" element={<Alertas />} />

          <Route path="analisis" element={<Analisis />} />

          <Route path="camiones" element={<Camiones />} />

          <Route path="conductores" element={<Conductores />} />

          <Route path="configuracion" element={<Configuracion />} />

          <Route path="rutas" element={<RutasAdmin />} />

          <Route path="zonas" element={<Zonas />} />

          <Route path="usuarios" element={<Usuarios />} />

          <Route path="horarios" element={<Horarios />} />

          <Route path="monitoreo" element={<Monitoreo />} />

          <Route path="notificaciones" element={<Notificaciones />} />

          <Route path="reportes" element={<ReportesAdmin />} />

          <Route path="rutas" element={<RutasAdmin />} />

          <Route path="usuarios" element={<Usuarios />} />

          <Route path="novedades" element={<Novedades />} />

        </Route>
      </Route>


      {/* ==================== CIUDADANO ==================== */}

      <Route element={<ProtectedRoute role="ciudadano" />}>
        <Route
          path="/ciudadano"
          element={
            <RoleLayout
              role="CIUDADANO"
              subtitle="Consulta y participación en el sistema"
            />
          }
        >

          <Route path="dashboard" element={<CiudadanoDashboard />} />

          <Route path="mapa" element={<Mapa />} />

          <Route path="reciclaje" element={<Reciclaje />} />

          <Route path="reportes" element={<ReportesCiudadano />} />

          <Route path="novedades" element={<Novedades />} />

        </Route>
      </Route>

{/* ==================== CONDUCTOR ==================== */}

      <Route element={<ProtectedRoute role="conductor" />}>
        <Route
          path="/conductor"
          element={
            <RoleLayout
              role="CONDUCTOR"
              subtitle="Operación y gestión del vehículo"
            />
          }
        >
          <Route path="dashboard" element={<ConductorDashboard />} />
          <Route path="gps" element={<ControlGPS />} />
          <Route path="reportes" element={<ReportarIncidencia />} />
          <Route path="historial" element={<HistorialDesempeno />} />
          <Route path="rutas" element={<GestionarRuta />} />
          <Route path="recoleccion" element={<RegistrarRecoleccion />} />
          <Route path="validacion" element={<ValidarRecoleccion />} />
          <Route path="prioridad" element={<PriorizarReportes />} />
          <Route path="horario" element={<HorarioLaboral />} />
          <Route path="fallas" element={<ReportarFalla />} />
          <Route path="novedades" element={<Novedades />} />
        </Route>
      </Route>



      {/* ==================== FUNCIONARIO ==================== */}

      <Route element={<ProtectedRoute role="funcionario" />}>
        <Route
          path="/funcionario"
          element={
            <RoleLayout
              role="FUNCIONARIO"
              subtitle="Gestión operativa del sistema"
            />
          }
        >

          <Route
            path="dashboard"
            element={<FuncionarioDashboard />}
          />

          <Route path="novedades" element={<Novedades />} />

          <Route
            path="gps"
            element={<GpsFuncionario />}
          />

          <Route
            path="basura"
            element={<ResiduosFuncionario />}
          />

          <Route
            path="historial"
            element={<HistorialFuncionario />}
          />

          <Route
            path="horario"
            element={<HorarioFuncionario />}
          />

          <Route
            path="prioridad"
            element={<PrioridadFuncionario />}
          />

         <Route
            path="reportes"
            element={<ReportesFuncionario />}
          />

          <Route
            path="rutas"
            element={<RutasFuncionario />}
          />

          <Route
            path="validacion"
            element={<ValidacionFuncionario />}
          />

        </Route>
      </Route>


      {/* ==================== RUTA NO ENCONTRADA ==================== */}

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>
  );
}
