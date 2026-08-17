import { X, Sparkles, AlertTriangle, Wine } from 'lucide-react';
import { imageUrl } from '../../../../api/config';

export default function PremiumModal({ 
  isOpen, 
  onClose, 
  cocktail,
  onUpgradePackage,
  onAddAdditional,
  isLimitReached = false,
  packageChangeRequested = false
}) {
  if (!isOpen || !cocktail) return null;

  return (
    <div className="premium-modal-overlay">
      <style>{`
        .premium-modal-overlay {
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
        .premium-modal-content {
          background-color: #FFFFFF;
          border: 1px solid #E2D7C7;
          border-radius: 16px;
          width: 460px;
          padding: 24px;
          box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15);
          position: relative;
          display: flex;
          flex-direction: column;
          gap: 20px;
          animation: scaleUp 250ms cubic-bezier(0.25, 1, 0.5, 1);
        }
        .premium-modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid #F0E6D8;
          padding-bottom: 12px;
        }
        .premium-modal-header h3 {
          font-family: 'Georgia', serif;
          font-size: 18px;
          margin: 0;
          color: #222222;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .premium-icon-gold {
          color: #C19A82;
        }
        .close-premium-btn {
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
        .close-premium-btn:hover {
          background-color: #FAF6F0;
          color: #222222;
        }
        .premium-modal-body {
          display: flex;
          flex-direction: column;
          gap: 16px;
          text-align: center;
        }
        .premium-mini-card {
          width: 240px;
          height: auto;
          background-color: #FFFFFF;
          border: 1px solid #E2D7C7;
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 8px 30px rgba(0, 0, 0, 0.04);
          display: flex;
          flex-direction: column;
          align-self: center;
          position: relative;
          box-sizing: border-box;
        }
        .premium-card-photo-container {
          width: 100%;
          height: 150px;
          background: #FFFFFF;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          position: relative;
          border-bottom: 1px solid #F0E6D8;
        }
        .premium-card-image {
          width: 100%;
          height: 100%;
          object-fit: contain;
        }
        .premium-card-image-fallback {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          height: 100%;
          background-color: #FFFFFF;
        }
        .premium-card-fallback-icon {
          color: #C19A82;
        }
        .premium-card-info {
          padding: 16px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 8px;
          background-color: #FFFFFF;
          box-sizing: border-box;
          width: 100%;
        }
        .premium-card-tipo {
          font-family: 'Montserrat', sans-serif;
          font-size: 8px;
          font-weight: 700;
          color: #C19A82;
          letter-spacing: 0.8px;
          text-align: center;
          text-transform: uppercase;
          margin: 0;
        }
        .premium-card-title {
          font-family: 'Georgia', serif;
          font-size: 14px;
          font-weight: bold;
          color: #222222;
          margin: 0;
          text-align: center;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          width: 100%;
          word-wrap: break-word;
          white-space: normal;
        }
        .premium-card-desc {
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 11px;
          color: #666666;
          line-height: 1.4;
          margin: 0;
          text-align: center;
          width: 100%;
          white-space: normal;
          word-wrap: break-word;
        }
        .premium-card-badge {
          font-family: 'Montserrat', sans-serif;
          font-size: 8px;
          font-weight: 700;
          padding: 3px 8px;
          border-radius: 4px;
          text-transform: uppercase;
          background-color: #FAF6F0;
          border: 1px solid #C19A82;
          color: #C19A82;
          letter-spacing: 0.5px;
          margin-top: 4px;
          display: inline-block;
        }
        .premium-modal-status-text {
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 13.5px;
          font-weight: 600;
          color: #222222;
          margin: 8px 0 0 0;
        }
        .premium-limit-warning {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          background-color: #FFF5F5;
          border: 1px solid #FEB2B2;
          border-radius: 12px;
          padding: 16px;
          text-align: center;
          margin-top: 8px;
        }
        .warning-icon {
          color: #E53E3E;
        }
        .warning-title {
          font-family: 'Montserrat', sans-serif;
          font-size: 13px;
          font-weight: 700;
          color: #C53030;
          margin: 0;
        }
        .warning-desc {
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 12px;
          color: #9B2C2C;
          margin: 0;
          line-height: 1.4;
        }
        .options-container {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-top: 8px;
        }
        .option-button-card {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          padding: 16px;
          border: 1px solid #E2D7C7;
          border-radius: 12px;
          background-color: #FFFFFF;
          cursor: pointer;
          transition: all 200ms ease;
          text-align: left;
        }
        .option-button-card:hover {
          border-color: #C19A82;
          background-color: #FAF8F5;
          transform: translateY(-1px);
        }
        .option-title {
          font-family: 'Montserrat', sans-serif;
          font-size: 13px;
          font-weight: 700;
          color: #222222;
          margin: 0 0 4px 0;
        }
        .option-subtext {
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 11.5px;
          color: #666666;
          margin: 0;
        }
        .option-price-action {
          color: #C19A82;
          font-weight: 700;
        }
        .btn-premium-close {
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
          align-self: center;
          margin-top: 8px;
        }
        .btn-premium-close:hover {
          background-color: #FAF6F0;
        }
      `}</style>
      
      <div className="premium-modal-content">
        <div className="premium-modal-header">
          <h3>
            <Sparkles size={18} className="premium-icon-gold" />
            Opción Adicional
          </h3>
          <button className="close-premium-btn" onClick={onClose}>
            <X size={16} />
          </button>
        </div>
        
        <div className="premium-modal-body">
          {/* Mini tarjeta vertical del cóctel */}
          <div className="premium-mini-card">
            <div className="premium-card-photo-container">
              {cocktail.imagen ? (
                <img
                  src={imageUrl(cocktail.imagen)}
                  alt={cocktail.nombre}
                  className="premium-card-image"
                />
              ) : (
                <div className="premium-card-image-fallback">
                  <Wine className="premium-card-fallback-icon" size={32} />
                </div>
              )}
            </div>
            
            <div className="premium-card-info">
              <span className="premium-card-tipo">
                {cocktail.tipoDescripcion || "COCTELERÍA PREMIUM"}
              </span>
              <h4 className="premium-card-title">{cocktail.nombre}</h4>
              <p className="premium-card-desc">{cocktail.descripcion}</p>
              <span className="premium-card-badge">Fuera de tu paquete</span>
            </div>
          </div>

          <p className="premium-modal-status-text">
            Este cóctel no está incluido en tu paquete actual.
          </p>

          {isLimitReached ? (
            /* Warning de límite excedido */
            <div className="premium-limit-warning">
              <AlertTriangle size={24} className="warning-icon" />
              <h5 className="warning-title">Ya completaste tus selecciones.</h5>
              <p className="warning-desc">
                Elimina uno de tus cócteles actuales si deseas reemplazarlo por esta opción.
              </p>
              <button className="btn-premium-close" onClick={onClose}>
                Entendido
              </button>
            </div>
          ) : (
            /* Opciones de compra/upgrade */
            <div className="options-container">
              {/* Opción 1: Upgrade de Paquete */}
              {packageChangeRequested ? (
                <button 
                  className="option-button-card" 
                  disabled 
                  style={{ opacity: 0.6, cursor: 'not-allowed', borderColor: '#E2D7C7' }}
                >
                  <span className="option-title" style={{ color: '#888888' }}>Solicitud de cambio enviada</span>
                  <span className="option-subtext">
                    Pendiente de atención por tu asesor BarFest.
                  </span>
                </button>
              ) : (
                <button className="option-button-card" onClick={onUpgradePackage}>
                  <span className="option-title">Cambiar mi paquete</span>
                  <span className="option-subtext">
                    Explora un paquete que incluya este cóctel y más opciones.
                  </span>
                </button>
              )}

              {/* Opción 2: Adquirir individual */}
              <button className="option-button-card" onClick={onAddAdditional}>
                <span className="option-title option-price-action">
Agregar este cóctel por ${(Number(cocktail.precioAdicional) || 0).toLocaleString()} MXN    
            </span>
                <span className="option-subtext">
                  Conserva tu paquete actual y añade esta selección con cargo adicional.
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

