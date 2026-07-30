import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Auth y Landing
import Login from "../src/pages/Login/Login.jsx";
import LandingPage from "../src/pages/landingPage/LandingPage.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";

// Vistas de Administrador
import AdminLanding from "../src/pages/Admin/LandingPage/LandingPage.jsx";
import Dashboard from "../src/pages/Admin/Dashboard/Dashboard.jsx";
import Clientes from "../src/pages/Admin/Clientes/Clientes.jsx";
import Eventos from "../src/pages/Admin/Eventos/Eventos.jsx";
import Cotizaciones from "../src/pages/Admin/Cotizaciones/Cotizaciones.jsx";
import Cocteles from "../src/pages/Admin/Cocteles/Cocteles.jsx";
import Paquetes from "../src/pages/Admin/Paquetes/Paquetes.jsx";
import Encuestas from "../src/pages/Admin/Encuestas/Encuestas.jsx";
import Reportes from "../src/pages/Admin/Reportes/Reportes.jsx";
import Configuracion from "../src/pages/Admin/Configuracion/Configuracion.jsx";

// Vistas Públicas y de Cliente
import Cotizador from "../src/pages/cotizaEvento/Cotizador.jsx";
import Logistica from "../src/pages/Panel_Cliente/Logistica/Logistica_pc.jsx";
import DashboardClient from "../src/pages/Panel_Cliente/Dashboard/Dashboard_pc.jsx";
import MiEvento from "../src/pages/Panel_Cliente/MiEvento/MiEvento_pc.jsx";
import ClientLayout from "../src/components/ClientLayout.jsx";
import EncuestaClient from "../src/pages/Panel_Cliente/Encuesta/Encuesta_pc.jsx";
import PagosClient from "../src/pages/Panel_Cliente/Pagos/Pagos_pc.jsx";

export default function AppRouter() {
    return (
        <BrowserRouter>
            <Routes>
                {/* ----------------- Rutas Públicas ----------------- */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<Login />} />
                <Route path="/cotizador" element={<Cotizador />} />

                {/* ----------------- Rutas Protegidas (Administrador) ----------------- */}
                <Route path="/admin" element={<ProtectedRoute rol="admin"><AdminLanding /></ProtectedRoute>} />
                <Route path="/admin/dashboard" element={<ProtectedRoute rol="admin"><Dashboard /></ProtectedRoute>} />
                <Route path="/admin/clientes" element={<ProtectedRoute rol="admin"><Clientes /></ProtectedRoute>} />
                <Route path="/admin/eventos" element={<ProtectedRoute rol="admin"><Eventos /></ProtectedRoute>} />
                <Route path="/admin/cotizaciones" element={<ProtectedRoute rol="admin"><Cotizaciones /></ProtectedRoute>} />
                <Route path="/admin/cocteles" element={<ProtectedRoute rol="admin"><Cocteles /></ProtectedRoute>} />
                <Route path="/admin/paquetes" element={<ProtectedRoute rol="admin"><Paquetes /></ProtectedRoute>} />
                <Route path="/admin/encuestas" element={<ProtectedRoute rol="admin"><Encuestas /></ProtectedRoute>} />
                <Route path="/admin/reportes" element={<ProtectedRoute rol="admin"><Reportes /></ProtectedRoute>} />
                <Route path="/admin/configuracion" element={<ProtectedRoute rol="admin"><Configuracion /></ProtectedRoute>} />

                {/* ----------------- Rutas Protegidas (Cliente) ----------------- */}
                <Route path="/cliente/mi-evento" element={<MiEvento />} />

                {/* Layout con barra de navegación del cliente */}
                <Route element={<ClientLayout />}>
                    <Route path="/cliente/dashboard" element={<DashboardClient />} />
                    <Route path="/cliente/logistica" element={<Logistica />} />
                    <Route path="/cliente/encuesta" element={<EncuestaClient />} />
                    <Route path="/cliente/pagos" element={<PagosClient />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}