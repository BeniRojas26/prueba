
import Sidebar from "../src/components/Sidebar/Sidebar.jsx";
import Landing from "../src/pages/Admin/LandingPage/LandingPage.jsx";
import AdminLanding from "../src/pages/Admin/LandingPage/LandingPage.jsx";
import Login from "../src/pages/Login/Login.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";

import Clientes from "../src/pages/Admin/Clientes/Clientes.jsx";
import Dashboard from "../src/pages/Admin/Dashboard/Dashboard.jsx";
import Eventos from "../src/pages/Admin/Eventos/Eventos.jsx";
import Cotizaciones from "../src/pages/Admin/Cotizaciones/Cotizaciones.jsx";
import Cocteles from "../src/pages/Admin/Cocteles/Cocteles.jsx"
import Paquetes from "../src/pages/Admin/Paquetes/Paquetes.jsx";
import Encuestas from "../src/pages/Admin/Encuestas/Encuestas.jsx"
import Reportes from "../src/pages/Admin/Reportes/Reportes.jsx"
import Configuracion from "../src/pages/Admin/Configuracion/Configuracion.jsx"

import Cotizador from "../src/pages/cotizaEvento/Cotizador.jsx";

/**cliente */
import Logistica from "../src/pages/Panel_Cliente/Logistica/Logistica_pc.jsx";
import DashboardClient from "../src/pages/Panel_Cliente/Dashboard/Dashboard_pc.jsx";
import MiEvento from "../src/pages/Panel_Cliente/MiEvento/MiEvento_pc.jsx";
import ClientLayout from "../src/components/ClientLayout.jsx";
import EncuestaClient from "../src/pages/Panel_Cliente/Encuesta/Encuesta_pc.jsx";
import PagosClient from "../src/pages/Panel_Cliente/Pagos/Pagos_pc.jsx";


import LandingPage from "../src/pages/landingPage/LandingPage.jsx";

import { BrowserRouter, Routes, Route } from "react-router-dom";

export default function AppRouter() {

    return (
        <BrowserRouter>

            <Routes>

                {/* Página pública */}
                <Route 
                    path="/" 
                    element={<LandingPage />} 
                />


                {/* Login */}
                <Route 
                    path="/login" 
                    element={<Login />} 
                />


                {/* Panel administrador */}
                <Route 
                    path="/admin"
                    element={
                        <ProtectedRoute rol="admin">
                            <AdminLanding />
                        </ProtectedRoute>
                    }
                />
                <Route path="/admin/cliente" element={<Clientes />}/>
                <Route path="/admin/dashboard" element={<Dashboard />}/>
                <Route path="/admin/eventos" element={<Eventos />}/>
                <Route path="/admin/cotizaciones" element={<Cotizaciones />} /> 
                <Route path="/admin/cocteles" element={<Cocteles />}/>
                <Route path="/admin/paquetes" element={<Paquetes />}/>
                <Route path="/admin/encuestas" element={<Encuestas />}/>
                <Route path="/admin/reportes" element={<Reportes />}/>
                <Route path="/admin/configuracion" element={<Configuracion />}/>

                {/* Dashboard */}
                <Route 
                    path="/admin/dashboard"
                    element={
                        <ProtectedRoute rol="admin">
                            <Dashboard />
                        </ProtectedRoute>
                    }
                />


                {/* Clientes */}
                <Route 
                    path="/admin/clientes"
                    element={
                        <ProtectedRoute rol="admin">
                            <Clientes />
                        </ProtectedRoute>
                    }
                />


                {/* Eventos */}
                <Route 
                    path="/admin/eventos"
                    element={
                        <ProtectedRoute rol="admin">
                            <Eventos />
                        </ProtectedRoute>
                    }
                />


                {/* Cotizaciones */}
                <Route 
                    path="/admin/cotizaciones"
                    element={
                        <ProtectedRoute rol="admin">
                            <Cotizaciones />
                        </ProtectedRoute>
                    }
                />


                {/* Cocteles */}
                <Route 
                    path="/admin/cocteles"
                    element={
                        <ProtectedRoute rol="admin">
                            <Cocteles />
                        </ProtectedRoute>
                    }
                />


                {/* Paquetes */}
                <Route 
                    path="/admin/paquetes"
                    element={
                        <ProtectedRoute rol="admin">
                            <Paquetes />
                        </ProtectedRoute>
                    }
                />

                {/**cliente */}
                <Route
                    path="/cliente/mi-evento"
                    element={
                        <ProtectedRoute rol="cliente">
                            <MiEvento />
                        </ProtectedRoute>
                    }
                />
                <Route element={<ProtectedRoute rol="cliente"><ClientLayout /></ProtectedRoute>}>
                    <Route path="/cliente/dashboard" element={<DashboardClient />} />
                    <Route path="/logistica" element={<Logistica />} />
                    <Route path="/cliente/encuesta" element={<EncuestaClient />} />
                    <Route path="/cliente/pagos" element={<PagosClient />} />
                </Route>

                <Route path="/Cotizador" element={<Cotizador />} />
            </Routes>
        </BrowserRouter>
    );
}