import React, { useState } from 'react';
import { Save, Clock, CheckCircle2, XCircle, PhoneCall, History } from 'lucide-react';
import InfoBanner from './components/InfoBanner';
import Carousel from './components/Carousel';
import ConfirmationModal from './components/ConfirmationModal';
import HistoryModal from './components/HistoryModal';
import InfoCard from './components/InfoCard';
import { mobiliarios } from './data/mobiliarios';
import './Mobiliario_pc.css';

export default function Mobiliario() {
  const [activeIndex, setActiveIndex] = useState(1); // Empezamos en la barra central (id: 2)
  const [selectedId, setSelectedId] = useState(null); // Estado local de selección en React (empieza en null)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  // Inicializamos con una solicitud pendiente de simulación para que el apartado esté visible de forma permanente
  const [activeRequest, setActiveRequest] = useState({
    id: 101,
    furnitureId: 4,
    nombre: "BARRA \"BLACK ONYX\" (+100)",
    imagen: mobiliarios.find(m => m.id === 4).imagen,
    status: "pendiente", // 'pendiente', 'confirmada', 'no_disponible', 'contacto'
    date: "2026-07-31",
    advisor: "Alejandro Ruiz"
  });

  const handleCardClick = (index) => {
    if (index !== activeIndex) {
      setActiveIndex(index);
    }
    const item = mobiliarios[index];
    setSelectedId(item.id);
  };

  const handleDotClick = (index) => {
    setActiveIndex(index);
    const item = mobiliarios[index];
    setSelectedId(item.id);
  };

  const handleSaveSelection = () => {
    if (selectedId !== null) {
      setIsModalOpen(true);
    }
  };

  // Se ejecuta al completar con éxito la confirmación simulada del cambio
  const handleConfirmSuccess = (item) => {
    setActiveRequest({
      id: Date.now(),
      furnitureId: item.id,
      nombre: item.nombre,
      imagen: item.imagen,
      status: "pendiente", // Las nuevas solicitudes empiezan en estado pendiente de revisión
      date: new Date().toISOString().split('T')[0],
      advisor: "Alejandro Ruiz"
    });
  };

  const currentSelectedItem = mobiliarios.find(m => m.id === selectedId) || {};

  // Mapeo detallado de los estados de solicitud
  const statusDetails = {
    pendiente: {
      label: "Pendiente de revisión",
      color: "#F39C12",
      bgColor: "#FFF9E6",
      borderColor: "#FBE5C0",
      icon: Clock,
      description: "Tu asesor está revisando la disponibilidad y factibilidad técnica de este cambio de mobiliario."
    },
    confirmada: {
      label: "Confirmada",
      color: "#2ECC71",
      bgColor: "#E8F8F0",
      borderColor: "#D1F2DE",
      icon: CheckCircle2,
      description: "¡El mobiliario ha sido reservado con éxito y se ha añadido a la planeación de tu evento!"
    },
    no_disponible: {
      label: "No disponible",
      color: "#E74C3C",
      bgColor: "#FDEDEC",
      borderColor: "#FADBD8",
      icon: XCircle,
      description: "Este mobiliario no cuenta con stock disponible para la fecha del evento. Contacta a tu asesor para ver opciones."
    },
    contacto: {
      label: "Requiere contacto",
      color: "#E67E22",
      bgColor: "#FDF2E9",
      borderColor: "#F5CBA7",
      icon: PhoneCall,
      description: "Tu asesor necesita confirmar algunos detalles logísticos y de accesos antes de confirmar este cambio."
    }
  };

  return (
    <div className="mobiliario-container">
      {/* Encabezado Principal */}
      <header className="page-header">
        <div>
          <h1>Mobiliario</h1>
          <p>GESTIÓN DE ESTILO Y PIEZAS PARA TU EVENTO</p>
        </div>
      </header>

      {/* Banner Informativo */}
      <InfoBanner 
        message="Explora nuestro catálogo de mobiliario exclusivo. Puedes revisar las diferentes opciones disponibles para tu evento antes de guardar tu selección final." 
      />

      {/* Sección del Catálogo */}
      <div className="catalogo-section">
        <h2 className="catalogo-title">Catálogo</h2>

        {/* Carrusel de Tarjetas Reutilizable */}
        <Carousel 
          items={mobiliarios}
          activeIndex={activeIndex}
          selectedId={selectedId}
          onCardClick={handleCardClick}
          onDotClick={handleDotClick}
        />

        {/* Acciones del catálogo */}
        <div className="catalogo-actions">
          <button 
            className="btn-save-3d" 
            onClick={handleSaveSelection}
            disabled={selectedId === null}
            style={{
              cursor: selectedId === null ? 'not-allowed' : 'pointer',
              opacity: selectedId === null ? 0.6 : 1
            }}
          >
            <Save size={16} />
            <span>Guardar selección</span>
          </button>
        </div>
      </div>

      {/* Apartado Permanente: Estado de tu Solicitud (Fase 4) */}
      {activeRequest && (
        <section className="request-status-section">
          <h3 className="status-section-title">Estado de tu Solicitud</h3>
          <div className="request-status-card">
            <div className="status-card-image-wrapper">
              <img 
                src={activeRequest.imagen} 
                alt={activeRequest.nombre} 
                className="status-card-thumb" 
              />
            </div>
            
            <div className="status-card-info">
              <div className="status-card-header">
                <h4 className="status-furniture-name">{activeRequest.nombre}</h4>
                
                {(() => {
                  const details = statusDetails[activeRequest.status] || statusDetails.pendiente;
                  const Icon = details.icon;
                  return (
                    <div 
                      className="status-badge-container" 
                      style={{ 
                        backgroundColor: details.bgColor, 
                        color: details.color,
                        border: `1px solid ${details.borderColor}`
                      }}
                    >
                      <Icon size={12} />
                      <span>{details.label}</span>
                    </div>
                  );
                })()}
              </div>

              <div className="status-card-meta">
                <div className="meta-field">
                  <span className="meta-field-label">Fecha de solicitud</span>
                  <span className="meta-field-value">{activeRequest.date}</span>
                </div>
                <div className="meta-field">
                  <span className="meta-field-label">Asesor asignado</span>
                  <span className="meta-field-value">{activeRequest.advisor}</span>
                </div>
              </div>

              {(() => {
                const details = statusDetails[activeRequest.status] || statusDetails.pendiente;
                return (
                  <p 
                    className="status-card-message"
                    style={{
                      backgroundColor: details.bgColor + "30",
                      color: details.color,
                      borderColor: details.borderColor
                    }}
                  >
                    {details.description}
                  </p>
                );
              })()}
            </div>

            <button className="btn-history-trigger" onClick={() => setIsHistoryOpen(true)}>
              <History size={15} />
              <span>Ver historial</span>
            </button>
          </div>
        </section>
      )}

      {/* Tarjeta Informativa Inferior (Fase 5) */}
      <InfoCard />

      {/* Modal de confirmación */}
      <ConfirmationModal
        item={currentSelectedItem}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirmSuccess={handleConfirmSuccess}
      />

      {/* Modal del historial de solicitudes */}
      <HistoryModal
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
      />
    </div>
  );
}
