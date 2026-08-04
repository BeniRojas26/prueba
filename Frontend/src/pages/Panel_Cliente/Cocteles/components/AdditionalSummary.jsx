import React from 'react';

export default function AdditionalSummary({ selectedList = [], totalAdicional = 0, requestStatus = 'draft' }) {
  const adicionales = selectedList.filter(item => item.esAdicional);
  const isConfirmed = requestStatus === 'confirmed';

  if (adicionales.length === 0) return null;

  return (
    <div className="additional-summary-container">
      <style>{`
        .additional-summary-container {
          background-color: #FFFFFF;
          border: 1px solid #E2D7C7;
          border-radius: 16px;
          padding: 24px;
          box-shadow: 0 8px 30px rgba(0, 0, 0, 0.03);
          margin-top: 16px;
          text-align: left;
          box-sizing: border-box;
          animation: scaleIn 250ms ease-out;
        }
        .summary-header {
          margin-bottom: 16px;
        }
        .summary-header h3 {
          font-family: 'Georgia', serif;
          font-size: 16px;
          font-weight: bold;
          color: #222222;
          margin: 0 0 4px 0;
        }
        .summary-header p {
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 12px;
          color: #666666;
          margin: 0;
        }
        .summary-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
          border-bottom: 1px solid #F0E6D8;
          padding-bottom: 16px;
          margin-bottom: 16px;
        }
        .summary-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .summary-item-left {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .summary-item-emoji {
          font-size: 20px;
        }
        .summary-item-info {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .summary-item-name {
          font-family: 'Montserrat', sans-serif;
          font-size: 12px;
          font-weight: 700;
          color: #222222;
          text-transform: uppercase;
        }
        .summary-item-flavor {
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 11px;
          color: #C19A82;
          font-weight: 600;
        }
        .summary-item-badge {
          background-color: #FFF3E0;
          color: #E65100;
          font-family: 'Montserrat', sans-serif;
          font-size: 7.5px;
          font-weight: 700;
          padding: 2px 6px;
          border-radius: 3px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          width: fit-content;
          margin-top: 2px;
        }
        .summary-item-right {
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 13px;
          font-weight: 700;
          color: #C19A82;
        }
        .summary-total-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
        }
        .summary-total-label {
          font-family: 'Georgia', serif;
          font-size: 14px;
          font-weight: bold;
          color: #222222;
        }
        .summary-total-value {
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 16px;
          font-weight: 800;
          color: #E65100;
        }
        .summary-footer-note {
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 11.5px;
          color: #888888;
          line-height: 1.4;
          margin: 0;
        }
      `}</style>
      
      <div className="summary-header">
        <h3>{isConfirmed ? 'Adicionales de tu selección' : 'Resumen de adicionales'}</h3>
        <p>
          {isConfirmed 
            ? 'Estos cócteles forman parte de los cargos adicionales confirmados para tu evento.' 
            : 'Estos cócteles generan un costo adicional a tu paquete.'}
        </p>
      </div>

      <div className="summary-list">
        {adicionales.map((item, idx) => (
          <div key={`${item.id}-${idx}`} className="summary-item">
            <div className="summary-item-left">
              <span className="summary-item-emoji">{item.emoji || '🍹'}</span>
              <div className="summary-item-info">
                <span className="summary-item-name">{item.nombre}</span>
                {item.sabor && (
                  <span className="summary-item-flavor">Sabor: {item.sabor}</span>
                )}
                <span className="summary-item-badge">Adicional</span>
              </div>
            </div>
            <div className="summary-item-right">
              +${item.precioAdicional.toLocaleString()} MXN
            </div>
          </div>
        ))}
      </div>

      <div className="summary-total-row">
        <span className="summary-total-label">Costo adicional de tu selección</span>
        <span className="summary-total-value">+${totalAdicional.toLocaleString()} MXN</span>
      </div>

      <p className="summary-footer-note">
        {isConfirmed 
          ? 'Los costos adicionales se han integrado a la cotización de tu evento.' 
          : 'Los costos adicionales se agregarán al total de tu evento una vez que confirmes tu selección.'}
      </p>
    </div>
  );
}
