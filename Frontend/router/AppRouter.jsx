import Sidebar from "../src/components/Sidebar/Sidebar.jsx";
import Landing from "../src/pages/Admin/LandingPage/LandingPage.jsx";
import Login from "../src/pages/Login/Login.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";
import Cliente from "../src/pages/Admin/Clientes/Clientes.jsx"
import Dashboard from "../src/pages/Admin/Dashboard/Dashboard.jsx"
import Eventos from "../src/pages/Admin/Eventos/Eventos.jsx"
import Cotizaciones from "../src/pages/Admin/Cotizaciones/Cotizaciones.jsx";
import Cocteles from "../src/pages/Admin/Cocteles/Cocteles.jsx"
import Paquetes from "../src/pages/Admin/Paquetes/Paquetes.jsx"


import { BrowserRouter, Routes, Route } from "react-router-dom";


export default function AppRouter(){

    return (
        <BrowserRouter>

            <Routes>

                <Route 
                    path="/login" 
                    element={<Login />} 
                />

                <Route 
                    path="/admin" 
                    element={
                        <ProtectedRoute rol="admin">
                            <Landing />
                        </ProtectedRoute>
                    }
                />
                <Route path="/admin/cliente" element={<Cliente />}/>
                <Route path="/admin/dashboard" element={<Dashboard />}/>
                <Route path="/admin/eventos" element={<Eventos />} />
                <Route path="/admin/cotizaciones" element={<Cotizaciones />} /> 
                <Route path="/admin/cocteles" element={<Cocteles />} />
                <Route path="/admin/paquetes" element={<Paquetes />} />


            </Routes>

        </BrowserRouter>
    )
}