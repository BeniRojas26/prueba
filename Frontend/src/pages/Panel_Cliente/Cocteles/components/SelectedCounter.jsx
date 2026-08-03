import React from 'react';
import SelectedCocktailCard from './SelectedCocktailCard';

export default function SelectedCounter({ selectedList = [], maxIncluidos = 4, onRemove, requestStatus = 'draft' }) {
  const slots = Array.from({ length: maxIncluidos });
  const isConfirmed = requestStatus === 'confirmed';
  const listToRender = isConfirmed ? selectedList : slots;

  return (
    <div className="selected-counter-card">
      <div className="counter-info-col">
        <h3>{isConfirmed ? 'Cócteles confirmados' : 'Cócteles seleccionados'}</h3>
        <span className="counter-value">
          {selectedList.length} de {maxIncluidos}
        </span>
      </div>
      
      <div className="counter-space-col">
        <div className="mini-cards-wrapper">
          {listToRender.map((slotItem, idx) => {
            if (isConfirmed) {
              const item = slotItem;
              return (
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
                  return (
                    <div key={`replace-${idx}`} className="mini-cocktail-card-replace">
                      <div className="replace-content">
                        <span className="replace-plus">+</span>
                        <span className="replace-label">Elige reemplazo</span>
                      </div>
                    </div>
                  );
                }

                return (
                  <SelectedCocktailCard
                    key={`${item.id}-${idx}`}
                    item={item}
                    idx={idx}
                    onRemove={onRemove}
                    isConfirmed={false}
                  />
                );
              } else {
                return (
                  <div key={`empty-${idx}`} className="mini-cocktail-card-empty">
                    <div className="empty-content">
                      <span className="empty-plus">+</span>
                      <span className="empty-label">Disponible</span>
                    </div>
                  </div>
                );
              }
            }
          })}
        </div>
      </div>
    </div>
  );
}
