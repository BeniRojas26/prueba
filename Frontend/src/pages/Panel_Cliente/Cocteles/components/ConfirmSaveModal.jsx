import React from 'react';
import { X, CheckCircle2 } from 'lucide-react';

export default function ConfirmSaveModal({
  isOpen,
  onClose,
  onConfirm,
  totalCount = 0,
  additionalCount = 0,
  totalAdicional = 0
}) {
  if (!isOpen) return null;

  return (
    <div className="confirm-modal-overlay">
      <style>{`
        .confirm-modal-overlay {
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
        .confirm-modal-content {
          background-color: #FFFFFF;
          border: 1px solid #E2D7C7;
          border-radius: 16px;
          width: 440px;
          padding: 24px;
          box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15);
          position: relative;
          display: flex;
          flex-direction: column;
          gap: 20px;
          animation: scaleUp 250ms cubic-bezier(0.25, 1, 0.5, 1);
        }
        .confirm-modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid #F0E6D8;
          padding-bottom: 12px;
        }
        .confirm-modal-header h3 {
          font-family: 'Georgia', serif;
          font-size: 18px;
          margin: 0;
          color: #222222;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .confirm-icon-gold {
          color: #C19A82;
        }
        .close-confirm-btn {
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
        .close-confirm-btn:hover {
          background-color: #FAF6F0;
          color: #222222;
        }
        .confirm-modal-body {
          display: flex;
          flex-direction: column;
          gap: 16px;
          text-align: left;
        }
        .confirm-modal-text {
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 13.5px;
          color: #222222;
          margin: 0;
          line-height: 1.5;
        }
        .confirm-stats-box {
          background-color: #FAF8F5;
          border: 1px solid #E2D7C7;
          border-radius: 12px;
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .confirm-stat-row {
          display: flex;
          justify-content: space-between;
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 13px;
          color: #666666;
        }
        .confirm-stat-row.highlight {
          border-top: 1px dashed #E2D7C7;
          padding-top: 8px;
          font-weight: 700;
          color: #E65100;
        }
        .confirm-stat-value {
          font-weight: 700;
          color: #222222;
        }
        .confirm-stat-row.highlight .confirm-stat-value {
          color: #E65100;
        }
        .confirm-modal-footer {
          display: flex;
          gap: 12px;
          justify-content: flex-end;
          margin-top: 8px;
        }
        .btn-confirm-cancel {
          padding: 10px 20px;
          border-radius: 20px;
          border: 1px solid #E2D7C7;
          background-color: #FFFFFF;
          color: #666666;
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: all 200ms;
        }
        .btn-confirm-cancel:hover {
          background-color: #FAF6F0;
        }
        .btn-confirm-submit {
          padding: 10px 20px;
          border-radius: 20px;
          border: none;
          background-color: #C19A82;
          color: #FFFFFF;
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: all 200ms;
        }
        .btn-confirm-submit:hover {
          background-color: #B28B73;
        }
      `}</style>

      <div className="confirm-modal-content">
        <div className="confirm-modal-header">
          <h3>
            <CheckCircle2 size={18} className="confirm-icon-gold" />
            Confirmar selección
          </h3>
          <button className="close-confirm-btn" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="confirm-modal-body">
          <p className="confirm-modal-text">
            Tu selección incluye cócteles con costo adicional. Por favor verifica el resumen antes de proceder:
          </p>

          <div className="confirm-stats-box">
            <div className="confirm-stat-row">
              <span>Cócteles seleccionados:</span>
              <span className="confirm-stat-value">{totalCount}</span>
            </div>
            <div className="confirm-stat-row">
              <span>Adicionales:</span>
              <span className="confirm-stat-value">{additionalCount}</span>
            </div>
            <div className="confirm-stat-row highlight">
              <span>Costo adicional total:</span>
              <span className="confirm-stat-value">+${totalAdicional.toLocaleString()} MXN</span>
            </div>
          </div>
        </div>

        <div className="confirm-modal-footer">
          <button className="btn-confirm-cancel" onClick={onClose}>
            Volver y revisar
          </button>
          <button className="btn-confirm-submit" onClick={onConfirm}>
            Confirmar selección
          </button>
        </div>
      </div>
    </div>
  );
}
