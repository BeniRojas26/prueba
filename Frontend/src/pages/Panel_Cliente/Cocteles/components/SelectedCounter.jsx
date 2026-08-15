import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import SelectedCocktailCard from './SelectedCocktailCard';

export default function SelectedCounter({
  selectedList = [],
  maxIncluidos = 4,
  onRemove,
  requestStatus = 'draft',
  onConfirmarEleccion,
  hasUnsavedChanges = false,
  isConfirmingEleccion = false,
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const slots = Array.from({ length: maxIncluidos });
  const isConfirmed = requestStatus === 'confirmed';
  const listToRender = isConfirmed ? selectedList : slots;

  const adicionalesAprobados = Math.max(0, maxIncluidos - 4);
  const showControls = maxIncluidos > 4;
  const maxIndex = Math.max(0, maxIncluidos - 4);

  // Asegurar que el índice no quede fuera de rango si maxIncluidos se reduce
  useEffect(() => {
    if (currentIndex > maxIndex) {
      setCurrentIndex(maxIndex);
    }
  }, [maxIncluidos, maxIndex, currentIndex]);

  const handlePrev = () => {
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => Math.min(maxIndex, prev + 1));
  };

  return (
    <div className="selected-counter-card">
      <div className="counter-info-col">
        <h3>{isConfirmed ? 'Cócteles confirmados' : 'Cócteles seleccionados'}</h3>
        <span className="counter-value">
          {selectedList.length} de {maxIncluidos}
        </span>
        <small className="counter-explanation" style={{ fontSize: '11.5px', color: '#8c6a48', marginTop: '4px', display: 'block', fontWeight: 500 }}>
          {adicionalesAprobados > 0 
            ? `Incluye 4 cócteles base + ${adicionalesAprobados} adicionales aprobados`
            : "Todos los paquetes incluyen 4 cócteles base."}
        </small>

        {/* ================================================
            BOTÓN: CONFIRMAR ELECCIÓN
            - hasUnsavedChanges=true  → habilitado, color primario
            - hasUnsavedChanges=false + items → confirmado, verde
            - isConfirmingEleccion   → cargando, deshabilitado
        ================================================= */}
        {onConfirmarEleccion && (
          <button
            type="button"
            id="btn-confirmar-eleccion"
            onClick={hasUnsavedChanges && !isConfirmingEleccion ? onConfirmarEleccion : undefined}
            disabled={!hasUnsavedChanges || isConfirmingEleccion || selectedList.length === 0}
            style={{
              marginTop: '16px',
              padding: '9px 20px',
              borderRadius: '20px',
              border: !hasUnsavedChanges && selectedList.length > 0
                ? '1.5px solid #5e9e5e'
                : 'none',
              background: !hasUnsavedChanges && selectedList.length > 0
                ? 'transparent'
                : '#C19A82',
              color: !hasUnsavedChanges && selectedList.length > 0
                ? '#5e9e5e'
                : '#fff',
              fontFamily: 'system-ui, -apple-system, sans-serif',
              fontSize: '12px',
              fontWeight: 700,
              cursor:
                !hasUnsavedChanges || isConfirmingEleccion || selectedList.length === 0
                  ? 'default'
                  : 'pointer',
              transition: 'background 220ms, color 220ms, border-color 220ms, opacity 220ms',
              letterSpacing: '0.3px',
              opacity:
                selectedList.length === 0
                  ? 0.4
                  : !hasUnsavedChanges || isConfirmingEleccion
                  ? 0.82
                  : 1,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              whiteSpace: 'nowrap',
            }}
            aria-label="Confirmar elección de cócteles"
          >
            {isConfirmingEleccion
              ? 'Guardando…'
              : !hasUnsavedChanges && selectedList.length > 0
              ? '\u2713 Elección confirmada'
              : 'Confirmar elección'}
          </button>
        )}
      </div>
      
      <div className="counter-space-col">
        <div className="mini-cards-carousel-container" style={{ display: 'flex', alignItems: 'center', width: '100%', position: 'relative', overflow: 'hidden' }}>
          
          {showControls && (
            <button 
              onClick={handlePrev} 
              disabled={currentIndex === 0}
              className="carousel-mini-btn prev"
              style={{
                background: 'none',
                border: 'none',
                cursor: currentIndex === 0 ? 'default' : 'pointer',
                opacity: currentIndex === 0 ? 0.25 : 1,
                padding: '8px',
                color: '#C19A82',
                marginRight: '4px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
              type="button"
              aria-label="Anterior"
            >
              <ChevronLeft size={24} />
            </button>
          )}

          <div className="mini-cards-viewport" style={{ overflow: 'hidden', flex: 1, padding: '4px 0' }}>
            <div 
              className="mini-cards-wrapper" 
              style={{ 
                display: 'flex', 
                gap: '12px', 
                flexWrap: 'nowrap',
                justifyContent: 'flex-start',
                width: 'max-content',
                transform: `translateX(-${currentIndex * (120 + 12)}px)`,
                transition: 'transform 300ms ease-out'
              }}
            >
              {listToRender.map((slotItem, idx) => {
                let cardContent = null;
                if (isConfirmed) {
                  const item = slotItem;
                  cardContent = (
                    <SelectedCocktailCard
                      key={`${item.id}-${idx}`}
                      item={item}
                      idx={idx}
                      onRemove={onRemove}
                      isConfirmed={true}
                    />
                  );
                } else {
                  if (idx < selectedList.length) {
                    const item = selectedList[idx];

                    // Si el cóctel individual requiere reemplazo
                    if (item.approvalStatus === 'change_required') {
                      cardContent = (
                        <div key={`replace-${idx}`} className="mini-cocktail-card-replace">
                          <div className="replace-content">
                            <span className="replace-plus">+</span>
                            <span className="replace-label">Elige reemplazo</span>
                          </div>
                        </div>
                      );
                    } else {
                      cardContent = (
                        <SelectedCocktailCard
                          key={`${item.id}-${idx}`}
                          item={item}
                          idx={idx}
                          onRemove={onRemove}
                          isConfirmed={false}
                        />
                      );
                    }
                  } else {
                    cardContent = (
                      <div key={`empty-${idx}`} className="mini-cocktail-card-empty">
                        <div className="empty-content">
                          <span className="empty-plus">+</span>
                          <span className="empty-label">Disponible</span>
                        </div>
                      </div>
                    );
                  }
                }

                return (
                  <div key={`card-wrapper-${idx}`} style={{ flexShrink: 0 }}>
                    {cardContent}
                  </div>
                );
              })}
            </div>
          </div>

          {showControls && (
            <button 
              onClick={handleNext} 
              disabled={currentIndex >= maxIndex}
              className="carousel-mini-btn next"
              style={{
                background: 'none',
                border: 'none',
                cursor: currentIndex >= maxIndex ? 'default' : 'pointer',
                opacity: currentIndex >= maxIndex ? 0.25 : 1,
                padding: '8px',
                color: '#C19A82',
                marginLeft: '4px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
              type="button"
              aria-label="Siguiente"
            >
              <ChevronRight size={24} />
            </button>
          )}

        </div>
      </div>
    </div>
  );
}
