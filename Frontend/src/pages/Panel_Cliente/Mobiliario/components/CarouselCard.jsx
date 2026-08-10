
export default function CarouselCard({ item, onClick, cardClass, isSelected }) {
  const fullCardClass = `${cardClass} ${isSelected ? 'selected-card' : ''}`;

  return (
    <div className={fullCardClass} onClick={onClick}>
      {/* Inyectamos estilos dinámicos de manera limpia para no modificar archivos de estilos restringidos */}
      <style>{`
        .carousel-card {
          display: flex !important;
          flex-direction: column !important;
          width: 240px !important;
          height: 320px !important;
          background-color: #FFFFFF !important;
          border: 1px solid #E2D7C7 !important;
          border-radius: 16px !important;
          overflow: hidden !important;
          box-shadow: 0 8px 30px rgba(0, 0, 0, 0.04) !important;
          cursor: pointer !important;
          transition: transform 250ms ease-out, box-shadow 250ms ease-out !important;
        }
        .selected-card {
          transform: translate(-50%, -53%) scale(1.01) translateX(0) !important;
          box-shadow: 0 20px 48px rgba(193, 154, 130, 0.25), 0 0 0 4px #C19A82 !important;
        }
        .card-photo-container {
          width: 100% !important;
          height: 150px !important;
          background-color: #FFFFFF !important;
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          overflow: hidden !important;
        }
        .card-furniture-img {
          max-width: 95% !important;
          max-height: 90% !important;
          object-fit: contain !important;
          image-rendering: -webkit-optimize-contrast !important;
          image-rendering: high-quality !important;
          transform: translateZ(0);
          backface-visibility: hidden;
        }
        .card-divider {
          width: 100% !important;
          height: 1px !important;
          background-color: #E2D7C7 !important;
        }
        .card-info-container {
          padding: 10px 14px !important;
          display: flex !important;
          flex-direction: column !important;
          justify-content: center !important;
          align-items: center !important;
          text-align: center !important;
          gap: 4px !important;
          height: 170px !important;
          box-sizing: border-box !important;
        }
        .card-header {
          display: flex !important;
          flex-direction: column !important;
          align-items: center !important;
          gap: 3px !important;
          width: 100% !important;
          margin: 0 !important;
        }
        .card-title {
          font-family: 'Montserrat', sans-serif !important;
          font-size: 11px !important;
          font-weight: 700 !important;
          color: #1E272E !important;
          margin: 0 !important;
          text-transform: uppercase !important;
          letter-spacing: 0.5px !important;
          text-align: center !important;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          width: 100% !important;
        }
        .card-availability {
          font-family: 'Montserrat', sans-serif !important;
          font-size: 8px !important;
          font-weight: 700 !important;
          padding: 1px 6px !important;
          border-radius: 4px !important;
          text-transform: uppercase !important;
          letter-spacing: 0.8px !important;
          white-space: nowrap !important;
          margin-top: 1px !important;
        }
        .status-always {
          background-color: #E3F2FD !important;
          color: #1565C0 !important;
        }
        .status-subject {
          background-color: #FFF3E0 !important;
          color: #E65100 !important;
        }
        .card-description {
          font-family: 'Montserrat', sans-serif !important;
          font-size: 9.5px !important;
          color: #57606F !important;
          line-height: 1.35 !important;
          margin: 2px 0 !important;
          text-align: center !important;
          height: auto !important;
          max-height: 38px !important;
          overflow: hidden !important;
          text-overflow: ellipsis !important;
          display: -webkit-box !important;
          -webkit-line-clamp: 3 !important;
          -webkit-box-orient: vertical !important;
          width: 100% !important;
        }
        .card-meta {
          display: flex !important;
          flex-direction: column !important;
          align-items: center !important;
          gap: 2px !important;
          border-top: 1px dashed #E2D7C7 !important;
          padding-top: 6px !important;
          margin-top: auto !important;
          width: 100% !important;
        }
        .card-capacity, .card-price {
          font-family: 'Montserrat', sans-serif !important;
          font-size: 9px !important;
          font-weight: 600 !important;
          color: #2F3542 !important;
          display: flex !important;
          align-items: center !important;
          gap: 4px !important;
          width: 100% !important;
          justify-content: center !important;
        }
        .card-price {
          color: #C19A82 !important;
        }
        .meta-icon {
          font-size: 11px !important;
        }
        .check-badge-active {
          position: absolute;
          top: 12px;
          right: 12px;
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background-color: #C19A82;
          color: #FFFFFF;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 16px;
          font-weight: bold;
          box-shadow: 0 2px 8px rgba(0,0,0,0.25);
          z-index: 10;
          pointer-events: none;
        }
        .selected-label-active {
          position: absolute;
          bottom: -34px;
          left: 50%;
          transform: translateX(-50%);
          background-color: #C19A82;
          color: #FFFFFF;
          padding: 4px 16px;
          border-radius: 20px;
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.8px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.15);
          white-space: nowrap;
          z-index: 10;
          pointer-events: none;
        }
        
        @media (max-width: 768px) {
          .carousel-card {
            width: 240px !important;
            height: 320px !important;
          }
          .card-photo-container {
            height: 150px !important;
          }
          .card-info-container {
            height: 170px !important;
          }
          .card-description {
            max-height: 38px !important;
            -webkit-line-clamp: 3 !important;
          }
        }
      `}</style>

      <div className="card-photo-container">
        <img
          src={item.imagen}
          alt={item.nombre}
          className="card-furniture-img"
        />
      </div>

      <div className="card-divider"></div>

      <div className="card-info-container">
        <div className="card-header">
          <h3 className="card-title">{item.nombre}</h3>
          <span
            className={`card-availability ${(item.disponibilidad || "").toLowerCase().includes("siempre")
                ? "status-always"
                : "status-subject"
              }`}
          >
            {item.disponibilidad || "Sujeto a disponibilidad"}
          </span>
        </div>

        <p className="card-description">{item.descripcion}</p>

        <div className="card-meta">
          <div className="card-capacity">
            <span className="meta-icon">👥</span> {item.capacidad}
          </div>
          <div className="card-price">
            <span className="meta-icon">💰</span> {item.precioExtra === 0 ? "Incluida en tu paquete" : `+$${item.precioExtra.toLocaleString()} MXN`}
          </div>
        </div>
      </div>

      {isSelected && (
        <>
          <div className="check-badge-active">✓</div>
          <div className="selected-label-active">Seleccionado</div>
        </>
      )}
    </div>
  );
}

