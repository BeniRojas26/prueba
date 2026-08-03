import React from 'react';
import { X, Clock, CheckCircle2, XCircle, PhoneCall } from 'lucide-react';
import './HistoryModal.css';

export default function HistoryModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  // Datos mockeados del historial de solicitudes
  const historyData = [
    {
      id: 3,
      date: "2026-07-31",
      nombre: "BARRA \"BLACK ONYX\" (+100)",
      statusLabel: "Pendiente de revisión",
      status: "pendiente",
      color: "#F39C12",
      icon: Clock
    },
    {
      id: 2,
      date: "2026-07-15",
      nombre: "BARRA \"SHADOW WOOD\"",
      statusLabel: "No disponible",
      status: "no_disponible",
      color: "#E74C3C",
      icon: XCircle
    },
    {
      id: 1,
      date: "2026-07-01",
      nombre: "BARRA \"OASIS\" (20-70)",
      statusLabel: "Confirmada (Inicial)",
      status: "confirmada",
      color: "#2ECC71",
      icon: CheckCircle2
    }
  ];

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
          {historyData.map((item, index) => {
            const IconComponent = item.icon;
            return (
              <div key={item.id} className="timeline-item">
                {/* Línea conectora vertical */}
                {index < historyData.length - 1 && <div className="timeline-connector"></div>}
                
                {/* Icono de estado */}
                <div 
                  className="timeline-badge" 
                  style={{ backgroundColor: `${item.color}15`, color: item.color, borderColor: item.color }}
                >
                  <IconComponent size={16} />
                </div>

                {/* Contenido del paso */}
                <div className="timeline-body">
                  <div className="timeline-header-row">
                    <span className="timeline-date">{item.date}</span>
                    <span className="timeline-status-badge" style={{ backgroundColor: `${item.color}12`, color: item.color }}>
                      {item.statusLabel}
                    </span>
                  </div>
                  <h4 className="timeline-item-title">{item.nombre}</h4>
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
