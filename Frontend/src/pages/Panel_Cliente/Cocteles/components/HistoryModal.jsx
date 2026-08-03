import React from 'react';
import { X, Calendar } from 'lucide-react';

export default function HistoryModal({ isOpen, onClose, historyLog = [] }) {
  if (!isOpen) return null;

  return (
    <div className="history-modal-overlay">
      <style>{`
        .history-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-color: rgba(0, 0, 0, 0.4);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          animation: fadeIn 200ms ease-out;
        }
        .history-modal-content {
          background-color: #FFFFFF;
          border: 1px solid #E2D7C7;
          border-radius: 16px;
          width: 460px;
          max-height: 520px;
          padding: 24px;
          box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15);
          position: relative;
          display: flex;
          flex-direction: column;
          gap: 20px;
          animation: scaleUp 250ms cubic-bezier(0.25, 1, 0.5, 1);
        }
        .history-modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid #F0E6D8;
          padding-bottom: 12px;
        }
        .history-modal-header h3 {
          font-family: 'Georgia', serif;
          font-size: 18px;
          margin: 0;
          color: #222222;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .history-icon-gold {
          color: #C19A82;
        }
        .close-history-btn {
          background: none;
          border: none;
          color: #888888;
          cursor: pointer;
          padding: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          transition: background-color 200ms;
        }
        .close-history-btn:hover {
          background-color: #FAF6F0;
          color: #222222;
        }
        .history-modal-body {
          flex: 1;
          overflow-y: auto;
          padding-right: 8px;
          margin-right: -8px;
          display: flex;
          flex-direction: column;
          gap: 20px;
          position: relative;
        }
        .history-timeline-line {
          position: absolute;
          left: 15px;
          top: 8px;
          bottom: 8px;
          width: 2px;
          background-color: #E2D7C7;
          z-index: 1;
        }
        .history-event-item {
          display: flex;
          gap: 16px;
          position: relative;
          z-index: 2;
        }
        .history-event-dot {
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background-color: #C19A82;
          border: 3px solid #FFFFFF;
          box-shadow: 0 0 0 2px #E2D7C7;
          margin-top: 4px;
          flex-shrink: 0;
          align-self: flex-start;
          margin-left: 10px;
        }
        .history-event-details {
          display: flex;
          flex-direction: column;
          gap: 2px;
          text-align: left;
        }
        .history-event-time {
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 10.5px;
          font-weight: 700;
          color: #888888;
        }
        .history-event-title {
          font-family: 'Montserrat', sans-serif;
          font-size: 12.5px;
          font-weight: 700;
          color: #222222;
          text-transform: uppercase;
        }
        .history-event-desc {
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 12px;
          color: #666666;
          line-height: 1.4;
        }
        .history-empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 40px 24px;
          text-align: center;
          color: #888888;
          gap: 8px;
        }
        .history-empty-text {
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 13px;
        }
      `}</style>

      <div className="history-modal-content">
        <div className="history-modal-header">
          <h3>
            <Calendar size={18} className="history-icon-gold" />
            Historial de Solicitud
          </h3>
          <button className="close-history-btn" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="history-modal-body">
          {historyLog.length > 0 && <div className="history-timeline-line" />}
          
          {historyLog.length > 0 ? (
            historyLog.map((event, idx) => (
              <div key={idx} className="history-event-item">
                <div className="history-event-dot" />
                <div className="history-event-details">
                  <span className="history-event-time">{event.timestamp}</span>
                  <span className="history-event-title">{event.title}</span>
                  <p className="history-event-desc">{event.desc}</p>
                </div>
              </div>
            ))
          ) : (
            <div className="history-empty-state">
              <Calendar size={32} style={{ opacity: 0.3 }} />
              <span className="history-empty-text">No hay eventos registrados.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
