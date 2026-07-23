import React from "react";
import "./Sidebar.css";

// Nota: 3 niveles de ../ para salir de src, y extensión .PNG en mayúsculas (o cámbiala a .png)
import logo from "../../../assets/images/Logo3.PNG";
import { useNavigate, useLocation } from "react-router-dom";

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  // Obtener datos del usuario guardados en el login (con fallback por si no existe)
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

  // Función para cerrar sesión
  const handleLogout = () => {
    // 1. Limpiar token y datos de usuario
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");

    // 2. Redirigir al login y reemplazar el historial
    navigate("/login", { replace: true });
  };

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-brand">

        <img
          src={logo}
          alt="BarFest Mixology"
          className="sidebar-logo"
        />

        <img src={logo} alt="BarFest Mixology" className="sidebar-logo" />
        <p className="admin-tag">ADMIN PANEL</p>
      </div>

      {/* Menú */}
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

      {/* Usuario */}
      <div className="sidebar-footer">
        <div className="user-profile">

          <div className="avatar-placeholder"></div>
          <div className="user-info">
            <span className="user-name">Administrador</span>
            <span className="user-role">Super Admin</span>
          </div>

          <div className="avatar-placeholder">
            {/* Inicial del usuario */}
            {usuarioGuardado.usuario ? usuarioGuardado.usuario.charAt(0).toUpperCase() : "A"}
          </div>

          <div className="user-info">
            <span className="user-name">{usuarioGuardado.usuario || "Administrador"}</span>
            <span className="user-role">{usuarioGuardado.rol || "Super Admin"}</span>
          </div>
        </div>

        {/* Evento onClick integrado */}
        <button className="logout-btn" onClick={handleLogout}>
          🚪 Cerrar sesión
        </button>
      </div>
    </aside>
  );
}