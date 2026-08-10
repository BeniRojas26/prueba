import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useDashboard } from '../pages/Panel_Cliente/Dashboard/hooks/useDashboard';
import {
  LayoutDashboard,
  Calendar,
  Truck,
  Armchair,
  Wine,
  CreditCard,
  MessageSquare,
  LogOut
} from 'lucide-react';
import logoOficial from '../../assets/images/logo-oficial.png';
import './ClientLayout.css';

export default function ClientLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  // Instanciar el hook de Dashboard una sola vez a nivel Layout
  const { data: dashboardData, loading: dashboardLoading, error: dashboardError, selectedEventId, selectEvent, refresh: reloadDashboard } = useDashboard();

  // Load user info from localStorage
  const usuario = JSON.parse(localStorage.getItem("usuario")) || {
    nombre: "Juan",
    apellidos: "Perez",
    rol: "cliente"
  };

  // Sidebar Menu Items for Client
  const menuItems = [
    { label: "DASHBOARD", path: "/cliente/dashboard", icon: <LayoutDashboard size={18} /> },
    { label: "MI EVENTO", path: "/cliente/mi-evento", icon: <Calendar size={18} /> },
    { label: "LOGÍSTICA", path: "/cliente/logistica", icon: <Truck size={18} /> },
    { label: "MOBILIARIO", path: "/cliente/mobiliario", icon: <Armchair size={18} /> },
    { label: "CÓCTELES", path: "/cliente/cocteles", icon: <Wine size={18} /> },
    { label: "PAGOS", path: "/cliente/pagos", icon: <CreditCard size={18} /> },
    { label: "ENCUESTA", path: "/cliente/encuesta", icon: <MessageSquare size={18} /> },
  ];

  // Logout handler
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    navigate("/login", { replace: true });
  };

  // Safe navigation mapping
  const handleNavigation = (path) => {
    console.log("[ClientLayout] handleNavigation input path:", path);
    if (
      path === "/cliente/logistica" ||
      path === "/cliente/dashboard" ||
      path === "/cliente/mi-evento" ||
      path === "/cliente/encuesta" ||
      path === "/cliente/pagos" ||
      path === "/cliente/mobiliario" ||
      path === "/cliente/cocteles"
    ) {
      navigate(path);
      console.log("[ClientLayout] navigate() executed with path:", path);
      setTimeout(() => {
        console.log("[ClientLayout] After navigate() check, location.pathname:", window.location.pathname);
      }, 0);
    }
  };

  return (
    <div className="layout-container">
      
      {/* 1. SIDEBAR (CLIENT PANEL) */}
      <aside className="sidebar">
        <div className="logo-box">
          {/* TODO: Reemplazar por la imagen definitiva del proyecto si es necesario. */}
          <img 
            src={logoOficial} 
            alt="BarFest Mixology Logo" 
            className="sidebar-logo-img" 
          />
        </div>

        <nav className="nav-menu">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            console.log(`[ClientLayout] Rendering item: ${item.label}, path: ${item.path}`);
            return (
              <button
                key={item.label}
                className={`nav-item ${isActive ? "active" : ""}`}
                onClick={() => {
                  console.log(`[ClientLayout] Click event triggered for: ${item.label}, item.path: ${item.path}`);
                  handleNavigation(item.path);
                }}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer with user info & logout */}
        <div className="sidebar-footer">
          <div className="user-profile">
            <div className="avatar-placeholder">
              {usuario.nombre ? usuario.nombre.charAt(0).toUpperCase() : "U"}
            </div>
            <div className="user-info">
              <span className="user-name">
                {usuario.nombre} {usuario.apellidos || ""}
              </span>
              <span className="user-role">
                {usuario.rol === "cliente" ? "Cliente" : "Usuario"}
              </span>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            <LogOut size={16} />
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </aside>

      <main className="main-content">
        <Outlet context={{ dashboardData, dashboardLoading, dashboardError, selectedEventId, setSelectedEventId: selectEvent, reloadDashboard }} />
      </main>
    </div>
  );
}

