import { Wine } from 'lucide-react';
import { imageUrl } from '../../../../api/config';

export default function CocktailCard({ item, cardClass, isSelected, onClick }) {
  const fullCardClass = `${cardClass} ${isSelected ? 'selected-card' : ''}`;

  return (
    <div className={fullCardClass} onClick={onClick}>
      {/* 1. Imagen del cóctel con fallback de icono vector */}
      <div className="cocktail-photo-container">
        {item.imagen ? (
          <img
            src={imageUrl(item.imagen)}
            alt={item.nombre}
            className="cocktail-image-element"
          />
        ) : (
          <div className="cocktail-image-fallback">
            <Wine className="fallback-icon" size={32} />
          </div>
        )}
      </div>
      
      <div className="card-divider"></div>
      
      {/* Información del cóctel */}
      <div className="cocktail-info-container">
        {/* 2. Base / tipo / ingredientes */}
        <span className="cocktail-tipo-desc">
          {item.tipoDescripcion || "COCTELERÍA PREMIUM"}
        </span>

        {/* 3. Nombre */}
        <h3 className="cocktail-title-serif">{item.nombre}</h3>
        
        {/* 4. Descripción */}
        <p className="cocktail-desc-centered">{item.descripcion}</p>
        
        {/* 5. Paquetes incluidos (Únicamente en el segundo carrusel de adicionales) */}
        {item.paquetesIncluidos?.length > 0 && (
          <div className="card-packages-row">
            {item.paquetesIncluidos.map((pkg) => (
              <span key={pkg} className={`pkg-badge pkg-${pkg}`}>
                {pkg === 'basico' ? 'Básico' :
                 pkg === 'medium' ? 'Medium' :
                 pkg === 'premium' ? 'Premium' : 'Diamante'}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Indicador de selección (círculo dorado con palomita o círculo vacío con borde) */}
      <div className={`check-badge-active ${isSelected ? 'checked' : 'unchecked'}`}>
        {isSelected && '✓'}
      </div>
    </div>
  );
}

