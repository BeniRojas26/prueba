import React from 'react';
import { Sparkles } from 'lucide-react';

export default function EmptyPremiumMessage() {
  return (
    <div className="empty-premium-message-container">
      <style>{`
        .empty-premium-message-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 40px 24px;
          border: 1px dashed #E2D7C7;
          border-radius: 16px;
          background-color: #FAF8F5;
          max-width: 480px;
          margin: 16px auto;
          text-align: center;
          gap: 12px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.02);
          animation: scaleIn 250ms ease-out;
        }
        .empty-premium-icon {
          color: #C19A82;
          display: flex;
          align-items: center;
          justify-content: center;
          animation: pulse 2s infinite ease-in-out;
        }
        .empty-premium-title {
          font-family: 'Georgia', serif;
          font-size: 16px;
          font-weight: bold;
          color: #222222;
          margin: 0;
        }
        .empty-premium-text {
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 13px;
          color: #666666;
          line-height: 1.5;
          margin: 0;
        }
        @keyframes pulse {
          0% { transform: scale(1); opacity: 0.8; }
          50% { transform: scale(1.1); opacity: 1; }
          100% { transform: scale(1); opacity: 0.8; }
        }
      `}</style>
      <div className="empty-premium-icon">
        <Sparkles size={32} />
      </div>
      <h3 className="empty-premium-title">¡Tienes acceso completo! ✨</h3>
      <p className="empty-premium-text">
        Tu paquete Diamante incluye todos los cócteles disponibles en el catálogo. No requieres selecciones adicionales de pago.
      </p>
    </div>
  );
}
