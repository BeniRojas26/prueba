import React from 'react';
import { MapPin } from 'lucide-react';
import './DashboardEventLocation.css';

export default function DashboardEventLocation({ locationData }) {
  // TODO:
  //
  // Obtener la ubicación desde:
  //
  // GET /cliente/evento
  //
  // El backend devolverá el objeto del evento con su ubicación.
  // Cuando exista el backend únicamente reemplazaremos mockLocation por la respuesta del endpoint.
  // El componente no deberá modificarse nuevamente, únicamente cambiará la fuente de datos.

  const mockLocation = {
    address: "Av. Reforma 123",
    city: "Puebla",
    state: "Puebla",
    postalCode: "72000",
    reference: "Frente al estacionamiento",
    latitude: 19.0414,
    longitude: -98.2063
  };

  const location = locationData || mockLocation;

  return (
    <div className="dashboard-card dashboard-event-location-card">
      {/* Encabezado */}
      <div className="dashboard-event-location-header">
        <h3 className="dashboard-event-location-title">Ubicación del evento</h3>
        <p className="dashboard-event-location-subtitle">Consulta rápidamente dónde se llevará a cabo tu evento.</p>
      </div>

      {/* Contenido en dos columnas */}
      <div className="dashboard-event-location-content">
        
        {/* Lado izquierdo: Información de la Dirección */}
        <div className="dashboard-event-location-info-col">
          <div className="dashboard-location-field">
            <span className="dashboard-location-label">Dirección</span>
            <span className="dashboard-location-value">{location.address}</span>
          </div>

          <div className="dashboard-location-row-fields">
            <div className="dashboard-location-field">
              <span className="dashboard-location-label">Ciudad</span>
              <span className="dashboard-location-value">{location.city}</span>
            </div>
            
            <div className="dashboard-location-field">
              <span className="dashboard-location-label">Estado</span>
              <span className="dashboard-location-value">{location.state}</span>
            </div>
          </div>

          <div className="dashboard-location-field">
            <span className="dashboard-location-label">Código Postal</span>
            <span className="dashboard-location-value">{location.postalCode}</span>
          </div>

          <div className="dashboard-location-field">
            <span className="dashboard-location-label">Referencia del lugar</span>
            <span className="dashboard-location-value">{location.reference}</span>
          </div>
        </div>

        {/* Lado derecho: Placeholder premium del mapa */}
        <div className="dashboard-event-location-map-col">
          <div className="dashboard-event-location-map-placeholder">
            <div className="dashboard-event-location-map-marker">
              <MapPin size={28} className="dashboard-map-marker-pin" />
              <div className="dashboard-map-marker-pulse"></div>
            </div>
            <span className="dashboard-event-location-map-text">Espacio reservado para Google Maps</span>
          </div>
        </div>

      </div>
    </div>
  );
}
