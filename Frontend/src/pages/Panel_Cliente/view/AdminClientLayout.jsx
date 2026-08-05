import React from "react";
import { Outlet, useNavigate, useLocation, useParams } from "react-router-dom";
import {
    LayoutDashboard,
    Calendar,
    Truck,
    Armchair,
    Wine,
    CreditCard,
    MessageSquare,
    LogOut,
} from "lucide-react";
import logoOficial from "../../../../assets/images/logo-oficial.png";
import "../../../features/ClientLayout.css";

export default function AdminClientLayout() {
    const navigate = useNavigate();
    const location = useLocation();
    const { id_cliente } = useParams();

  // Load user info from localStorage
    const usuario = JSON.parse(localStorage.getItem("usuario")) || {
        nombre: "Juan",
        apellidos: "Perez",
        rol: "cliente",
    };

  // Sidebar Menu Items for Client
    const menuItems = [
        {
            label: "DASHBOARD",
            path: `/admin/cliente/${id_cliente}/dashboard`,
            icon: <LayoutDashboard size={18} />,
        },
        {
            label: "MI EVENTO",
            path: `/admin/cliente/${id_cliente}/mi-evento`,
            icon: <Calendar size={18} />,
        },
        {
            label: "LOGÍSTICA",
            path: `/admin/cliente/${id_cliente}/logistica`,
            icon: <Truck size={18} />,
        },
        {
            label: "MOBILIARIO",
            path: `/admin/cliente/${id_cliente}/mobiliario`,
            icon: <Armchair size={18} />,
        },
        {
            label: "CÓCTELES",
            path: `/admin/cliente/${id_cliente}/cocteles`,
            icon: <Wine size={18} />,
        },
        {
            label: "PAGOS",
            path: `/admin/cliente/${id_cliente}/pagos`,
            icon: <CreditCard size={18} />,
        },
        {
            label: "ENCUESTA",
            path: `/admin/cliente/${id_cliente}/encuesta`,
            icon: <MessageSquare size={18} />,
        },
    ];

  // Logout handler
    const handleLogout = () => {
        navigate("/admin/clientes");
    };

  // Safe navigation mapping
    const handleNavigation = (path) => {
        console.log("[AdminClientLayout] navigate:", path);
        navigate(path);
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
                    console.log(
                        `[ClientLayout] Rendering item: ${item.label}, path: ${item.path}`,
                    );
                    return (
                    <button
                    key={item.label}
                    className={`nav-item ${isActive ? "active" : ""}`}
                    onClick={() => {
                        console.log( `[ClientLayout] Click event triggered for: ${item.label}, item.path: ${item.path}`,
                    );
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
                <span className="user-role">Vista administrador</span>
                </div>
            </div>
            <button className="logout-btn" onClick={handleLogout}>
                <LogOut size={16} />
                <span>Volver clientes</span>
            </button>
            </div>
        </aside>

        {/* 2. MAIN CONTENT AREA */}
        <main className="main-content">
            <Outlet />
        </main>
    </div>
    );
}
