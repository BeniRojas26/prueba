import React, { useState } from 'react';
import { X } from 'lucide-react';

export default function FlavorModal({ isOpen, onClose, onConfirm, cocktail }) {
  const [selectedFlavor, setSelectedFlavor] = useState('');

  if (!isOpen || !cocktail) return null;

  const handleConfirm = () => {
    if (selectedFlavor) {
      onConfirm(selectedFlavor);
      // Reset state for next open
      setSelectedFlavor('');
      onClose();
    }
  };

  return (
    <div className="flavor-modal-overlay">
      <style>{`
        .flavor-modal-overlay {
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
        .flavor-modal-content {
          background-color: #FFFFFF;
          border: 1px solid #E2D7C7;
          border-radius: 16px;
          width: 420px;
          padding: 24px;
          box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15);
          position: relative;
          display: flex;
          flex-direction: column;
          gap: 20px;
          animation: scaleUp 250ms cubic-bezier(0.25, 1, 0.5, 1);
        }
        .flavor-modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid #F0E6D8;
          padding-bottom: 12px;
        }
        .flavor-modal-header h3 {
          font-family: 'Georgia', serif;
          font-size: 18px;
          margin: 0;
          color: #222222;
        }
        .close-modal-btn {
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
        .close-modal-btn:hover {
          background-color: #FAF6F0;
          color: #222222;
        }
        .flavor-modal-body {
          display: flex;
          flex-direction: column;
          gap: 12px;
          text-align: left;
        }
        .flavor-modal-body p {
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 13px;
          color: #666666;
          margin: 0;
        }
        .flavors-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-top: 4px;
        }
        .flavor-option-btn {
          display: flex;
          align-items: center;
          padding: 12px 16px;
          border: 1px solid #E2D7C7;
          border-radius: 8px;
          background-color: #FFFFFF;
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 13px;
          font-weight: 500;
          color: #222222;
          cursor: pointer;
          transition: all 200ms;
        }
        .flavor-option-btn:hover {
          background-color: #FAF8F5;
          border-color: #C19A82;
        }
        .flavor-option-btn.selected {
          background-color: #FAF6F0;
          border-color: #C19A82;
          color: #C19A82;
          font-weight: 600;
        }
        .flavor-modal-footer {
          display: flex;
          gap: 12px;
          justify-content: flex-end;
          margin-top: 8px;
        }
        .btn-modal-cancel {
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
        .btn-modal-cancel:hover {
          background-color: #FAF6F0;
        }
        .btn-modal-confirm {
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
        .btn-modal-confirm:hover:not(:disabled) {
          background-color: #B28B73;
        }
        .btn-modal-confirm:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes scaleUp {
          from { transform: scale(0.95); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
      `}</style>
      
      <div className="flavor-modal-content">
        <div className="flavor-modal-header">
          <h3>Elegir variante</h3>
          <button className="close-modal-btn" onClick={onClose}>
            <X size={16} />
          </button>
        </div>
        
        <div className="flavor-modal-body">
          <p>Selecciona la variante de sabor preferida para tu <strong>{cocktail.nombre}</strong>:</p>
          <div className="flavors-list">
            {cocktail.sabores?.map((flavor) => (
              <button
                key={flavor}
                className={`flavor-option-btn ${selectedFlavor === flavor ? 'selected' : ''}`}
                onClick={() => setSelectedFlavor(flavor)}
              >
                {flavor}
              </button>
            ))}
          </div>
        </div>
        
        <div className="flavor-modal-footer">
          <button className="btn-modal-cancel" onClick={onClose}>
            Cancelar
          </button>
          <button 
            className="btn-modal-confirm" 
            onClick={handleConfirm}
            disabled={!selectedFlavor}
          >
            Confirmar
          </button>
        </div>
      </div>
    </div>
  );
}
