import { useState, useRef, useEffect } from "react";
import "./Sidebar.css";
import logo from "../../../assets/images/Logo3.PNG";
import { useNavigate, useLocation } from "react-router-dom";

import {
  Home,
  LayoutDashboard,
  Users,
  CalendarDays,
  CalendarPlus,
  FileText,
  Martini,
  Package,
  ClipboardList,
  Settings,
  LogOut,
  ChevronDown,
  ClipboardCheck,
} from "lucide-react";

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const menuRef = useRef(null);
  const profileMenuRef = useRef(null);

  const [indicatorStyle, setIndicatorStyle] = useState({
    top: 0,
    height: 0,
    opacity: 0,
  });

  const [adminMenuOpen, setAdminMenuOpen] = useState(false);

  const usuarioGuardado =
    JSON.parse(localStorage.getItem("usuario")) || {};

  const menuItems = [
    {
      label: "Landing Page",
      path: "/admin",
      icon: <Home size={20} />,
    },
    {
      label: "Dashboard",
      path: "/admin/dashboard",
      icon: <LayoutDashboard size={20} />,
    },
    {
      label: "Clientes",
      path: "/admin/clientes",
      icon: <Users size={20} />,
    },
    {
      label: "Eventos",
      path: "/admin/eventos",
      icon: <CalendarDays size={20} />,
    },
    {
      label: "Crear evento",
      path: "/admin/eventos/crear",
      icon: <CalendarPlus size={20} />,
    },
    {
      label: "Cotizaciones",
      path: "/admin/cotizaciones",
      icon: <FileText size={20} />,
    },
    {
      label: "Solicitudes de cambio",
      path: "/admin/solicitudes-cambios",
      icon: <ClipboardCheck size={20} />,
    },
    {
      label: "Cocteles",
      path: "/admin/cocteles",
      icon: <Martini size={20} />,
    },
    {
      label: "Paquetes",
      path: "/admin/paquetes",
      icon: <Package size={20} />,
    },
    {
      label: "Encuestas",
      path: "/admin/encuestas",
      icon: <ClipboardList size={20} />,
    },
    {
      label: "Configuración",
      path: "/admin/configuracion",
      icon: <Settings size={20} />,
    },
  ];

  const updateIndicatorPosition = (
    path,
    withAnimation = true
  ) => {
    if (!menuRef.current) return;

    const activeButton = menuRef.current.querySelector(
      `[data-path="${path}"]`
    );

    if (activeButton) {
      const buttonRect =
        activeButton.getBoundingClientRect();

      const containerRect =
        menuRef.current.getBoundingClientRect();

      const indicator =
        menuRef.current.querySelector(
          ".glass-slider-indicator"
        );

      if (indicator) {
        indicator.style.transition = withAnimation
          ? "top .35s cubic-bezier(.25,1,.35,1), height .35s ease"
          : "none";
      }

      setIndicatorStyle({
        top:
          buttonRect.top -
          containerRect.top,

        height: buttonRect.height,

        opacity: 1,
      });
    }
  };

  useEffect(() => {
    updateIndicatorPosition(
      location.pathname,
      false
    );
  }, [location.pathname]);

  const handleMenuClick = (path) => {
    updateIndicatorPosition(path);

    setTimeout(() => {
      navigate(path);
    }, 180);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");

    navigate("/login", {
      replace: true,
    });
  };

  /*
    Cerrar el menú si se hace clic fuera
  */
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(
          event.target
        )
      ) {
        setAdminMenuOpen(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, []);

  return (
    <aside className="sidebar">

      {/* ================================================================ */}
      {/* LOGO                                                             */}
      {/* ================================================================ */}

      <div className="sidebar-brand">

        <img
          src={logo}
          alt="BarFest Mixology"
          className="sidebar-logo"
        />

        <p className="admin-tag">
          ADMIN PANEL
        </p>

      </div>


      {/* ================================================================ */}
      {/* MENU                                                             */}
      {/* ================================================================ */}

      <nav
        className="sidebar-menu"
        ref={menuRef}
      >

        <div
          className="glass-slider-indicator"
          style={{
            top: indicatorStyle.top,
            height: indicatorStyle.height,
            opacity: indicatorStyle.opacity,
          }}
        />

        {menuItems.map((item) => {

          const isActive =
            location.pathname === item.path;

          return (
            <button
              key={item.path}
              data-path={item.path}
              className={`menu-item ${
                isActive ? "active" : ""
              }`}
              onClick={() =>
                handleMenuClick(item.path)
              }
            >

              <span className="menu-icon">
                {item.icon}
              </span>

              <span className="menu-text">
                {item.label}
              </span>

            </button>
          );
        })}

      </nav>


      {/* ================================================================ */}
      {/* ADMIN                                                             */}
      {/* ================================================================ */}

      <div className="sidebar-footer">

        <div
          className="admin-profile-wrapper"
          ref={profileMenuRef}
        >

          {/* BOTÓN ADMIN */}

          <button
            type="button"
            className="user-profile"
            onClick={() =>
              setAdminMenuOpen(
                !adminMenuOpen
              )
            }
          >

            <div className="avatar-placeholder">
              {usuarioGuardado.usuario
                ? usuarioGuardado.usuario
                    .charAt(0)
                    .toUpperCase()
                : "A"}
            </div>

            <div className="user-info">

              <span className="user-name">
                {usuarioGuardado.usuario ||
                  "Administrador"}
              </span>

              <span className="user-role">
                {usuarioGuardado.rol ||
                  "Super Admin"}
              </span>

            </div>

            <ChevronDown
              size={15}
              className={`profile-arrow ${
                adminMenuOpen
                  ? "rotated"
                  : ""
              }`}
            />

          </button>


          {/* ============================================================ */}
          {/* DROPDOWN                                                      */}
          {/* ============================================================ */}

          {adminMenuOpen && (

            <div className="admin-dropdown">

              <button
                type="button"
                className="dropdown-logout"
                onClick={handleLogout}
              >

                <LogOut size={17} />

                <span>
                  Cerrar sesión
                </span>

              </button>

            </div>

          )}

        </div>

      </div>

    </aside>
  );
}