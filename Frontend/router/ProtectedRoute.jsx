import { Navigate } from "react-router-dom";

function ProtectedRoute({children, rol}){
    const usuario = JSON.parse(
        localStorage.getItem("usuario")
    );

    if(!usuario){
        return <Navigate to="/login" replace/>
    }
    if(usuario.rol !== rol){
        return <Navigate to="/" replace/>
    }

    return children;
}

export default ProtectedRoute;