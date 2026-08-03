import React, { useState, useEffect } from 'react';
import { X, Filter } from 'lucide-react';

export default function FilterModal({ 
  isOpen, 
  onClose, 
  onApply, 
  onClear, 
  currentFilters,
  availableBases = [],
  availableFlavors = []
}) {
  const [localTipo, setLocalTipo] = useState('todos');
  const [localBases, setLocalBases] = useState([]);
  const [localFlavors, setLocalFlavors] = useState([]);

  // Sync with currentFilters when modal opens
  useEffect(() => {
    if (isOpen && currentFilters) {
      setLocalTipo(currentFilters.tipo || 'todos');
      setLocalBases(currentFilters.bases || []);
      setLocalFlavors(currentFilters.sabores || []);
    }
  }, [isOpen, currentFilters]);

  if (!isOpen) return null;

  const handleBaseToggle = (base) => {
    setLocalBases(prev => 
      prev.includes(base) ? prev.filter(b => b !== base) : [...prev, base]
    );
  };

  const handleFlavorToggle = (flavor) => {
    setLocalFlavors(prev => 
      prev.includes(flavor) ? prev.filter(f => f !== flavor) : [...prev, flavor]
    );
  };

  const handleApply = () => {
    onApply({
      tipo: localTipo,
      bases: localBases,
      sabores: localFlavors
    });
    onClose();
  };

  const handleClear = () => {
    setLocalTipo('todos');
    setLocalBases([]);
    setLocalFlavors([]);
    onClear();
    onClose();
  };

  return (
    <div className="filter-modal-overlay">
      <style>{`
        .filter-modal-overlay {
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
        .filter-modal-content {
          background-color: #FFFFFF;
          border: 1px solid #E2D7C7;
          border-radius: 16px;
          width: 440px;
          padding: 24px;
          box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15);
          position: relative;
          display: flex;
          flex-direction: column;
          gap: 20px;
          animation: scaleUp 250ms cubic-bezier(0.25, 1, 0.5, 1);
        }
        .filter-modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid #F0E6D8;
          padding-bottom: 12px;
        }
        .filter-modal-header h3 {
          font-family: 'Georgia', serif;
          font-size: 18px;
          margin: 0;
          color: #222222;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .filter-icon {
          color: #C19A82;
        }
        .close-filter-btn {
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
        .close-filter-btn:hover {
          background-color: #FAF6F0;
          color: #222222;
        }
        .filter-modal-body {
          display: flex;
          flex-direction: column;
          gap: 16px;
          text-align: left;
          max-height: 380px;
          overflow-y: auto;
          padding-right: 4px;
        }
        .filter-section-title {
          font-family: 'Montserrat', sans-serif;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: #C19A82;
          margin-bottom: 8px;
        }
        .filter-options-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }
        .filter-checkbox-label {
          display: flex;
          align-items: center;
          gap: 8px;
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 13px;
          color: #222222;
          cursor: pointer;
          user-select: none;
        }
        .filter-radio-group {
          display: flex;
          gap: 16px;
        }
        .filter-modal-footer {
          display: flex;
          gap: 12px;
          justify-content: space-between;
          margin-top: 8px;
          border-top: 1px solid #F0E6D8;
          padding-top: 16px;
        }
        .btn-filter-clear {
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
        .btn-filter-clear:hover {
          background-color: #FAF6F0;
          color: #222222;
        }
        .btn-filter-apply {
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
        .btn-filter-apply:hover {
          background-color: #B28B73;
        }
      `}</style>
      
      <div className="filter-modal-content">
        <div className="filter-modal-header">
          <h3>
            <Filter size={18} className="filter-icon" />
            Filtros de Catálogo
          </h3>
          <button className="close-filter-btn" onClick={onClose}>
            <X size={16} />
          </button>
        </div>
        
        <div className="filter-modal-body">
          {/* TIPO DE BEBIDA */}
          <div>
            <div className="filter-section-title">Tipo de Bebida</div>
            <div className="filter-radio-group">
              <label className="filter-checkbox-label">
                <input 
                  type="radio" 
                  name="tipoBebida" 
                  value="todos"
                  checked={localTipo === 'todos'}
                  onChange={() => setLocalTipo('todos')}
                /> Todos
              </label>
              <label className="filter-checkbox-label">
                <input 
                  type="radio" 
                  name="tipoBebida" 
                  value="conAlcohol"
                  checked={localTipo === 'conAlcohol'}
                  onChange={() => setLocalTipo('conAlcohol')}
                /> Con alcohol
              </label>
              <label className="filter-checkbox-label">
                <input 
                  type="radio" 
                  name="tipoBebida" 
                  value="sinAlcohol"
                  checked={localTipo === 'sinAlcohol'}
                  onChange={() => setLocalTipo('sinAlcohol')}
                /> Sin alcohol
              </label>
            </div>
          </div>

          {/* BASE / INGREDIENTE PRINCIPAL */}
          {availableBases.length > 0 && (
            <div>
              <div className="filter-section-title">Base / Ingrediente Principal</div>
              <div className="filter-options-grid">
                {availableBases.map((base) => (
                  <label key={base} className="filter-checkbox-label">
                    <input 
                      type="checkbox" 
                      checked={localBases.includes(base)}
                      onChange={() => handleBaseToggle(base)}
                    /> {base}
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* SABORES */}
          {availableFlavors.length > 0 && (
            <div>
              <div className="filter-section-title">Sabores</div>
              <div className="filter-options-grid">
                {availableFlavors.map((flavor) => (
                  <label key={flavor} className="filter-checkbox-label">
                    <input 
                      type="checkbox" 
                      checked={localFlavors.includes(flavor)}
                      onChange={() => handleFlavorToggle(flavor)}
                    /> {flavor}
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>
        
        <div className="filter-modal-footer">
          <button className="btn-filter-clear" onClick={handleClear}>
            Limpiar filtros
          </button>
          <button className="btn-filter-apply" onClick={handleApply}>
            Aplicar filtros
          </button>
        </div>
      </div>
    </div>
  );
}
