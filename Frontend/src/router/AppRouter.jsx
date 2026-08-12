import { BrowserRouter, Routes, Route } from "react-router-dom";

// Auth y Landing
import Login from "../pages/Login/Login.jsx";
import LandingPage from "../pages/landingPage/LandingPage.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";

// Vistas de Administrador
import AdminLanding from "../pages/Admin/LandingPage/LandingPage.jsx";
import Dashboard from "../pages/Admin/Dashboard/Dashboard.jsx";
import Clientes from "../pages/Admin/Clientes/Clientes.jsx";
import Eventos from "../pages/Admin/Eventos/Eventos.jsx";
import CrearEvento from "../pages/Admin/Eventos/CrearEvento/CrearEvento.jsx";
import Cotizaciones from "../pages/Admin/Cotizaciones/Cotizaciones.jsx";
import Cocteles from "../pages/Admin/Cocteles/Cocteles.jsx";
import Paquetes from "../pages/Admin/Paquetes/Paquetes.jsx";
import Encuestas from "../pages/Admin/Encuestas/Encuestas.jsx";
import Reportes from "../pages/Admin/Reportes/Reportes.jsx";
import Configuracion from "../pages/Admin/Configuracion/Configuracion.jsx";

//vista admin al cliente
import AdminView from "../pages/Panel_Cliente/view/AdminView.jsx"
import SolicitudesCambios from "../pages/Admin/solicitud_cambios/solicitud_cambio.jsx"

// Vistas Públicas y de Cliente
import Cotizador from "../pages/cotizaEvento/Cotizador.jsx";
import Logistica from "../pages/Panel_Cliente/Logistica/Logistica_pc.jsx";
import DashboardClient from "../pages/Panel_Cliente/Dashboard/Dashboard_pc.jsx";
import MiEvento from "../pages/Panel_Cliente/MiEvento/MiEvento_pc.jsx";
import ClientLayout from "../features/ClientLayout.jsx";
import EncuestaClient from "../pages/Panel_Cliente/Encuesta/Encuesta_pc.jsx";
import PagosClient from "../pages/Panel_Cliente/Pagos/Pagos_pc.jsx";
import Mobiliario from "../pages/Panel_Cliente/Mobiliario/Mobiliario_pc.jsx";
import CoctelesClient from "../pages/Panel_Cliente/Cocteles/Cocteles_pc.jsx";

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
                <Route path="/admin/eventos/crear" element={<ProtectedRoute rol="admin"><CrearEvento /></ProtectedRoute>} />
                <Route path="/admin/eventos/editar/:id" element={<ProtectedRoute rol="admin"><CrearEvento /></ProtectedRoute>} />
                <Route path="/admin/cotizaciones" element={<ProtectedRoute rol="admin"><Cotizaciones /></ProtectedRoute>} />
                <Route path="/admin/cocteles" element={<ProtectedRoute rol="admin"><Cocteles /></ProtectedRoute>} />
                <Route path="/admin/paquetes" element={<ProtectedRoute rol="admin"><Paquetes /></ProtectedRoute>} />
                <Route path="/admin/encuestas" element={<ProtectedRoute rol="admin"><Encuestas /></ProtectedRoute>} />
                <Route path="/admin/reportes" element={<ProtectedRoute rol="admin"><Reportes /></ProtectedRoute>} />
                <Route path="/admin/configuracion" element={<ProtectedRoute rol="admin"><Configuracion /></ProtectedRoute>} />
                <Route path="/admin/solicitudes-cambios" element={ <ProtectedRoute rol="admin"> <SolicitudesCambios /> </ProtectedRoute> } />

                {/* vista del administrador al cliente */}
                <Route path="/admin/cliente/:id_cliente" element={<ProtectedRoute rol="admin"><AdminView /></ProtectedRoute>}>
                    <Route path="dashboard" element={<DashboardClient />} />
                    <Route path="mi-evento" element={<MiEvento />} />
                    <Route path="logistica" element={<Logistica />} />
                    <Route path="mobiliario" element={<Mobiliario />} />
                    <Route path="cocteles" element={<CoctelesClient />} />
                    <Route path="pagos" element={<PagosClient />} />
                    <Route path="encuesta" element={<EncuestaClient />} />
                </Route>
                {/* ----------------- Rutas Protegidas (Cliente) ----------------- */}

                {/* Layout con barra de navegación del cliente */}
                <Route element={<ProtectedRoute rol="cliente"><ClientLayout /></ProtectedRoute>}>
                    <Route path="/cliente/dashboard" element={<DashboardClient />} />
                    <Route path="/cliente/mi-evento" element={<MiEvento />} />
                    <Route path="/cliente/logistica" element={<Logistica />} />
                    <Route path="/cliente/mobiliario" element={<Mobiliario />} />
                    <Route path="/cliente/cocteles" element={<CoctelesClient />} />
                    <Route path="/cliente/encuesta" element={<EncuestaClient />} />
                    <Route path="/cliente/pagos" element={<PagosClient />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}

