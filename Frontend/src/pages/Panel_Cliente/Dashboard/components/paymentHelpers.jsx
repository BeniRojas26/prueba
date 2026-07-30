import React from 'react';
import { CreditCard, CheckCircle2 } from 'lucide-react';
import { PAYMENT_STATUS } from '../../../../constants/paymentStatus';

export const getPaymentSummaryConfig = (paymentSummary) => {
  const { totalEvento, totalPagado, paymentStatus } = paymentSummary;

  // Calcular porcentaje de progreso
  const progressPercent = totalEvento > 0 ? Math.round((totalPagado / totalEvento) * 100) : 0;

  // Ocultar caja de próximo pago si ya está liquidado el total
  const showNextPayment = paymentStatus !== PAYMENT_STATUS.PAGADO_COMPLETO;

  // Configuración de botón por defecto (PAGADO_COMPLETO)
  let buttonText = "Pago completado";
  let buttonCssClass = "btn-disabled";
  let buttonDisabled = true;
  let buttonIcon = <CheckCircle2 size={16} />;

  if (paymentStatus === PAYMENT_STATUS.NO_ANTICIPO) {
    buttonText = "Pagar anticipo";
    buttonCssClass = "btn-verde";
    buttonDisabled = false;
    buttonIcon = <CreditCard size={16} />;
  } else if (paymentStatus === PAYMENT_STATUS.ANTICIPO_PENDIENTE) {
    buttonText = "Liquidar pago";
    buttonCssClass = "btn-verde";
    buttonDisabled = false;
    buttonIcon = <CreditCard size={16} />;
  }

  return {
    buttonText,
    buttonCssClass,
    buttonDisabled,
    progressPercent: `${progressPercent}%`,
    showNextPayment,
    buttonIcon
  };
};
