import React, { useState, useRef, useEffect } from "react";
import "./Sidebar.css";
import logo from "../../../assets/images/Logo3.PNG";
import { useNavigate, useLocation } from "react-router-dom";

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const [indicatorStyle, setIndicatorStyle] = useState({
    top: 0,
    height: 0,
    opacity: 0,
  });

  const menuRef = useRef(null);

  const usuarioGuardado = JSON.parse(localStorage.getItem("usuario")) || {};

  const menuItems = [
    { label: "Landing Page", path: "/admin" },
    { label: "Dashboard", path: "/admin/dashboard" },
    { label: "Clientes", path: "/admin/clientes" },
    { label: "Eventos", path: "/admin/eventos" },
    { label: "Cotizaciones", path: "/admin/cotizaciones" },
    { label: "Cocteles", path: "/admin/cocteles" },
    { label: "Paquetes", path: "/admin/paquetes" },
    { label: "Encuestas", path: "/admin/encuestas" },
    { label: "Reportes", path: "/admin/reportes" },
    { label: "Configuración", path: "/admin/configuracion" },
  ];

  const updateIndicatorPosition = (path, withAnimation = true) => {
    if (!menuRef.current) return;

    const activeButton = menuRef.current.querySelector(
      `[data-path="${path}"]`
    );

    if (activeButton) {
      const buttonRect = activeButton.getBoundingClientRect();
      const containerRect = menuRef.current.getBoundingClientRect();

      const indicator =
        menuRef.current.querySelector(".glass-slider-indicator");

      if (indicator) {
        indicator.style.transition = withAnimation
          ? "top .3s ease, height .3s ease"
          : "none";
      }

      setIndicatorStyle({
        top: buttonRect.top - containerRect.top,
        height: buttonRect.height,
        opacity: 1,
      });
    }
  };

  useEffect(() => {
    updateIndicatorPosition(location.pathname, false);
  }, [location.pathname]);

  const handleMenuClick = (path) => {
    updateIndicatorPosition(path, true);

    setTimeout(() => {
      navigate(path);
    }, 200);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    navigate("/login", { replace: true });
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <img src={logo} alt="BarFest Mixology" className="sidebar-logo" />
        <p className="admin-tag">ADMIN PANEL</p>
      </div>

      <nav className="sidebar-menu" ref={menuRef}>
        <div
          className="glass-slider-indicator"
          style={{
            top: indicatorStyle.top,
            height: indicatorStyle.height,
            opacity: indicatorStyle.opacity,
          }}
        />

        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;

          return (
            <button
              key={item.path}
              data-path={item.path}
              className={`menu-item ${isActive ? "active" : ""}`}
              onClick={() => handleMenuClick(item.path)}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="user-profile">
          <div className="avatar-placeholder">
            {usuarioGuardado.usuario
              ? usuarioGuardado.usuario.charAt(0).toUpperCase()
              : "A"}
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