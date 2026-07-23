import React from "react";
import "./Sidebar.css";
// Nota: 3 niveles de ../ para salir de src, y extensión .PNG en mayúsculas (o cámbiala a .png)
import logo from "../../../assets/images/Logo3.PNG";

export default function Sidebar({ activeMenu = "landing", setActiveMenu }) {
  const menuItems = [
    { id: "landing", label: "Landing Page" },
    { id: "dashboard", label: "Dashboard" },
    { id: "clientes", label: "Clientes" },
    { id: "eventos", label: "Eventos" },
    { id: "cotizaciones", label: "Cotizaciones" },
    { id: "cocteles", label: "Cocteles" },
    { id: "paquetes", label: "Paquetes" },
    { id: "encuestas", label: "Encuestas" },
    { id: "reportes", label: "Reportes" },
    { id: "configuracion", label: "Configuración" },
  ];

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-brand">
        <img
          src={logo}
          alt="BarFest Mixology"
          className="sidebar-logo"
        />
        <p className="admin-tag">ADMIN PANEL</p>
      </div>

      {/* Menú */}
      <nav className="sidebar-menu">
        {menuItems.map((item) => (
          <button
            key={item.id}
            className={`menu-item ${
              activeMenu === item.id ? "active" : ""
            }`}
            onClick={() => setActiveMenu && setActiveMenu(item.id)}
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
        </div>

        <button className="logout-btn">
          🚪 Cerrar sesión
        </button>
      </div>
    </aside>
  );
}