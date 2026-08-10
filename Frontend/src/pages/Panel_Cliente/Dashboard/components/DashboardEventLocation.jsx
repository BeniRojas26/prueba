import { MapPin } from 'lucide-react';
import { useLogistica } from '../../Logistica/hooks/useLogistica';
import './DashboardEventLocation.css';

export default function DashboardEventLocation({ id_evento }) {
  // Consumir el hook de logística existente de forma limpia
  const { logistica } = useLogistica(id_evento);

  const hasLogistica = logistica && logistica.direccion_exacta;

  const direccion = hasLogistica ? logistica.direccion_exacta : "Por definir";
  const ciudad = hasLogistica ? (logistica.ciudad || "Por definir") : "Por definir";
  const estado = hasLogistica ? (logistica.estado || "Por definir") : "Por definir";
  const codigoPostal = hasLogistica ? (logistica.codigo_postal || "Por definir") : "Por definir";
  const referencias = hasLogistica ? logistica.referencias : "Por definir";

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
            <span className="dashboard-location-value">{direccion}</span>
          </div>

          <div className="dashboard-location-row-fields">
            <div className="dashboard-location-field">
              <span className="dashboard-location-label">Ciudad</span>
              <span className="dashboard-location-value">{ciudad}</span>
            </div>
            
            <div className="dashboard-location-field">
              <span className="dashboard-location-label">Estado</span>
              <span className="dashboard-location-value">{estado}</span>
            </div>
          </div>

          <div className="dashboard-location-field">
            <span className="dashboard-location-label">Código Postal</span>
            <span className="dashboard-location-value">{codigoPostal}</span>
          </div>

          <div className="dashboard-location-field">
            <span className="dashboard-location-label">Referencia del lugar</span>
            <span className="dashboard-location-value">{referencias}</span>
          </div>
        </div>

        {/* Lado derecho: Placeholder premium del mapa */}
        <div className="dashboard-event-location-map-col">
          {hasLogistica ? (
            logistica.link_maps ? (
              <a 
                href={logistica.link_maps} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="dashboard-event-location-map-placeholder clickable"
                style={{ textDecoration: 'none', cursor: 'pointer', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100%', minHeight: '180px', width: '100%' }}
              >
                <div className="dashboard-event-location-map-marker">
                  <MapPin size={28} className="dashboard-map-marker-pin" />
                  <div className="dashboard-map-marker-pulse"></div>
                </div>
                <span className="dashboard-event-location-map-text">Ver en Google Maps</span>
              </a>
            ) : (
              <div className="dashboard-event-location-map-placeholder">
                <div className="dashboard-event-location-map-marker">
                  <MapPin size={28} className="dashboard-map-marker-pin" />
                  <div className="dashboard-map-marker-pulse"></div>
                </div>
                <span className="dashboard-event-location-map-text">Espacio reservado para Google Maps</span>
              </div>
            )
          ) : (
            <div className="dashboard-event-location-map-placeholder empty-state" style={{ padding: 24, textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100%', minHeight: '180px', gap: 12, backgroundColor: '#fdfbf7', border: '1px dashed #dcd3c9' }}>
              <span style={{ fontSize: 13, color: '#8c6a48', fontWeight: 500 }}>
                Aún no se ha agregado la ubicación del evento.
              </span>
              <span style={{ fontSize: 12, color: '#999', maxWidth: '240px', lineHeight: 1.4 }}>
                Completa la información en el módulo de Logística para visualizar la ubicación.
              </span>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

