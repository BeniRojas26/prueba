import Landing from "../src/pages/Admin/LandingPage/LandingPage.jsx";
import Login from "../src/pages/Login/Login.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";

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

            </Routes>

        </BrowserRouter>
    )
}