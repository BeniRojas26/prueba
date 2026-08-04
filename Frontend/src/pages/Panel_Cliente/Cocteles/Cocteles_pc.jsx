import React, { useState } from 'react';
import { Save, Filter, Send, Clock, CheckCircle } from 'lucide-react';
import HeaderSection from './components/HeaderSection';
import SelectedCounter from './components/SelectedCounter';
import IncludedCarousel from './components/IncludedCarousel';
import FlavorModal from './components/FlavorModal';
import FilterModal from './components/FilterModal';
import PremiumModal from './components/PremiumModal';
import AdditionalSummary from './components/AdditionalSummary';
import ConfirmSaveModal from './components/ConfirmSaveModal';
import RequestStatusCard from './components/RequestStatusCard';
import HistoryModal from './components/HistoryModal';
import EmptyPremiumMessage from './components/EmptyPremiumMessage';
import PackageChangeModal from './components/PackageChangeModal';
import { cocteles } from './data/cocteles';
import './Cocteles_pc.css';

// Función auxiliar para normalizar el ingrediente base
const getBaseFromIngredient = (ingredient) => {
  const lower = ingredient.toLowerCase();
  if (lower.includes('ron')) return 'Ron';
  if (lower.includes('tequila')) return 'Tequila';
  if (lower.includes('ginebra') || lower.includes('gin')) return 'Ginebra';
  if (lower.includes('licor 43')) return 'Licor 43';
  if (lower.includes('menta')) return 'Menta';
  return ingredient;
};

export default function Cocteles() {
  // TEMPORAL: reemplazar por paquete contratado obtenido del backend
  const paqueteActual = 'basico';

  // TODO BACKEND:
  // selectedList deberá obtenerse posteriormente desde la selección guardada del evento.
  const [selectedList, setSelectedList] = useState([]);
  const [activeCocktail, setActiveCocktail] = useState(null);
  const [activePremiumCocktail, setActivePremiumCocktail] = useState(null);
  const [flavorModalOpen, setFlavorModalOpen] = useState(false);
  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [premiumModalOpen, setPremiumModalOpen] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [notification, setNotification] = useState(null);
  const [packageChangeRequested, setPackageChangeRequested] = useState(false);
  const [packageChangeModalOpen, setPackageChangeModalOpen] = useState(false);

  // Estados de flujo (Fase 9)
  // TEMPORAL: Para pruebas de desarrollo, cambiar el estado inicial aquí a:
  // 'draft' | 'pending' | 'changes_required' | 'confirmed'
  const [requestStatus, setRequestStatus] = useState('draft');
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [originalSelectionsCopy, setOriginalSelectionsCopy] = useState([]);
  const [historyLog, setHistoryLog] = useState([
    {
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      title: 'Selección creada',
      desc: 'Se inició el borrador de selección de cócteles.'
    }
  ]);

  // Estado para los filtros activos
  const [activeFilters, setActiveFilters] = useState({
    tipo: 'todos',
    bases: [],
    sabores: []
  });

  // Clasificación de límites de paquete
  const getMaxIncluidos = (pkg) => {
    switch (pkg) {
      case 'basico': return 4;
      case 'medium': return 6;
      case 'premium': return 8;
      case 'diamante': return cocteles.length;
      default: return 4;
    }
  };

  const maxIncluidos = getMaxIncluidos(paqueteActual);

  // Separar los cócteles incluidos y no incluidos según el paquete contratado
  const coctelesIncluidos = cocteles.filter(c => c.paquetesIncluidos.includes(paqueteActual));
  const coctelesNoIncluidos = cocteles.filter(c => !c.paquetesIncluidos.includes(paqueteActual));

  // Opciones disponibles de bases alcohólicas oficiales y sabores generados dinámicamente
  const availableBases = [
    "Tequila",
    "Ginebra",
    "Ron",
    "Mezcal",
    "Whisky",
    "Vodka"
  ];
  const availableFlavors = Array.from(
    new Set(cocteles.flatMap(c => c.sabores || []))
  );

  // Filtrado de la selección del segundo carrusel (No incluidos)
  const coctelesNoIncluidosFiltrados = coctelesNoIncluidos.filter(c => {
    // 1. Filtro Tipo
    if (activeFilters.tipo === 'conAlcohol' && !c.alcohol) return false;
    if (activeFilters.tipo === 'sinAlcohol' && c.alcohol) return false;
    
    // 2. Filtro Bases (comprobación por base alcohólica explícita)
    if (activeFilters.bases.length > 0) {
      if (!c.baseAlcoholica || !activeFilters.bases.includes(c.baseAlcoholica)) return false;
    }
    
    // 3. Filtro Sabores
    if (activeFilters.sabores.length > 0) {
      if (!c.sabores) return false;
      const hasMatchingFlavor = c.sabores.some(f => activeFilters.sabores.includes(f));
      if (!hasMatchingFlavor) return false;
    }
    
    return true;
  });

  // Contador de filtros activos
  const activeFiltersCount = 
    (activeFilters.tipo !== 'todos' ? 1 : 0) + 
    activeFilters.bases.length + 
    activeFilters.sabores.length;

  // Sumatoria local de costos adicionales (excluyendo cócteles con cambio requerido ya que están liberados)
  const totalAdicional = selectedList.reduce(
    (acc, item) => (item.esAdicional && item.approvalStatus !== 'change_required' ? acc + item.precioAdicional : acc),
    0
  );

  const showNotification = (msg, type = 'info') => {
    setNotification({ text: msg, type });
    setTimeout(() => {
      setNotification(null);
    }, 3500);
  };

  const addHistoryLog = (title, desc) => {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setHistoryLog(prev => [{ timestamp: time, title, desc }, ...prev]);
  };

  const isSelectionLocked = requestStatus === 'pending' || requestStatus === 'confirmed';

  // Lógica de adición o reemplazo de cóctel
  const addOrReplaceCocktail = (newCocktail) => {
    const rejectedIdx = selectedList.findIndex(c => c.approvalStatus === 'change_required');
    
    if (rejectedIdx !== -1) {
      const oldCocktail = selectedList[rejectedIdx];
      setSelectedList(prev => {
        const copy = [...prev];
        copy[rejectedIdx] = { ...newCocktail, approvalStatus: 'draft' };
        return copy;
      });
      const logMsg = `"${oldCocktail.nombre}" fue reemplazado por "${newCocktail.nombre}"`;
      addHistoryLog("Cóctel reemplazado", logMsg);
      showNotification(logMsg, 'success');
    } else {
      setSelectedList(prev => [...prev, { ...newCocktail, approvalStatus: 'draft' }]);
      showNotification(`"${newCocktail.nombre}" agregado correctamente.`, 'success');
    }
  };

  const handleSelectCocktail = (cocktail) => {
    // Si la selección está bloqueada
    if (isSelectionLocked) {
      if (requestStatus === 'confirmed') return; // Evitar mostrar Toast si simplemente está consultando
      showNotification(
        requestStatus === 'pending'
          ? "Tu selección está en revisión y no puede modificarse."
          : "Tu selección ya está confirmada y no puede modificarse.",
        "info"
      );
      return;
    }

    const hasRejectedItem = selectedList.some(c => c.approvalStatus === 'change_required');

    if (requestStatus === 'changes_required' && !hasRejectedItem) {
      showNotification("Ya reemplazaste el cóctel. Envía el cambio para continuar.", "warning");
      return;
    }

    const isAlreadySelected = selectedList.some(item => item.id === cocktail.id && item.approvalStatus !== 'change_required');
    if (isAlreadySelected) {
      showNotification(`El cóctel "${cocktail.nombre}" ya fue agregado a tu selección.`, 'warning');
      return;
    }

    // Si ya completó los slots y no hay ningún slot rechazado esperando cambio
    if (selectedList.length >= maxIncluidos && !hasRejectedItem) {
      showNotification("Ya seleccionaste el máximo de cócteles permitidos para tu paquete.", "error");
      return;
    }

    if (cocktail.requiereSabor) {
      setActiveCocktail(cocktail);
      setFlavorModalOpen(true);
    } else {
      const emoji = cocktail.nombre.toLowerCase().includes('mojito') ? '🍹' :
                    cocktail.nombre.toLowerCase().includes('margarita') ? '🍸' :
                    cocktail.nombre.toLowerCase().includes('piña') ? '🍍' :
                    cocktail.nombre.toLowerCase().includes('gin') ? '🥤' : '☕';
      
      addOrReplaceCocktail({ ...cocktail, emoji });
    }
  };

  // Abre el PremiumModal para cócteles adicionales fuera del paquete
  const handleSelectOutOfPackage = (cocktail) => {
    if (isSelectionLocked) {
      if (requestStatus === 'confirmed') return; // Evitar mostrar Toast si simplemente está consultando
      showNotification(
        requestStatus === 'pending'
          ? "Tu selección está en revisión y no puede modificarse."
          : "Tu selección ya está confirmada y no puede modificarse.",
        "info"
      );
      return;
    }

    const hasRejectedItem = selectedList.some(c => c.approvalStatus === 'change_required');

    if (requestStatus === 'changes_required' && !hasRejectedItem) {
      showNotification("Ya reemplazaste el cóctel. Envía el cambio para continuar.", "warning");
      return;
    }

    const isAlreadySelected = selectedList.some(item => item.id === cocktail.id && item.approvalStatus !== 'change_required');
    if (isAlreadySelected) {
      showNotification(`El cóctel "${cocktail.nombre}" ya fue agregado a tu selección.`, 'warning');
      return;
    }

    setActivePremiumCocktail(cocktail);
    setPremiumModalOpen(true);
  };

  // Callback de confirmación al presionar "Agregar este cóctel por $X MXN" en PremiumModal
  const handleAddPremiumAdditional = (cocktail) => {
    setPremiumModalOpen(false);

    if (cocktail.requiereSabor) {
      // Configuramos el cóctel activo con las banderas de adicional para transferirlas al FlavorModal
      setActiveCocktail({
        ...cocktail,
        esAdicional: true,
        precioAdicional: cocktail.precioAdicional
      });
      setFlavorModalOpen(true);
    } else {
      const emoji = cocktail.nombre.toLowerCase().includes('mojito') ? '🍹' :
                    cocktail.nombre.toLowerCase().includes('margarita') ? '🍸' :
                    cocktail.nombre.toLowerCase().includes('piña') ? '🍍' :
                    cocktail.nombre.toLowerCase().includes('gin') ? '🥤' : '☕';

      addOrReplaceCocktail({
        ...cocktail,
        esAdicional: true,
        precioAdicional: cocktail.precioAdicional,
        emoji
      });
    }
    setActivePremiumCocktail(null);
  };

  const handleConfirmFlavor = (flavor) => {
    if (activeCocktail) {
      const emoji = activeCocktail.nombre.toLowerCase().includes('mojito') ? '🍹' :
                    activeCocktail.nombre.toLowerCase().includes('margarita') ? '🍸' :
                    activeCocktail.nombre.toLowerCase().includes('piña') ? '🍍' :
                    activeCocktail.nombre.toLowerCase().includes('gin') ? '🥤' : '☕';

      addOrReplaceCocktail({ ...activeCocktail, sabor: flavor, emoji });
      setActiveCocktail(null);
    }
  };

  const handleRemoveCocktail = (index) => {
    if (isSelectionLocked) return;
    const removedItem = selectedList[index];
    setSelectedList(prev => prev.filter((_, idx) => idx !== index));
    showNotification(`"${removedItem.nombre}" eliminado de tu selección.`, 'info');
  };

  const handleSaveSelection = () => {
    setSelectedList(prev => prev.map(c => ({ ...c, approvalStatus: 'pending' })));
    setRequestStatus('pending');
    setOriginalSelectionsCopy(selectedList);

    addHistoryLog("Selección enviada", "La selección de cócteles fue enviada para revisión del equipo.");
    showNotification("Tu selección fue enviada correctamente.", "success");
  };

  const handleSendChange = () => {
    setSelectedList(prev => prev.map(c => c.approvalStatus === 'draft' ? { ...c, approvalStatus: 'pending' } : c));
    setRequestStatus('pending');

    addHistoryLog("Cambio enviado", "El cóctel de reemplazo fue enviado para una nueva revisión.");
    showNotification("Tu cambio fue enviado para revisión.", "success");
  };

  const handleSaveClick = () => {
    if (totalAdicional > 0) {
      setConfirmModalOpen(true);
    } else {
      handleSaveSelection();
    }
  };

  const handleApplyFilters = (filters) => {
    setActiveFilters(filters);
    showNotification("Filtros aplicados.", "success");
  };

  const handleClearFilters = () => {
    setActiveFilters({
      tipo: 'todos',
      bases: [],
      sabores: []
    });
    showNotification("Filtros limpiados.", "info");
  };

  const isSelectionComplete = selectedList.length === maxIncluidos;
  const isDiamante = paqueteActual === 'diamante';

  // Determinar si debemos mostrar el botón de "Enviar cambio" en lugar de "Guardar cambios"
  const hasPendingReplacedItem = requestStatus === 'changes_required' && selectedList.some(c => c.approvalStatus === 'draft');

  // Conteo de elementos aprobados
  const approvedCount = selectedList.filter(c => c.approvalStatus === 'approved').length;

  return (
    <div className="cocteles-container">
      {/* Notificación Toast Flotante */}
      {notification && (
        <div className={`toast-notification toast-${notification.type}`}>
          <span>{notification.text}</span>
        </div>
      )}

      {/* 1. Header */}
      <HeaderSection />

      {/* Tarjeta de estado de solicitud (Fase 9) */}
      {requestStatus !== 'draft' && (
        <RequestStatusCard 
          status={requestStatus}
          approvedCount={approvedCount}
          totalCount={selectedList.length}
          onOpenHistory={() => setHistoryModalOpen(true)}
        />
      )}
      
      {/* 2. Contador de selección */}
      <SelectedCounter 
        selectedList={selectedList} 
        maxIncluidos={maxIncluidos} 
        onRemove={handleRemoveCocktail}
        requestStatus={requestStatus}
      />
      
      {/* 3. Carrusel superior (Incluidos) */}
      <div className="catalogo-section">
        <h2 className="catalogo-title">
          {requestStatus === 'confirmed' 
            ? '¡Tu selección está confirmada!' 
            : requestStatus === 'pending' 
              ? '¡Tu selección está en revisión!' 
              : '¡Personaliza tu barra!'}
        </h2>
        <p className="catalogo-subtitle">
          {requestStatus === 'confirmed'
            ? 'Estos son los cócteles confirmados de tu paquete.'
            : 'Elige los cócteles que más te agraden de las opciones incluidas en tu paquete contratado.'}
        </p>
        <IncludedCarousel 
          coctelesList={coctelesIncluidos}
          onSelectCocktail={handleSelectCocktail} 
          selectedList={selectedList} 
        />
      </div>

      {/* Segundo carrusel (No incluidos / Fuera de tu paquete) */}
      <div className="catalogo-section" style={{ marginTop: '24px' }}>
        <h2 className="catalogo-title">¿Buscas más opciones?</h2>
        <p className="catalogo-subtitle">
          Explora nuestra selección completa de cócteles
        </p>
        {requestStatus === 'confirmed' && (
          <p className="catalogo-confirmed-advisor-notice" style={{
            fontFamily: 'system-ui, -apple-system, sans-serif',
            fontSize: '12.5px',
            color: '#C19A82',
            fontWeight: '600',
            margin: '6px 0 0 0',
            fontStyle: 'italic',
            textAlign: 'center'
          }}>
            Tu selección ya fue confirmada. Si necesitas realizar un cambio, comunícate con tu asesor BarFest.
          </p>
        )}
        
        {/* Ocultar filtros si es Diamante */}
        {!isDiamante && (
          <div className="filter-actions-row">
            <button 
              className={`btn-filter-trigger ${activeFiltersCount > 0 ? 'active' : ''}`}
              onClick={() => setFilterModalOpen(true)}
              style={{
                borderColor: activeFiltersCount > 0 ? '#C19A82' : '#E2D7C7',
                backgroundColor: activeFiltersCount > 0 ? '#FAF6F0' : '#FFFFFF',
                fontWeight: activeFiltersCount > 0 ? '700' : '600'
              }}
            >
              <Filter size={14} />
              <span>
                Filtros {activeFiltersCount > 0 ? `(${activeFiltersCount})` : ''}
              </span>
            </button>
          </div>
        )}

        {isDiamante ? (
          <EmptyPremiumMessage />
        ) : coctelesNoIncluidosFiltrados.length > 0 ? (
          <IncludedCarousel 
            coctelesList={coctelesNoIncluidosFiltrados}
            onSelectCocktail={handleSelectOutOfPackage} 
            selectedList={selectedList}
            isOutOfPackage={true}
          />
        ) : (
          <div className="no-filter-results-container">
            <style>{`
              .no-filter-results-container {
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                padding: 40px 24px;
                border: 1px dashed #E2D7C7;
                border-radius: 16px;
                background-color: #FAF8F5;
                text-align: center;
                gap: 12px;
                max-width: 480px;
                margin: 24px auto;
                box-shadow: 0 4px 20px rgba(0, 0, 0, 0.02);
                animation: scaleIn 250ms ease-out;
              }
              .no-results-title {
                font-family: 'Georgia', serif;
                font-size: 16px;
                font-weight: bold;
                color: #222222;
                margin: 0;
              }
              .no-results-text {
                font-family: system-ui, -apple-system, sans-serif;
                font-size: 13px;
                color: #666666;
                margin: 0;
              }
              .btn-clear-results {
                background-color: #C19A82 !important;
                color: #FFFFFF !important;
                border: none !important;
                border-radius: 20px !important;
                padding: 8px 20px !important;
                font-family: system-ui, -apple-system, sans-serif !important;
                font-size: 12px !important;
                font-weight: 600 !important;
                cursor: pointer !important;
                box-shadow: 0 4px 10px rgba(193, 154, 130, 0.2) !important;
                transition: all 200ms ease !important;
                margin-top: 8px;
              }
              .btn-clear-results:hover {
                background-color: #B28B73 !important;
                transform: translateY(-1px) !important;
              }
            `}</style>
            <h3 className="no-results-title">No encontramos cócteles con estos filtros.</h3>
            <p className="no-results-text">Prueba modificando o limpiando los filtros.</p>
            <button className="btn-clear-results" onClick={handleClearFilters}>
              Limpiar filtros
            </button>
          </div>
        )}
      </div>

      {/* Resumen de adicionales (Fase 8) */}
      <AdditionalSummary selectedList={selectedList} totalAdicional={totalAdicional} requestStatus={requestStatus} />

      {/* Indicador de cambio de paquete solicitado (Fase 11) */}
      {packageChangeRequested && (
        <div className="package-change-status-card">
          <style>{`
            .package-change-status-card {
              display: flex;
              align-items: center;
              gap: 12px;
              background-color: #FAF8F5;
              border: 1px solid #E2D7C7;
              border-radius: 12px;
              padding: 12px 18px;
              max-width: 480px;
              margin: 16px auto;
              box-shadow: 0 4px 15px rgba(0, 0, 0, 0.02);
              text-align: left;
            }
            .status-card-icon-col {
              color: #C19A82;
              display: flex;
              align-items: center;
              justify-content: center;
            }
            .status-card-text-col {
              display: flex;
              flex-direction: column;
              gap: 2px;
            }
            .status-card-title {
              font-family: 'Montserrat', sans-serif;
              font-size: 12px;
              font-weight: 700;
              color: #222222;
              text-transform: uppercase;
              margin: 0;
            }
            .status-card-desc {
              font-family: system-ui, -apple-system, sans-serif;
              font-size: 11px;
              color: #666666;
              margin: 0;
            }
          `}</style>
          <div className="status-card-icon-col">
            <Clock size={20} />
          </div>
          <div className="status-card-text-col">
            <h5 className="status-card-title">Solicitud de cambio de paquete enviada</h5>
            <p className="status-card-desc">Pendiente de atención por tu asesor BarFest</p>
          </div>
        </div>
      )}

      {/* 4. Botón Guardar cambios / Enviar cambio */}
      {requestStatus !== 'confirmed' && (
        <div className="catalogo-actions">
          {hasPendingReplacedItem ? (
            <button 
              className="btn-save-3d btn-send-change"
              onClick={handleSendChange}
            >
              <Send size={16} />
              <span>Enviar cambio</span>
            </button>
          ) : (
            requestStatus === 'draft' && (
              <button 
                className="btn-save-3d" 
                disabled={!isSelectionComplete}
                onClick={handleSaveClick}
                style={{ 
                  cursor: isSelectionComplete ? 'pointer' : 'not-allowed', 
                  opacity: isSelectionComplete ? 1 : 0.6 
                }}
              >
                <Save size={16} />
                <span>Guardar cambios</span>
              </button>
            )
          )}
        </div>
      )}

      {/* Indicador de confirmación definitivo (Fase 12) */}
      {requestStatus === 'confirmed' && (
        <div className="confirmed-indicator-row" style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 8,
          margin: '24px auto 0 auto',
          padding: '12px 24px',
          backgroundColor: '#FAF8F5',
          border: '1px solid #E2D7C7',
          borderRadius: '30px',
          width: 'fit-content'
        }}>
          <CheckCircle size={16} style={{ color: '#C19A82' }} />
          <span style={{
            fontFamily: 'Montserrat',
            fontSize: '12px',
            fontWeight: '700',
            color: '#222222',
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
          }}>
            Selección confirmada por BarFest
          </span>
        </div>
      )}

      {/* Modal de selección de sabores */}
      <FlavorModal 
        isOpen={flavorModalOpen}
        onClose={() => {
          setFlavorModalOpen(false);
          setActiveCocktail(null);
        }}
        onConfirm={handleConfirmFlavor}
        cocktail={activeCocktail}
      />

      {/* Modal de filtros */}
      <FilterModal 
        isOpen={filterModalOpen}
        onClose={() => setFilterModalOpen(false)}
        onApply={handleApplyFilters}
        onClear={handleClearFilters}
        currentFilters={activeFilters}
        availableBases={availableBases}
        availableFlavors={availableFlavors}
      />

      {/* Modal Premium (Opción Adicional) */}
      <PremiumModal 
        isOpen={premiumModalOpen}
        onClose={() => {
          setPremiumModalOpen(false);
          setActivePremiumCocktail(null);
        }}
        cocktail={activePremiumCocktail}
        isLimitReached={selectedList.length >= maxIncluidos}
        packageChangeRequested={packageChangeRequested}
        onUpgradePackage={() => {
          setPremiumModalOpen(false);
          setPackageChangeModalOpen(true);
        }}
        onAddAdditional={() => handleAddPremiumAdditional(activePremiumCocktail)}
      />

      {/* Modal de Confirmación de Selección con adicionales */}
      <ConfirmSaveModal 
        isOpen={confirmModalOpen}
        onClose={() => setConfirmModalOpen(false)}
        onConfirm={() => {
          setConfirmModalOpen(false);
          handleSaveSelection();
        }}
        totalCount={selectedList.length}
        additionalCount={selectedList.filter(item => item.esAdicional).length}
        totalAdicional={totalAdicional}
      />

      {/* Modal de Historial */}
      <HistoryModal 
        isOpen={historyModalOpen}
        onClose={() => setHistoryModalOpen(false)}
        historyLog={historyLog}
      />

      {/* Modal de Solicitud de Cambio de Paquete */}
      <PackageChangeModal
        isOpen={packageChangeModalOpen}
        onClose={() => {
          setPackageChangeModalOpen(false);
          setActivePremiumCocktail(null);
        }}
        onConfirm={() => {
          // TODO BACKEND:
          // Crear solicitud de cambio de paquete asociada
          // al evento y al asesor BarFest asignado.
          setPackageChangeRequested(true);
          showNotification("Solicitud enviada. Tu asesor BarFest dará seguimiento al cambio de paquete.", "success");
        }}
      />
    </div>
  );
}
