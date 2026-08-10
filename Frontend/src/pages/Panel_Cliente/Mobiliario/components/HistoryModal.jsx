import { X, Clock, CheckCircle2, XCircle, PhoneCall } from 'lucide-react';
import './HistoryModal.css';

export default function HistoryModal({ isOpen, onClose, historyData = [] }) {
  if (!isOpen) return null;

  const data = historyData;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content history-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="history-modal-header">
          <h3 className="modal-title">Historial de Solicitudes</h3>
          <button className="btn-close-modal" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="history-timeline">
          {data.length === 0 ? (
            <div className="history-empty-state">
              <p>No hay historial de solicitudes de mobiliario para este evento.</p>
            </div>
          ) : data.map((item, index) => {
            const status = item.estado || item.status || 'pendiente';
            const statusLabel = item.estado === 'confirmada' ? 'Confirmada' :
                item.estado === 'no_disponible' ? 'No disponible' :
                item.estado === 'contacto' ? 'Requiere contacto' :
                item.estado === 'pendiente' ? 'Pendiente de revisión' :
                item.statusLabel || 'Pendiente de revisión';
            const IconComponent = item.icon || (status === 'confirmada' ? CheckCircle2 : status === 'no_disponible' ? XCircle : status === 'contacto' ? PhoneCall : Clock);
            const color = item.color || (status === 'confirmada' ? '#2ECC71' : status === 'no_disponible' ? '#E74C3C' : status === 'contacto' ? '#E67E22' : '#F39C12');
            const itemDate = item.fecha_solicitud ? new Date(item.fecha_solicitud).toLocaleDateString('es-ES') : item.date;
            const itemName = (() => {
              if (item.datos_nuevos) {
                try {
                  const datos = JSON.parse(item.datos_nuevos);
                  return datos.nombre || item.descripcion || item.nombre;
                } catch {
                  return item.descripcion || item.nombre;
                }
              }
              return item.descripcion || item.nombre;
            })();
            return (
              <div key={item.id_solicitud_cambio ?? item.id} className="timeline-item">
                {/* Línea conectora vertical */}
                {index < data.length - 1 && <div className="timeline-connector"></div>}
                
                {/* Icono de estado */}
                <div 
                  className="timeline-badge" 
                  style={{ backgroundColor: `${color}15`, color: color, borderColor: color }}
                >
                  <IconComponent size={16} />
                </div>

                {/* Contenido del paso */}
                <div className="timeline-body">
                  <div className="timeline-header-row">
                    <span className="timeline-date">{itemDate}</span>
                    <span className="timeline-status-badge" style={{ backgroundColor: `${color}12`, color: color }}>
                      {statusLabel}
                    </span>
                  </div>
                  <h4 className="timeline-item-title">{itemName}</h4>
                </div>
              </div>
            );
          })}
        </div>

        <div className="history-modal-footer">
          <button className="btn-modal-accept" onClick={onClose} style={{ marginTop: 0 }}>
            Cerrar Historial
          </button>
        </div>
      </div>
    </div>
  );
}

