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

    // Cliente que el administrador está visualizando
    const { id_cliente } = useParams();

    // =========================================================
    // USUARIO ADMINISTRADOR
    // =========================================================
    let usuario = null;

    try {
        usuario = JSON.parse(localStorage.getItem("usuario"));
    } catch (error) {
        console.error(
            "[AdminClientLayout] Error leyendo usuario:",
            error
        );
    }

    if (!usuario) {
        usuario = {
            nombre: "Administrador",
            apellidos: "",
            rol: "admin",
        };
    }

    // =========================================================
    // MENÚ DEL ESPEJO DEL CLIENTE
    // =========================================================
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

    // =========================================================
    // NAVEGACIÓN
    // =========================================================
    const handleNavigation = (path) => {
        console.log(
            "[AdminClientLayout] Navegando:",
            path
        );

        navigate(path);
    };

    // =========================================================
    // VOLVER A CLIENTES
    // =========================================================
    const handleBackToClients = () => {
        navigate("/admin/clientes");
    };

    // =========================================================
    // RENDER
    // =========================================================
    return (
        <div className="layout-container">

            {/* =====================================================
                SIDEBAR
            ===================================================== */}
            <aside className="sidebar">

                {/* LOGO */}
                <div className="logo-box">
                    <img
                        src={logoOficial}
                        alt="BarFest Mixology Logo"
                        className="sidebar-logo-img"
                    />
                </div>

                {/* =================================================
                    MENÚ
                ================================================= */}
                <nav className="nav-menu">

                    {menuItems.map((item) => {

                        const isActive =
                            location.pathname === item.path ||
                            location.pathname.startsWith(
                                `${item.path}/`
                            );

                        return (
                            <button
                                key={item.label}
                                type="button"
                                className={`nav-item ${
                                    isActive ? "active" : ""
                                }`}
                                onClick={() =>
                                    handleNavigation(item.path)
                                }
                            >
                                {item.icon}

                                <span>
                                    {item.label}
                                </span>
                            </button>
                        );
                    })}

                </nav>

                {/* =================================================
                    FOOTER
                ================================================= */}
                <div className="sidebar-footer">

                    <div className="user-profile">

                        <div className="avatar-placeholder">
                            {usuario?.nombre
                                ? usuario.nombre
                                    .charAt(0)
                                    .toUpperCase()
                                : "A"}
                        </div>

                        <div className="user-info">

                            <span className="user-name">
                                {usuario?.nombre || "Administrador"}{" "}
                                {usuario?.apellidos || ""}
                            </span>

                            <span className="user-role">
                                Vista administrador
                            </span>

                        </div>

                    </div>

                    <button
                        type="button"
                        className="logout-btn"
                        onClick={handleBackToClients}
                    >
                        <LogOut size={16} />

                        <span>
                            Volver clientes
                        </span>
                    </button>

                </div>

            </aside>

            {/* =====================================================
                CONTENIDO
            ===================================================== */}
            <main className="main-content">

                <Outlet
                    context={{
                        id_cliente,
                        esVistaAdmin: true,
                    }}
                />

            </main>

        </div>
    );
}