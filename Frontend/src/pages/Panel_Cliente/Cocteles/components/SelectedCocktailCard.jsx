import { X, Check, Wine } from 'lucide-react';
import { imageUrl } from '../../../../api/config';

export default function SelectedCocktailCard({ item, onRemove, idx, isConfirmed = false }) {
  const isLocked = isConfirmed || item.approvalStatus === 'pending' || item.approvalStatus === 'approved';

  return (
    <div className="selected-mini-card">
      {/* Botón X de eliminación en la esquina superior derecha */}
      {!isLocked && onRemove && (
        <button
          className="selected-mini-card-remove"
          onClick={() => onRemove(idx)}
          aria-label={`Eliminar ${item.nombre}`}
        >
          <X size={10} />
        </button>
      )}

      {/* 1. Imagen del cóctel con fallback vector */}
      <div className="selected-mini-photo-container">
        {item.imagen ? (
          <img
            src={imageUrl(item.imagen)}
            alt={item.nombre}
            className="selected-mini-image"
          />
        ) : (
          <div className="selected-mini-image-fallback">
            <Wine className="selected-mini-fallback-icon" size={18} />
          </div>
        )}
      </div>

      <div className="selected-mini-card-divider"></div>

      {/* Información de la mini tarjeta */}
      <div className="selected-mini-info-container">
        {/* 2. Tipo / Base */}
        <span className="selected-mini-tipo-desc">
          {item.tipoDescripcion || "PREMIUM"}
        </span>

        {/* 3. Nombre */}
        <h4 className="selected-mini-title-serif">{item.nombre}</h4>

        {/* 4. Descripción breve (muy compacta) */}
        <p className="selected-mini-desc-centered">
          {item.descripcion}
        </p>

        {/* 5. Sabor seleccionado */}
        {item.sabor && (
          <span className="selected-mini-flavor-badge">
            {item.sabor}
          </span>
        )}

        {/* 6. Indicador de Adicional */}
        {item.esAdicional && (
          <div className="selected-mini-additional-badge">
            <span className="mini-badge-label">Adicional</span>
            <span className="mini-badge-price">
              +${item.precioAdicional?.toLocaleString()}
            </span>
          </div>
        )}

        {/* 7. Estado de aprobación */}
        {isConfirmed ? (
          <span className="selected-mini-status-badge approved">
            <Check size={8} style={{ marginRight: '1px' }} /> Confirmado
          </span>
        ) : (
          <>
            {item.approvalStatus === 'pending' && (
              <span className="selected-mini-status-badge pending">
                Pendiente
              </span>
            )}
            {item.approvalStatus === 'approved' && (
              <span className="selected-mini-status-badge approved">
                <Check size={8} style={{ marginRight: '1px' }} /> Aprobado
              </span>
            )}
          </>
        )}
      </div>
    </div>
  );
}

