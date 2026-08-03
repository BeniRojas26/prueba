import React from 'react';
import { X, Clock, HelpCircle } from 'lucide-react';

export default function PackageChangeModal({ isOpen, onClose, onConfirm }) {
  if (!isOpen) return null;

  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  return (
    <div className="package-modal-overlay">
      <style>{`
        .package-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-color: rgba(0, 0, 0, 0.4);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1100;
          animation: fadeIn 200ms ease-out;
        }
        .package-modal-content {
          background-color: #FFFFFF;
          border: 1px solid #E2D7C7;
          border-radius: 16px;
          width: 440px;
          padding: 24px;
          box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15);
          position: relative;
          display: flex;
          flex-direction: column;
          gap: 16px;
          animation: scaleUp 250ms cubic-bezier(0.25, 1, 0.5, 1);
          text-align: center;
        }
        .package-modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid #F0E6D8;
          padding-bottom: 12px;
        }
        .package-modal-header h3 {
          font-family: 'Georgia', serif;
          font-size: 18px;
          margin: 0;
          color: #222222;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .package-icon-clock {
          color: #C19A82;
        }
        .close-package-btn {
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
        .close-package-btn:hover {
          background-color: #FAF6F0;
          color: #222222;
        }
        .package-modal-body {
          display: flex;
          flex-direction: column;
          gap: 14px;
          align-items: center;
        }
        .package-illustration-container {
          background-color: #FAF8F5;
          width: 54px;
          height: 54px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 4px;
          border: 1px solid #FAF6F0;
        }
        .package-modal-text {
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 13.5px;
          color: #444444;
          line-height: 1.45;
          margin: 0;
        }
        .package-modal-subtext {
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 12px;
          color: #888888;
          margin: 0;
          font-style: italic;
        }
        .package-modal-footer {
          display: flex;
          gap: 12px;
          justify-content: space-between;
          margin-top: 8px;
          border-top: 1px solid #F0E6D8;
          padding-top: 16px;
          width: 100%;
        }
        .btn-package-cancel {
          flex: 1;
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
        .btn-package-cancel:hover {
          background-color: #FAF6F0;
          color: #222222;
        }
        .btn-package-submit {
          flex: 1;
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
        .btn-package-submit:hover {
          background-color: #B28B73;
        }
      `}</style>

      <div className="package-modal-content">
        <div className="package-modal-header">
          <h3>
            <HelpCircle size={18} className="package-icon-clock" />
            ¿Quieres cambiar tu paquete?
          </h3>
          <button className="close-package-btn" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="package-modal-body">
          <div className="package-illustration-container">
            <Clock size={28} style={{ color: '#C19A82' }} />
          </div>
          <p className="package-modal-text">
            Tu asesor BarFest puede ayudarte a revisar las opciones disponibles y los cambios de precio para tu evento.
          </p>
          <p className="package-modal-subtext">
            Al enviar la solicitud, tu asesor será notificado para dar seguimiento.
          </p>
        </div>

        <div className="package-modal-footer">
          <button className="btn-package-cancel" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn-package-submit" onClick={handleConfirm}>
            Solicitar cambio de paquete
          </button>
        </div>
      </div>
    </div>
  );
}
