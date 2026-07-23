import React from "react";
import "./Sidebar.css";
import logo from "../../../assets/images/Logo3.PNG";
import { useNavigate, useLocation } from "react-router-dom";

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const usuarioGuardado = JSON.parse(localStorage.getItem("usuario")) || {};

  const menuItems = [
    { label: "Landing Page", path: "/admin" },
    { label: "Dashboard", path: "/admin/dashboard" },
    { label: "Clientes", path: "/admin/clientes" },
    { label: "Eventos", path: "/admin/eventos" },
    { label: "Cotizaciones", path: "/admin/cotizaciones" },
    { label: "Cocteles", path: "/admin/cocteles" },
    { label: "Paquetes", path: "/admin/paquetes" },
    { label: "Encuestas", path: "/encuestas" },
    { label: "Reportes", path: "/reportes" },
    { label: "Configuración", path: "/configuracion" },
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    navigate("/login", { replace: true });
  };

  return (
    <aside className="sidebar">
      {/* Header del Logo */}
      <div className="sidebar-brand">
        <img src={logo} alt="BarFest Mixology" className="sidebar-logo" />
        <p className="admin-tag">ADMIN PANEL</p>
      </div>

      {/* Menú de Navegación */}
      <nav className="sidebar-menu">
        {menuItems.map((item) => (
          <button
            key={item.path}
            className={`menu-item ${
              location.pathname === item.path ? "active" : ""
            }`}
            onClick={() => navigate(item.path)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {/* Pie de página (Usuario y Logout) */}
      <div className="sidebar-footer">
        <div className="user-profile">
          <div className="avatar-placeholder">
            {usuarioGuardado.usuario
              ? usuarioGuardado.usuario.charAt(0).toUpperCase()
              : ""}
          </div>
          <div className="user-info">
            <span className="user-name">
              {usuarioGuardado.usuario || "Administrador"}
            </span>
            <span className="user-role">
              {usuarioGuardado.rol || "Super Admin"}
            </span>
          </div>
        </div>

        <button className="logout-btn" onClick={handleLogout}>
          <span className="logout-square"></span>
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
}