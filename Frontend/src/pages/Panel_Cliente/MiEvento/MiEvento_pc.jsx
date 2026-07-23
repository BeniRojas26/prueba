import React from 'react';
import './MiEvento_pc.css';
import { 
  LayoutDashboard, 
  Calendar, 
  Truck, 
  Armchair, 
  Wine, 
  CreditCard, 
  MessageSquare,                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   
  MapPin, 
  Users, 
  Clock, 
  User, 
  GlassWater 
} from 'lucide-react';

export default function MiEvento() {
  return (
    <div className="layout-container">
      
      {/* ==================== 1. SIDEBAR / MENÚ LATERAL ==================== */}
      <aside className="sidebar">
        
        {/* Logo BarFest */}
        <div className="logo-box">
          <span className="logo-title">BARFEST</span>
          <span className="logo-subtitle">Mixology</span>
        </div>

        {/* Menú de Navegación */}
        <nav className="nav-menu">
          <a href="#" className="nav-item">
            <LayoutDashboard size={18} />
            <span>DASHBOARD</span>
          </a>

          {/* Opción Seleccionada (Mi Evento) */}
          <a href="#" className="nav-item active">
            <Calendar size={18} />
            <span>MI EVENTO</span>
          </a>

          <a href="#" className="nav-item">
            <Truck size={18} />
            <span>LOGÍSTICA</span>
          </a>

          <a href="#" className="nav-item">
            <Armchair size={18} />
            <span>MOBILIARIO</span>
          </a>

          <a href="#" className="nav-item">
            <Wine size={18} />
            <span>CÓCTELES</span>
          </a>

          <a href="#" className="nav-item">
            <CreditCard size={18} />
            <span>PAGOS</span>
          </a>

          <a href="#" className="nav-item">
            <MessageSquare size={18} />
            <span>ENCUESTA</span>
          </a>
        </nav>
      </aside>

      {/* ==================== 2. CONTENIDO PRINCIPAL ==================== */}
      <main className="main-content">
        
        {/* Encabezado */}
        <header className="page-header">
          <h1>Mi Evento</h1>
          <p>DETALLES DE TU EVENTO CONTRATADO</p>
        </header>

        {/* Tarjeta: Estado Actual */}
        <div className="card status-card">
          <div className="status-info">
            <span className="label">Estado actual</span>
            <h2>Evento Confirmado</h2>
          </div>
          <span className="badge-confirmed">Confirmado</span>
        </div>

        {/* Tarjeta: Detalles del Evento */}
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

        {/* Bloque Doble: Paquete y Tipo de Evento */}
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

        {/* Tarjeta: Información de Contacto */}
        <div className="card contact-card">
          <h3>Información de Contacto</h3>
          <div className="person-row">
            <div className="icon-wrapper">
              <User size={20} />
            </div>
            <div className="person-details">
              <h4>Juan Pérez</h4>
              <p>33 1234 5678</p>
              <p>juan@email.com</p>
            </div>
          </div>
        </div>

        {/* Tarjeta: Asesor BarFest */}
        <div className="card advisor-card">
          <h3>Asesor BarFest Encargado de Tu Evento</h3>
          
          <div className="person-row">
            <div className="icon-wrapper advisor-icon">
              <User size={20} />
            </div>
            <div className="person-details">
              <h4 className="advisor-name">Maria González</h4>
              <p className="advisor-role">Asesora de Eventos</p>
              <p>maria.gonzalez@barfest.mx</p>
              <p>33 9876 5432</p>
            </div>
          </div>

          <p className="advisor-footer">
            Tu asesora está disponible para cualquier duda o seguimiento de tu evento.
          </p>
        </div>

      </main>
    </div>
  );
}