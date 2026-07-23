import React from 'react';
import './Logistica_pc.css';
import { 
  LayoutDashboard, 
  Calendar, 
  Truck, 
  Armchair, 
  Wine, 
  CreditCard, 
  MessageSquare, 
  Lock, 
  MapPin, 
  Clock, 
  User, 
  Building2, 
  AlertTriangle,
  Save
} from 'lucide-react';

export default function Logistica() {
  return (
    <div className="layout-container">
      
      {/* ==================== 1. SIDEBAR ==================== */}
      <aside className="sidebar">
        <div className="logo-box">
          <span className="logo-title">BARFEST</span>
          <span className="logo-subtitle">Mixology</span>
        </div>

        <nav className="nav-menu">
          <a href="#" className="nav-item">
            <LayoutDashboard size={18} />
            <span>DASHBOARD</span>
          </a>

          <a href="#" className="nav-item">
            <Calendar size={18} />
            <span>MI EVENTO</span>
          </a>

          {/* Opción Seleccionada (Logística) */}
          <a href="#" className="nav-item active">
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
          <h1>Información Logística</h1>
          <p>DETALLES DE ENTRADA PARA EL DÍA DEL EVENTO</p>
        </header>

        {/* Alerta de bloqueo */}
        <div className="alert-banner">
          <Lock size={18} className="alert-icon" />
          <p>
            Las modificaciones han sido bloqueadas debido a la proximidad de la fecha del evento. Si necesitas editar la información, por favor contacta a tu asesor.
          </p>
        </div>

        {/* SECCIÓN 1: Dirección del Evento */}
        <div className="card form-card">
          <div className="card-header">
            <MapPin size={20} />
            <h2>Dirección del Evento</h2>
          </div>

          <div className="form-group">
            <label>Dirección Exacta</label>
            <input 
              type="text" 
              defaultValue="Av. Las Palmas #234, Col. Jardines del Valle, Querétaro, Qro." 
              disabled 
            />
          </div>

          <div className="form-group">
            <label>Referencias</label>
            <textarea 
              rows="2" 
              defaultValue="Frente al parque principal, portón negro con números dorados." 
              disabled 
            />
          </div>

          <div className="form-group">
            <label>Link de Ubicación (Google Maps)</label>
            <input 
              type="text" 
              defaultValue="https://maps.app.goo.gl/AbCdEFGhiJKLMnOpq" 
              disabled 
            />
            <small className="help-text">
              Comparte el enlace de Google Maps o la ubicación exacta para facilitar la llegada de nuestro equipo.
            </small>
          </div>
        </div>

        {/* SECCIÓN 2: Horario de Acceso */}
        <div className="card form-card">
          <div className="card-header">
            <Clock size={20} />
            <h2>Horario de Acceso</h2>
          </div>

          <div className="grid-2-cols">
            <div className="form-group">
              <label>Hora de Inicio del Evento</label>
              <div className="input-with-icon">
                <input type="text" defaultValue="05:00 p. m." disabled />
                <Clock size={16} className="field-icon" />
              </div>
              <small className="help-text">Indica la hora en la que comenzará tu evento.</small>
            </div>

            <div className="form-group">
              <label>Hora para Montaje del Equipo</label>
              <div className="input-with-icon">
                <input type="text" defaultValue="04:00 p. m." disabled />
                <Clock size={16} className="field-icon" />
              </div>
              <small className="help-text">Llegamos una hora antes a montar tu evento.</small>
            </div>
          </div>
        </div>

        {/* SECCIÓN 3: Contacto Principal */}
        <div className="card form-card">
          <div className="card-header">
            <User size={20} />
            <h2>Contacto Principal</h2>
          </div>

          <div className="grid-2-cols">
            <div className="form-group">
              <label>Nombre</label>
              <input type="text" defaultValue="María García" disabled />
            </div>

            <div className="form-group">
              <label>Teléfono</label>
              <input type="text" defaultValue="55 1234 5678" disabled />
            </div>
          </div>

          <small className="help-text mt-2">
            Esta persona será contactada el día del evento para coordinar el acceso.
          </small>
        </div>

        {/* SECCIÓN 4: Accesos y Logística del Lugar */}
        <div className="card form-card">
          <div className="card-header">
            <Building2 size={20} />
            <h2>Accesos y Logística del Lugar</h2>
          </div>

          {/* Pregunta Radio 1 */}
          <div className="form-group">
            <label className="question-label">¿En qué piso se realizará el evento?</label>
            <div className="radio-group">
              <label className="radio-option">
                <input type="radio" name="piso" defaultChecked disabled />
                <span>Planta baja</span>
              </label>
              <label className="radio-option">
                <input type="radio" name="piso" disabled />
                <span>Primer piso</span>
              </label>
              <label className="radio-option">
                <input type="radio" name="piso" disabled />
                <span>Segundo piso o superior</span>
              </label>
            </div>
          </div>

          {/* Preguntas Radio en 2 Columnas */}
          <div className="grid-2-cols">
            <div className="form-group">
              <label className="question-label">¿Cuenta con elevador?</label>
              <div className="radio-group">
                <label className="radio-option">
                  <input type="radio" name="elevador" defaultChecked disabled />
                  <span>Sí</span>
                </label>
                <label className="radio-option">
                  <input type="radio" name="elevador" disabled />
                  <span>No</span>
                </label>
              </div>
            </div>

            <div className="form-group">
              <label className="question-label">¿Cuenta con estacionamiento disponible?</label>
              <div className="radio-group">
                <label className="radio-option">
                  <input type="radio" name="estacionamiento" defaultChecked disabled />
                  <span>Sí</span>
                </label>
                <label className="radio-option">
                  <input type="radio" name="estacionamiento" disabled />
                  <span>No</span>
                </label>
              </div>
            </div>
          </div>

          {/* Comentarios Adicionales */}
          <div className="form-group">
            <label>Comentarios Adicionales</label>
            <textarea 
              rows="3" 
              defaultValue={`El acceso al salón es por la puerta lateral.
El elevador se encuentra al fondo del estacionamiento.
Favor de ingresar por la entrada principal del recinto.`} 
              disabled 
            />
          </div>

          {/* Nota de Aviso Importante */}
          <div className="warning-box">
            <AlertTriangle size={20} className="warning-icon" />
            <div>
              <strong>Aviso importante</strong>
              <p>
                En caso de que el evento se realice en un segundo piso o superior y no se cuente con elevador o estacionamiento cercano para carga y descarga, será necesario gestionar previamente las maniobras de acceso con tu asesor.
              </p>
            </div>
          </div>
        </div>

        {/* Botón Guardar Cambios (Deshabilitado en el diseño) */}
        <div className="form-actions">
          <button className="btn-save" disabled>
            <Save size={16} />
            <span>Guardar Cambios</span>
          </button>
        </div>

      </main>
    </div>
  );
}