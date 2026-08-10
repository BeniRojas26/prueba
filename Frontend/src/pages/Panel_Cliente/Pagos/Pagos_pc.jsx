import { DollarSign, CheckCircle2, Clock, Receipt, Lock, ShieldCheck } from 'lucide-react';
import mercadoPagoCard from '../../../assets/pagos/mercado-pago-card.png';
import { useClientEvent } from '../hooks/useClientEvent';
import './Pagos_pc.css';

export default function PagosClient() {
  const { data, loading, error, reload } = useClientEvent();

  if (loading) return <div className="card">Cargando pagos...</div>;
  if (error) return <div className="card"><p>{error}</p><button onClick={reload}>Reintentar</button></div>;
  
  // TODO: Obtener información de pagos desde GET /pagos/mi-evento
  const pagosMock = {
    totalEvento: 98500,
    pagado: 49250,
    pendiente: 49250,
    porcentaje: 50,
    historial: [
      {
        id: 1,
        concepto: "Anticipo (50%)",
        estado: "paid",
        fecha: "15 de Diciembre, 2024",
        referencia: "REF-008122",
        metodo: "Tarjeta de Crédito (Visa)",
        monto: 49250
      },
      {
        id: 2,
        concepto: "Liquidación (50%)",
        estado: "pending",
        fecha: "10 de Marzo, 2025",
        referencia: "REF-009488",
        metodo: "Por definir",
        monto: 49250
      }
    ],
    pagos: {
      anticipo: {
        pagado: true,
        monto: 49250,
        descripcion: "50% del total contratado para confirmar la fecha del evento.",
        nota: "Pago acreditado exitosamente."
      },
      liquidacion: {
        pagado: false,
        monto: 49250,
        descripcion: "50% restante a liquidar antes de la fecha del evento.",
        nota: "Plazo límite: 10 días antes del evento."
      }
    }
  };

  // TEMPORAL DEV
  // TODO BACKEND: obtener resumen financiero real del evento.
  const pagos = data?.pagos || pagosMock;
  const totalEvento = Number(pagos.totalEvento || 0);
  const totalPagado = Number(pagos.pagado || 0);
  
  // Relacionar anticipo y liquidación directamente con el movimiento del historial
  // TEMPORAL DEV: para alternar entre estados de los pagos, edita la propiedad 'estado' del primer movimiento del historial (id: 1) o del segundo (id: 2) en pagosMock arriba.
  // 'paid' -> Pagado
  // 'pending' -> Pendiente
  const anticipoMov = pagos.historial?.find(h => h.concepto.toLowerCase().includes('anticipo'));
  const anticipoMonto = anticipoMov ? anticipoMov.monto : pagos.pagos.anticipo.monto;
  const anticipoEstado = anticipoMov ? anticipoMov.estado : (pagos.pagos.anticipo.pagado ? 'paid' : 'pending');
  const anticipoFecha = anticipoMov ? anticipoMov.fecha : '';
  const anticipoMetodo = anticipoMov ? anticipoMov.metodo : '';
  const anticipoRef = anticipoMov ? anticipoMov.referencia : '';

  // TODO BACKEND: Utilizar una propiedad "tipo" en vez de concepto.
  // 'deposit' | 'liquidation'
  const liquidacionMov = pagos.historial?.find(h => h.concepto.toLowerCase().includes('liquidación') || h.concepto.toLowerCase().includes('liquidacion'));
  const liquidacionEstado = liquidacionMov ? liquidacionMov.estado : (pagos.pagos.liquidacion.pagado ? 'paid' : 'pending');
  const liquidacionFecha = liquidacionMov ? liquidacionMov.fecha : '';
  const liquidacionMetodo = liquidacionMov ? liquidacionMov.metodo : '';
  const liquidacionRef = liquidacionMov ? liquidacionMov.referencia : '';

  // Cálculos dinámicos para evitar discrepancias
  const totalPendiente = totalEvento - totalPagado;
  const porcentajePagado = totalEvento > 0 ? Math.round((totalPagado / totalEvento) * 100) : 0;

  const handlePayDeposit = () => {
    // TODO MERCADO PAGO:
    // Solicitar al backend la creación de la preferencia de pago
    // y redirigir al checkout oficial utilizando la URL retornada.
    alert("El pago en línea estará disponible al conectar Mercado Pago.");
  };

  const handlePayRemainingBalance = () => {
    // TODO MERCADO PAGO:
    // Solicitar al backend una preferencia de pago
    // por el saldo pendiente del evento y utilizar
    // la URL oficial retornada por Mercado Pago.
    alert("El pago en línea estará disponible al conectar Mercado Pago.");
  };

  const formatMoney = (val) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
      minimumFractionDigits: 0
    }).format(val);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'paid':
        return <span className="payment-history-badge paid">Pagado</span>;
      case 'pending':
        return <span className="payment-history-badge pending">Pendiente</span>;
      case 'processing':
        return <span className="payment-history-badge processing">Procesando</span>;
      case 'failed':
        return <span className="payment-history-badge failed">No completado</span>;
      default:
        return <span className="payment-history-badge pending">Pendiente</span>;
    }
  };

  return (
    <>
      {/* 1. Encabezado */}
      <header className="page-header">
        <h1>Pagos</h1>
        <p>ESTADO DE PAGOS</p>
      </header>

      {/* 2. Primera tarjeta: Estado de Pagos */}
      <div className="card payment-status-card">
        <div className="payment-status-grid">
          <div className="payment-status-block">
            <div className="payment-icon-wrapper payment-icon-total">
              <DollarSign size={20} />
            </div>
            <div className="payment-block-info">
              <span className="payment-block-title">Total del evento</span>
              <span className="payment-block-amount">{formatMoney(totalEvento)}</span>
            </div>
          </div>

          <div className="payment-status-block">
            <div className="payment-icon-wrapper payment-icon-pagado">
              <CheckCircle2 size={20} />
            </div>
            <div className="payment-block-info">
              <span className="payment-block-title">Pagado</span>
              <span className="payment-block-amount payment-pagado-text">{formatMoney(totalPagado)}</span>
            </div>
          </div>

          <div className="payment-status-block">
            <div className="payment-icon-wrapper payment-icon-pendiente">
              <Clock size={20} />
            </div>
            <div className="payment-block-info">
              <span className="payment-block-title">Pendiente</span>
              <span className="payment-block-amount payment-pendiente-text">{formatMoney(totalPendiente)}</span>
            </div>
          </div>
        </div>

        {/* Barra de progreso */}
        <div className="payment-progress-section">
          <div className="payment-progress-label">
            <span>Progreso de pago</span>
            <span>{porcentajePagado}%</span>
          </div>
          <div className="payment-progress-bar-bg">
            <div 
              className="payment-progress-bar-fill" 
              style={{ width: `${porcentajePagado}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* 3. Segunda tarjeta: Historial de Pagos */}
      {/* TEMPORAL DEV */}
      {/* TODO BACKEND: historial real de pagos del evento. */}
      <div className="payment-history-container">
        <div className="payment-history-header">
          <Receipt size={18} className="payment-history-icon" />
          <h2>Historial de Pagos</h2>
        </div>

        <div className="payment-history-list">
          {pagos.historial && pagos.historial.length > 0 ? (
            pagos.historial.map((mov) => (
              <div key={mov.id} className="payment-history-item">
                <div className="payment-history-left">
                  <div className="payment-history-title-row">
                    <span className="payment-history-concept">{mov.concepto}</span>
                    {getStatusBadge(mov.estado)}
                  </div>
                  <span className="payment-history-date">{mov.fecha}</span>
                  <span className="payment-history-reference">Ref: {mov.referencia}</span>
                </div>
                <div className="payment-history-right">
                  <span className="payment-history-amount">{formatMoney(mov.monto)}</span>
                  <span className="payment-history-method">
                    {mov.estado === 'pending' ? 'Pendiente' : mov.metodo}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="payment-history-empty">
              <Receipt size={24} className="payment-history-empty-icon" />
              <span>Aún no hay movimientos de pago registrados.</span>
            </div>
          )}
        </div>
      </div>

      {/* 4. Tercera sección: Acciones de Pago */}
      <div className="card-section-header">
        <h2>Acciones de Pago</h2>
      </div>

      <div className="acciones-pago-grid">
        
        {/* Tarjeta Izquierda: Anticipo */}
        <div className="card payment-action-card">
          <div className="payment-card-top-content">
            <h3 className="payment-card-header">Paga tu anticipo</h3>
            
            <p className="payment-card-description">
              {anticipoEstado === 'paid' 
                ? "Tu anticipo ha sido acreditado correctamente."
                : "Realiza el pago de tu anticipo para asegurar la fecha de tu evento."}
            </p>

            <div className="payment-card-amount-wrapper">
              <span className="payment-card-label">Anticipo</span>
              <span className="payment-card-amount">{formatMoney(anticipoMonto)}</span>
            </div>

            <div className="payment-card-image-wrapper">
              <img 
                src={mercadoPagoCard} 
                className={`payment-card-img ${anticipoEstado === 'paid' ? 'paid' : ''}`} 
                alt="Tarjeta Mercado Pago" 
              />
            </div>
          </div>

          <div className="payment-card-bottom-content">
            {anticipoEstado === 'paid' ? (
              <>
                <div className="payment-card-status paid">
                  <CheckCircle2 size={16} />
                  <span>Anticipo pagado</span>
                </div>

                {anticipoFecha && (
                  <div className="payment-card-details">
                    <span>Fecha: {anticipoFecha}</span>
                    <span>Método: {anticipoMetodo}</span>
                    <span>Ref: {anticipoRef}</span>
                  </div>
                )}

                <button className="payment-action-btn paid" disabled={true}>
                  <CheckCircle2 size={14} style={{ marginRight: 6 }} /> PAGADO
                </button>
              </>
            ) : (
              <>
                <div className="payment-card-security">
                  <ShieldCheck size={18} className="security-icon" />
                  <div className="security-text-block">
                    <span className="security-title">Link seguro</span>
                    <p className="security-desc">
                      Serás redirigido a Mercado Pago para completar tu pago de forma segura.
                    </p>
                  </div>
                </div>

                <button className="payment-action-btn" onClick={handlePayDeposit}>
                  <Lock size={14} style={{ marginRight: 6 }} /> PAGAR {formatMoney(anticipoMonto)}
                </button>

                <p className="payment-redirect-notice">
                  Al hacer clic en pagar, serás redirigido a Mercado Pago.
                </p>
              </>
            )}
          </div>
        </div>

        {/* Tarjeta Derecha: Liquidación */}
        <div className="card payment-action-card">
          <div className="payment-card-top-content">
            <h3 className="payment-card-header">Liquida tu evento</h3>

            <p className="payment-card-description">
              {(totalPendiente <= 0 || liquidacionEstado === 'paid')
                ? "Tu evento está completamente pagado."
                : "Completa el pago restante de tu evento de forma segura."}
            </p>

            <div className="payment-card-amount-wrapper">
              <span className="payment-card-label">Saldo Pendiente</span>
              <span className="payment-card-amount">
                {(totalPendiente <= 0 || liquidacionEstado === 'paid') ? formatMoney(0) : formatMoney(totalPendiente)}
              </span>
            </div>

            <div className="payment-card-image-wrapper">
              <img 
                src={mercadoPagoCard} 
                className={`payment-card-img ${(totalPendiente <= 0 || liquidacionEstado === 'paid') ? 'paid' : ''}`} 
                alt="Tarjeta Mercado Pago" 
              />
            </div>
          </div>

          <div className="payment-card-bottom-content">
            {(totalPendiente <= 0 || liquidacionEstado === 'paid') ? (
              <>
                <div className="payment-card-status paid">
                  <CheckCircle2 size={16} />
                  <span>Evento liquidado</span>
                </div>

                {liquidacionFecha && (
                  <div className="payment-card-details">
                    <span>Fecha: {liquidacionFecha}</span>
                    <span>Método: {liquidacionMetodo}</span>
                    <span>Ref: {liquidacionRef}</span>
                  </div>
                )}

                <button className="payment-action-btn paid" disabled={true}>
                  <CheckCircle2 size={14} style={{ marginRight: 6 }} /> PAGADO
                </button>
              </>
            ) : (
              <>
                {anticipoEstado !== 'paid' ? (
                  <>
                    <div className="payment-card-security-locked">
                      <Lock size={16} className="security-locked-icon" />
                      <p className="payment-liquidation-locked">
                        Primero debes completar el pago de tu anticipo.
                      </p>
                    </div>

                    <button className="payment-action-btn" disabled={true}>
                      <Lock size={14} style={{ marginRight: 6 }} /> PAGAR {formatMoney(totalPendiente)}
                    </button>

                    <p className="payment-redirect-notice">
                      Al hacer clic en pagar, serás redirigido a Mercado Pago.
                    </p>
                  </>
                ) : (
                  <>
                    <div className="payment-card-security">
                      <ShieldCheck size={18} className="security-icon" />
                      <div className="security-text-block">
                        <span className="security-title">Link seguro</span>
                        <p className="security-desc">
                          Serás redirigido a Mercado Pago para completar tu pago de forma segura.
                        </p>
                      </div>
                    </div>

                    <button className="payment-action-btn" onClick={handlePayRemainingBalance}>
                      <Lock size={14} style={{ marginRight: 6 }} /> PAGAR {formatMoney(totalPendiente)}
                    </button>

                    <p className="payment-redirect-notice">
                      Al hacer clic en pagar, serás redirigido a Mercado Pago.
                    </p>
                  </>
                )}
              </>
            )}
          </div>
        </div>

      </div>
    </>
  );
}
