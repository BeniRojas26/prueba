import { useState, useEffect } from 'react';
import { CheckCircle, Loader2 } from 'lucide-react';
import './ConfirmationModal.css';

export default function ConfirmationModal({ item, isOpen, onClose, onConfirm, onConfirmSuccess }) {
  const [status, setStatus] = useState('idle'); // 'idle', 'success'
  const [isSubmitting, setIsSubmitting] = useState(false); // controla el estado LOADING dentro del modal

  // Resetear estados al abrir el modal
  useEffect(() => {
    if (isOpen) {
      setStatus('idle');
      setIsSubmitting(false);
    }
  }, [isOpen]);

  // Listener para la tecla ESC
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        // Solo permite cerrar con ESC si estamos en IDLE (sin estar cargando)
        if (status === 'idle' && !isSubmitting) {
          onClose();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, status, isSubmitting, onClose]);

  if (!isOpen) return null;

  const handleConfirm = async () => {
    setIsSubmitting(true);
    try {
      if (onConfirm) {
        await onConfirm(item);
      }
      setStatus('success');
      if (onConfirmSuccess) {
        onConfirmSuccess(item);
      }
    } catch (error) {
      console.error('Error en confirmación de solicitud:', error);
      setIsSubmitting(false);
      return;
    }
  };

  const handleOverlayClick = () => {
    // Solo permite cerrar haciendo clic fuera si estamos en IDLE (sin estar cargando)
    if (status === 'idle' && !isSubmitting) {
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        
        {status === 'idle' && (
          <>
            <h3 className="modal-title">Confirmar Solicitud de Cambio</h3>
            
            {/* Imagen Grande */}
            <div className="modal-hero-wrapper">
              <img src={item.imagen} alt={item.nombre} className="modal-hero-image" />
            </div>

            <div className="modal-body-content">
              {/* Título Destacado */}
              <h4 className="modal-furniture-name">{item.nombre}</h4>
              
              <div className="modal-meta-grid">
                {/* Disponibilidad */}
                <div className="modal-meta-item">
                  <span className="meta-label">Disponibilidad</span>
                  <span className="meta-value status-badge">{item.disponibilidad}</span>
                </div>
                {/* Costo Adicional */}
                <div className="modal-meta-item">
                  <span className="meta-label">Costo Adicional</span>
                  <span className="meta-value cost-highlight">
                    {item.precioExtra > 0 
                      ? `$${item.precioExtra.toLocaleString()} MXN` 
                      : 'Sin costo adicional (Incluido)'}
                  </span>
                </div>
              </div>

              {/* Sección IMPORTANTE */}
              <div className="modal-important-section">
                <span className="important-tag">IMPORTANTE</span>
                <p>Se enviará una solicitud de cambio para la revisión de tu asesor. Los cambios están sujetos a aprobación.</p>
              </div>
            </div>

            {/* Acciones */}
            <div className="modal-actions-row">
              {!isSubmitting && (
                <button className="btn-modal-cancel" onClick={onClose}>
                  Cancelar
                </button>
              )}
              <button 
                className="btn-modal-confirm" 
                onClick={handleConfirm}
                disabled={isSubmitting}
                style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                {isSubmitting && <Loader2 size={14} className="spinner-icon animate-spin" />}
                {isSubmitting ? 'Solicitando...' : 'Solicitar cambio'}
              </button>
            </div>
          </>
        )}

        {status === 'success' && (
          <div className="modal-success-panel">
            <div className="success-icon-wrapper">
              <CheckCircle size={56} className="success-icon-gold" />
            </div>
            
            <h3 className="success-title">Solicitud Enviada</h3>
            
            <p className="success-message">
              La solicitud para cambiar tu mobiliario actual por <strong>{item.nombre}</strong> ha sido registrada con éxito.
            </p>

            <div className="success-advisor-info">
              <p>Tu asesor de eventos revisará los detalles y se pondrá en contacto contigo a la brevedad para finalizar el cambio.</p>
            </div>

            <button className="btn-modal-accept" onClick={onClose}>
              Aceptar
            </button>
          </div>
        )}

      </div>
    </div>
  );
}

