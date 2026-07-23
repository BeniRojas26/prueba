import { Navigate, useLocation } from "react-router-dom";

function ProtectedRoute({ children, rol }) {
  const location = useLocation(); // 1. Obtenemos la ruta actual que el usuario intenta visitar

  const usuario = JSON.parse(localStorage.getItem("usuario"));

  // Si no está autenticado, lo mandamos a /login pasando 'location' en el state
  if (!usuario) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Si no tiene el rol requerido, lo mandamos al inicio
  if (rol && usuario.rol !== rol) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default ProtectedRoute;
