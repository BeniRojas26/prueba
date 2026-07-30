import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Wallet, Calendar } from 'lucide-react';
import { PAYMENT_STATUS } from '../../../../constants/paymentStatus';
import { getPaymentSummaryConfig } from './paymentHelpers';
import './DashboardPaymentSummary.css';

export default function DashboardPaymentSummary({ status = PAYMENT_STATUS.ANTICIPO_PENDIENTE, paymentSummary }) {
  const navigate = useNavigate();

  // TODO:
  // Obtener desde:
  // GET /pagos/resumen
  //
  // El backend enviará:
  // {
  //    totalEvento,
  //    totalPagado,
  //    totalRestante,
  //    proximoPago,
  //    fechaProximoPago,
  //    paymentStatus
  // }
  //
  // El componente se actualizará automáticamente sin modificar el JSX.

  // Datos de fallback dinámicos basados en status
  const fallbackSummary = {
    totalEvento: 85500,
    totalPagado: status === PAYMENT_STATUS.NO_ANTICIPO ? 0 : (status === PAYMENT_STATUS.PAGADO_COMPLETO ? 85500 : 42750),
    totalRestante: status === PAYMENT_STATUS.NO_ANTICIPO ? 85500 : (status === PAYMENT_STATUS.PAGADO_COMPLETO ? 0 : 42750),
    proximoPago: status === PAYMENT_STATUS.NO_ANTICIPO ? 42750 : (status === PAYMENT_STATUS.PAGADO_COMPLETO ? 0 : 21375),
    fechaProximoPago: "6 de Marzo, 2026",
    paymentStatus: status
  };

  const summary = paymentSummary || fallbackSummary;

  const {
    buttonText,
    buttonCssClass,
    buttonDisabled,
    progressPercent,
    showNextPayment,
    buttonIcon
  } = getPaymentSummaryConfig(summary);

  // Formateador de moneda institucional
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN'
    }).format(val);
  };

  const handleAction = () => {
    if (!buttonDisabled) {
      // Reutiliza la ruta oficial registrada en AppRouter.jsx del Panel Cliente
      navigate("/cliente/pagos");
    }
  };

  return (
    <div className="dashboard-card dashboard-payment-summary-card">
      <h3 className="dashboard-card-section-title">Resumen de Pago</h3>
      
      {/* Caja de Total */}
      <div className="dashboard-payment-total-box">
        <div className="dashboard-payment-icon-wrapper">
          <Wallet size={20} />
        </div>
        <div className="dashboard-payment-total-info">
          <span className="dashboard-payment-total-label">Total del evento</span>
          <strong className="dashboard-payment-total-amount">{formatCurrency(summary.totalEvento)}</strong>
        </div>
      </div>

      {/* Barra de Progreso */}
      <div className="dashboard-payment-progress-container">
        <div className="dashboard-payment-progress-labels">
          <span>Pagado</span>
          <span>{formatCurrency(summary.totalPagado)}</span>
        </div>
        <div className="dashboard-progress-bar-track">
          <div className="dashboard-progress-bar-fill" style={{ width: progressPercent }}></div>
        </div>
        <div className="dashboard-payment-progress-labels dashboard-remaining-label">
          <span>Restante</span>
          <span>{formatCurrency(summary.totalRestante)}</span>
        </div>
      </div>

      {/* Tarjeta de Próximo Pago (Solo visible si no está liquidado por completo) */}
      {showNextPayment && (
        <div className="dashboard-next-payment-card">
          <Calendar size={16} className="dashboard-next-payment-icon" />
          <div className="dashboard-next-payment-info">
            <span className="dashboard-next-payment-label">Próximo pago:</span>
            <strong className="dashboard-next-payment-amount">
              {formatCurrency(summary.proximoPago)} • {summary.fechaProximoPago}
            </strong>
          </div>
        </div>
      )}

      {/* Botón de Acción */}
      <button 
        className={`dashboard-btn-pago ${buttonCssClass}`} 
        onClick={handleAction} 
        disabled={buttonDisabled}
      >
        {buttonIcon}
        <span>{buttonText}</span>
      </button>
    </div>
  );
}
