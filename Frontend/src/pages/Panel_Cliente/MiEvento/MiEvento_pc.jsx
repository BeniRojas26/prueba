import React from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Calendar,
  Truck,
  Armchair,
  Wine,
  CreditCard,
  MessageSquare,
  LogOut,
  MapPin,
  Users,
  Clock,
  User,
  GlassWater
} from "lucide-react";
import logoOficial from "../../../../assets/images/logo-oficial.png";
import "./MiEvento_pc.css";

export default function MiEvento() {
  const navigate = useNavigate();

  // Load user info from localStorage
  const usuario = JSON.parse(localStorage.getItem("usuario")) || {
    nombre: "Juan",
    apellidos: "Perez",
    rol: "cliente"
  };

  // Sidebar Menu Items for Client
  const menuItems = [
    { label: "DASHBOARD", path: "/cliente/dashboard", icon: <LayoutDashboard size={18} />, active: false },
    { label: "MI EVENTO", path: "/cliente/mi-evento", icon: <Calendar size={18} />, active: true },
    { label: "LOGÍSTICA", path: "/cliente/logistica", icon: <Truck size={18} />, active: false },
    { label: "MOBILIARIO", path: "/cliente/mobiliario", icon: <Armchair size={18} />, active: false },
    { label: "CÓCTELES", path: "/cliente/cocteles", icon: <Wine size={18} />, active: false },
    { label: "PAGOS", path: "/cliente/pagos", icon: <CreditCard size={18} />, active: false },
    { label: "ENCUESTA", path: "/cliente/encuesta", icon: <MessageSquare size={18} />, active: false },
  ];

  // Logout handler
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    navigate("/login", { replace: true });
  };

  // Safe navigation mapping
  const handleNavigation = (path) => {
    console.log("[MiEvento] handleNavigation input path:", path);
    if (
      path === "/cliente/logistica" ||
      path === "/cliente/dashboard" ||
      path === "/cliente/mi-evento" ||
      path === "/cliente/encuesta" ||
      path === "/cliente/pagos" ||
      path === "/cliente/cocteles"
    ) {
      navigate(path);
      console.log("[MiEvento] navigate() executed with path:", path);
      setTimeout(() => {
        console.log("[MiEvento] After navigate() check, location.pathname:", window.location.pathname);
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
            console.log(`[MiEvento] Rendering item: ${item.label}, path: ${item.path}`);
            return (
              <button
                key={item.label}
                className={`nav-item ${item.active ? "active" : ""}`}
                onClick={() => {
                  console.log(`[MiEvento] Click event triggered for: ${item.label}, item.path: ${item.path}`);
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

      {/* 2. MAIN CONTENT AREA */}
      <main className="main-content">
        
        {/* Encabezado */}
        <header className="page-header">
          <h1>Mi Evento</h1>
          <p>DETALLES DE TU EVENTO CONTRATADO</p>
        </header>

        {/* Tarjeta Estado del Evento */}
        <div className="card status-card">
          <div className="status-info">
            <span className="label">Estado actual</span>
            <h2>Evento Confirmado</h2>
          </div>
          <span className="badge-confirmed">Confirmado</span>
        </div>

        {/* Tarjeta Detalles del Evento */}
        <div className="card details-card">
          <h3>Detalles del Evento</h3>
          <div className="grid-2-cols">
            
            <div className="detail-item">
              <div className="icon-wrapper">
                <Calendar size={18} />
              </div>
              <div>
                <span className="label">Fecha</span>
                <strong>15 de Marzo, 2025</strong>
                <small>19:00 hrs</small>
              </div>
            </div>

            <div className="detail-item">
              <div className="icon-wrapper">
                <MapPin size={18} />
              </div>
              <div>
                <span className="label">Ubicación</span>
                <strong>Jardín Las Palmas, Guadalajara</strong>
              </div>
            </div>

            <div className="detail-item">
              <div className="icon-wrapper">
                <Users size={18} />
              </div>
              <div>
                <span className="label">Invitados</span>
                <strong>150 personas</strong>
              </div>
            </div>

            <div className="detail-item">
              <div className="icon-wrapper">
                <Clock size={18} />
              </div>
              <div>
                <span className="label">Horas de Servicio</span>
                <strong>6 horas ilimitadas</strong>
              </div>
            </div>

          </div>
        </div>

        {/* Paquete y Tipo de Evento (Mismo tamaño al 50%/50%) */}
        <div className="grid-2-cols gap-md">
          
          <div className="card simple-card">
            <div className="icon-wrapper">
              <GlassWater size={20} />
            </div>
            <div>
              <span className="label">Paquete Contratado</span>
              <strong className="font-serif">Premium</strong>
            </div>
          </div>

          <div className="card simple-card">
            <div className="icon-wrapper">
              <Calendar size={20} />
            </div>
            <div>
              <span className="label">Tipo de Evento</span>
              <strong className="font-serif">Boda</strong>
            </div>
          </div>

        </div>

        {/* Contacto Principal */}
        <div className="card contact-card">
          <h3>Contacto Principal</h3>
          <div className="person-row">
            <div className="icon-wrapper">
              <User size={20} />
            </div>
            <div className="person-details">
              <h4>Juan Pérez</h4>
              <p>juan@email.com</p>
              <p>33 1234 5678</p>
            </div>
          </div>
        </div>

        {/* Asesor BarFest */}
        <div className="card advisor-card">
          <h3>Asesor BarFest Encargado de Tu Evento</h3>
          
          <div className="person-row">
            <div className="avatar-placeholder advisor-avatar">
              M
            </div>
            <div className="person-details">
              <h4 className="advisor-name">Maria González</h4>
              <p className="advisor-role">Asesora de Eventos</p>
              <p>maria.gonzalez@barfest.mx</p>
              <p>33 9876 5432</p>
            </div>
          </div>

          <p className="advisor-footer">
            Tu asesor está disponible para cualquier duda sobre tu evento.
          </p>
        </div>

      </main>
    </div>
  );
}