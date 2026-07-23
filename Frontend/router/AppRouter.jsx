import AdminLanding from "../src/pages/Admin/LandingPage/LandingPage.jsx";
import Login from "../src/pages/Login/Login.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";
import Clientes from "../src/pages/Admin/Clientes/Clientes.jsx";
import Dashboard from "../src/pages/Admin/Dashboard/Dashboard.jsx";
import LandingPage from "../src/pages/landingPage/LandingPage.jsx";

import { BrowserRouter, Routes, Route } from "react-router-dom";


export default function AppRouter(){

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


                <Route 
                    path="/dashboard" 
                    element={
                        <ProtectedRoute rol="admin">
                            <Dashboard />
                        </ProtectedRoute>
                    }
                />

                <Route 
                    path="/cliente" 
                    element={
                        <ProtectedRoute rol="admin">
                            <Clientes />
                        </ProtectedRoute>
                    }
                />

            </Routes>

        </BrowserRouter>
    )
}