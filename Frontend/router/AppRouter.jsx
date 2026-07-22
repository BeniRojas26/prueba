import Landing from "../src/pages/Admin/LandingPage/LandingPage.jsx";
import Login from "../src/pages/Login/Login.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";
import Cliente from "../src/pages/Admin/Clientes/Clientes.jsx"
import Dashboard from "../src/pages/Admin/Dashboard/Dashboard.jsx"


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
                <Route path="/cliente" element={<Cliente />}/>
                <Route path="/dashboard" element={<Dashboard />}/>

            </Routes>

        </BrowserRouter>
    )
}